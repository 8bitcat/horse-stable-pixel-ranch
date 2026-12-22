# Överlämning – Horse Stable: Pixel Ranch (21 dec 2026, kväll)

## Läget
- **1.0 bygge 2 ligger hos App Review** (inskick c1374945, AFTER_APPROVAL, alla 6 köpen i samma inskick).
  Bygge 1 (af78b37b) drogs tillbaka samma kväll. Det hade blandade pixelstorlekar, spökknappar bakom snabbraden och
  tryck som gick igenom knappraderna. Versionen stod därför en stund som DEVELOPER_REJECTED, men det var vårt eget
  val och inget avslag från Apple.
- TestFlight: bygge 2 IN_BETA_TESTING, Carl INSTALLED.
- Butiksidan: 15 språk, 5 bilder per språk (6,9"). Granskningsfilmen ligger som bilaga
  (`tools/granskningsfilm.cjs`).
- Apprapporten: https://kingensdator.taildec823.ts.net/rapport/horse-stable-pixel-ranch/
- Stiljämförelsen: https://kingensdator.taildec823.ts.net/rapport/horse-stable-pixel-ranch-stil/
- Ljudet: 1.0 har syntljud. GPU-jobbet gpu:97 (job-000367, `tools/ljud/`) gör 3 låtar och 25 ljud, och
  `hs_commit.sh` committar `spel/audio` när det är klart.

## Carls 44 val ur rapporten
- Byggs i worktree `C:\GamesProjects\horse-stable-pixel-ranch-uppd` (branch `uppd`).
- Omgång 1 (u, m, p) pågår med en agent. a4 och huvuddelen av u1 ingår redan i bygge 2.
- Framsteg: `node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport horse-stable-pixel-ranch --klar <id>`.
- Omgång 2: animationerna a1, a7, a8, a9, a10, a11.
- Omgång 3: utbyggnaderna s1, s2, s3, s4, s5, s7 (+ servern), s8 (väntar på musiken) och s9.
- p7 (produktsidan, PPO-test) görs i App Store Connect när det finns två veckors siffror: `--vantar p7`.
- p8 (Vinterpaketet) är ett nytt köp och kräver en ny appversion.

## Nästa steg
1. **Publicera ingen självuppdatering medan 1.0 ligger hos App Review.**
2. Bygg klart omgångarna i worktreen. Kör `node spel/testa.cjs --lang sv|de|en --snabb` (alla ska ge «inga fel»)
   och i18n-koll med 0 fel. Granska bilderna och merga `uppd` till `master` del för del.
3. När 1.0 står som **READY_FOR_SALE**: `node tools/slapp.mjs 1.0.1 "<vad som är nytt>"` (tar med `spel/audio` om
   ljudet är klart). Skicka sedan klart.mjs-notisen (`--typ slappt`).
4. Avslag från Apple: läs beskedet, rätta, bygg nytt (BYGGKO, `ios-linux/bygg.sh ranch 1.0`) och skicka in igen
   med `node asc/asc-app.mjs bygge` + `skicka`.
5. Kör ingen vänteloop. Tornet meddelar Apples beslut.
