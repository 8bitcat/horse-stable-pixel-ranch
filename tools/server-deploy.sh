#!/usr/bin/env bash
# Egna servern sedan 24 dec 2026 (samma container som mätningen). Raderna under exec är den gamla Cloudflare-vägen och körs inte.
exec node D:/GamesProjects/spelservrar/tools/deploy.mjs "$(cd "$(dirname "$0")/../server" && pwd -W)"
# Driftsätter Horse Stable: Pixel Ranch server (server/) på Cloudflare: Worker + Durable Object (Hub, larm varje timme)
# + egen domän pixelranch.8bitcat.io. Kör i Git Bash. (Kopierat från heroes-tycoon 2026-12-20.)
#   bash tools/server-deploy.sh            # ny kod
#   bash tools/server-deploy.sh --secrets  # första gången: APNS_KEY (Apples .p8) och TEST_NYCKEL (för server/test.mjs)
# Nycklarna läses bara här och skrivs aldrig ut.
set -euo pipefail
cd "$(dirname "$0")/../server"
export CLOUDFLARE_API_TOKEN="$(tr -d '\r\n ' < /c/Users/palss/.secrets/cloudflare-workers.txt)"
[ -d node_modules ] || npm install --no-audit --no-fund > /dev/null 2>&1
export CLOUDFLARE_ACCOUNT_ID="$(npx wrangler whoami 2>/dev/null | grep -oE '[0-9a-f]{32}' | head -1)"
npx wrangler deploy 2>&1 | grep -vE "^\s*$" | tail -8
if [ "${1:-}" = "--secrets" ]; then
  tr -d '\r' < /c/Users/palss/Downloads/AuthKey_LSUKCX663J.p8 | npx wrangler secret put APNS_KEY > /dev/null && echo "APNS_KEY satt"
  TESTFIL=/c/Users/palss/.secrets/pixelranch-test.txt
  [ -s "$TESTFIL" ] || node -e "process.stdout.write(require('crypto').randomBytes(24).toString('hex'))" > "$TESTFIL"
  tr -d '\r\n ' < "$TESTFIL" | npx wrangler secret put TEST_NYCKEL > /dev/null && echo "TEST_NYCKEL satt"
fi
echo "---"; curl -s https://pixelranch.8bitcat.io/ || true; echo
