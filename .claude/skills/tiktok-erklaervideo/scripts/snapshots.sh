#!/usr/bin/env bash
# Ein Standbild pro Szene (bei 70 % der Szenendauer) + Contact-Sheet.
# Aufruf im Projektordner: snapshots.sh <ausgabeordner>
set -euo pipefail
AT=$(node -e 'const s=require("./scenes.json");console.log(s.map(x=>(x.start+x.dur*0.7).toFixed(2)).join(","))')
npx --yes hyperframes@0.10.15 snapshot --at "$AT" --no-end -o "${1:-../snaps}"
