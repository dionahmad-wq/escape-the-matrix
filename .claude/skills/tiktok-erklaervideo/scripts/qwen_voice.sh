#!/usr/bin/env bash
# Gespeicherte Qwen3-TTS-Stimme (siehe ../stimme-qwen/STIMME.md) für alle oder einzelne Zeilen erzeugen,
# nachbearbeiten und per Whisper gegenprüfen. Aufruf: qwen_voice.sh <lines_el.json> <assets/vo> [nummern...]
# Seed: SEED=7 qwen_voice.sh ... (Standard 42). Braucht Netzwerkzugriff auf huggingface.co + HF-CDN.
set -euo pipefail
LINES="$(realpath "$1")"; OUT="$(realpath -m "$2")"; shift 2
D="$(cd "$(dirname "$0")/../stimme-qwen" && pwd)"
VENV="${QWEN_VENV:-$HOME/.qwen-tts-venv}"
if [ ! -x "$VENV/bin/python" ]; then
  python3 -m venv "$VENV"; "$VENV/bin/pip" -q install torch torchaudio qwen-tts soundfile faster-whisper
fi
RAW="$(mktemp -d)"; mkdir -p "$OUT"
REF="Das hier ist eine Geschichte, die kaum jemand kennt. Und am Ende wirst du nicht glauben, wie sie ausgeht."
"$VENV/bin/python" "$D/speak.py" "$D/referenz_stimme.wav" "$REF" "$LINES" "$RAW" "$@" 2>&1 | grep -E "^[0-9]+ " || true
for f in "$RAW"/raw*_s*.wav; do
  n=$(basename "$f" | sed -E 's/raw([0-9]+)_s.*/\1/')
  ffmpeg -loglevel error -y -i "$f" -af "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.03:stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.25,areverse,silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.06,areverse,atempo=1.1,loudnorm=I=-20:TP=-2:LRA=7" \
    -ac 1 -ar 44100 -c:a pcm_s16le "$OUT/vo${n}_44.wav"
done
echo "--- Whisper-Gegenprobe (mit dem Skript vergleichen; 'Folg' klingt wie 'Volk', 'Sealand' wie 'Sie-Land' = ok):"
"$VENV/bin/python" "$D/check.py" "$RAW"/raw*_s*.wav 2>&1 | grep "|" || true
