# Horse Stable: Pixel Ranch – servern

`https://pixelranch.8bitcat.io` (även `https://clinic.pixelcity-kbk-push.workers.dev`) · Cloudflare Worker `clinic` + en
SQLite-Durable Object (`Hub`). Ingen cron (`crons = []`): kom tillbaka-pushen körs av hubbens **larm** varje timme.
Gratisnivån, ingen kostnad. Koden: [src/index.js](src/index.js). Kopierad från Dawnkeep Heroes server
(`D:\GamesProjects\heroes-tycoon\server`) 2026-12-20; klientens förlaga är `heroes-tycoon/js/vanner.js` och `js/notify.js`.

Servern gör tre saker: kompisar via sexsiffrig kod, dagens resultat (hur många patienter kompisen botat i dag, så att
kompisar kan jämföra) och push (kompispush «din kompis driver sitt sjukhus nu» och kom tillbaka-push). Inget konto, ingen
inloggning, inga namn som spelaren skriver själv. `/lana`, `/tack` och `/tack/hamta` finns kvar från skalet och
fungerar, men Hospital Tycoon 1.0 behöver dem inte (klientskalet vanner.js anropar dem bara om spelet ber om det).

## Kontraktet

JSON in och ut. CORS släpper in `capacitor://localhost`, `https://pixelranch.8bitcat.io` och `http://localhost[:port]`
(utveckling). Fel svarar `{ ok:false, fel:'…' }`. Klienten ska tåla att servern inte svarar.

| Väg | In | Ut |
|---|---|---|
| `POST /reg` | `{ id, namn, sprak, tz, token?, rang?, streak? }` | `{ kod }` |
| `POST /van` | `{ id, kod }` | `{ ok:true, vanner:[…] }` eller `{ ok:false, fel }` |
| `POST /van/bort` | `{ id, kod }` | `{ ok }` |
| `GET /vanner?id=&dag=` | | `{ kod, vanner:[{ kod, namn, rang, streak, idag, inne, lanad }] }` |
| `POST /dag` | `{ id, dag, stjarnor, tips, ledtradar, streak, rang }` | `{ ok }` |
| `POST /lana` (oanvänd) | `{ id, hjalte: { namn, klass, niva } \| null }` | `{ ok }` |
| `POST /tack` (oanvänd) | `{ id, kod, guld, klass, namn }` | `{ ok }` eller `{ ok:false, fel }` |
| `POST /tack/hamta` (oanvänd) | `{ id }` | `{ guld, fran:[{ namn, klass, guld, hjalte, t }] }` |
| `POST /bort` | `{ id }` | `{ ok }` – tar bort allt om installationen |
| `GET /v/<kod>` | | landningssida med «Open Hospital Tycoon» → `horsestable://v/<kod>` + App Store-länk (id 6850370923) |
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
    `stjarnor` = antal patienter som botats i dag (0–99); `tips` och `ledtradar` är fria tal 0–99 som spelet
    bestämmer. `t` är när talen senast ändrades (ms). Utelämnas `dag` används dagens datum i din tidszon.
  - `inne` = hördes av de senaste 5 minuterna.
  - `lanad` = kompisens utlånade hjälte `{ namn, klass, niva }`, eller `null`.
  - Okänt id → `{ ok:false, fel:'id', kod:null, vanner:[] }`.
- **`/dag`** – `dag` är spelarens kalenderdag `YYYY-MM-DD` och måste vara serverns UTC-datum ± 1, annars `fel:'dag'`.
  Skicka gärna varje gång en patient botas: samma dag **höjs** talen (stjärnor, tips, ledtrådar) men sänks aldrig.
  Värdena kläms: stjärnor (patienter) 0–99, tips och ledtrådar 0–99. Kompispushen går första gången i dag som `stjarnor` ≥ 1 (första benet).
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
- **`/handelse`** – ingen nyckel, inget id. Hospital Tycoon 1.0 har ingen händelse (en veckohändelse kan bli en), så standardsvaret är
  `{ id:'none', start:'2099-12-30', end:'2099-12-31' }`. En händelse slås på utan appbygge med Worker-variablerna
  `HANDELSE_ID`, `HANDELSE_START` och `HANDELSE_END` (`YYYY-MM-DD`, t.ex. i `[vars]` i `wrangler.toml` och
  `bash tools/server-deploy.sh`). Ogiltiga värden ignoreras; blir `start` senare än `end` gäller standardvärdena.

## Push

Titel «Hospital Tycoon», texten på mottagarens språk (15 språk, se `TEXT` i koden). Pushens data:
`{ djup: 'dagens' | 'tack', typ: 'van' | 'tack' | 'tillbaka' }`. **Tysta timmar 21–08** i mottagarens tid
(spelens notisregel).

- **Kompispush, «din kompis driver sitt sjukhus nu»** (vid `/dag`, typ `van`): när en kompis botar sin första patient för dagen,
  till kompisar som har pushkod och inte själva har spelat i dag. «{namn} is running their hospital right now and has cured
  {n} patients today. Your waiting room is filling up!» / «{namn} driver sitt sjukhus just nu och har botat {n} patienter i dag. Ditt väntrum fylls på!». Högst en
  per mottagare och dag (mottagarens datum), aldrig 21–08 i mottagarens tid.
- **Kom tillbaka** (typ `tillbaka`): en gång efter 3 dagar utan besök, en gång efter 7 och en gång efter 14, sedan tyst
  tills spelaren öppnar spelet igen. Skickas 17–20 i mottagarens tid, högst 40 per varv. «The waiting room is full of sniffles
  and hiccups, and the reception is ringing. Come back to your hospital!» / «Väntrummet är fullt av snuvor och hickor, och det
  plingar i receptionen. Kom tillbaka till ditt sjukhus!». Körs av `Hub.alarm()` varje timme (larmet sätts av `/reg`).
- **Tackpush** (vid `/tack`, typ `tack`, djup `tack`, oanvänd i 1.0): «{namn} sent you {guld} coins as thanks. Collect
  them at the hospital!». Inte 21–08 i mottagarens tid.
- Svarar Apple 410, `BadDeviceToken` eller `Unregistered` tas pushkoden bort.

## Vad som lagras

En rad per installation: id, kod, smeknamn, språk, tidszon, pushkod, rang, streak, dagens resultat (dag, antal
botade patienter, tips, ledtrådar, tid), när appen senast hördes av och bokföring för pushen. Plus kompisparen (två
koder). (Utlånad hjälte och tackrader lagras bara om /lana och /tack används, vilket 1.0 inte gör.) Inget annat: ingen e-post, inget riktigt namn, ingen IP-adress, ingen plats.

En installation som varit tyst i 180 dagar tas bort helt. Hämtade tack tas bort efter två dygn.
`POST /bort { id }` tar bort allt direkt (även tackraderna åt båda håll).

**App Privacy** (publicerad 2026-12-20 med `asc/apple-privacy.rb satt` + stats-serverns `privacy-statistik.rb`):
User ID (installations-id, kompiskod) och Gameplay Content (dagens patienter, betyg, streak) för appens funktion, Device ID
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
QM_SERVER=https://clinic.pixelcity-kbk-push.workers.dev node server/test.mjs   # om DNS-cachen inte hittar domänen
QM_SERVER=http://127.0.0.1:8787 QM_TEST_NYCKEL=… node server/test.mjs   # mot `npx wrangler dev --var TEST_NYCKEL:…` (eller .dev.vars)
```

Testet skapar låtsasinstallationer, provar alla vägar och städar bort dem med `/bort`. Med testnyckeln
(`C:\Users\palss\.secrets\pixelranch-test.txt`) torrkörs pushen: `POST /dag` och `POST /tack` med `{ nyckel, torr:true }`
svarar med vem som skulle fått push och texten. `POST /test/tillbaka { nyckel, nu, koder:[…] }` kör kom
tillbaka-planen vid tiden `nu` för de uppräknade koderna, `POST /test/texter { nyckel, sprak }` visar alla texter på
ett språk, `POST /test/larm { nyckel }` visar när larmet går nästa gång, och `POST /test/skicka { nyckel, token }`
skickar en riktig push; med en påhittad kod ska Apple svara `BadDeviceToken`, vilket visar att nyckeln och JWT:n godtas.
