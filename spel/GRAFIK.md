# Grafiken i Horse Stable: Pixel Ranch – kontraktet mellan grafik.js och spel.js

Stilen är **Drömgården-stilen** (Carl 2026-12-21: «gör det i drömgården stil»). Läs först
`C:\Users\palss\.claude\rules\pixelstil.md` och `D:\GamesProjects\grafikstilar\dromgarden\README.md`, och titta på
bilderna i `D:\GamesProjects\grafikstilar\dromgarden\bilder\` (1-oversikt, 4-djur, 6-byggnader, 7-mark, 8-ui).
Förlagor i kod: `D:\GamesProjects\dromgarden-app\src\djur.js` (ko, får: kroppsform, ben, gång), `ark\byggnader.js`
(ladugården: röda brädor och vita knutar), `ark\natur.js` (staket), `ark\mark.js` (gräs, stig), `ark\ui.js` (pergament,
band, knappar, ikoner). Kopiera ritfunktionerna, inte motorlayouten.

Allt ritas i kod med `window.ARK` (`js/kit.js`: `ARK.Pix`, `ARK.PAL`, `P.kontur()`, `P.skugga()`, `ARK.hash`, `ARK.rng`).
**1 bildpunkt (bp) = 2×2 CSS-pixlar överallt.** En ruta = 16 bp = 32 CSS-px. Inga gradienter, ingen utjämning, ingen
text i grafiken, sel-out-kontur (aldrig svart), varma skuggor `rgba(30,26,20,.26)`, gräddvitt `#fff8ec`, ljus uppifrån
vänster, markskugga under allt som står på marken.

Konceptets palett: `#2a1c1e` (kontur), `#9a6a3e` (trä/läder), `#fff3dc` (grädde), `#7fae4e` (gräs), `#d9684a` (stallets röda).
Innehållets id:n (raser, pälsar, hinder, byggnader, färger) står i `js/data.js`.

**Det viktigaste är hästarna** (KONCEPT.md, risk 3: «hästar i pixelstil måste se söta och riktiga ut»): mjuka
rundade former, tydlig man och svans som rör sig, stort mörkt öga med vit glimt, mule i ljusare ton med näsborre,
öron som vippar, ben med hovar. Varje pälsfärg ska kännas igen direkt. Rasdragen syns: ponny och fjord kortare och
knubbigare med kortare ben (fjorden med stående, tvåfärgad man och mörk ål längs ryggen), arab med ädelt huvud och
högburen svans, kallblod tungt med hovskägg (fluffigt hår vid hovarna), varmblod högt och elegant. Föl: kort kropp,
långa ben, stort huvud, borstig kort man, ingen sadel.

## Pälsfärgerna (`o.pals`)

| id | kropp | man/svans | ben/mule | kännetecken |
|---|---|---|---|---|
| `fux` | rödbrun `#c8703a`-ramp | samma, lite ljusare | samma | bläs (vit strimma) i pannan |
| `brun` | mörkt rödbrun | svart | svarta strumpor, svart mule-kant | |
| `svart` | mycket mörk brunsvart (aldrig ren svart, glans i blåbrunt) | svart | | stjärna i pannan |
| `skimmel` | ljusgrå med vita prickar (apelkast) | ljusgrå/vit | mörkgrå mule | |
| `palomino` | guldgul | gräddvit | | |
| `black` | sandbeige (fjordens black) | gräddvit med mörk mittrand | mörka ben nertill | mörk ål längs ryggen |
| `isabell` | gräddvit/ljust beige | gräddvit | rosa mule | blå-gråa ögon räcker inte i pixel: ljusare iris |
| `skack` | vit med stora bruna fläckar | brun och vit | | |
| `tigrerad` | vit med små mörka prickar | mörkgrå | mörka prickar på benen | |
| `rodskimmel` | rödbrun blandad med vita pixlar | rödbrun | rödbrun | |
| `saga` | silvergrå-beige (silverblack) | silvervit med mörk mittrand | mörka ben | mörk ål, en liten glittrig glimt i manen |

## Modulen `js/grafik.js` (ES-modul, `import * as G from './grafik.js'`)

Alla funktioner som ger en bild returnerar en **cachad canvas i bildpunkter** (1:1). Spelet ritar den ×2 med
`imageSmoothingEnabled = false`. Cacha på alla argument (en `Map` med nyckeln `JSON.stringify(args)`).

### Hästen

`o = { ras, pals, fol, anim, fi, schabrak, flator, lindor, hjalm, ryttare, sadel }`
- `ras`: `ponny | fjord | arab | kallblod | varmblod`. `pals`: se tabellen. `fol`: true = föl (ignorerar utrustning).
- `schabrak`, `flator`, `lindor`, `hjalm`: hex-färg eller null (färgerna i `data.js` FARGER). `sadel`: true = sadel
  (brunt läder) ovanpå schabraket. `ryttare`: true = ryttaren sitter på (hjälm i `hjalm`-färgen, mörkblå jacka,
  beige ridbyxor, bruna stövlar, hud ton 1, kort hästsvans under hjälmen).
- Hästen tittar åt **höger**. Spelet speglar själv för vänster.

| Funktion | Vad |
|---|---|
| `G.hast(o)` | hästen i hagen/på gården, sedd från sidan: häst ca 34×28 bp, ponny/fjord ca 30×24, föl ca 22×20. `anim`: `'idle'` (fi 0–3: andas, blinkar på fi 3, svansen svänger), `'walk'` (fi 0–3), `'graze'` (fi 0–1: huvudet nere i gräset, mumsar), `'happy'` (fi 0–3: litet bocksprång), `'trot'` (fi 0–3, föl som skuttar). Markskugga under. Alla hästar i samma canvasstorlek per storlek, fötterna på nedersta raden. |
| `G.hastHuvud(o)` | huvud och hals som sticker ut över boxdörren, ca 22×22 bp, tittar snett framåt mot betraktaren. `anim`: `'idle'` (fi 0–3: öronen vippar, blink), `'gnagg'` (fi 0–1: munnen öppen, huvudet upp), `'sover'` (ögonen stängda). Halsen slutar rakt nedtill (dörren skymmer). |
| `G.hastStor(o)` | närbilden i boxen vid skötseln: 88×64 bp, hästen från sidan, mycket detaljer (men samma pixelstorlek). `anim`: `'idle'` (fi 0–3), `'ater'` (fi 0–3: äter ur krubban som står till höger, huvudet sänkt mot den), `'tugg'` (fi 0–3: tuggar morot, huvudet uppe), `'glad'` (fi 0–3: nickar, öronen framåt). Extra i `o`: `smuts` = array med 8 booleans (lerfläckar på pälsen, synliga när true), `glans` = 0–1 (vita glanspixlar på pälsen när ryktad). Ingen markskugga (hästen står på halmen; rita en egen svag skugga). |
| `G.STOR` | `{ mun: [x, y], smuts: [[x, y] × 8], kropp: [x0, y0, x1, y1] }` i bp i `hastStor`-canvasen (häst, inte ponny – ponny/fjord ritas i samma canvas men lite mindre, så koordinaterna ska fungera för båda: lägg smutsfläckarna mitt på bålen och bogen). |
| `G.ryttareHast(o)` | ryttaren på hästen i hinderbanan, från sidan: ca 48×44 bp (ponny lite mindre i samma canvas), tittar åt höger. `anim`: `'galopp'` (fi 0–5, tydlig galopp: frambenen ut, bakbenen in, man och svans fladdrar, ryttaren guppar 1 bp), `'hopp'` (fi 0: avsprång, frambenen upp; fi 1: i luften, alla ben indragna; fi 2: landning, frambenen ner), `'skritt'` (fi 0–3), `'glad'` (fi 0–3: hästen stegrar sig lite, ryttaren lyfter handen). Utrustningen syns: schabrak, sadel, lindor, flätor, hjälm. Markskugga ritas inte (banan ritar skuggan själv, se `G.skuggaHast(b)`). |
| `G.skuggaHast(b)` | platt ellipsskugga b bp bred, 4 bp hög |
| `G.portratt(o)` | 24×24 porträtt till listor: huvud och hals snett framifrån på en rund pergamentbricka. `o.okand` = siluett i mörkt pergament (okänd färg i pälsboken). |

### Gården

| Funktion | Vad |
|---|---|
| `G.gras(x, y)` | 16×16 gräsruta, 4 varianter via `ARK.hash(x, y)`, blomprickar, inga konturer, sömlös |
| `G.grus(x, y, k)` | 16×16 grusstig. `k` = bitmask för grannar som också är grus (1 upp, 2 höger, 4 ner, 8 vänster): mörkare kant mot gräset där grannen inte är grus |
| `G.sand(x, y)` | 16×16 ridbanans sand (ljus sand med hovspår) |
| `G.stall(kol, niva)` | stallbyggnaden sedd snett framifrån-ovanifrån: canvas `(kol*40+16) × 84`. Rött trästall (`#d9684a`-ramp, brädor med fogar), vita knutar och vita dörrkarmar, tak i mörkare rött/brunt tegel som syns ovanifrån (24 bp), en höglucka med hö i gaveln mitt på. Box `i` (0 … kol−1) har en öppning 30×30 bp med vänstra kanten på x = `12 + i*40`, överkanten y = 44. Öppningen är mörk (stallets inre). Lägre nivåer (niva 0–3) lite slitnare, högre (7–9) med blomlådor, lykta och väderflöjel med häst. |
| `G.boxDorr(lage)` | nedre halvdörren 30×14 bp som ritas över öppningens nedre del (x som öppningen, y = 44+16): trä med kryssregel i vitt. `lage`: `'stangd'` (hel dörr upp till toppen, 30×30, med hästsko), `'oppen'` (bara halvdörren), `'tom'` (halvdörren och en höhög innanför), `'las'` (hel dörr, grå, hänglås). |
| `G.namnskylt(farg)` | liten skylt 18×6 bp ovanför boxen (spelet skriver namnet med text bredvid, inte i bilden) |
| `G.godselHog(v)` | liten gödselhög 8×5 bp (v 0–2) som ligger vid boxdörren när det behöver mockas |
| `G.hage(b, h)` | trästaket runt en hage, b×h bp: stolpar var 16:e bp, två slanor, grind mitt på nederkanten (öppning 24 bp). Insidan genomskinlig (gräset ritas under). Den främre slanan ritas i `G.hageFram(b)` (b × 12 bp) efter hästarna. |
| `G.vattenkar()` | vattenkar i hagen 20×12 |
| `G.hobal(v)` | rund höbal 16×14 (v 0–1) |
| `G.trad(v)`, `G.buske(v)`, `G.blommor(v)` | träd ca 28×36 (v 0–2: lövträd, björk, äppelträd), buske 16×12, blomtuva 10×6 |
| `G.banaMini()` | träningsbanan på gården: sandoval 112×56 bp med ett vitt staket runt och tre små hinder (rött-vitt, blått-vitt, blomlåda). Ingången nederst mitt. |
| `G.byggnad(id, fi)` | byggnaderna i `data.js` BYGG, var och en ca 64–80 bp bred och 52–64 hög, fötterna på nedersta raden: `sadel` (litet trähus med sadlar på väggen genom fönstret, hästsko över dörren), `bete` (en stor hage-yta med höhäck och klöver, 96×48), `ridhus` (långt hus med ljust tak och höga fönster, 96×60), `folstall` (litet rött stall med hjärta på dörren och ett föl-huvud i fönstret), `bassang` (blå bassäng med ramp och stänk, fi 0–3 vågor), `arena` (läktare med publik i färger, flaggor som fladdrar fi 0–3, 96×64). Markskugga. |
| `G.BYGGSTORLEK` | `{ id: [b, h] }` i bp för varje byggnad |
| `G.byggplats(b, h, fi)` | byggställning, brädstapel, avspärrning, dammoln (fi 0–3), b×h bp |
| `G.tomt(b, h, last)` | tom tomt: upptrampad jord med en liten träskylt i mitten (last = grå med hänglås) |
| `G.hastskoSkylt()` | träskylt 24×18 med hästsko (gårdens namnskylt vid grinden) |

### Skötseln (boxen inifrån)

| Funktion | Vad |
|---|---|
| `G.boxInne(b, h)` | boxen inifrån, b×h bp (b ≈ 195, h ≈ 150): träväggar med brädor, ett litet fönster med ljus, halmgolv (gula strån, varmt), skugga i hörnen |
| `G.krubba(fylld)` | höhäck/krubba 30×22 på väggen, med hö när fylld |
| `G.hink(fylld)` | vattenhink 14×14 (blå glimt när fylld) |
| `G.godsel(v)` | gödselhög på halmen 12×8 (v 0–2) |
| `G.skottkarra(n)` | skottkärra 26×18, n 0–3 högar i den |
| `G.verktyg(id)` | verktygen stora i handen 20×20: `ho` (en näve hö), `morot`, `vatten` (hink), `borste` (ryktborste), `grep` (gödselgrep) |
| `G.glans(fi)` | glittrande stjärnkors 7×7 (fi 0–3) |
| `G.smutsFlack(v)` | lerfläck 8×6 (v 0–2) – används om spelet vill rita fläckarna själv |

### Hinderbanan (träning och tävling)

| Funktion | Vad |
|---|---|
| `G.himmel(tema)` | 1×160 bp himmelsremsa (ljusblå, varm), `tema` `'tran'` (träning) eller `'tav'` (tävling) eller `'helg'` (gyllene eftermiddag) |
| `G.bakgrund(lager, tema)` | sömlöst upprepbara remsor 256 bp breda: lager 0 = avlägsna kullar (64 hög), 1 = träd och buskar (56), 2 = staket/läktare (`tav`: läktare med publik och flaggor, 40 hög) |
| `G.banmark(x)` | 16×28 bp markremsa: grässkarv upptill, sedan sandbanan (x = index för variation) |
| `G.hinder(id, farg, hojd)` | hinder ur `data.js` HINDER, `farg` = hex för bommarnas färg (vit varvat med färgen), `hojd` 0–5 (klassens höjd: 0 = 40 cm, 5 = 140 cm: bommarna högre upp, fler bommar). Fötterna på nedersta raden. Markskugga. |
| `G.hinderRiven(id, farg, hojd, fi)` | samma hinder efter en rivning: översta bommen faller och studsar (fi 0–3, fi 3 = ligger på marken) |
| `G.avsprang()` | 12×4 bp markering på marken före hindret (grön pil/streck i gräddvitt) – där man ska hoppa |
| `G.malflagga(fi)` | målet: två stolpar med en banderoll och vimpel som fladdrar (fi 0–3), 24×40 |
| `G.publik(fi)` | en remsa publik 64×20 som jublar (fi 0–1 händerna upp) |
| `G.dammpuff(fi)` | 12×8 dammoln vid hovarna (fi 0–3) |

### Gränssnittet (Drömgårdens pergament och trä)

| Funktion | Vad |
|---|---|
| `G.panel(w, h, typ)` | ruta w×h bp (9-delad): `'papper'` (pergament `#fff4dc` med mörkbrun kant, ljus överkant, hörnprydnader), `'tra'` (träskylt i trä-rampen med spik i hörnen), `'mork'` (mörk liten lapp för toasts), `'gron'` (grönt band för målraden) |
| `G.rundKnapp(d, farg, nere)` | rund knapp diameter d bp med «läpp» (mörkare underkant 2 rader) som försvinner när `nere`. farg `'rod' 'gron' 'gul' 'bla' 'gra' 'vit' 'brun'` |
| `G.knapp(w, h, farg, nere)` | rundad rektangulär knapp med läpp, samma färger |
| `G.flik(w, h, aktiv)` | flik |
| `G.prick()` | 7×7 röd prick |
| `G.matare(g, x, y, w, h, andel, farg)` | ritar en mätare direkt i CSS-px (w, h jämna CSS-px): mörk ram, fyllning i `'rod' 'gron' 'gul' 'bla' 'brun'` med ljus överkant |
| `G.bricka(w, h)` | bottenlisten där navknapparna ligger: mörkt trä med en ljusare list upptill, w×h bp |
| `G.skylt(w, h)` | HUD:en överst: en bred träskylt med två krokar upptill, w×h bp |
| `G.ikon(namn)` | 16×16 ikon med sel-out. Namn: `mynt rosett stjarna hjarta meny stang ok las gava uppdrag bok kompisar butik bygg hastar trana tavla klocka ljud musik notis sprak guide fler dela betyg aterstall info plus pil morot ho vatten borste grep fol helg lektion pals fart hopp lydnad hastsko garderob box skjut` (skjut = spola fram), samt `kop_mastargard kop_saga kop_garderob kop_ryttarpaket kop_hoskulle kop_morotspase` |
| `G.rosett(typ)` | rosett 14×22 bp: `'bla' 'rod' 'gul' 'regnbage'` (rund kokard med två band) |
| `G.bubbla(namn)` | pratbubbla 18×18 (gräddvit, spets nertill) med bild 10×10: `ho morot vatten borste grep hjarta zzz utrop las not` |
| `G.hand(fi)` | 16×16 pekande hand (fi 0–1 trycker) |
| `G.konfetti(i)` | 3×3 konfettibit, 6 färger |
| `G.smaMynt(fi)` | 7×7 snurrande mynt (fi 0–3) |
| `G.hjartaLiten()` | 7×7 hjärta |
| `G.puff(fi)` | 24×16 dammoln när något blir klart (fi 0–3) |
| `G.ryttarePortratt(hjalm)` | 24×24 ryttaren (stallägaren) i hjälm, guidens figur |
| `G.appikon()` | 64×64 bp appikonen: ponnyhuvud (fux med bläs och röd hjälm-/schabrakdetalj, eller med en blå rosett) framför det röda stallet, grön bakgrund. Ingen text. Förstoras ×16 till 1024×1024 RGB utan alfa. |

## Bevis

Rita alla bilder på en arksida `spel/ark.html` (öppnas i Playwright/Edge, bp ×2 på grön bakgrund) och ta en
skärmbild `spel/bilder/ark.png`. Jämför sida vid sida med Drömgårdens `4-djur.png` och `8-ui.png`.
