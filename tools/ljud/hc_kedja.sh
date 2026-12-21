#!/bin/bash
# Horse Stable: Pixel Ranch: musik -> ljud på grafikkortet, en sak åt gången. Kopia av dino-zoo-tycoon-1.1/tools/ljud/dz_kedja.sh.
# Startas av jobbsystemet (hc_start.cmd): jobb.mjs kor gpu:<nr> --utan-heavy -- bash hc_kedja.sh
# kor väntar på turen i KO.md; varje steg körs genom ai-ljud/santa_kor.py (minnesvakt + stoppvakt) och skripten tar
# heavy.lock per låt/ljud själva. Färdiga filer hoppas över, så kedjan kan startas om.
# Vakt (appstore.md, Carl 13 dec): var 5:e minut skrivs en rad i ut/vakt.log om jobbet rör sig (loggen, grafikkortet).
# Har stegets logg stått still i 15 min och grafikkortet är under 5 %: vårt eget steg stoppas och körs om.
# (ACE-Step och Stable Audio körs här direkt i Python, inte genom ComfyUI, så vakten tittar på loggen och kortet.)
set -u
MT=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)   # tools/ljud i repot (ut/ ignoreras av git)
AI=/d/GamesProjects/ai-ljud
cd $AI
export SANTA_LAS_I_SKRIPTET=1 PYTHONIOENCODING=utf-8 SANTA_MAX_GB=${SANTA_MAX_GB:-8} SANTA_MUSIK_VRAM=${SANTA_MUSIK_VRAM:-6.0}   # skrivbordet tar ~5,7 GB; Windows lånar RAM vid behov
mkdir -p $MT/ut
export MT_KO_NR=${MT_KO_NR:-${JOBB_KO_NR:-}}
TOT=14   # 1 låt + 13 ljud
framsteg() { [ -n "$MT_KO_NR" ] && venv/Scripts/python.exe /d/GamesProjects/_lock/framsteg.py gpu "$MT_KO_NR" "$1" $TOT ljud "$2" >/dev/null 2>&1; true; }

STEGLOGG=$MT/ut/vakt-steg
vakt() {
  while sleep 300; do
    logg=$(sed -n 1p $STEGLOGG 2>/dev/null); wp=$(sed -n 2p $STEGLOGG 2>/dev/null)
    [ -n "$logg" ] || continue
    ald=$(( $(date +%s) - $(stat -c %Y "$logg" 2>/dev/null || date +%s) ))
    gpu=$(nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader,nounits 2>/dev/null | head -1)
    util=${gpu%%,*}; util=${util// /}
    if [ $ald -gt 900 ] && [ "${util:-0}" -lt 5 ] && [ -n "$wp" ]; then
      echo "VAKT $(date +%H:%M): $(basename $logg) stilla i $ald s, grafikkort $gpu -> stoppar vårt steg (pid $wp), körs om"
      taskkill //F //T //PID "$wp" > /dev/null 2>&1
    else
      echo "VAKT $(date +%H:%M): ok, $(basename $logg) ändrad för $ald s sedan, grafikkort ${gpu:-?} (% , MiB)"
    fi
  done >> $MT/ut/vakt.log 2>&1
}
vakt & VAKT=$!
trap 'kill $VAKT 2>/dev/null' EXIT

steg() {   # steg <logg> <venv-python> <skript> [args]
  local logg=$1 rc pid; shift
  echo "$(date +%H:%M:%S) start $(basename $2) ${*:3} -> $logg"
  venv/Scripts/python.exe santa_kor.py "$@" > "$logg" 2>&1 &
  pid=$!
  printf '%s\n%s\n' "$logg" "$(cat /proc/$pid/winpid 2>/dev/null)" > $STEGLOGG
  wait $pid; rc=$?
  echo "$(date +%H:%M:%S) klar $(basename $2) rc=$rc"
  return $rc
}

N=0
for LAT in spel1 spel2 spel3; do   # en process per låt (KO.md tips 6); ett dödat försök körs om
  framsteg $N "ACE-Step: Hospital Tycoon musik $LAT"
  OK=""
  for FORSOK in 1 2 3 4; do
    steg $MT/ut/musik-$LAT-$FORSOK.log venv-ace/Scripts/python.exe $MT/gen_hc_musik.py $LAT && { OK=1; break; }
    sleep 10
  done
  [ -n "$OK" ] || { echo "MUSIK $LAT MISSLYCKADES, se $MT/ut/musik-$LAT-*.log"; exit 1; }
  N=$((N + 1))
done
framsteg 1 "Stable Audio: Hospital Tycoon ljud (16 st)"
OK=""
for FORSOK in 1 2 3; do
  steg $MT/ut/sfx-$FORSOK.log venv/Scripts/python.exe $MT/gen_hc_sfx.py && { OK=1; break; }
  sleep 10
done
[ -n "$OK" ] || { echo "LJUD MISSLYCKADES, se $MT/ut/sfx-*.log"; exit 1; }
framsteg $TOT "Hospital Tycoon: GPU-delen klar"
echo "$(date +%H:%M:%S) GPU-DELEN KLAR"
