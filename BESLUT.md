# BESLUT – Horse Stable: Pixel Ranch

Rekommenderade val som togs utan att fråga (startsignal från Kontrolltornet 2026-12-21).

| Datum | Beslut | Varför |
|---|---|---|
| 2026-12-21 | Namnet är reserverat: App ID 3GL7T4PM3S, bundle `io.eightbitcat.horsestablepixelranch`, Apple ID 6850370923 | ny-app.mjs utan Codemagic |
| 2026-12-21 | Byggkedjan (ios-linux, asc, server, app/build.mjs) och de allmänna modulerna (stats8, flerspel8, i18n, kit, ljud, plattform, ui, vanner) är kopierade från Hospital Tycoon. Själva spelet (spel.js, menyer.js, data.js, grafik.js) är nyskrivet | Beprövad kedja. Spelet och grafiken är egna, så det blir inte en kopia (4.3) |
| 2026-12-21 | Hospitals figur.js togs bort | Den ritar sjukhusfigurer och används inte |
| 2026-12-21 | Egen server pixelranch.8bitcat.io (Cloudflare Worker) för push och kompisar | Samma upplägg som de andra spelen |
| 2026-12-21 | Prisstegen ändrades mot betalplanen: Mästargården $19.99 (199 kr) med 30 000 mynt, Saga, garderoben och 2 boxar. Morotspåsen $0.99 lades till | G3 kräver ett köp ≤ $0.99 och ett ≥ $19.99. Betalplanens 99 kr för Mästargården når inte upp |
| 2026-12-21 | Övriga köp: Ryttarpaket $1.99, Höskulle $2.99, Saga $3.99, Tävlingsgarderob $4.99 | Närmaste prisnivå till betalplanens kronor |
| 2026-12-21 | Saga (silverblack fjordhäst) finns bara som köp. Fjordhästar i andra färger kostar mynt från nivå 2 | Köpet ska vara unikt men inte låsa rasen |
| 2026-12-21 | Guiden har 6 steg: öppna boxen, hö, morot, borsta, träna (hoppa), hämta gåvan. Varje steg kräver tryck på det utpekade | Grundregel 1c |
| 2026-12-21 | Snabbraden (Gåva, Uppdrag, Pälsbok, Kompisar, Erbjudande/Helgcup) ligger under målraden i stället för som sidknappar | Sidknappar skymde stallets boxar |
| 2026-12-21 | Startpaketet (Ryttarpaket) visas tidigast i pass 3 och bara efter första rosetten, i 72 timmar | Konceptet och K23 |
| 2026-12-21 | Inga köpknappar under första passet | K23 |
| 2026-12-21 | Tre låtar (stall, bana, tävling) och 25 ljud görs i GPU-kön (jobb gpu:97). Syntljud är reserv tills filerna finns | KO.md |
| 2026-12-21 | All grafik ritas i kod i Drömgården-stilen (kit.js, 2×2) av en Fable-agent mot kontraktet spel/GRAFIK.md | Carl: «gör det i drömgården stil» |
| 2026-12-21 | 15 språk: en och sv i koden, 13 i js/i18n/*.js | Grundregel 0 |
| 2026-12-21 | Kategori Games › Simulation, sekundär Family. Ålder 4+. Inte Kids-kategorin | Konceptet |
