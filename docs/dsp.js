// Signalverarbeitung für das MDX-Net-Modell (STFT / ISTFT), identisch zur Python-Version.
// Läuft im Web-Worker (importScripts) und in Node (require) für Tests.
(function (root) {
  const N_FFT = 6144, HOP = 1024, DIM_F = 3072, DIM_T = 256;
  const CHUNK = HOP * (DIM_T - 1);       // 261120 Samples pro Abschnitt
  const TRIM = N_FFT / 2;                 // Rand, der verworfen wird
  const GEN = CHUNK - 2 * TRIM;           // nutzbare Samples pro Abschnitt
  const COMPENSATE = 1.022;

  // Hann-Fenster (periodisch, wie torch.hann_window)
  const WIN = new Float64Array(N_FFT);
  for (let i = 0; i < N_FFT; i++) WIN[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N_FFT);

  // ---- Radix-2 FFT der Länge 2048 -------------------------------------------
  const M = 2048, LOGM = 11;
  const rev = new Uint16Array(M);
  for (let i = 0; i < M; i++) {
    let r = 0;
    for (let b = 0; b < LOGM; b++) r |= ((i >> b) & 1) << (LOGM - 1 - b);
    rev[i] = r;
  }
  const twR = new Float64Array(M / 2), twI = new Float64Array(M / 2);
  for (let i = 0; i < M / 2; i++) { twR[i] = Math.cos((-2 * Math.PI * i) / M); twI[i] = Math.sin((-2 * Math.PI * i) / M); }

  function fft2048(re, im) {
    for (let i = 0; i < M; i++) {
      const j = rev[i];
      if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let size = 2; size <= M; size <<= 1) {
      const half = size >> 1, step = M / size;
      for (let s = 0; s < M; s += size) {
        for (let k = 0; k < half; k++) {
          const wr = twR[k * step], wi = twI[k * step];
          const a = s + k, b = a + half;
          const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
          re[b] = re[a] - xr; im[b] = im[a] - xi;
          re[a] += xr; im[a] += xi;
        }
      }
    }
  }

  // ---- FFT der Länge 6144 = 3 × 2048 -----------------------------------------
  const W6R = new Float64Array(N_FFT), W6I = new Float64Array(N_FFT);
  for (let k = 0; k < N_FFT; k++) { W6R[k] = Math.cos((-2 * Math.PI * k) / N_FFT); W6I[k] = Math.sin((-2 * Math.PI * k) / N_FFT); }
  const subR = [0, 1, 2].map(() => new Float64Array(M)), subI = [0, 1, 2].map(() => new Float64Array(M));

  function fft6144(xr, xi, outR, outI) {
    for (let r = 0; r < 3; r++) {
      const sr = subR[r], si = subI[r];
      for (let n = 0; n < M; n++) { sr[n] = xr[3 * n + r]; si[n] = xi[3 * n + r]; }
      fft2048(sr, si);
    }
    for (let k = 0; k < N_FFT; k++) {
      const km = k & (M - 1);
      let accR = subR[0][km], accI = subI[0][km];
      const w1 = k % N_FFT, w2 = (2 * k) % N_FFT;
      accR += subR[1][km] * W6R[w1] - subI[1][km] * W6I[w1];
      accI += subR[1][km] * W6I[w1] + subI[1][km] * W6R[w1];
      accR += subR[2][km] * W6R[w2] - subI[2][km] * W6I[w2];
      accI += subR[2][km] * W6I[w2] + subI[2][km] * W6R[w2];
      outR[k] = accR; outI[k] = accI;
    }
  }

  const bufR = new Float64Array(N_FFT), bufI = new Float64Array(N_FFT);
  const resR = new Float64Array(N_FFT), resI = new Float64Array(N_FFT);
  const PAD = N_FFT / 2;

  // Spiegelndes Auffüllen (wie numpy/torch "reflect")
  function reflectIndex(i, n) {
    if (i < 0) return -i;
    if (i >= n) return 2 * (n - 1) - i;
    return i;
  }

  /** chans: [Float32Array L, Float32Array R] je Länge CHUNK -> Float32Array(4*DIM_F*DIM_T) */
  function stft(chans, dimF = DIM_F) {
    const out = new Float32Array(4 * dimF * DIM_T);
    for (let c = 0; c < 2; c++) {
      const x = chans[c];
      const reBase = (2 * c) * dimF * DIM_T, imBase = (2 * c + 1) * dimF * DIM_T;
      for (let t = 0; t < DIM_T; t++) {
        const start = t * HOP - PAD;
        for (let i = 0; i < N_FFT; i++) { bufR[i] = x[reflectIndex(start + i, CHUNK)] * WIN[i]; bufI[i] = 0; }
        fft6144(bufR, bufI, resR, resI);
        for (let f = 0; f < dimF; f++) { out[reBase + f * DIM_T + t] = resR[f]; out[imBase + f * DIM_T + t] = resI[f]; }
      }
    }
    return out;
  }

  const OLA_LEN = HOP * (DIM_T - 1) + N_FFT;
  const NORM = new Float64Array(OLA_LEN);
  for (let t = 0; t < DIM_T; t++) for (let i = 0; i < N_FFT; i++) NORM[t * HOP + i] += WIN[i] * WIN[i];

  /** spec: Float32Array(4*dimF*DIM_T) -> [Float32Array L, R] je Länge CHUNK */
  function istft(spec, dimF = DIM_F) {
    const result = [];
    const ola = new Float64Array(OLA_LEN);
    for (let c = 0; c < 2; c++) {
      ola.fill(0);
      const reBase = (2 * c) * dimF * DIM_T, imBase = (2 * c + 1) * dimF * DIM_T;
      for (let t = 0; t < DIM_T; t++) {
        // volles hermitesches Spektrum aufbauen, konjugiert (für inverse FFT)
        bufR.fill(0); bufI.fill(0);
        for (let f = 0; f < dimF; f++) {
          const r = spec[reBase + f * DIM_T + t], i = spec[imBase + f * DIM_T + t];
          bufR[f] = r; bufI[f] = -i;
          if (f > 0) { bufR[N_FFT - f] = r; bufI[N_FFT - f] = i; }
        }
        fft6144(bufR, bufI, resR, resI);
        const off = t * HOP;
        for (let i = 0; i < N_FFT; i++) ola[off + i] += (resR[i] / N_FFT) * WIN[i];
      }
      const out = new Float32Array(CHUNK);
      for (let i = 0; i < CHUNK; i++) out[i] = ola[PAD + i] / Math.max(NORM[PAD + i], 1e-8);
      result.push(out);
    }
    return result;
  }

  const api = { N_FFT, HOP, DIM_F, DIM_T, CHUNK, TRIM, GEN, COMPENSATE, stft, istft };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DSP = api;
})(typeof self !== "undefined" ? self : this);
