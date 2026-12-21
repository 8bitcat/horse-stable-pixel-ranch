#!/bin/bash
# Committar de färdiga ljuden (bara spel/audio/) när hc_valj.py är klar. Rör inget annat i arbetsträdet,
# eftersom en annan session skriver spelkoden i spel/js/ samtidigt. Säger till Carl i Tornet-appen.
set -u
REPO=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
cd "$REPO" || exit 1
klart() { node /d/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Horse Stable: Pixel Ranch' --typ "$1" --text "$2" || true; }
if ! [ -f spel/audio/manifest.json ]; then
  echo "$(date '+%F %T') hc_commit: ingen spel/audio/manifest.json, inget committat"
  klart annat "Hospital Tycoon ljudjobb slutade utan färdiga filer; se tools/ljud/ut/valj.log."
  exit 1
fi
KONTROLL=$(grep "^FEL:" tools/ljud/ut/valj.log 2>/dev/null | tail -1)
git add -- spel/audio
if git diff --cached --quiet -- spel/audio; then echo "$(date '+%F %T') hc_commit: inget nytt i spel/audio"; exit 0; fi
git commit -q -m "feat(ljud): egen AI-musik och 13 effekter (ACE-Step + Stable Audio, lokalt)

Loungemusiken är en sömlös slinga från ACE-Step, och effekterna för receptionen, städningen,
bygget och kassan är från Stable Audio Open, gjorda på det egna grafikkortet. Bästa tagningen
valdes på mått av tools/ljud/hc_valj.py; manifest.json listar filerna. Kontroll: ${KONTROLL:-?}

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- spel/audio \
  && { echo "$(date '+%F %T') hc_commit: $(git log -1 --oneline)"; klart ljud "Hospital Tycoon: 1 låt och 13 ljud är klara och committade (spel/audio, $(git log -1 --format=%h)). Kontroll: ${KONTROLL:-?}"; } \
  || { echo "$(date '+%F %T') hc_commit: commit misslyckades"; klart annat "Hospital Tycoon ljud är gjorda men commit misslyckades; se tools/ljud/ut/kedja.log."; }
