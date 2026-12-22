# Horse Stable: Pixel Ranch – servern

`https://pixelranch.8bitcat.io` (även `https://pixelranch.pixelcity-kbk-push.workers.dev`) · Cloudflare Worker `pixelranch` + en
SQLite-Durable Object (`Hub`). Ingen cron (`crons = []`): kom tillbaka-pushen körs av hubbens **larm** varje timme.
Gratisnivån, ingen kostnad. Koden: [src/index.js](src/index.js). Kopierad från Dawnkeep Heroes server
(`D:\GamesProjects\heroes-tycoon\server`) 2026-12-20; klientens förlaga är `heroes-tycoon/js/vanner.js` och `js/notify.js`.

Servern gör tre saker: kompisar via sexsiffrig kod, dagens resultat (hur många tävlingar kompisen ridit i dag, så att
kompisar kan jämföra) och push (kompispush «din kompis tävlar nu» och kom tillbaka-push). Inget konto, ingen
inloggning, inga namn som spelaren skriver själv. `/lana`, `/tack` och `/tack/hamta` finns kvar från skalet och
fungerar, men Pixel Ranch 1.0 behöver dem inte (klientskalet vanner.js anropar dem bara om spelet ber om det).

## Kontraktet

JSON in och ut. CORS släpper in `capacitor://localhost`, `https://pixelranch.8bitcat.io` och `http://localhost[:port]`
(utveckling). Fel svarar `{ ok:false, fel:'…' }`. Klienten ska tåla att servern inte svarar.

| Väg | In | Ut |
|---|---|---|
| `POST /reg` | `{ id, namn, sprak, tz, token?, rang?, streak? }` | `{ kod }` |
| `POST /van` | `{ id, kod }` | `{ ok:true, vanner:[…] }` eller `{ ok:false, fel }` |
| `POST /van/bort` | `{ id, kod }` | `{ ok }` |
| `GET /vanner?id=&dag=` | | `{ kod, vanner:[{ kod, namn, rang, streak, idag, inne, lanad, morot, spoke }], moroter:[…], mina:{…} }` |
| `POST /dag` | `{ id, dag, stjarnor, tips, ledtradar, streak, rang }` | `{ ok }` |
| `POST /lana` (oanvänd) | `{ id, hjalte: { namn, klass, niva } \| null }` | `{ ok }` |
| `POST /tack` (oanvänd) | `{ id, kod, guld, klass, namn }` | `{ ok }` eller `{ ok:false, fel }` |
| `POST /tack/hamta` (oanvänd) | `{ id }` | `{ guld, fran:[{ namn, klass, guld, hjalte, t }] }` |
| `POST /bort` | `{ id }` | `{ ok }` – tar bort allt om installationen |
| `POST /morot` (s7) | `{ id, kod, dag }` | `{ ok }` eller `{ ok:false, fel }` |
| `POST /spoke` (s7) | `{ id, bana, tid, fel, hopp:[…], riv, look, dag }` | `{ ok }` eller `{ ok:false, fel }` |
| `GET /v/<kod>` | | landningssida med «Open Horse Stable» → `horsestable://v/<kod>` + App Store-länk (id 6850370923) |
| `GET /handelse` | | `{ "id":"none", "start":"2099-12-30", "end":"2099-12-31" }` – ingen händelse i 1.0 (datumen ligger långt fram, så den är aldrig aktiv) |
| `GET /` | | 200, en rad text |

- **`id`** är installationens slumpade uuid (16–64 tecken, `0-9A-Za-z-`). Den som har id:t är spelaren, så det
  visas aldrig för någon annan. Trasigt id → 400 `fel:'id'`.
- **`/reg`** ger en sexsiffrig kod som är unik och stabil per id, och noterar «senast sedd». Alla fält utom `id`
  får utelämnas vid senare anrop (då står det gamla kvar).
  - `namn`: smeknamnet ur spelets lista. Servern släpper bara igenom bokstäver, siffror, mellanslag, `'`, `.`, `-`
    och högst 24 tecken. Saknas det blir det «Curator».
  - `sprak`: en av `en sv de fr es it pt nl da nb fi pl tr id ms`. Regionsdelen tas bort (`de-DE` → `de`, `pt-BR` → `pt`),
    `no`/`nn` → `nb`, allt annat → `en`. Pushen skrivs på det språket.
  - `tz`: IANA-namn («Europe/Stockholm») eller `getTimezoneOffset()` i minuter.
  - `token`: APNs-enhetskoden (hex). Utelämnad = oförändrad, `null`/`''` = notiserna avstängda. En pushkod hör till
    en installation åt gången. Trasig kod → 400 `fel:'token'`.
  - `rang`: tal eller kort text (museets betyg/stjärnor). `streak`: heltal.
- **`/van`** gör relationen ömsesidig. `fel:'kod'` = koden finns inte, `'egen'` = din egen kod, `'full'` = någon av
  er har redan 30 kompisar, `'id'` = du har inte anropat `/reg` än.
- **`/vanner`** – varje kompis: `{ kod, namn, rang, streak, idag, inne, lanad }`.
  - `idag` = `{ stjarnor, tips, ledtradar, t }` om kompisen har rapporterat för dagen `dag`, annars `null`.
    `stjarnor` = antal tävlingar som ridits i dag (0–99); `tips` och `ledtradar` är fria tal 0–99 som spelet
    bestämmer. `t` är när talen senast ändrades (ms). Utelämnas `dag` används dagens datum i din tidszon.
  - `inne` = hördes av de senaste 5 minuterna.
  - `lanad` = kompisens utlånade hjälte `{ namn, klass, niva }`, eller `null`.
  - `morot` (s7) = du har redan gett kompisen en morot för dagen `dag`. `spoke` (s7) = kompisens bästa spökritter
    `{ <bana>: { tid, fel, hopp:[…], riv, look } }` (se `/spoke`), `{}` om inga.
  - `moroter` (s7) = morötter du fått de senaste tre dagarna (till och med `dag`) från dem som fortfarande är kompisar:
    `[{ kod, namn, dag }]`, en per kompis (den senaste). Klienten kommer själv ihåg vilka den redan räknat.
  - `mina` (s7) = dina egna bästa spökritter `{ <bana>: { tid, fel } }`, så att en ny telefon får rekorden tillbaka.
  - 1.0-klienten läser inte de nya fälten. Läsningen skriver inget nytt (bara «senast sedd», högst var 10:e minut, som förut).
  - Okänt id → `{ ok:false, fel:'id', kod:null, vanner:[] }`.
- **`/dag`** – `dag` är spelarens kalenderdag `YYYY-MM-DD` och måste vara serverns UTC-datum ± 1, annars `fel:'dag'`.
  Skicka gärna varje gång en tävling rids: samma dag **höjs** talen (stjärnor, tips, ledtrådar) men sänks aldrig.
  Värdena kläms: stjärnor (tävlingar) 0–99, tips och ledtrådar 0–99. Kompispushen går första gången i dag som `stjarnor` ≥ 1 (första benet).
- **`/lana`** – hjälten spelaren lånar ut till sina vänner (en åt gången). `namn` tvättas som smeknamnet och kortas
  till 16 tecken, `klass` är en av `knight witch thief archer priest smith`, `niva` 1–50. Annars `fel:'hjalte'`.
  `hjalte: null` tar tillbaka hjälten.
- **`/tack`** – låntagaren (`id`) säger att vännen med `kod`:s hjälte har kommit hem. `guld` kläms till 0–500 och
  läggs till långivarens väntande tackguld; `klass` (en av nycklarna, annars `fel:'klass'`) och `namn` (hjältens
  namn, ≤ 16 tecken) följer med. Långivaren får en tackpush. Fel: `'kod'` okänd kod, `'egen'` din egen kod,
  `'van'` ni är inte vänner, `'grans'` = högst 1 tack per låntagare och långivare och timme, högst 10 tack per
  långivare och dygn (rullande 24 h), `'id'` okänt id.
- **`/tack/hamta`** – långivaren hämtar och nollar sitt väntande tackguld: `guld` = summan, `fran` = varje tack
  (äldst först) med `namn` = **låntagarens smeknamn**, `klass` och `hjalte` = den utlånade hjälten, `guld`, `t` (ms).
  Inget väntande → `{ guld:0, fran:[] }`. Spelet lägger guldet i kassan och kan visa raderna i loggen.
- **`/morot`** (s7) – ger kompisen `kod` en morot för din dag `dag` (UTC-datumet ± 1, annars `fel:'dag'`). Skriver
  **en** rad (paret givare–mottagare skrivs över nästa gång), högst en per kompis och dag. Fel: `'redan'` = kompisen
  har redan fått en i dag, `'van'` = ni är inte kompisar, `'kod'` = okänd kod, `'egen'`, `'id'`. Läser «vem är jag» utan
  att skriva «senast sedd».
- **`/spoke`** (s7) – din bästa ritt på spökbanan `bana` (`c b a m s gp`, samma som klasserna; hindren byggs av ett
  frö i klienten, så servern sparar bara ritten). `tid` i hundradelar (500–60000), `fel` = rivningar × 4, `hopp` =
  när varje hinder hoppades (1–16 tal, stigande, före `tid`), `riv` = bitar för rivna hinder, `look` = `"ras:pals"`
  (eller null). Sparas **bara** om ritten är bättre (färre fel, sedan kortare tid) än den som står där, och högst 3
  gånger per bana och dag (räknas i samma rad). Fel: `'samre'` (inget skrivs), `'grans'`, `'bana'`, `'data'`, `'dag'`, `'id'`.
- **`/handelse`** – ingen nyckel, inget id. Pixel Ranch 1.0 har ingen händelse (en veckohändelse kan bli en), så standardsvaret är
  `{ id:'none', start:'2099-12-30', end:'2099-12-31' }`. En händelse slås på utan appbygge med Worker-variablerna
  `HANDELSE_ID`, `HANDELSE_START` och `HANDELSE_END` (`YYYY-MM-DD`, t.ex. i `[vars]` i `wrangler.toml` och
  `bash tools/server-deploy.sh`). Ogiltiga värden ignoreras; blir `start` senare än `end` gäller standardvärdena.

## Push

Titel «Horse Stable», texten på mottagarens språk (15 språk, se `TEXT` i koden). Pushens data:
`{ djup: 'dagens' | 'tack', typ: 'van' | 'tack' | 'tillbaka' }`. **Tysta timmar 21–08** i mottagarens tid
(spelens notisregel).
- **Kompispush, «din kompis tävlar nu»** (vid `/dag`, typ `van`): när en kompis rider sin första tävling för dagen,
  till kompisar som har pushkod och inte själva har spelat i dag. «{namn} is riding at the horse show right now and has ridden
  {n} classes today. Your horses are waiting for you!» / «{namn} rider på tävling just nu och har ridit {n} klasser i dag. Dina hästar väntar på dig!». Högst en
  per mottagare och dag (mottagarens datum), aldrig 21–08 i mottagarens tid.
- **Kom tillbaka** (typ `tillbaka`): en gång efter 3 dagar utan besök, en gång efter 7 och en gång efter 14, sedan tyst
  tills spelaren öppnar spelet igen. Skickas 17–20 i mottagarens tid, högst 40 per varv. «Kanel is peeking out of her stall
  and whinnying for hay. Come back to your ranch!» / «Kanel tittar ut ur boxen och gnäggar efter hö. Kom tillbaka till din gård!».
  Körs av `Hub.alarm()` varje timme (larmet sätts av `/reg`).
- **Tackpush** (vid `/tack`, typ `tack`, djup `tack`, oanvänd i 1.0): «{namn} sent you {guld} coins as thanks. Collect
  them at the stable!». Inte 21–08 i mottagarens tid.
- Svarar Apple 410, `BadDeviceToken` eller `Unregistered` tas pushkoden bort.
- Svarar Apple 410, `BadDeviceToken` eller `Unregistered` tas pushkoden bort.

## Vad som lagras

En rad per installation: id, kod, smeknamn, språk, tidszon, pushkod, rang, streak, dagens resultat (dag, antal
ridna tävlingar, tips, ledtrådar, tid), när appen senast hördes av och bokföring för pushen. Plus kompisparen (två
koder). (Utlånad hjälte och tackrader lagras bara om /lana och /tack används, vilket 1.0 inte gör.) Inget annat: ingen e-post, inget riktigt namn, ingen IP-adress, ingen plats.

s7 (kompisar): `morot (till, fran, dag)`, en rad per kompispar som skrivs över, och `spoke (kod, bana, tid, fel, hopp,
riv, look, dag, n)`, en rad per spelare och bana. Båda är `WITHOUT ROWID` med primärnyckeln som enda index, så en
skrivning är en rad. **Mest per aktiv spelare och dag:** 30 morötter (en per kompis, högst 30 kompisar) + 3 spökritter
per öppen bana (högst 6 banor = 18) = 48 rader; en vanlig spelare skriver 0–5. Morötter och spöken tas bort med
`/bort`, när kompisen tas bort (morötterna) och när installationen glöms efter 180 dagar.

En installation som varit tyst i 180 dagar tas bort helt. Hämtade tack tas bort efter två dygn.
`POST /bort { id }` tar bort allt direkt (även tackraderna åt båda håll).

**App Privacy** (publicerad 2026-12-20 med `asc/apple-privacy.rb satt` + stats-serverns `privacy-statistik.rb`):
User ID (installations-id, kompiskod) och Gameplay Content (dagens tävlingar, betyg, streak) för appens funktion, Device ID
(pushkoden; och stats8) och stats8:s Product Interaction, Other Diagnostic Data och Purchase History för Analytics. Allt
inte kopplat till identiteten, ingen spårning. Samma sak på `spel/privacy.html`.

## Driftsätta

I Git Bash, från projektmappen. Nycklarna läses av skriptet och skrivs aldrig ut.

```bash
bash tools/server-deploy.sh            # ny kod
bash tools/server-deploy.sh --secrets  # första gången: APNS_KEY (teamnyckeln) och TEST_NYCKEL
```

Appen behöver också push på App ID:t, `aps-environment = production` i `App.entitlements` och
`@capacitor/push-notifications`.

## Testa

```bash
node server/test.mjs                                    # mot https://pixelranch.8bitcat.io
QM_SERVER=https://pixelranch.pixelcity-kbk-push.workers.dev node server/test.mjs   # om DNS-cachen inte hittar domänen
QM_SERVER=http://127.0.0.1:8841 node server/test.mjs   # mot `npx wrangler dev --port 8841 --inspector-port 9441 --local`
# lokalt används den påhittade nyckeln «lokal-prov» ur server/.dev.vars (git ignorerar den: TEST_NYCKEL=lokal-prov),
# och den riktiga pushen till Apple hoppas över
```

Testet skapar låtsasinstallationer, provar alla vägar och städar bort dem med `/bort`. Med testnyckeln
(`C:\Users\palss\.secrets\pixelranch-test.txt`) torrkörs pushen: `POST /dag` och `POST /tack` med `{ nyckel, torr:true }`
svarar med vem som skulle fått push och texten. `POST /test/tillbaka { nyckel, nu, koder:[…] }` kör kom
tillbaka-planen vid tiden `nu` för de uppräknade koderna, `POST /test/texter { nyckel, sprak }` visar alla texter på
ett språk, `POST /test/larm { nyckel }` visar när larmet går nästa gång, och `POST /test/skicka { nyckel, token }`
skickar en riktig push; med en påhittad kod ska Apple svara `BadDeviceToken`, vilket visar att nyckeln och JWT:n godtas.
