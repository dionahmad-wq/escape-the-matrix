#!/usr/bin/env bash
# Render + Lautheit auf TikTok-Niveau (-14 LUFS). Aufruf im Projektordner: finish.sh <ziel.mp4>
set -euo pipefail
OUT="$1"; RAW="$(mktemp -d)/raw.mp4"
npx --yes hyperframes@0.10.15 render -o "$RAW" --quality delivery --quiet
ffmpeg -loglevel error -y -i "$RAW" -c:v copy -af loudnorm=I=-14:TP=-1.0:LRA=11 -c:a aac -b:a 192k "$OUT"
ffmpeg -hide_banner -nostats -i "$OUT" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | tail -1
ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT"
