# AI-ljuden för Horse Stable: Pixel Ranch

All musik och alla effekter görs av vår lokala AI på grafikkortet: **ACE-Step v1 3.5B** för musiken och
**Stable Audio Open 1.0** för effekterna. Inget är köpt, stock eller från molnet. Modellerna körs direkt i Python
med venv:erna i `D:\GamesProjects\ai-ljud` (samma kedja som Dino Zoo Tycoon), inte genom ComfyUI.

| Del | Antal | Modell | Skript |
|---|---|---|---|
| Musik: `spel1`–`spel3` (lo-fi-marimba, en slinga per del av nivåerna), sömlösa slingor 60–90 s | 3 låtar × 2 tagningar | ACE-Step | `gen_hc_musik.py` |
| Effekter: klick, oppna, stang, nej, pling, hjarta, nys, ambulans, torka, bygg, mynt, kop, gava, niva | 14 ljud × 3 tagningar | Stable Audio Open | `gen_hc_sfx.py`, promptarna i `hc_promptar.py` |
| Val, trimning, nivå, kodning till `spel/audio/`, `manifest.json`, README, kontroll | – | ingen GPU | `hc_valj.py auto` |
| Commit av `spel/audio/` och notis till Carl i Tornet | – | – | `hc_commit.sh` |

Utdata: `spel/audio/music/<namn>.m4a` (stereo AAC 128 kbit/s), `spel/audio/sfx/<namn>.m4a` (mono AAC 96 kbit/s,
ungefär samma ljudstyrka), toppar högst −1 dBFS, och `spel/audio/manifest.json` (`{ "music": {...}, "sfx": {...} }`).

## Jobbet i GPU-kön

```
node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs lista --ko gpu      # var i kön jobbet står
type C:\GamesProjects\horse-stable-pixel-ranch\tools\ljud\ut\kedja.log  # vad kedjan gör
type C:\GamesProjects\horse-stable-pixel-ranch\tools\ljud\ut\vakt.log   # vakten, en rad var 5:e minut
```

`hc_start.cmd gpu:<nr>` väntar själv på sin tur (`jobb.mjs kor`), kör `hc_kedja.sh` (vakt var 5:e minut; står
loggen still i 15 min med grafikkortet under 5 % stoppas och körs vårt eget steg om), sedan `hc_valj.py auto` och
`hc_commit.sh`. Raden lämnar kön av sig själv när GPU-delen är klar.

## Köra om

```
node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs ny --ko gpu --session "horse-stable-pixel-ranch" --jobb "Hospital Tycoon-ljud" --tid "~45 min"
tools\ljud\hc_start.cmd gpu:<nr>          # färdiga filer i ut/ hoppas över
```

Ett enskilt ljud på nytt (bara när du står först i kön):
`cd D:\GamesProjects\ai-ljud && venv\Scripts\python.exe <repo>\tools\ljud\gen_hc_sfx.py nys --om --fran 4`,
sedan `venv-ace\Scripts\python.exe <repo>\tools\ljud\hc_valj.py auto` (eller `koda nys=2`).
