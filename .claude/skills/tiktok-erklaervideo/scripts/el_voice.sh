#!/usr/bin/env bash
# ElevenLabs-Sprecher für alle Zeilen erzeugen und nachbearbeiten.
# Aufruf: el_voice.sh <lines_el.json> <projekt/assets/vo> [voice_id]
# Nur einzelne Zeilen neu: ONLY="13 21" el_voice.sh ...  (Nummern ab 1)
# Key kommt NUR aus den Environment-Einstellungen (Network secret, Host api.elevenlabs.io,
# Header xi-api-key) – nie im Chat abfragen, nie in Dateien schreiben.
set -euo pipefail
LINES="$1"; OUT="$2"; VOICE="${3:-nsFsExJHz4xV1sOX6Kdn}"   # Standard: Christian Plasa – Dynamic and Vibrant (seit 2026-12-07); Ben: aTTiK3YzK3dXETpuDE2h; KonradKlar: nRizl2WHqTxtSuBesijh; Matt: J2VlJLKGmn2IQamC7yIR; Liam: TX3LPaxmHKxFdv7VOQHJ
TMP="$(mktemp -d)"; mkdir -p "$OUT"
N=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))))" "$LINES")
for ((i=0;i<N;i++)); do
  nn=$(printf %02d $((i+1)))
  if [ -n "${ONLY:-}" ] && [[ " $ONLY " != *" $((i+1)) "* ]]; then continue; fi
  python3 - "$LINES" $i > "$TMP/req.json" <<'PY'
import json,sys
L=json.load(open(sys.argv[1])); i=int(sys.argv[2])
print(json.dumps({"text":L[i],"model_id":"eleven_multilingual_v2","seed":42,
  "previous_text":" ".join(L[max(0,i-2):i]),"next_text":" ".join(L[i+1:i+3]),
  "voice_settings":{"stability":0.5,"similarity_boost":0.8,"style":0.2,"use_speaker_boost":True}}))
PY
  code=$(curl -sS -o "$TMP/vo$nn.mp3" -w '%{http_code}' -X POST \
    "https://api.elevenlabs.io/v1/text-to-speech/$VOICE?output_format=mp3_44100_128" \
    -H 'Content-Type: application/json' --data-binary @"$TMP/req.json")
  if [ "$code" = 402 ]; then echo "HTTP 402: Bibliotheksstimme braucht einen bezahlten ElevenLabs-Plan. Nutzer fragen: upgraden oder diesmal Liam (3. Argument TX3LPaxmHKxFdv7VOQHJ)."; exit 2; fi
  [ "$code" = 200 ] || { echo "Zeile $nn: HTTP $code"; cat "$TMP/vo$nn.mp3"; exit 1; }
  # Stille an den Rändern weg, Pausen >0,3 s auf 0,25 s, Tempo 1,06x, mono 44,1 kHz 16 bit
  ffmpeg -loglevel error -y -i "$TMP/vo$nn.mp3" -af "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.03:stop_periods=-1:stop_duration=0.3:stop_threshold=-40dB:stop_silence=0.25,areverse,silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.06,areverse,atempo=1.06" \
    -ac 1 -ar 44100 -c:a pcm_s16le "$OUT/vo${nn}_44.wav"
  printf '%s %.2fs\n' "vo$nn" "$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/vo${nn}_44.wav")"
done
echo "Zeichen verbraucht: $(python3 -c "import json,sys;print(sum(map(len,json.load(open(sys.argv[1])))))" "$LINES")"
