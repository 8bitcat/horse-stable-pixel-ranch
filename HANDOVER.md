# Överlämning – Horse Stable: Pixel Ranch (23 dec 2026)

## Läget
- **1.0 är ute i App Store.** Självuppdateringen **1.0.1** (den omritade grafiken) är ute sedan 23 dec 08:33.
- **1.1 bygge 4** (det nya innehållet, ny ikon, nya bilder och texter) är inskickad 23 dec 11:22, inskick 5fdfa16d-89c1-41f4-a2f7-db00ee5cd852, AFTER_APPROVAL. TestFlight: IN_BETA_TESTING, Carl INSTALLED. 0 ljudfiler i ipa:n.
- Spelet har ingen Game Center, så inga sådana bilder ska bytas.
- Servern är driftsatt med `/morot` och `/spoke` (23 dec).
- Grenen `omritning` är pushad till `origin/master`.

## VÄNTAR PÅ CARL: AI-ljudet
- 3 låtar och 25 effekter ligger i `spel/audio` och är **inte godkända**. De har bara funnits i TestFlight 1.0 (3), aldrig hos spelarna.
- Spelet använder syntljuden. Dressyren är också avstängd (`DRESSYR = false`), eftersom den går i takt med tävlingslåten.
- När Carl har godkänt: checka in `spel/audio/GODKANT.md` (datum och hans ord), sätt `DRESSYR = true` och släpp i nästa appversion.

## Efter att 1.1 är godkänd
- p7 (PPO) och p8 (Vinterpaketet) står kvar som väntande i tornet.
- Självuppdateringar: `node tools/slapp.mjs 1.1.x "…"`. Släpp ingen medan 1.1 granskas, eftersom `NYTT = true` nu ligger i koden.

---
# Äldre överlämning (22 dec)

# Överlämning – Horse Stable: Pixel Ranch (22 dec 2026)

## Läget
- **1.0 bygge 2 ligger hos App Review** (inskick c1374945, AFTER_APPROVAL, alla 6 köpen i samma inskick).
  Bygge 1 (af78b37b) drogs tillbaka samma kväll. Det hade blandade pixelstorlekar, spökknappar bakom snabbraden och
  tryck som gick igenom knappraderna. Versionen stod därför en stund som DEVELOPER_REJECTED, men det var vårt eget
  val och inget avslag från Apple.
- TestFlight: **bygge 3 (omritningen) IN_BETA_TESTING, Carl INSTALLED** (kollat 22 dec 20:57). Bygge 3 är inte kopplat till inskicket.
- Butiksidan: 15 språk, 5 bilder per språk (6,9"). Granskningsfilmen ligger som bilaga
  (`tools/granskningsfilm.cjs`).
- Apprapporten: https://kingensdator.taildec823.ts.net/rapport/horse-stable-pixel-ranch/
- Stiljämförelsen: https://kingensdator.taildec823.ts.net/rapport/horse-stable-pixel-ranch-stil/
- Ljudet: 1.0 har syntljud. Den egna musiken (3 låtar) och 25 ljud ligger i `spel/audio` (e1e88a2) och kommer med i 1.0.1.

## Omritningen (22 dec) – grenen `omritning`
- Ligger i worktree `C:\GamesProjects\horse-stable-pixel-ranch-uppd`, pushad. Den innehåller **hela `uppd`** plus omritningen.
- sv, de och en-stor ger «inga fel» (94 skärmar per språk). Nya grafiken är lika snabb som den gamla (median 2,1 ms per bild).
- TestFlight: 1.0 bygge 3 (job-000439 klart). Klart-notisen är skickad och tornets omritning är avbockad. Kompismorötter och spökritt behöver servern, som inte är driftsatt än.
- Nya butiksbilder för 15 språk ligger i `app/store/skarmbilder/` i worktreen (utanför git). De laddas upp i nästa version.
- Före/efter: https://kingensdator.taildec823.ts.net/rapport/horse-stable-pixel-ranch-omritning/

## Carls 44 val ur rapporten (läge 22 dec)
- **42 av 44 är byggda** i worktree `C:\GamesProjects\horse-stable-pixel-ranch-uppd` (branch `uppd`, senaste 31162e4),
  med en commit per del och en rad per del i BESLUT.md. sv, de och en-stor ger «inga fel», och i18n-koll ger 0 fel i 13 språk.
  `master` är inmergad i `uppd` (musiken och serverfixen finns med).
- **p7** (produktsidan, PPO) och **p8** (Vinterpaketet, nytt köp) står som «väntar» i tornet. Båda görs när 1.0 är
  READY_FOR_SALE.
- **s7 (kompisar) behöver servern:** nya `/morot` och `/spoke` plus nya fält i `/vanner`. Ändringen är bakåtkompatibel
  och testad lokalt (`server/test.mjs` GODKÄNT), men inte driftsatt. Den skriver högst en rad per morot eller per
  förbättrad ritt.
- **s2 (Vinterveckan och Nyårscupen) gäller 27 dec–6 jan.** Den syns bara om 1.0.1 hinner ut innan dess, och stänger
  av sig själv 7 jan.

## Nästa steg
1. **Publicera ingen självuppdatering och merga inte `omritning` eller `uppd` medan 1.0 ligger hos App Review.**
2. När 1.0 står som **READY_FOR_SALE**, i den här ordningen:
   1. `git merge omritning` i master (den innehåller `uppd`) och kör `node spel/testa.cjs --lang sv --snabb` för att se «inga fel».
   2. Driftsätt servern: `cd server && npx wrangler deploy`. Kolla sedan att `/vanner` svarar.
   3. Kör `node tools/slapp.mjs 1.0.1 "<vad som är nytt>"` och skicka klart.mjs-notisen (`--typ slappt`).
   4. Skapa nästa appversion med den nya ikonen (nytt bygge ur master) och de nya butiksbilderna (`asc/asc-ny-version.mjs`, `asc-app.mjs bilder`), och skicka in den direkt.
   5. Bocka av p7 och p8 i App Store Connect.
3. **Avslag från Apple:** rätta på **master** (utan `omritning` och `uppd`), bygg nytt (BYGGKO, `ios-linux/bygg.sh ranch 1.0`) och
   skicka in igen med `node asc/asc-app.mjs bygge` och `skicka`. Annars hamnar 42 ogranskade ändringar i bygget.
4. Kör ingen vänteloop. Tornet meddelar Apples beslut.

## Öppna frågor (rekommenderat val står först, inget väntar på svar)
- Nattläget (a7): mellan 22 och 07 sover de vuxna hästarna i boxarna och hagen står tom. Behålls om Carl inte säger annat.
- Badet (s9) görs i boxen och inte i bassängen. Bassängen låses upp först på nivå 6.
- Ger en kompis morötter två dagar i rad innan mottagaren öppnar rutan räknas bara en (s7). Det håller nere skrivningarna.

## Bevis
- Commits per del: `git log master..uppd --oneline` (worktree `C:\GamesProjects\horse-stable-pixel-ranch-uppd`). Branchen
  `uppd` är också pushad till GitHub som säkerhetskopia.
- Skärmbilder: `spel/bilder/test/` i worktreen (sv-15 … sv-91 och motsvarande de-/enS-).
- Ett val per del står i BESLUT.md i `uppd`. Framsteg syns i tornet på `/jobb` (42/44, p7/p8 väntar).
- Servertest: `server/test.mjs` mot en lokal `wrangler dev --port 8841 --local` gav «SERVERTEST GODKÄNT».

## Inget pågår (22 dec 21:00)
Bygge 3 är klart och hanterat. Inga vakter, loopar eller köjobb körs. Koden för omritningen finns bara på grenen
`omritning` (worktreen), inte på `master`. Radera inte worktreen: butiksbilderna i `app/store/` ligger utanför git.
Väck sessionen när 1.0 är READY_FOR_SALE (punkt 2 ovan) eller vid ett avslag från Apple (punkt 3).

## Balansen (23 dec 2026, grenen `balans`)
- Alla siffror ligger i `spel/js/data.js`: `REGLER2` (mål för nya spelare), `FORB` (förbättringarna) och `FOL`.
- `S.regler` i sparfilen: 1 = gamla mål (alla som hade en rosett före uppdateringen), 2 = nya mål. Ändra aldrig en 1:a till en 2:a.
- Mätt och I BALANS. Ändras något i `spel/js` måste det mätas om: `node agent.mjs horsestablepixelranch --fron 3 --samtidigt 2`
  och `node krav.mjs horsestablepixelranch` i `C:\GamesProjects\balansagenten`.
- **Släpps som självuppdatering 1.1.1 först när appversion 1.1 är godkänd och ute.** Koden har `NYTT = true`.
