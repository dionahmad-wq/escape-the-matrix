// Rechen-Worker: lädt das KI-Modell und trennt Gesang / Instrumental.
// Bleibt zwischen mehreren Songs am Leben, damit das Modell nicht neu geladen werden muss.
importScripts("ort/ort.webgpu.min.js", "dsp.js?v=6");

ort.env.wasm.wasmPaths = new URL("ort/", self.location.href).href;

// primary: welche Spur das Modell direkt ausgibt; die andere = Mix minus diese.
const MODELS = {
  hq3:     { url: "model/UVR-MDX-NET-Inst_HQ_3.onnx",      size: 66759214, dimF: 3072, primary: "inst", comp: 1.022 },
  hq3fp16: { url: "model/UVR-MDX-NET-Inst_HQ_3.fp16.onnx", size: 33398584, dimF: 3072, primary: "inst", comp: 1.022 },
  turbo:   { url: "model/UVR_MDXNET_1_9703.onnx",          size: 29704436, dimF: 2048, primary: "voc",  comp: 1.035 },
};

let session = null, sessionKey = "", backend = "", model = null;

const post = (type, data, transfer) => self.postMessage({ type, ...data }, transfer || []);
const progress = (p, msg) => post("progress", { p, msg });

async function downloadModel(m) {
  const res = await fetch(m.url);
  if (!res.ok) throw new Error("KI-Modell konnte nicht geladen werden (" + res.status + ").");
  // Content-Length ist unzuverlässig (Server senden komprimiert) -> bekannte Größe nutzen
  const reader = res.body.getReader();
  const parts = [];
  let done = 0;
  for (;;) {
    const { value, done: end } = await reader.read();
    if (end) break;
    parts.push(value);
    done += value.length;
    const pct = Math.min(100, Math.round(done / m.size * 100));
    progress(0.08 * pct / 100, `Lade KI-Modell … ${pct} % (nur beim ersten Mal)`);
  }
  if (done !== m.size) throw new Error(`KI-Modell unvollständig geladen (${done} von ${m.size} Bytes). Bitte Seite neu laden.`);
  const buf = new Uint8Array(done);
  let off = 0;
  for (const p of parts) { buf.set(p, off); off += p.length; }
  return buf;
}

async function loadSession(gpu, key) {
  const k = `${gpu}-${key}`;
  if (session && sessionKey === k) return;
  if (session) { try { await session.release(); } catch {} session = null; }
  model = MODELS[key];
  const bytes = await downloadModel(model);
  progress(0.08, "Starte KI …");
  if (gpu) {
    if (!self.navigator.gpu) throw new Error("WebGPU nicht vorhanden");
    session = await ort.InferenceSession.create(bytes, { executionProviders: ["webgpu"] });
    backend = "Grafikchip";
  } else {
    session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
    const n = ort.env.wasm.numThreads;
    backend = `Prozessor, ${n} ${n === 1 ? "Kern" : "Kerne"}`;
  }
  sessionKey = k;
}

async function predict(spec) {
  const out = await session.run({ input: new ort.Tensor("float32", spec, [1, 4, model.dimF, DSP.DIM_T]) });
  return out.output.getData ? await out.output.getData() : out.output.data;
}

function fmtTime(sec) {
  sec = Math.max(0, Math.round(sec));
  return sec >= 60 ? `${Math.floor(sec / 60)} Min. ${sec % 60} Sek.` : `${sec} Sek.`;
}

let threadsSet = false;

self.onmessage = async (e) => {
  try {
    const { left, right, gpu, quality, threads } = e.data;
    // Thread-Anzahl lässt sich nur vor dem ersten Start der KI festlegen
    if (!threadsSet) { ort.env.wasm.numThreads = self.crossOriginIsolated ? threads : 1; threadsSet = true; }
    const key = quality === "turbo" ? "turbo" : gpu ? "hq3fp16" : "hq3";
    const hq = quality === "hoch";
    await loadSession(gpu, key);
    const { CHUNK, TRIM, GEN } = DSP;
    const { dimF, primary, comp } = model;
    const n = left.length;
    const pad = GEN - (n % GEN);
    const steps = (n + pad) / GEN;
    const pL = new Float32Array(n), pR = new Float32Array(n);
    const cL = new Float32Array(CHUNK), cR = new Float32Array(CHUNK);
    const t0 = performance.now();

    for (let k = 0; k < steps; k++) {
      const start = k * GEN - TRIM;   // TRIM Nullen vor dem Song
      for (let i = 0; i < CHUNK; i++) {
        const j = start + i;
        const inside = j >= 0 && j < n;
        cL[i] = inside ? left[j] : 0;
        cR[i] = inside ? right[j] : 0;
      }
      const spec = DSP.stft([cL, cR], dimF);
      let pred = await predict(spec);
      if (hq) {  // zusätzlich mit invertierter Phase rechnen und mitteln -> weniger Rauschen
        const neg = new Float32Array(spec.length);
        for (let i = 0; i < spec.length; i++) neg[i] = -spec[i];
        const predNeg = await predict(neg);
        const avg = new Float32Array(pred.length);
        for (let i = 0; i < pred.length; i++) avg[i] = 0.5 * pred[i] - 0.5 * predNeg[i];
        pred = avg;
      }
      const [wL, wR] = DSP.istft(pred, dimF);
      const outStart = k * GEN;
      for (let i = 0; i < GEN; i++) {
        const j = outStart + i;
        if (j >= n) break;
        pL[j] = wL[TRIM + i] * comp;
        pR[j] = wR[TRIM + i] * comp;
      }
      const elapsed = (performance.now() - t0) / 1000;
      const rest = elapsed / (k + 1) * (steps - k - 1);
      progress(0.1 + 0.88 * (k + 1) / steps, `Trenne … ${Math.round((k + 1) / steps * 100)} % · noch ca. ${fmtTime(rest)}`);
    }

    // die vom Modell nicht direkt berechnete Spur = Mix minus berechnete Spur
    const oL = new Float32Array(n), oR = new Float32Array(n);
    for (let i = 0; i < n; i++) { oL[i] = left[i] - pL[i]; oR[i] = right[i] - pR[i]; }
    const [instL, instR, vocL, vocR] = primary === "inst" ? [pL, pR, oL, oR] : [oL, oR, pL, pR];
    post("done", { instL, instR, vocL, vocR, seconds: (performance.now() - t0) / 1000, backend },
      [instL.buffer, instR.buffer, vocL.buffer, vocR.buffer]);
  } catch (err) {
    post("error", { msg: (err && err.message) || String(err) });
  }
};
