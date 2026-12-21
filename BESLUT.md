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
| 2026-12-21 | `nastaNiva(true)` tvingar nästa nivå, bara för test och butiksbilder | Bilderna ska visa en gård på nivå 6 utan att spela i timmar |
| 2026-12-21 | Guiden saktar ner banan vid avsprånget och väntar på trycket | Första hoppet ska lyckas, så spelaren förstår «tryck i rätt stund» |
| 2026-12-21 | 4.3-kollen (likhetskoll.py): högst 25 % mot Hospital Tycoon, 0–5 % mot alla andra spel | Under gränsen 30 % |
| 2026-12-21 | Ljudet väntar inte på bygget. Hinner gpu:97 inte bli klart får 1.0 syntljud, och musiken och ljuden kommer som självuppdatering | Samma val som Hospital Tycoon. ljud.js spelar syntljud för varje fil som saknas |
| 2026-12-21 | Granskningsfilm 143 s (tools/granskningsfilm.cjs): guiden, en tävling, gården, butiken utan köp, gåvan, uppdragen, pälsboken, kompisarna och menyn | Nya appar behöver en skärminspelning (2.1) |
| 2026-12-21 | Apprapporten för 1.0 (UX, Spelmoment, Animationer, Utbyggnad, Försäljning): https://kingensdator.taildec823.ts.net/rapport/horse-stable-pixel-ranch/. 44 förslag, 41 som ren självuppdatering. Ingen kod ändrad | Första rapporten efter 1.0 i TestFlight (rules/rapport.md) |
| 2026-12-21 | u1/m11/a6: ett tryck i hagen går till den häst vars mitt är närmast fingret. Hästarna håller avstånd (ellips 54×26 punkter): två som kommer för nära glider isär, den som går viker mest, och den som är på väg mot en upptagen plats väljer en ny | Hästarna klumpade ihop sig och gick igenom varandra, och det var svårt att träffa rätt häst |
| 2026-12-21 | u2/m5/a5: kameran på banan är närmare. Ryttaren och hindren är nyritade i dubbel storlek (samma 2×2-bildpunkter, s=2 i hastRit), och banan rullar 1,6 gånger fortare på skärmen, så tidsfönstren är oförändrade. Avsprånget visas med en grön pil som lyser när det är dags att hoppa. Hopptexten syns de fem första loppen och kommer tillbaka efter två rivningar i rad | Hästen var liten på banan och avsprångsmarkeringen syntes dåligt |
| 2026-12-21 | u3/m8: efter en vinst (plats 1–3) är «Tillbaka till gården» den gula huvudknappen och «Rid igen» (eller «Nästa klass») den vita. Rutan visar med en grön bock de nivåmål som loppet klarade, brutna på ord så att inget klipps. Efter en förlust är det som förut | Efter första rosetten sa spelet «Försök igen», fast nivån och gåvan väntade på gården |
| 2026-12-21 | u4: listraderna (`rad()` i menyer.js) bryter rubrik och underrad på ord, högst två rader var, och raden blir högre när det behövs. Ett tal stannar hos ordet före («Gehorsam 2»). Hästkortet i Tävla, stjärnorna i Hästar och Vilken häst?, butikens fottext och lapparna bryts också. «Rid 1 tävling», «Träna en gång», «Sköt om en häst en gång» och «1 rosett» i singular. «Klä upp»-knappen tappar ikonen när ordet är långt («Schmücken»). Helgcupens rosett ligger inte längre över texten. Kontrollerat på sv, de och en | Texter klipptes med «…» på svenska och ännu mer på tyska och engelska |
| 2026-12-21 | u5/m13/p3: bristrutan heter «För lite mynt» och säger vad det gäller («Arab kostar 3 200. Du har 1 940 och behöver 1 260 till»). Från andra passet visas det minsta paketet som räcker först: Morotspåsen när 1 500 mynt räcker, annars Höskullen, och Mästargården som andra val när det fattas mer än 5 000. Under paketen: «Eller tjäna mynt» med Tävla och Träna. `erbjudande_visat` skickas när rutan visar ett paket, inte vid köptrycket. Inga priser eller produkt-id ändrade | Rutan erbjöd alltid Höskullen ($2.99), även när Morotspåsen ($0.99) räckte |
| 2026-12-21 | u6/m2/a2/m12/p2: höhäcken står nu på golvet där mulen hamnar när hästen äter (ny lådkrubba `G.hohack`, 28×18, på samma 2×2-pixlar), så hästen äter ur den. När morötterna är slut visas från andra passet en liten ruta «Slut på morötter i dag · Tre nya kommer i morgon» med Morotspåsen ($0.99, +10); i första passet är det lappen som förut. En hand på halsen visar att man kan klappa hästen, tills man har klappat tre gånger (`S.klappat`) | Hästen åt nere till vänster medan häcken satt uppe till höger, lappen om morötterna klipptes, och inget visade att man kan klappa |
| 2026-12-21 | m6/a3: mynten i resultatrutan flyger från stjärnorna (träning) eller rosetten (tävling) till räknaren i rutan, som räknar upp från +0 när de landar. Boxen har en egen mynträknare på väggen till höger, dit skötselns mynt flyger. Utan synlig räknare (banan) flyger inga mynt till skylten på gården längre (`T.myntMal` sätts av den räknare som ritas). När hästen är trött heter huvudknappen «Tillbaka till Kanel» i stället för «Sköt om Kanel» | Mynten flög till en räknare som inte syntes, och knappen sa inte vart den ledde |
| 2026-12-21 | m9: rutan «Nivå X!» visar under det nya på gården «Målen till nästa nivå» med de tre målen (stjärna + text, bryts på ord). Rutans höjd följer innehållet. På sista nivån visas inga mål | Rutan hade en tom yta, och spelaren fick leta upp målen själv |
| 2026-12-21 | m14/p4: Ryttarpaketet säger «Grattis till rosetten!» (inte «första», eftersom erbjudandet kommer från pass 3) och ger ett guldschabrak i stället för det röda. Guldet är en ny färg, Rosettguld (`rosettguld`, `las: 'paket'`), som bara finns i paketet: Tävlingsgarderoben och Mästargården ger den inte, och garderoben visar den först när man har den, så «12 färger» stämmer fortfarande. Den som redan köpt paketet får färgen när spelet startar. Ny ikon `schabrak_guld` i erbjudandet (förut en blå garderob). Samma pris och produkt-id. **Kvar:** köpets beskrivning i App Store Connect, om den nämner det röda schabraket, är inte ändrad | Det röda schabraket var värdelöst (rött är gratis från start) och texten stämde inte |

## 21 dec – kontrollen K1–K27 före första inskicket
Provkört i Playwright vid 390×844 (sv, en, de) och 430×932 (fi), som ny spelare, med notch och hemlinje (`?notch=1`). testa.cjs ger «inga fel».
- **K1** Alla tryckytor är minst 44×44 pt (`kn()` i ui.js gör små ytor större). ✕ är 44 pt. **K2** HUD, snabbraden och bottenlisten ligger innanför notch och hemlinje.
  **K3** Snabbraden och bottenlisten har ord under ikonerna (Gåva, Uppdrag, Pälsbok, Kompisar, Lektioner; Hästar, Träna, Tävla, Bygg, Butik).
  **K4** i18n-koll ger 0 fel på 13 språk. Tecken som Pixelify Sans saknar (☰ ✓ ★ ▼) är ritade ikoner.
- **K5** Guidebubblan läggs bort från målet. Lappar ligger ovanför snabbraden på gården, ovanför verktygen i boxen och längst ner när en ruta är öppen.
  **K6** Långa listor tonas ut nedtill med en ritad pil och «N till». **K7** ✕ uppe till höger, «Hoppa över» i bubblans hörn.
- **K8** Banan har en pausknapp (Paus: fortsätt, ge upp). Gården har Meny med musik, ljud, notiser, språk, guiden, mål, kompisar, Fler spel, dela, betyg, återställ köp, integritet och support.
- **K9** Rutor som öppnas av sig själva (notisfrågan, erbjudandet, ny nivå, föl fött) öppnas bara när ingen annan ruta är öppen och aldrig under guiden.
  **K10** Målraden visar nästa mål med siffror, till exempel «Ett föl föds 0/1».
- **K11** Låsta byggen och hästar säger «Öppnar på nivå N». **K12** Byggen och boxar köps direkt från byggmenyn.
- **K13** Första passet (390×844): guiden startar direkt, första hö och morot ger reaktion inom ~5 s, första hoppet sker efter ~15 s och guiden är klar på ~23 s. Ingen väntan längre än ~2 s.
- **K14** Guiden går igenom boxen (hö, morot, borsta), första hoppbanan och slutar med att spelaren hämtar dagens gåva. **K15** Steg som pekar på något har ingen Nästa-knapp. Ett fel tryck ignoreras och målet skakar.
- **K16** Rutor glider upp och tonas in. **K17** Mynt och rosetter flyger i en båge till räknaren, som studsar. **K18** En ny nivå ger konfetti, ljud och nivårutan. Ett nytt bygge står med byggställning tills det är klart.
- **K19** Hästarna går omkring i hagen med gångcykel och riktning, och i banan galopperar, hoppar och landar hästen. **K20** Fel tryck ger nej-ljud och skakning. En rivning skakar skärmen.
- **K21** Händelserna `guide_steg_N`, `butik_oppnad` (med flik), `erbjudande_visat`, `kop_start`, `kop`, `kop_avbrutet`, `kop_fel` och `pengar_racker_inte` skickas.
- **K22** «För lite mynt» öppnar en ruta med det som saknas och gratisvägen. Rutan visas en gång per pass och aldrig i guiden. **K23** Ingen köpknapp under första passet. Startpaketet visas tidigast i pass 3 och efter första rosetten, och Butik har en prick medan det gäller.
- **K24** Butiken visar erbjudandet överst. Alla köp och Återställ köp syns utan att man rullar, vid 390×844.
- **K25** Prickar på Gåva, Uppdrag, Pälsbok, Bygg, Tävla (helgcupen) och Butik. **K26** Notisfrågan är spelets egen ruta efter guiden. **K27** Varje App Store-bild har en rubrik på bildens språk, och bild 1 visar gården med stallet och hästar i hagen.
- **Tre regler:** statistik (stats8), betygsfrågan (Apples ruta i glada ögonblick: rosett, tre stjärnor, ny nivå, vuxet föl; tidigast efter 3 glada ögonblick eller 3 speldagar och högst var 120:e dag) och Fler spel (flerspel8 i Menyn) finns.
| 2026-12-21 | Namnet under ikonen är «Horse Stable», startskärmen är gräsgrön (#7fae4e) | Hela namnet kapas på hemskärmen |
| 2026-12-21 | app/ios (Capacitor-projektet) kopierades från Hospital: bundle-id, ikon, startbild och push-servern bytta | bygg.sh behöver entitlements (push) och Assets.xcassets |
| 2026-12-21 | App Store-bilderna bara i 6,9" (5 per språk). Granskningsfilmen ligger som bilaga i App Review | Apple kräver inte 6,5" när 6,9" finns |
| 2026-12-21 | 1.0 (1) inskickad till App Review (af78b37b) med alla 6 köpen, AFTER_APPROVAL | Bygget VALID, inskickskoll 0 fel, 4.3-kollen ok |
| 2026-12-21 | Inskicket af78b37b drogs tillbaka. Fyra ställen ritade ikoner i skala 1 eller 3–4 (egenskaper, pälsbokens stjärnor, resultatets stjärnor och rosett, startpaketet). Nu finns 9×9-miniikoner och allt ritas ×2. Butiksbilderna görs om och 1.0 bygge 2 skickas in | Carl: «är det gjort i drömgården stil?» Blandade pixelstorlekar är det första Carl underkänner |
