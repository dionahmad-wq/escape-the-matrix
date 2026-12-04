"""Trennt Songs in Gesang (Vocals) und Instrumental mit einem MDX-Net-KI-Modell.

Kann direkt benutzt werden:
    python separator.py mein_song.mp3
oder wird von der Web-App (app.py) importiert.
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import urllib.request
from pathlib import Path
from typing import Callable

import numpy as np
import onnxruntime as ort

SAMPLE_RATE = 44100
BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"
MODEL_NAME = "UVR-MDX-NET-Inst_HQ_3.onnx"
MODEL_URL = (
    "https://github.com/TRvlvr/model_repo/releases/download/"
    f"all_public_uvr_models/{MODEL_NAME}"
)

# Parameter, mit denen dieses Modell trainiert wurde
N_FFT = 6144
HOP = 1024
DIM_F = 3072
DIM_T = 256
COMPENSATE = 1.022

ProgressFn = Callable[[float, str], None]


def _noop(_p: float, _m: str) -> None:
    pass


# ---------------------------------------------------------------- Audio I/O
def require_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise RuntimeError(
            "ffmpeg wurde nicht gefunden. Bitte installieren (https://ffmpeg.org) "
            "und sicherstellen, dass es im PATH ist."
        )
    return exe


def load_audio(path: str | Path) -> np.ndarray:
    """Liest jede Audiodatei (mp3, wav, m4a, flac, ...) als Stereo-float32 (2, n)."""
    cmd = [
        require_ffmpeg(), "-v", "error", "-i", str(path),
        "-f", "f32le", "-acodec", "pcm_f32le", "-ac", "2", "-ar", str(SAMPLE_RATE), "-",
    ]
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError("Datei konnte nicht gelesen werden: " + proc.stderr.decode(errors="ignore").strip())
    audio = np.frombuffer(proc.stdout, dtype=np.float32)
    if audio.size == 0:
        raise RuntimeError("Die Datei enthält keine Audiodaten.")
    return audio.reshape(-1, 2).T.copy()


def save_audio(audio: np.ndarray, path: str | Path) -> None:
    """Speichert (2, n) float-Audio. Format ergibt sich aus der Endung (.wav, .mp3, .flac)."""
    path = Path(path)
    data = np.clip(audio.T, -1.0, 1.0).astype(np.float32).tobytes()
    codec = ["-c:a", "libmp3lame", "-b:a", "320k"] if path.suffix.lower() == ".mp3" else []
    if path.suffix.lower() == ".wav":
        codec = ["-c:a", "pcm_s16le"]
    cmd = [
        require_ffmpeg(), "-v", "error", "-y",
        "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "2", "-i", "-", *codec, str(path),
    ]
    proc = subprocess.run(cmd, input=data, capture_output=True)
    if proc.returncode != 0:
        raise RuntimeError("Speichern fehlgeschlagen: " + proc.stderr.decode(errors="ignore").strip())


# ---------------------------------------------------------------- Modell
def ensure_model(progress: ProgressFn = _noop) -> Path:
    path = MODEL_DIR / MODEL_NAME
    if path.exists():
        return path
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".part")
    progress(0.0, "Lade KI-Modell herunter (einmalig, ca. 65 MB) ...")
    with urllib.request.urlopen(MODEL_URL) as resp, open(tmp, "wb") as fh:
        total = int(resp.headers.get("Content-Length") or 0)
        done = 0
        while chunk := resp.read(1 << 20):
            fh.write(chunk)
            done += len(chunk)
            if total:
                progress(done / total * 0.05, f"Lade KI-Modell herunter ... {done * 100 // total}%")
    tmp.rename(path)
    return path


class Separator:
    def __init__(self) -> None:
        self._session: ort.InferenceSession | None = None
        self.window = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N_FFT) / N_FFT)).astype(np.float32)
        self.chunk_size = HOP * (DIM_T - 1)
        self.trim = N_FFT // 2
        self.gen_size = self.chunk_size - 2 * self.trim
        self.n_bins = N_FFT // 2 + 1

    def session(self, progress: ProgressFn = _noop) -> ort.InferenceSession:
        if self._session is None:
            model = ensure_model(progress)
            providers = [p for p in ("CUDAExecutionProvider", "CoreMLExecutionProvider", "CPUExecutionProvider")
                         if p in ort.get_available_providers()]
            self._session = ort.InferenceSession(str(model), providers=providers)
        return self._session

    # Kurzzeit-Fourier-Transformation (wie torch.stft mit center=True)
    def _stft(self, x: np.ndarray) -> np.ndarray:
        """x: (2, chunk_size) -> (4, DIM_F, DIM_T) [L_re, L_im, R_re, R_im]."""
        pad = N_FFT // 2
        xp = np.pad(x, ((0, 0), (pad, pad)), mode="reflect")
        idx = np.arange(N_FFT)[None, :] + HOP * np.arange(DIM_T)[:, None]
        frames = xp[:, idx] * self.window  # (2, T, N_FFT)
        spec = np.fft.rfft(frames, axis=-1).transpose(0, 2, 1)[:, :DIM_F, :]  # (2, F, T)
        out = np.empty((4, DIM_F, DIM_T), dtype=np.float32)
        out[0], out[1] = spec[0].real, spec[0].imag
        out[2], out[3] = spec[1].real, spec[1].imag
        return out

    def _istft(self, s: np.ndarray) -> np.ndarray:
        """s: (4, DIM_F, DIM_T) -> (2, chunk_size)."""
        spec = np.zeros((2, self.n_bins, DIM_T), dtype=np.complex64)
        spec[0, :DIM_F] = s[0] + 1j * s[1]
        spec[1, :DIM_F] = s[2] + 1j * s[3]
        frames = np.fft.irfft(spec.transpose(0, 2, 1), n=N_FFT, axis=-1) * self.window  # (2, T, N_FFT)
        length = HOP * (DIM_T - 1) + N_FFT
        out = np.zeros((2, length), dtype=np.float32)
        norm = np.zeros(length, dtype=np.float32)
        win_sq = self.window ** 2
        for t in range(DIM_T):
            out[:, t * HOP:t * HOP + N_FFT] += frames[:, t]
            norm[t * HOP:t * HOP + N_FFT] += win_sq
        out /= np.maximum(norm, 1e-8)
        pad = N_FFT // 2
        return out[:, pad:pad + self.chunk_size]

    def separate(self, mix: np.ndarray, high_quality: bool = True,
                 progress: ProgressFn = _noop) -> tuple[np.ndarray, np.ndarray]:
        """Gibt (instrumental, vocals) zurück, beide (2, n)."""
        sess = self.session(progress)
        n = mix.shape[1]
        pad = self.gen_size - n % self.gen_size
        mix_p = np.concatenate(
            [np.zeros((2, self.trim), np.float32), mix, np.zeros((2, pad + self.trim), np.float32)], axis=1)
        steps = list(range(0, n + pad, self.gen_size))
        parts = []
        for k, i in enumerate(steps):
            spec = self._stft(mix_p[:, i:i + self.chunk_size])[None]
            pred = sess.run(None, {"input": spec})[0]
            if high_quality:  # Rauschunterdrückung: auch die invertierte Phase auswerten
                pred = 0.5 * pred - 0.5 * sess.run(None, {"input": -spec})[0]
            wave = self._istft(pred[0])
            parts.append(wave[:, self.trim:-self.trim])
            progress(0.05 + 0.9 * (k + 1) / len(steps), f"Trenne ... Abschnitt {k + 1}/{len(steps)}")
        instrumental = np.concatenate(parts, axis=1)[:, :n] * COMPENSATE
        vocals = mix - instrumental
        return instrumental, vocals


def separate_file(src: str | Path, out_dir: str | Path, fmt: str = "wav", high_quality: bool = True,
                  separator: Separator | None = None, progress: ProgressFn = _noop) -> dict[str, Path]:
    src, out_dir = Path(src), Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    progress(0.0, "Lese Audiodatei ...")
    mix = load_audio(src)
    inst, voc = (separator or Separator()).separate(mix, high_quality, progress)
    progress(0.96, "Speichere Ergebnisse ...")
    stem = src.stem
    result = {"instrumental": out_dir / f"{stem} (Instrumental).{fmt}",
              "vocals": out_dir / f"{stem} (Gesang).{fmt}"}
    save_audio(inst, result["instrumental"])
    save_audio(voc, result["vocals"])
    progress(1.0, "Fertig!")
    return result


def main() -> None:
    ap = argparse.ArgumentParser(description="Trennt Gesang und Instrumental eines Songs.")
    ap.add_argument("dateien", nargs="+", help="Audiodateien (mp3, wav, m4a, flac, ...)")
    ap.add_argument("-o", "--ausgabe", default="ausgabe", help="Ausgabeordner (Standard: ausgabe)")
    ap.add_argument("-f", "--format", default="wav", choices=["wav", "mp3", "flac"])
    ap.add_argument("--schnell", action="store_true", help="Doppelt so schnell, etwas mehr Artefakte")
    args = ap.parse_args()

    def show(p: float, msg: str) -> None:
        print(f"\r[{p * 100:5.1f}%] {msg:<60}", end="", flush=True)

    sep = Separator()
    for f in args.dateien:
        print(f"\n▶ {f}")
        res = separate_file(f, args.ausgabe, args.format, not args.schnell, sep, show)
        print()
        for name, path in res.items():
            print(f"   {name}: {path}")


if __name__ == "__main__":
    main()
