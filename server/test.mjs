// Test av alla vägar mot den driftsatta servern (pixelranch.8bitcat.io) eller en lokal (QM_SERVER=http://127.0.0.1:8787
// med `npx wrangler dev`). Skapar låtsasinstallationer, provar kontraktet och städar bort dem med /bort.
// Kompispushen torrkörs (inget skickas); en riktig push går till en påhittad pushkod, och Apple ska svara
// BadDeviceToken (= nyckeln och JWT:n godtas, koden är okänd).
// Testnyckeln läses ur C:/Users/palss/.secrets/pixelranch-test.txt (eller QM_TEST_NYCKEL) och skrivs aldrig ut.
// Mot en lokal server (127.0.0.1/localhost) används den påhittade nyckeln «lokal-prov» ur server/.dev.vars (git ignorerar
// filen; skapa den med raden TEST_NYCKEL=lokal-prov), och den riktiga pushen till Apple hoppas över (ingen APNS_KEY lokalt).
//   node server/test.mjs
//   QM_SERVER=http://127.0.0.1:8841 node server/test.mjs   (mot `npx wrangler dev --port 8841 --inspector-port 9441 --local`)
import fs from 'node:fs';
import crypto from 'node:crypto';

const URL_ = process.env.QM_SERVER || 'https://pixelranch.8bitcat.io';
const LOKAL = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(URL_);
const nyckel = process.env.QM_TEST_NYCKEL || (LOKAL ? 'lokal-prov' : fs.readFileSync('C:/Users/palss/.secrets/pixelranch-test.txt', 'utf8').trim());
const post = async (p, body) => { const r = await fetch(URL_ + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
const get = async (p) => { const r = await fetch(URL_ + p); return { status: r.status, ...(await r.json().catch(() => ({}))) }; };
let fel = 0;
const check = (ok, what) => { console.log((ok ? 'OK   ' : 'FEL  ') + what); if (!ok) fel++; };

const MIN = 60e3, H = 3600e3, DAG = 24 * H;
const nu = Date.now(), utcH = new Date(nu).getUTCHours(), idag = new Date(nu).toISOString().slice(0, 10);
const TZ_DAG = (utcH - 12) * 60;                       // klockan är 12 hos mottagaren
const TZ_NATT = (utcH - (utcH >= 11 ? 23 : 2)) * 60;    // klockan är 23 eller 02 hos mottagaren
const tzKl = (h) => { let o = (((utcH - h) % 24) + 24) % 24; if (o > 12) o -= 24; return o * 60; };
const TZ_21 = tzKl(21);                                  // klockan är 21 hos mottagaren (tyst sedan 21)
const tok = () => crypto.randomBytes(32).toString('hex');
const alla = [];
const ny = async (namn, sprak, tz, token) => {
  const id = crypto.randomUUID(); alla.push(id);
  const r = await post('/reg', { id, namn, sprak, tz, ...(token ? { token } : {}), rang: 1, streak: 2 });
  return { id, namn, kod: r.kod, token };
};

try {
  // ---- grunden ----
  const rot = await fetch(URL_ + '/');
  check(rot.status === 200 && (await rot.text()).includes('Horse Stable'), 'GET / svarar 200 med en rad text');
  const A = await ny('Foggy Owl', 'sv', TZ_DAG, tok());
  const B = await ny('Amber Fox', 'en', TZ_DAG, tok());
  const C = await ny('Quiet Heron', 'en', TZ_NATT, tok());
  const D = await ny('Dusty Badger', 'en', 'Europe/Stockholm');
  const E = await ny('Velvet Moth', 'sv', TZ_DAG, tok());
  const Q = await ny('Late Owl', 'en', TZ_21, tok());
  check([A, B, C, D, E].every((x) => /^\d{6}$/.test(x.kod)), `/reg ger sexsiffriga koder (${[A, B, C, D, E].map((x) => x.kod).join(', ')})`);
  check(new Set([A, B, C, D, E].map((x) => x.kod)).size === 5, 'koderna är unika');
  check((await post('/reg', { id: A.id, namn: 'Foggy Owl', sprak: 'sv', tz: TZ_DAG })).kod === A.kod, '/reg igen: samma kod för samma id');
  check((await post('/reg', { id: 'x', namn: 'A' })).status === 400, '/reg med trasigt id nekas');
  check((await post('/reg', { id: A.id, token: 'xyz' })).status === 400, '/reg med trasig pushkod nekas');
  check((await post('/reg', { id: A.id, namn: '<b>Foggy</b> Owl!!' })).kod === A.kod, '/reg tvättar smeknamnet');

  // ---- kompisar ----
  const v1 = await post('/van', { id: A.id, kod: B.kod });
  check(v1.ok && v1.vanner.length === 1 && v1.vanner[0].kod === B.kod && v1.vanner[0].namn === 'Amber Fox', '/van: A lägger till B och får listan');
  const bl = await get(`/vanner?id=${B.id}`);
  check(bl.kod === B.kod && bl.vanner.length === 1 && bl.vanner[0].kod === A.kod, 'relationen är ömsesidig (B ser A)');
  check(bl.vanner[0].namn === 'bFoggyb Owl', `smeknamnet är tvättat («${bl.vanner[0].namn}»)`);
  await post('/reg', { id: A.id, namn: 'Foggy Owl' });
  const f1 = await post('/van', { id: A.id, kod: '000000' });
  check(f1.ok === false && f1.fel === 'kod', "/van med fel kod → { ok:false, fel:'kod' }");
  check((await post('/van', { id: A.id, kod: A.kod })).fel === 'egen', "/van med egen kod → fel:'egen'");
  check((await post('/van', { id: crypto.randomUUID(), kod: A.kod })).fel === 'id', "/van från okänt id → fel:'id'");
  check((await post('/van', { id: A.id, kod: C.kod })).ok && (await post('/van', { id: A.id, kod: D.kod })).ok, 'A lägger till C och D');
  check((await post('/van', { id: Q.id, kod: A.kod })).ok, 'Q lägger till A');
  check((await post('/van', { id: B.id, kod: E.kod })).ok, 'B lägger till E');
  check((await post('/van', { id: A.id, kod: B.kod })).vanner.length === 4, '/van två gånger ger ingen dubblett');
  const al = await get(`/vanner?id=${A.id}&dag=${idag}`);
  check(al.kod === A.kod && al.vanner.length === 4, 'GET /vanner: A har fyra kompisar');
  const b0 = al.vanner.find((x) => x.kod === B.kod);
  check(b0 && b0.inne === true && b0.idag === null && b0.rang === 1 && b0.streak === 2, 'kompisraden: namn, rang, streak, idag = null, inne = true');
  check((await get('/vanner?id=kort')).status === 400, 'GET /vanner med trasigt id nekas');
  const ok0 = await get(`/vanner?id=${crypto.randomUUID()}`);
  check(ok0.kod === null && Array.isArray(ok0.vanner) && ok0.vanner.length === 0, 'GET /vanner med okänt id: tom lista');

  // ---- dagens resultat (klarade uppdrag) + kompispush «din kompis spelar nu» (torrkörd) ----
  check((await post('/dag', { id: A.id, dag: '2020-01-01', stjarnor: 3, tips: 0, ledtradar: 4 })).fel === 'dag', "/dag med fel datum → fel:'dag'");
  const d1 = await post('/dag', { id: A.id, dag: idag, stjarnor: 3, tips: 2, ledtradar: 7, streak: 5, rang: 2, nyckel, torr: true });
  const till = (d1.push || []).map((x) => x.kod);
  check(d1.ok && till.includes(B.kod), 'A klarar uppdrag i dag: B (vaken, har pushkod, inget uppdrag klarat än) får push');
  check(!till.includes(C.kod), 'C får ingen push (tysta timmar 21–08 hos C)');
  check(!till.includes(Q.kod), 'Q får ingen push (klockan är 21 hos Q, tyst från 21)');
  check(!till.includes(D.kod), 'D får ingen push (ingen pushkod)');
  const tB = (d1.push || []).find((x) => x.kod === B.kod)?.text;
  check(tB === 'Foggy Owl is riding at the horse show right now and has ridden 3 classes today. Your horses are waiting for you!', `engelsk text till B: «${tB}»`);
  const bl2 = await get(`/vanner?id=${B.id}&dag=${idag}`);
  const a2 = bl2.vanner.find((x) => x.kod === A.kod);
  check(a2 && a2.idag && a2.idag.stjarnor === 3 && a2.idag.tips === 2 && a2.idag.ledtradar === 7 && a2.idag.t > 0 && a2.streak === 5 && a2.rang === 2, 'B ser A:s klarade uppdrag i dag (stjärnor, tips, ledtrådar, t) + streak och rang');
  const d2 = await post('/dag', { id: A.id, dag: idag, stjarnor: 1, tips: 0, ledtradar: 1, nyckel, torr: true });
  check(d2.ok && d2.push.length === 0, '/dag igen samma dag med lägre tal: ingen push');
  check((await get(`/vanner?id=${B.id}&dag=${idag}`)).vanner.find((x) => x.kod === A.kod).idag.stjarnor === 3, '… och talet sänks inte');
  const d2b = await post('/dag', { id: A.id, dag: idag, stjarnor: 5, tips: 2, ledtradar: 7, nyckel, torr: true });
  check(d2b.ok && d2b.push.length === 0 && (await get(`/vanner?id=${B.id}&dag=${idag}`)).vanner.find((x) => x.kod === A.kod).idag.stjarnor === 5, 'fler uppdrag samma dag: talet höjs till 5, ingen ny push');
  const d3 = await post('/dag', { id: E.id, dag: idag, stjarnor: 2, tips: 1, ledtradar: 3, nyckel, torr: true });
  check(d3.ok && d3.push.length === 0, 'E klarar också uppdrag: B får ingen andra kompispush samma dag');
  const d4 = await post('/dag', { id: B.id, dag: idag, stjarnor: 3, tips: 0, ledtradar: 5, nyckel, torr: true });
  check(d4.ok && d4.push.length === 0, 'B klarar uppdrag: A och E har redan spelat i dag → ingen push');
  // svensk text: F (sv) är kompis med G; G rapporterar först 0 uppdrag (ingen push), sedan 1
  const F = await ny('Misty Wren', 'sv', TZ_DAG, tok());
  const G = await ny('Copper Hare', 'en', TZ_DAG);
  await post('/van', { id: G.id, kod: F.kod });
  const d5a = await post('/dag', { id: G.id, dag: idag, stjarnor: 0, tips: 0, ledtradar: 0, nyckel, torr: true });
  check(d5a.ok && d5a.push.length === 0, '0 uppdrag klarade: ingen kompispush');
  const d5 = await post('/dag', { id: G.id, dag: idag, stjarnor: 1, tips: 1, ledtradar: 2, nyckel, torr: true });
  check(d5.push?.[0]?.text === 'Copper Hare rider på tävling just nu och har ridit 1 klass i dag. Dina hästar väntar på dig!', `svensk text till F: «${d5.push?.[0]?.text}»`);
  check((await post('/dag', { id: G.id, dag: idag, stjarnor: 3, tips: 1, ledtradar: 2 })).ok, '/dag utan testnyckel svarar { ok }');
  // tyska via sprak 'de-DE'
  const X = await ny('Rusty Lark', 'de-DE', TZ_DAG, tok());
  await post('/van', { id: X.id, kod: G.kod });
  const Y = await ny('Mossy Toad', 'en', TZ_DAG);
  await post('/van', { id: Y.id, kod: X.kod });
  const d6 = await post('/dag', { id: Y.id, dag: idag, stjarnor: 2, tips: 0, ledtradar: 0, nyckel, torr: true });
  check(d6.push?.[0]?.text === 'Mossy Toad reitet gerade auf dem Turnier und ist heute 2 Prüfungen geritten. Deine Pferde warten auf dich!', `sprak 'de-DE' → tysk text: «${d6.push?.[0]?.text}»`);

  // ---- låna ut en hjälte: /lana + lanad i /vanner (kvar från skalet, oanvänt i 1.0) ----
  check((await post('/lana', { id: A.id, hjalte: { namn: 'Sir Bramble', klass: 'knight', niva: 7 } })).ok, '/lana: A lånar ut riddaren Sir Bramble (nivå 7)');
  const la = (await get(`/vanner?id=${B.id}`)).vanner.find((x) => x.kod === A.kod)?.lanad;
  check(la && la.namn === 'Sir Bramble' && la.klass === 'knight' && la.niva === 7, `/vanner: B ser A:s utlånade hjälte (${JSON.stringify(la)})`);
  check((await get(`/vanner?id=${A.id}`)).vanner.find((x) => x.kod === B.kod)?.lanad === null, '/vanner: lanad = null för den som inte lånar ut');
  check((await post('/lana', { id: A.id, hjalte: { namn: 'Zed', klass: 'wizard', niva: 3 } })).fel === 'hjalte', "/lana med okänd klass → fel:'hjalte'");
  check((await post('/lana', { id: A.id, hjalte: { namn: 'Zed', klass: 'witch', niva: 51 } })).fel === 'hjalte', "/lana med nivå 51 → fel:'hjalte'");
  check((await post('/lana', { id: A.id, hjalte: { namn: '', klass: 'witch', niva: 3 } })).fel === 'hjalte', "/lana utan namn → fel:'hjalte'");
  check((await post('/lana', { id: crypto.randomUUID(), hjalte: null })).fel === 'id', "/lana från okänt id → fel:'id'");
  await post('/lana', { id: B.id, hjalte: { namn: 'Wilhelmina the Patient', klass: 'priest', niva: 50 } });
  const lb = (await get(`/vanner?id=${A.id}`)).vanner.find((x) => x.kod === B.kod)?.lanad;
  check(lb && lb.namn.length <= 16 && lb.namn === 'Wilhelmina the P' && lb.klass === 'priest' && lb.niva === 50, `långt hjältenamn kortas till 16 tecken («${lb?.namn}»)`);
  check((await post('/lana', { id: B.id, hjalte: null })).ok && (await get(`/vanner?id=${A.id}`)).vanner.find((x) => x.kod === B.kod)?.lanad === null, '/lana med null tar tillbaka hjälten');

  // ---- tackguld: /tack + /tack/hamta (kvar från skalet, oanvänt i 1.0) ----
  const t1 = await post('/tack', { id: B.id, kod: A.kod, guld: 120, klass: 'knight', namn: 'Sir Bramble', nyckel, torr: true });
  check(t1.ok && t1.guld === 120 && t1.push?.kod === A.kod, '/tack: B tackar A, A (vaken, pushkod) får push');
  check(t1.push?.text === 'Amber Fox skickade 120 mynt till dig som tack. Hämta dem i stallet!', `svensk tacktext till A: «${t1.push?.text}»`);
  check((await post('/tack', { id: B.id, kod: A.kod, guld: 50, klass: 'knight', namn: 'Sir Bramble', nyckel, torr: true })).fel === 'grans', "samma par inom en timme → fel:'grans'");
  check((await post('/tack', { id: G.id, kod: A.kod, guld: 50, klass: 'knight', nyckel, torr: true })).fel === 'van', "tack från någon som inte är vän → fel:'van'");
  check((await post('/tack', { id: A.id, kod: A.kod, guld: 50, klass: 'knight', nyckel, torr: true })).fel === 'egen', "tack till sig själv → fel:'egen'");
  check((await post('/tack', { id: B.id, kod: '000000', guld: 50, klass: 'knight', nyckel, torr: true })).fel === 'kod', "tack till okänd kod → fel:'kod'");
  check((await post('/tack', { id: B.id, kod: A.kod, guld: 50, klass: 'wizard', nyckel, torr: true })).fel === 'klass', "tack med okänd klass → fel:'klass'");
  const t2 = await post('/tack', { id: A.id, kod: C.kod, guld: 80, klass: 'thief', namn: 'Nib', nyckel, torr: true });
  check(t2.ok && t2.push === null, 'tack till C mitt i natten hos C: ingen push, men guldet sparas');
  const h1 = await post('/tack/hamta', { id: A.id });
  check(h1.guld === 120 && h1.fran?.length === 1 && h1.fran[0].namn === 'Amber Fox' && h1.fran[0].klass === 'knight' && h1.fran[0].guld === 120 && h1.fran[0].hjalte === 'Sir Bramble', `/tack/hamta: A får 120 guld från Amber Fox (${JSON.stringify(h1.fran)})`);
  const h2 = await post('/tack/hamta', { id: A.id });
  check(h2.guld === 0 && h2.fran.length === 0, '/tack/hamta igen: nollat');
  check((await post('/tack/hamta', { id: C.id })).guld === 80, 'C hämtar sina 80 guld (tackat under natten)');
  check((await post('/tack/hamta', { id: crypto.randomUUID() })).fel === 'id', "/tack/hamta från okänt id → fel:'id'");
  // långivaren L (en): kläm till 500, högst 10 tack per dygn
  const L = await ny('Gentle Stag', 'en', TZ_DAG, tok());
  const lantagare = await Promise.all(Array.from({ length: 11 }, (_, i) => ny(`Borrower ${i + 1}`, 'en', TZ_DAG)));
  for (const x of lantagare) await post('/van', { id: x.id, kod: L.kod });
  const tsvar = [];
  for (const x of lantagare) tsvar.push(await post('/tack', { id: x.id, kod: L.kod, guld: 999, klass: 'smith', namn: 'Ash', nyckel, torr: true }));
  check(tsvar[0].guld === 500, `guldet kläms till 500 (fick ${tsvar[0].guld})`);
  check(tsvar[0].push?.text === 'Borrower 1 sent you 500 coins as thanks. Collect them at the stable!', `engelsk tacktext: «${tsvar[0].push?.text}»`);
  check(tsvar.slice(0, 10).every((r) => r.ok) && tsvar[10].fel === 'grans', "tio tack per långivare och dygn, det elfte → fel:'grans'");
  const hL = await post('/tack/hamta', { id: L.id });
  check(hL.guld === 5000 && hL.fran.length === 10 && hL.fran[0].namn === 'Borrower 1', `L hämtar 5000 guld från 10 vänner`);

  // ---- alla 15 språk har texter ----
  const SPRAKEN = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
  const tx = await Promise.all(SPRAKEN.map((s) => post('/test/texter', { nyckel, sprak: s })));
  check(tx.every((r, i) => r.sprak === SPRAKEN[i] && r.van.length === 4 && r.tack.length === 3 && r.tillbaka && !/undefined/.test(JSON.stringify(r))), 'pushtexterna finns på alla 15 språk');
  check(new Set(tx.map((r) => r.van[1])).size === 15 && new Set(tx.map((r) => r.tillbaka)).size === 15, 'kompis- och kom tillbaka-texten är översatt på alla 15 språk');
  check(tx.every((r) => [...r.van, ...r.tack, r.tillbaka].every((s) => s.length <= 178)), 'alla pushtexter är korta (≤ 178 tecken)');
  check(tx.every((r) => !/guild|gille|gilde|lauget|laug|kilta|gildia|lonca|serikat|persatuan|gremio|guilda|gilda|guilde|borrow|lån|leende|lent|prest/i.test([...r.van, r.tillbaka].join(' '))), 'kompis- och kom tillbaka-texterna nämner inte gille eller lån');
  for (const r of tx) console.log(`     ${r.sprak}: ${r.van[1]}  |  ${r.tillbaka}`);
  check((await post('/test/texter', { nyckel, sprak: 'ja' })).sprak === 'en' && (await post('/test/texter', { nyckel, sprak: 'nn-NO' })).sprak === 'nb', 'okänt språk → en, nn/no → nb');
  const pl = await post('/test/texter', { nyckel, sprak: 'pl' });
  check(pl.van[0].includes('1 konkurs.') && pl.van[1].includes('2 konkursy') && pl.van[2].includes('5 konkursów') && pl.van[3].includes('22 konkursy'), 'polska pluralformer (1, 2, 5, 22)');
  const larm = (await post('/test/larm', { nyckel })).larm;
  check(larm > Date.now() - MIN && larm <= Date.now() + H + MIN, `hubbens larm (kom tillbaka-rundan) är satt inom en timme (${larm ? new Date(larm).toISOString() : larm})`);

  // ---- ta bort en kompis ----
  check((await post('/van/bort', { id: A.id, kod: B.kod })).ok, '/van/bort svarar ok');
  check(!(await get(`/vanner?id=${A.id}`)).vanner.some((x) => x.kod === B.kod) && !(await get(`/vanner?id=${B.id}`)).vanner.some((x) => x.kod === A.kod), '… och relationen är borta åt båda håll');

  // ---- högst 30 kompisar ----
  const M = await ny('Crowded Raven', 'en', TZ_DAG);
  const manga = await Promise.all(Array.from({ length: 31 }, (_, i) => ny('Extra Rook', 'en', TZ_DAG)));
  let sista = null;
  for (const x of manga) sista = await post('/van', { id: x.id, kod: M.kod });
  check(sista.ok === false && sista.fel === 'full' && (await get(`/vanner?id=${M.id}`)).vanner.length === 30, "den 31:a kompisen nekas (fel:'full'), listan har 30");

  // ---- kom tillbaka-push (torrkörning av larmets plan, bara testkoderna) ----
  // F (pushkod, klockan 12 hos F nu) hörs inte av. Planen provas vid 17:30 hos F efter 3, 7 och 14 dagar.
  const kl1730 = (dagar) => { const t = new Date(nu + dagar * DAG); t.setUTCHours(0, 30, 0, 0); return t.getTime() + ((17 + TZ_DAG / 60 + 24) % 24) * H + DAG; };
  const koder = [F.kod, G.kod];
  const plan = async (vid) => (await post('/test/tillbaka', { nyckel, nu: vid, koder })).plan || [];
  check((await plan(nu + H)).length === 0, 'nyss sedd: ingen kom tillbaka-push');
  check((await plan(kl1730(3) + 5 * H)).length === 0, 'efter 3 dagar men 22:30 hos mottagaren: ingen push');
  const p3 = await plan(kl1730(3));
  check(p3.length === 1 && p3[0].kod === F.kod && p3[0].steg === 1 && p3[0].text === 'Kanel tittar ut ur boxen och gnäggar efter hö. Kom tillbaka till din gård!', `efter 3 dagar, 17:30: en push till F på svenska («${p3[0]?.text}»)`);
  check((await plan(kl1730(4))).length === 0, 'dagen efter: ingen ny push');
  const p7 = await plan(kl1730(7));
  check(p7.length === 1 && p7[0].kod === F.kod && p7[0].steg === 2, 'efter 7 dagar: den andra pushen');
  check((await plan(kl1730(11))).length === 0, 'dag 11: ingen push');
  const p14 = await plan(kl1730(14));
  check(p14.length === 1 && p14[0].kod === F.kod && p14[0].steg === 3, 'efter 14 dagar: den tredje (sista) pushen');
  check((await plan(kl1730(18))).length === 0 && (await plan(kl1730(30))).length === 0, 'sedan tyst (dag 18 och dag 30)');
  check((await post('/test/tillbaka', { nyckel: 'fel', nu, koder })).status === 403, 'fel testnyckel nekas');
  await post('/reg', { id: F.id });
  const pN = await plan(kl1730(3));
  check(pN.length === 1 && pN[0].kod === F.kod && pN[0].steg === 1, 'ett besök nollställer räknaren (3-dagarspushen kan gå igen)');

  // ---- händelsen: ingen i 1.0, svaret får aldrig vara aktivt i dag ----
  const hr = await fetch(URL_ + '/handelse', { headers: { origin: 'capacitor://localhost' } }), hj = await hr.json().catch(() => ({}));
  check(hr.status === 200 && hj.id === 'none' && /^\d{4}-\d{2}-\d{2}$/.test(hj.start) && /^\d{4}-\d{2}-\d{2}$/.test(hj.end) && hj.start > idag && hj.start <= hj.end, `GET /handelse: ingen aktiv händelse ${JSON.stringify(hj)}`);
  check(hr.headers.get('access-control-allow-origin') === 'capacitor://localhost', 'GET /handelse: CORS för appen');

  // ---- APNs på riktigt (påhittad pushkod) ----
  if (LOKAL) console.log('     (lokalt: pushen till Apple hoppas över, ingen APNS_KEY)');
  else {
    const a = (await post('/test/skicka', { nyckel, token: tok() })).apple || {};
    check(a.status === 400 && a.reason === 'BadDeviceToken', `Apple godtar nyckeln och JWT:n (svar ${a.status} ${a.reason})`);
  }

  // ---- s7: morötter till kompisar (en rad per givare och kompis, högst en per dag) ----
  const M1 = await ny('Carrot Giver', 'sv', TZ_DAG), M2 = await ny('Carrot Taker', 'en', TZ_DAG), M3 = await ny('Stranger Pony', 'en', TZ_DAG);
  await post('/van', { id: M1.id, kod: M2.kod });
  const igar = new Date(nu - DAG).toISOString().slice(0, 10);
  const mo0 = await get(`/vanner?id=${M1.id}&dag=${idag}`);
  check(mo0.vanner[0].morot === false && Array.isArray(mo0.moroter) && mo0.moroter.length === 0 && mo0.mina && typeof mo0.mina === 'object', '/vanner har morot:false, moroter:[] och mina:{} (nya fält)');
  check((await post('/morot', { id: M1.id, kod: M2.kod, dag: igar })).ok, '/morot: M1 ger M2 en morot (i går)');
  check((await post('/morot', { id: M1.id, kod: M2.kod, dag: idag })).ok, '/morot: … och en till i dag (samma rad skrivs över)');
  const mo1 = await post('/morot', { id: M1.id, kod: M2.kod, dag: idag });
  check(mo1.ok === false && mo1.fel === 'redan', "en morot till per kompis och dag → fel:'redan'");
  check((await post('/morot', { id: M1.id, kod: M2.kod, dag: igar })).fel === 'redan', "en morot för en äldre dag → fel:'redan'");
  check((await post('/morot', { id: M1.id, kod: M3.kod, dag: idag })).fel === 'van', "morot till någon som inte är kompis → fel:'van'");
  check((await post('/morot', { id: M1.id, kod: '000000', dag: idag })).fel === 'kod', "morot till okänd kod → fel:'kod'");
  check((await post('/morot', { id: M1.id, kod: M1.kod, dag: idag })).fel === 'egen', "morot till sig själv → fel:'egen'");
  check((await post('/morot', { id: M1.id, kod: M2.kod, dag: '2020-01-01' })).fel === 'dag', "morot med fel datum → fel:'dag'");
  check((await post('/morot', { id: crypto.randomUUID(), kod: M2.kod, dag: idag })).fel === 'id', "morot från okänt id → fel:'id'");
  const mo2 = await get(`/vanner?id=${M2.id}&dag=${idag}`);
  check(mo2.moroter.length === 1 && mo2.moroter[0].kod === M1.kod && mo2.moroter[0].namn === 'Carrot Giver' && mo2.moroter[0].dag === idag, `M2 ser moroten från M1 (${JSON.stringify(mo2.moroter)})`);
  check((await get(`/vanner?id=${M1.id}&dag=${idag}`)).vanner.find((x) => x.kod === M2.kod).morot === true, 'M1 ser att moroten till M2 är given i dag');
  check((await get(`/vanner?id=${M1.id}&dag=${new Date(nu + DAG).toISOString().slice(0, 10)}`)).vanner[0].morot === false, '… och i morgon går det att ge en ny');
  const om = (await get(`/vanner?id=${M2.id}&dag=${new Date(nu + DAG).toISOString().slice(0, 10)}`)).moroter;
  check(Array.isArray(om) && om.length === 1 && om[0].dag === idag, 'i morgon syns dagens morot fortfarande (de syns i tre dagar)');
  await post('/van/bort', { id: M2.id, kod: M1.kod });
  check((await get(`/vanner?id=${M2.id}&dag=${idag}`)).moroter.length === 0, 'tas kompisen bort försvinner moroten');

  // ---- s7: spökritten (bästa ritten per spelare och bana, skrivs bara när den blir bättre) ----
  const G1 = await ny('Ghost Rider', 'en', TZ_DAG), G2 = await ny('Ghost Watcher', 'sv', TZ_DAG);
  await post('/van', { id: G1.id, kod: G2.kod });
  const ritt = (tid, fel, extra = {}) => ({ id: G1.id, bana: 'c', tid, fel, hopp: [310, 520, 760, 1001, 1240, 1480], riv: fel ? 4 : 0, look: 'ponny:brun', dag: idag, ...extra });
  check((await post('/spoke', ritt(1840, 4))).ok, '/spoke: första ritten på bana C sparas');
  const s1 = await post('/spoke', ritt(1900, 4));
  check(s1.ok === false && s1.fel === 'samre', "en långsammare ritt → fel:'samre' (inget skrivs)");
  check((await post('/spoke', ritt(1700, 8))).fel === 'samre', 'fler fel är sämre även med bättre tid');
  check((await post('/spoke', ritt(1910, 0))).ok, 'färre fel är bättre (sparas)');
  check((await post('/spoke', ritt(1800, 0))).ok, 'samma fel, bättre tid (sparas, tredje gången i dag)');
  check((await post('/spoke', ritt(1750, 0))).fel === 'grans', "en fjärde förbättring samma dag → fel:'grans'");
  check((await post('/spoke', ritt(1700, 0, { bana: 'x' }))).fel === 'bana', "okänd bana → fel:'bana'");
  check((await post('/spoke', ritt(1700, 0, { hopp: [500, 400] }))).fel === 'data', "hopp som inte stiger → fel:'data'");
  check((await post('/spoke', ritt(1700, 0, { hopp: Array.from({ length: 17 }, (_, i) => i * 50) }))).fel === 'data', "fler än 16 hopp → fel:'data'");
  check((await post('/spoke', ritt(1700, 3))).fel === 'data', "fel som inte är en multipel av 4 → fel:'data'");
  check((await post('/spoke', ritt(1700, 0, { look: '<b>' }))).fel === 'data', "konstigt utseende → fel:'data'");
  check((await post('/spoke', ritt(1700, 0, { riv: 1 << 7 }))).fel === 'data', "riv utanför hindren → fel:'data'");
  check((await post('/spoke', ritt(1700, 0, { id: crypto.randomUUID() }))).fel === 'id', "spöke från okänt id → fel:'id'");
  check((await post('/spoke', ritt(2100, 0, { bana: 'b' }))).ok, 'en annan bana (B) har sin egen rad');
  const gl = await get(`/vanner?id=${G2.id}&dag=${idag}`), gs = gl.vanner.find((x) => x.kod === G1.kod)?.spoke;
  check(gs && gs.c && gs.c.tid === 1800 && gs.c.fel === 0 && gs.c.hopp.join(',') === '310,520,760,1001,1240,1480' && gs.c.riv === 0 && gs.c.look === 'ponny:brun' && gs.b?.tid === 2100, `G2 ser G1:s spöken på bana C och B (${JSON.stringify(gs)})`);
  check(JSON.stringify(gs.c).length < 160, `spöket är kompakt (${JSON.stringify(gs.c).length} tecken)`);
  const gm = await get(`/vanner?id=${G1.id}&dag=${idag}`);
  check(gm.mina?.c?.tid === 1800 && gm.mina?.b?.tid === 2100, 'G1 får sina egna bästa ritter i mina');
  check((await post('/spoke', ritt(1750, 0, { dag: new Date(nu + DAG).toISOString().slice(0, 10) }))).ok, 'nästa dag går det att förbättra igen');
  await post('/bort', { id: G1.id });
  check(Object.keys((await get(`/vanner?id=${G2.id}&dag=${idag}`)).vanner.find((x) => x.kod === G1.kod)?.spoke || {}).length === 0, '/bort tar bort spökritterna');

  // ---- landningssidan och CORS ----
  const ls = await fetch(`${URL_}/v/${A.kod}`), html = await ls.text();
  check(ls.status === 200 && html.includes(`horsestable://v/${A.kod}`) && html.includes('Open Horse Stable') && html.includes('https://apps.apple.com/app/id6850370923'), 'GET /v/<kod>: landningssida med knappen och App Store-länken');
  check((await fetch(`${URL_}/v/abc`)).status === 404, 'GET /v/<trasig kod> → 404');
  const o1 = await fetch(URL_ + '/reg', { method: 'OPTIONS', headers: { origin: 'capacitor://localhost', 'access-control-request-method': 'POST' } });
  check(o1.headers.get('access-control-allow-origin') === 'capacitor://localhost', 'CORS: capacitor://localhost släpps in');
  // (wrangler dev byter ut avsändaren pixelranch.8bitcat.io mot den lokala adressen, så det går bara att prova i drift)
  const o2 = await fetch(`${URL_}/vanner?id=${A.id}`, { headers: { origin: 'https://pixelranch.8bitcat.io' } });
  if (!LOKAL) check(o2.headers.get('access-control-allow-origin') === 'https://pixelranch.8bitcat.io', 'CORS: https://pixelranch.8bitcat.io släpps in');
  const o3 = await fetch(`${URL_}/vanner?id=${A.id}`, { headers: { origin: 'https://exempel.se' } });
  check(!o3.headers.get('access-control-allow-origin'), 'CORS: annan avsändare släpps inte in');
  check((await post('/finnsinte', { id: A.id })).status === 404, 'okänd adress → 404');
} catch (e) { check(false, 'testet kraschade: ' + (e?.stack || e)); }

// ---- städning ----
const st = await Promise.all(alla.map((id) => post('/bort', { id })));
check(st.every((r) => r.ok), `städat: ${alla.length} låtsasinstallationer borttagna`);
const kvar = await Promise.all(alla.slice(0, 5).map((id) => get(`/vanner?id=${id}`)));
check(kvar.every((r) => r.kod === null), '… och de finns inte kvar');
console.log(fel ? `SERVERTEST UNDERKÄNT (${fel})` : 'SERVERTEST GODKÄNT');
process.exit(fel ? 1 : 0);
