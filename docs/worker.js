// Rechen-Worker: lädt das KI-Modell und trennt Gesang / Instrumental.
importScripts("ort/ort.webgpu.min.js", "dsp.js?v=2");

const MODEL_URL = "model/UVR-MDX-NET-Inst_HQ_3.onnx";
const MODEL_SIZE = 66759214;
ort.env.wasm.wasmPaths = new URL("ort/", self.location.href).href;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(navigator.hardwareConcurrency || 4, 8)) : 1;

let session = null;
let backend = "";

const post = (type, data) => self.postMessage({ type, ...data });
const progress = (p, msg) => post("progress", { p, msg });

async function downloadModel() {
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error("KI-Modell konnte nicht geladen werden (" + res.status + ").");
  // Content-Length ist unzuverlässig (Server können komprimiert senden),
  // daher die bekannte Modellgröße nur für die Fortschrittsanzeige nutzen.
  const total = MODEL_SIZE;
  const reader = res.body.getReader();
  const parts = [];
  let done = 0;
  for (;;) {
    const { value, done: end } = await reader.read();
    if (end) break;
    parts.push(value);
    done += value.length;
    const pct = Math.min(100, Math.round(done / total * 100));
    progress(0.08 * pct / 100, `Lade KI-Modell … ${pct} % (nur beim ersten Mal)`);
  }
  const buf = new Uint8Array(done);
  let off = 0;
  for (const p of parts) { buf.set(p, off); off += p.length; }
  if (done !== MODEL_SIZE) throw new Error(`KI-Modell unvollständig geladen (${done} von ${MODEL_SIZE} Bytes). Bitte Seite neu laden.`);
  return buf;
}

async function loadSession() {
  if (session) return;
  const model = await downloadModel();
  progress(0.08, "Starte KI …");
  if (self.navigator.gpu) {
    try {
      session = await ort.InferenceSession.create(model, { executionProviders: ["webgpu"] });
      backend = "Grafikchip (WebGPU)";
    } catch (e) {
      console.warn("WebGPU nicht nutzbar, nehme Prozessor:", e);
    }
  }
  if (!session) {
    session = await ort.InferenceSession.create(model, { executionProviders: ["wasm"] });
    backend = `Prozessor (${ort.env.wasm.numThreads} ${ort.env.wasm.numThreads === 1 ? "Kern" : "Kerne"})`;
  }
}

async function predict(spec) {
  const out = await session.run({ input: new ort.Tensor("float32", spec, [1, 4, DSP.DIM_F, DSP.DIM_T]) });
  return out.output.getData ? await out.output.getData() : out.output.data;
}

function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  return sec >= 60 ? `${Math.floor(sec / 60)} Min. ${sec % 60} Sek.` : `${sec} Sek.`;
}

self.onmessage = async (e) => {
  try {
    const { left, right, hq } = e.data;
    await loadSession();
    const { CHUNK, TRIM, GEN, COMPENSATE } = DSP;
    const n = left.length;
    const pad = GEN - (n % GEN);
    const steps = (n + pad) / GEN;
    const instL = new Float32Array(n), instR = new Float32Array(n);
    const cL = new Float32Array(CHUNK), cR = new Float32Array(CHUNK);
    const t0 = performance.now();

    for (let k = 0; k < steps; k++) {
      // Abschnitt aus dem (gedanklich) aufgefüllten Signal holen: TRIM Nullen vorne
      const start = k * GEN - TRIM;
      for (let i = 0; i < CHUNK; i++) {
        const j = start + i;
        const inside = j >= 0 && j < n;
        cL[i] = inside ? left[j] : 0;
        cR[i] = inside ? right[j] : 0;
      }
      const spec = DSP.stft([cL, cR]);
      let pred = await predict(spec);
      if (hq) {
        const neg = new Float32Array(spec.length);
        for (let i = 0; i < spec.length; i++) neg[i] = -spec[i];
        const predNeg = await predict(neg);
        const avg = new Float32Array(pred.length);
        for (let i = 0; i < pred.length; i++) avg[i] = 0.5 * pred[i] - 0.5 * predNeg[i];
        pred = avg;
      }
      const [wL, wR] = DSP.istft(pred);
      const outStart = k * GEN;
      for (let i = 0; i < GEN; i++) {
        const j = outStart + i;
        if (j >= n) break;
        instL[j] = wL[TRIM + i] * COMPENSATE;
        instR[j] = wR[TRIM + i] * COMPENSATE;
      }
      const elapsed = (performance.now() - t0) / 1000;
      const left_s = elapsed / (k + 1) * (steps - k - 1);
      progress(0.1 + 0.88 * (k + 1) / steps,
        `Trenne … Abschnitt ${k + 1}/${steps} · noch ca. ${fmtTime(left_s)} · ${backend}`);
    }

    const vocL = new Float32Array(n), vocR = new Float32Array(n);
    for (let i = 0; i < n; i++) { vocL[i] = left[i] - instL[i]; vocR[i] = right[i] - instR[i]; }
    post("done", { instL, instR, vocL, vocR, seconds: (performance.now() - t0) / 1000, backend });
  } catch (err) {
    post("error", { msg: (err && err.message) || String(err) });
  }
};
