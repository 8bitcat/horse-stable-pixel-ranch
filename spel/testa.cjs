// Spelar igenom Horse Stable: Pixel Ranch som en ny spelare i iPhone-storlek (390×844, notch) och tar bilder av alla skärmar.
// node spel/testa.cjs [--lang sv] [--snabb] [--stor]   → bilderna hamnar i spel/bilder/test/ (git ignorerar dem).
// Guiden spelas genom att trycka på de riktiga tryckytorna (window.SPEL.guideMal()), inte på fasta koordinater.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const ROT = path.resolve(arg('--rot') || __dirname), UT = path.join(__dirname, 'bilder', arg('--ut') || 'test');   // --rot app/www provar det som packas
const LANG = arg('--lang') || 'sv', SNABB = process.argv.includes('--snabb'), STOR = process.argv.includes('--stor');   // --stor = 430×932
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 420000);
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port; fs.mkdirSync(UT, { recursive: true });
  const PFX = LANG + (STOR ? 'S' : '') + '-';
  for(const f of fs.readdirSync(UT)) if(f.startsWith(PFX)) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: STOR ? { width: 430, height: 932 } : { width: 390, height: 844 }, deviceScaleFactor: SNABB ? 1 : 3 }), fel = [];
  // provkörningar går aldrig mot de riktiga servrarna (statistik, kompisar, Fler spel)
  await p.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|pixelranch\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
  p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME|net::/.test(m.text())) fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  await p.evaluate(() => window.SPEL.natt(false));   // a7: samma bilder dag som natt (natten provas för sig)
  await p.evaluate(() => window.SPEL.datum('2026-12-20T12:00'));   // s2: samma bilder alla dagar (vinterveckan provas för sig)
  // fix(notis): varje bild kollar att ingen lapp (toast) ligger över en ruta, ett tips eller guidens textruta
  const lappKoll = async (namn) => { const l = await p.evaluate(() => window.SPEL.lappar?.()); if(!l) return;
    for(const t of l.toast) for(const u of l.upptagna) if(t.x < u.x + u.w && t.x + t.w > u.x && t.y < u.y + u.h && t.y + t.h > u.y) fel.push(`${namn}: en lapp ligger över ${u.typ} (${JSON.stringify(t)} / ${JSON.stringify(u)})`); };
  let n = 0; const bild = async (namn) => { n++; await p.waitForTimeout(250); await p.screenshot({ path: path.join(UT, PFX + String(n).padStart(2, '0') + '-' + namn + '.png') }); await lappKoll(namn); };
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const tryck = async (re, vant = 300) => {
    const k = (await kn()).filter(k => re.test(k.id || '')).pop();
    if(!k){ fel.push(`hittar ingen tryckyta ${re} (finns: ${(await kn()).map(k => k.id).join(', ')})`); return false; }
    await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true;
  };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), C = window.SPEL.C; return { steg: s.guide.steg, klar: s.guide.klar, mynt: Math.floor(s.mynt), niva: s.niva, hastar: s.hastar.length, boxar: s.boxar, rosetter: s.rosetter.tot, scen: C.scen, modal: C.modal?.typ || null }; });
  const stang = async () => { await p.evaluate(() => { window.SPEL.C.modal = null; }); await p.waitForTimeout(250); };

  // ---- guiden som ny spelare: tryck alltid på det guiden pekar på ----
  await p.waitForTimeout(1200); await bild('guide-0-valkommen');
  const steg0 = (await S()).steg; await p.mouse.click(30, 420); await p.waitForTimeout(300);
  console.log('tryck utanför under guiden:', (await S()).steg === steg0 ? 'ignorerat ✓' : 'FEL (steg ändrades)');
  const gm = () => p.evaluate(() => window.SPEL.guideMal());
  let senast = '', T0 = Date.now();
  while(Date.now() - T0 < 120000){
    const s = await S(); if(s.klar) break;
    const m = await gm();
    if(!m || !m.mal){ await p.waitForTimeout(150); continue; }   // t.ex. i banan innan handen visas
    const namn = 'guide-' + s.steg + '-' + m.mal.id;
    if(namn !== senast){ await bild(namn); senast = namn; console.log(((Date.now() - T0) / 1000).toFixed(1) + ' s', 'steg', s.steg, '→', m.mal.id, '|', m.text.slice(0, 70)); }
    const k = m.mal;
    if(m.drag){   // borsta: dra fingret fram och tillbaka över hela pälsen
      for(let r = 0; r < 6; r++){ const y = k.y + k.h * (0.2 + r * 0.12); await p.mouse.move(k.x + 4, y); await p.mouse.down(); await p.mouse.move(k.x + k.w - 4, y, { steps: 14 }); await p.mouse.up(); }
      await p.waitForTimeout(400);
    } else { await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(k.id === 'hoppa' ? 120 : 600); }
  }
  if(!(await S()).klar) fel.push('guiden blev inte klar ' + JSON.stringify(await S()));
  console.log('efter guiden:', await S(), ((Date.now() - T0) / 1000).toFixed(1) + ' s');
  await p.waitForTimeout(600); await bild('notisfragan');
  if((await S()).modal === 'notis') await tryck(/^notisJa$/, 500);
  await stang();

  // ---- gården, boxen och bottenlisten ----
  await p.waitForTimeout(1500); await bild('gard-efter-guiden');
  // tryck i glappen mellan knapparna i bottenlisten och snabbraden får inte gå igenom till gården
  for(const [a, b2] of [['navHastar', 'navTrana'], ['navTavla', 'navBygg'], ['sidGava', 'sidUppdrag']]){
    const k = await kn(), A = k.find((q) => q.id === a), B = k.find((q) => q.id === b2);
    if(A && B){ await p.mouse.click((A.x + A.w + B.x) / 2, A.y + A.h / 2); await p.waitForTimeout(400); const s = await S();
      if(s.modal || s.scen !== 'gard'){ fel.push(`tryck mellan ${a} och ${b2} gick igenom: ${JSON.stringify(s)}`); await stang(); await p.evaluate(() => { window.SPEL.C.scen = 'gard'; }); } }
  }
  await tryck(/^box0$/, 60); const svep = await p.evaluate(() => !!window.SPEL.T.svep); await p.screenshot({ path: path.join(UT, PFX + String(++n).padStart(2, '0') + '-svep-in-i-boxen.png') });   // a9: gården glider undan
  if(!svep) fel.push('ingen övergång mellan gården och boxen');
  await p.waitForTimeout(600); await bild('box-kanel');
  await tryck(/^verk_vatten$/, 1300); await bild('box-dricker');   // a8: hästen har gått till hinken och dricker
  if((await p.evaluate(() => window.SPEL.T.boxAnim?.typ)) !== 'drick') fel.push('hästen dricker inte vid Vatten');
  await p.waitForTimeout(2600); await tryck(/^verk_grep$/, 400); await bild('box-grep');
  await tryck(/^kla$/, 500); await bild('ruta-garderob'); await stang();
  await tryck(/^tillbaka$/, 600);
  for(const [id, namn] of [['navHastar', 'hastar'], ['navTrana', 'trana'], ['navTavla', 'tavla'], ['navBygg', 'bygg'], ['navButik', 'butik']]){
    await tryck(new RegExp('^' + id + '$'), 600); await bild('meny-' + namn);
    if(namn === 'hastar'){ await tryck(/^flik_kop$/, 400); await bild('meny-hastar-kop'); await tryck(/^flik_folf$/, 400); await bild('meny-hastar-fol'); }
    if(namn === 'tavla'){ await tryck(/^flik_helg$/, 400); await bild('meny-tavla-helg'); }
    if(namn === 'bygg'){ await p.evaluate(() => window.SPEL.mynt(500)); await tryck(/^flik_forb$/, 400); const f0 = await p.evaluate(() => window.SPEL.S().forb.bana | 0); await tryck(/^forb_bana_k$/, 500); await bild('meny-bygg-forbattra');   // balansen: förbättringar för mynt
      if((await p.evaluate(() => window.SPEL.S().forb.bana | 0)) !== f0 + 1) fel.push('förbättringen köptes inte'); }
    await stang(); await p.evaluate(() => { const C = window.SPEL.C; if(C.scen !== 'gard'){ C.scen = 'gard'; } }); await p.waitForTimeout(200);
  }
  await tryck(/^meny$/, 500); await bild('meny-meny'); await stang();
  for(const m of ['sprak', 'fler', 'kompisar', 'gava', 'uppdrag', 'palsbok', 'mal', 'erbjudande', 'saga', 'brist', 'nyBox', 'paus', 'nyNiva']){
    await p.evaluate((m) => { try { window.SPEL.oppna(m, m === 'brist' ? { saknas: 1200 } : {}); } catch(e){ console.error('oppna ' + m + ': ' + e); } }, m); await p.waitForTimeout(350); await bild('ruta-' + m);
    await stang();
  }

  // ---- en tävling i ponnyklassen ----
  await p.evaluate(() => { const s = window.SPEL.S(); for(const h of s.hastar) h.behov = { mat: 100, ren: 100, glad: 100 }; });
  await p.evaluate(() => window.SPEL.startLopp('tav', null, 'c')); await p.waitForTimeout(400); await bild('bana-startfallan');   // a11: motståndarna väntar i startfållan
  if(!(await p.evaluate(() => window.SPEL.T.lopp?.folk?.length === 5))) fel.push('motståndarna syns inte i tävlingen');
  await p.waitForTimeout(850); await bild('bana-tavling');
  let forbi = false;
  for(let i = 0; i < 160 && (await S()).scen === 'bana' && !(await S()).modal; i++){ if(i % 3 === 0) await p.keyboard.press('Space'); await p.waitForTimeout(150);
    if(!forbi && await p.evaluate(() => { const L = window.SPEL.T.lopp, C = window.SPEL.C, hx = Math.round(C.W * 0.27 / 2) * 2; return !!L?.folk?.some((f) => { const sx = (f.x - L.x) * 1.6 + hx; return f.aktiv && !f.borta && sx > 160 && sx < C.W - 40; }); })){ forbi = true; await bild('bana-motstandare-forbi'); } }
  if(!forbi) fel.push('ingen motståndare red förbi');
  await p.waitForTimeout(1500); await bild('resultat-tavling'); console.log('efter tävlingen:', await S());
  await stang(); await p.evaluate(() => { window.SPEL.C.scen = 'gard'; });

  // ---- a1: en träning utan tryck: hästen snubblar igenom, bommen flyger mot kameran och ryttaren vinglar ----
  await p.evaluate(() => { const s = window.SPEL.S(); s.hastar[0].behov = { mat: 100, ren: 100, glad: 100 }; window.SPEL.startLopp('tran'); });
  for(let i = 0; i < 80 && !(await p.evaluate(() => !!window.SPEL.T.lopp?.hopp)); i++) await p.waitForTimeout(50);
  for(let i = 0; i < 3; i++){ await p.waitForTimeout(i ? 120 : 200); await p.screenshot({ path: path.join(UT, PFX + String(++n).padStart(2, '0') + '-rivning-' + i + '.png') }); }
  if(!(await p.evaluate(() => window.SPEL.T.lopp?.hinder.some((o) => o.los?.length)))) fel.push('rivningen släppte ingen bom');
  await p.evaluate(() => window.SPEL.T.lopp && (window.SPEL.T.lopp.slut = 0.01)); await p.waitForTimeout(1800); await stang(); await p.evaluate(() => { window.SPEL.T.lopp = null; window.SPEL.C.scen = 'gard'; });

  // ---- a7: hästen i boxdörren gnäggar när man kommer ut på gården, och sover på natten ----
  await p.evaluate(() => { const s = window.SPEL.S(); s.hastar[0].behov = { mat: 55, ren: 30, glad: 55 }; window.SPEL.natt(false); window.SPEL.C.scen = 'box'; });
  await p.waitForTimeout(100); await p.evaluate(() => { window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });
  await p.waitForTimeout(450); await p.screenshot({ path: path.join(UT, PFX + String(++n).padStart(2, '0') + '-gard-gnagg.png') });
  if(!(await p.evaluate(() => !!window.SPEL.T.gnagg))) fel.push('gnägget startade inte');
  await p.evaluate(() => window.SPEL.natt(true)); await bild('gard-natt'); await p.evaluate(() => window.SPEL.natt(false));

  // ---- a10: fölet växer upp: glitter, blixt, den vuxna hästen och rutan med färgen ----
  await p.evaluate(() => { window.SPEL.S().boxar = Math.max(3, window.SPEL.S().boxar); window.SPEL.nyttFol('isabell', 200); });
  for(let i = 0; i < 40 && (await S()).modal !== 'folVuxen'; i++) await p.waitForTimeout(100);
  if((await S()).modal !== 'folVuxen') fel.push('rutan när fölet växer upp öppnades inte');
  for(const [ms, namn] of [[300, 'fol-glitter'], [650, 'fol-blixt'], [900, 'fol-vuxen']]){ await p.waitForTimeout(ms); await p.screenshot({ path: path.join(UT, PFX + String(++n).padStart(2, '0') + '-' + namn + '.png') }); }
  await stang();

  // innehållet som är nytt i 1.1 (NYTT) och dressyren (DRESSYR) provas bara när de är på; annars får inget av det synas
  const { NYTT, DRESSYR } = await p.evaluate(() => ({ NYTT: window.SPEL.NYTT, DRESSYR: window.SPEL.DRESSYR })); console.log('NYTT', NYTT, 'DRESSYR', DRESSYR);
  if(!NYTT){ await p.evaluate(() => { const s = window.SPEL.S(); for(const h of s.hastar){ h.behov = { mat: 100, ren: 100, glad: 100 }; h.hjartan = 90; } window.SPEL.datum('2026-12-29T12:00'); window.SPEL.T.tipsNu = null; window.SPEL.oppnaBox(s.hastar[0].id); });
    await p.waitForTimeout(700); await bild('utan-nytt-box'); let ids = (await kn()).map((k) => k.id);
    await p.evaluate(() => window.SPEL.oppna('tavla')); await p.waitForTimeout(300); await bild('utan-nytt-tavla'); ids = ids.concat((await kn()).map((k) => k.id)); await stang();
    await p.evaluate(() => window.SPEL.oppna('kompisar')); await p.waitForTimeout(300); await bild('utan-nytt-kompisar'); ids = ids.concat((await kn()).map((k) => k.id)); await stang();
    await p.evaluate(() => { window.SPEL.T.box = null; window.SPEL.C.scen = 'gard'; }); await p.waitForTimeout(700); await bild('utan-nytt-gard'); ids = ids.concat((await kn()).map((k) => k.id));
    const fy = ids.filter((id) => /^(dop|band|trick|vard_|utritt|dressyr|spoke_|sid_|elev)/.test(id || '')); if(fy.length) fel.push('nytt innehåll syns fast NYTT är av: ' + fy.join(', '));
    await p.evaluate(() => window.SPEL.datum('2026-12-20T12:00')); }
  if(NYTT){
  // ---- s1: döp en ny häst när den köps, och döp om Kanel med pennan i boxen ----
  await p.evaluate(() => { const s = window.SPEL.S(); s.mynt += 20000; s.boxar = Math.max(4, s.boxar); window.SPEL.C.scen = 'gard'; window.SPEL.oppna('hastar', { flik: 'kop' }); });
  await p.waitForTimeout(400); await tryck(/^kop_ponny_.*_k$/, 500); await bild('namn-ny-hast');
  if((await S()).modal !== 'namn') fel.push('ingen namnruta när en häst köps');
  await tryck(/^namnFalt$/, 200); await p.keyboard.type('Blixtrande'); await p.waitForTimeout(300); await bild('namn-skrivet');
  await tryck(/^namnOk$/, 400);
  if(!(await p.evaluate(() => window.SPEL.S().hastar.some((h) => h.namn === 'Blixtrande')))) fel.push('det nya namnet sparades inte');
  await p.evaluate(() => window.SPEL.oppnaBox(window.SPEL.S().hastar[0].id)); await p.waitForTimeout(700);
  await tryck(/^dop$/, 400); await tryck(/^namnFalt$/, 200); await p.keyboard.type('Kanelbullen12345'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); await bild('namn-omdopt');
  if((await p.evaluate(() => window.SPEL.S().hastar[0].namn)) !== 'Kanelbullen1') fel.push('omdöpet (högst 12 tecken) blev fel: ' + await p.evaluate(() => window.SPEL.S().hastar[0].namn));
  await tryck(/^tillbaka$/, 600);

  // ---- s2: vinterveckan: snö, julgran och vintertäcken på gården, och Nyårscupen med snöflingerosetten ----
  if((await p.evaluate(() => window.SPEL.datum('2026-12-28T12:00'))) !== 'vinter') fel.push('vinterveckan startade inte 28 dec');
  await p.evaluate(() => { const s = window.SPEL.S(); for(const h of s.hastar) h.behov = { mat: 100, ren: 100, glad: 100 }; window.SPEL.T.box = null; window.SPEL.C.modal = null; window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });
  await p.waitForTimeout(1600); await bild('vinter-gard-tips');
  await p.evaluate(() => { window.SPEL.T.tipsNu = null; }); await p.waitForTimeout(300); await bild('vinter-gard');
  if(!(await kn()).some((k) => k.id === 'sid_nyar')) fel.push('Nyårscupen saknas i snabbraden');
  await tryck(/^sid_nyar$/, 500); await bild('vinter-nyarscupen');
  if((await S()).modal !== 'tavla' || !(await kn()).some((k) => k.id === 'flik_nyar')) fel.push('Nyårscupens flik öppnades inte');
  await tryck(/^cupStart$/, 400);
  if((await S()).scen !== 'bana') fel.push('Nyårscupen startade inte');
  await p.evaluate(() => { for(const m of window.SPEL.T.lopp?.mot || []) m.fel = 99; });   // motståndarna river allt, så att rosetten vinns
  await p.waitForTimeout(1400); await bild('vinter-bana');
  for(let i = 0; i < 200 && (await S()).scen === 'bana' && !(await S()).modal; i++){ if(i % 3 === 0) await p.keyboard.press('Space'); await p.waitForTimeout(150); }
  await p.waitForTimeout(1500); await bild('vinter-resultat');
  if((await p.evaluate(() => window.SPEL.T.senastRes?.rosett)) !== 'snoflinga' || !(await p.evaluate(() => window.SPEL.S().rosetter.snoflinga === 1))) fel.push('snöflingerosetten delades inte ut');
  await stang(); await p.evaluate(() => { window.SPEL.T.lopp = null; window.SPEL.C.scen = 'gard'; window.SPEL.oppna('mal'); }); await p.waitForTimeout(400); await bild('vinter-rosettvagg'); await stang();
  if((await p.evaluate(() => window.SPEL.datum('2027-01-07T12:00'))) !== null) fel.push('vinterveckan slog inte av sig efter 6 jan');
  await p.evaluate(() => { window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; }); await p.waitForTimeout(400); await bild('efter-vinter');
  if((await kn()).some((k) => k.id === 'sid_nyar')) fel.push('Nyårscupen syns efter 6 jan');
  await p.evaluate(() => window.SPEL.datum('2026-12-20T12:00'));

  // ---- s3: bandet till hästen: fem hjärtan i boxen, hälsningen, tricken, rutan och ett större hoppfönster på nivå 5 ----
  await p.evaluate(() => { const s = window.SPEL.S(), h = s.hastar[0]; h.hjartan = 9; h.behov = { mat: 50, ren: 60, glad: 60 }; s.tips.dop = true; s.tips.band = true; s.tips.trick = true; window.SPEL.T.tipsNu = null; window.SPEL.oppnaBox(h.id); });
  await p.waitForTimeout(700); await tryck(/^verk_ho$/, 900); await bild('band-niva-upp');
  if((await p.evaluate(() => window.SPEL.S().hastar[0].hjartan)) !== 10) fel.push('hjärtat räknades inte vid hö');
  await p.evaluate(() => { const s = window.SPEL.S(); s.hastar[0].hjartan = 60; window.SPEL.oppnaBox(s.hastar[0].id); });
  if((await p.evaluate(() => window.SPEL.T.boxAnim.typ)) !== 'halsa') fel.push('hästen hälsade inte på band nivå 4');
  await p.waitForTimeout(1000); await bild('band-halsar');
  await tryck(/^band$/, 400); await bild('band-ruta');
  if((await S()).modal !== 'band') fel.push('bandrutan öppnades inte');
  await stang(); await p.waitForTimeout(800);
  await tryck(/^trick$/, 600); await bild('band-trick-stegra');
  if((await p.evaluate(() => window.SPEL.T.boxAnim.vad)) !== 'stegra') fel.push('tricket stegra startade inte');
  await p.waitForFunction(() => window.SPEL.T.boxAnim.typ === 'idle', null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200); await tryck(/^trick$/, 800); await bild('band-trick-buga');
  if((await p.evaluate(() => window.SPEL.T.boxAnim.vad)) !== 'buga') fel.push('tricket buga startade inte på nivå 4');
  await p.waitForTimeout(1500);
  const bra = await p.evaluate(() => { const s = window.SPEL.S(), h = s.hastar[0], T = window.SPEL.T; h.behov = { mat: 100, ren: 100, glad: 100 }; const r = [];
    for(const n of [60, 100]){ h.hjartan = n; window.SPEL.startLopp('tran'); r.push(T.lopp.bra); T.lopp = null; } window.SPEL.C.scen = 'gard'; return r; });
  if(!(Math.abs(bra[1] / bra[0] - 1.08) < 0.001)) fel.push('nivå 5 gav inte +8 % hoppfönster: ' + bra.join(' → '));
  await p.evaluate(() => { window.SPEL.C.scen = 'box'; }); await p.waitForTimeout(100);
  await p.evaluate(() => { window.SPEL.T.box = null; window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });
  const kanel = () => p.evaluate(() => { const v = window.SPEL.T.vandrare.get(window.SPEL.S().hastar[0].id); return v ? { x: Math.round(v.x), y: Math.round(v.y), halsa: !!v.halsa, nyss: !!v.hjarta && window.SPEL.C.t - v.hjarta < 1.5 } : null; });
  let grind = null; for(let i = 0; i < 40 && !grind?.nyss; i++){ await p.waitForTimeout(150); grind = await kanel(); }
  await bild('band-grinden');
  if(!grind?.nyss || grind.y < 130 || grind.x < 120 || grind.x > 250) fel.push('hästen kom inte fram till grinden: ' + JSON.stringify(grind));

  // ---- s4: ridskolan med elever: barn rider i hagen, lärarhästen väljs och kassan hämtas ----
  await p.evaluate(() => { const s = window.SPEL.S(); s.niva = Math.max(2, s.niva); s.lektion.t = Date.now() - 3 * 3600e3; for(const h of s.hastar) h.behov = { mat: 100, ren: 100, glad: 100 };
    window.SPEL.T.tipsNu = null; window.SPEL.T.box = null; window.SPEL.C.modal = null; window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });
  await p.waitForTimeout(1500); await bild('ridskola-hagen');
  if(!(await kn()).some((k) => k.id === 'elev1') || !(await kn()).some((k) => k.id === 'elev2')) fel.push('inga elever rider i hagen');
  await p.evaluate(() => { window.SPEL.T.tipsNu = null; });
  if((await kn()).some((k) => k.id === 'sidLektion')) await tryck(/^sidLektion$/, 500); else { await p.evaluate(() => window.SPEL.oppna('ridskola')); await p.waitForTimeout(500); }
  await bild('ridskola-ruta');
  if((await S()).modal !== 'ridskola') fel.push('ridskolans ruta öppnades inte');
  const ny = await p.evaluate(() => window.SPEL.S().hastar.filter((h) => !h.fol && h.box >= 0)[1].id);
  await tryck(new RegExp('^larare_' + ny + '_k$'), 300);
  if((await p.evaluate(() => window.SPEL.S().lektion.larare)) !== ny) fel.push('lärarhästen gick inte att välja');
  const fore = await p.evaluate(() => window.SPEL.S().mynt);
  await tryck(/^lektionHamta$/, 700); await bild('ridskola-hamtat');
  const plus = await p.evaluate((f) => Math.round(window.SPEL.S().mynt - f), fore);
  if(!(plus >= 3 * 8 * 3)) fel.push('kassan gav för lite: ' + plus);
  await stang();

  // ---- s5: utritten: lugn ritt genom skogen och längs stranden, äpplen och hästskor, inga fel ----
  await p.evaluate(() => { const s = window.SPEL.S(), h = s.hastar[0]; h.behov = { mat: 100, ren: 100, glad: 100 }; s.tips.utritt = false; window.SPEL.T.tipsNu = null; window.SPEL.oppnaBox(h.id); });
  await p.waitForTimeout(900); await bild('utritt-tips');
  if(!(await kn()).some((k) => k.id === 'utritt')) fel.push('knappen Utritt saknas i boxen');
  await p.evaluate(() => { window.SPEL.T.tipsNu = null; });
  const fore5 = await p.evaluate(() => window.SPEL.S().mynt);
  await tryck(/^utritt$/, 300);
  if((await p.evaluate(() => window.SPEL.T.lopp?.typ)) !== 'utritt') fel.push('utritten startade inte');
  const hogNara = () => p.evaluate(() => { const L = window.SPEL.T.lopp; return !!L?.saker?.some((s) => s.hog && !s.tagen && !s.miss && s.x - L.x < 115 && s.x - L.x > 60); });
  let skogBild = false;
  for(let i = 0; i < 60; i++){ await p.waitForTimeout(100); if(await hogNara()) await p.evaluate(() => window.SPEL.hoppa()); if(!skogBild && i === 25){ skogBild = true; await bild('utritt-skogen'); } }
  if(await p.evaluate(() => window.SPEL.T.lopp?.hinder?.length)) fel.push('utritten har hinder');
  await p.evaluate(() => { const L = window.SPEL.T.lopp; L.x = Math.max(L.x, L.byte + 250); });
  for(let i = 0; i < 30; i++){ await p.waitForTimeout(100); if(await hogNara()) await p.evaluate(() => window.SPEL.hoppa()); }
  await bild('utritt-stranden');
  const plock = await p.evaluate(() => ({ ...window.SPEL.T.lopp.plock }));
  if(!(plock.apple + plock.sko >= 2)) fel.push('utritten plockade nästan inget: ' + JSON.stringify(plock));
  await p.evaluate(() => { const L = window.SPEL.T.lopp; L.x = Math.max(L.x, L.mal - 120); });
  for(let i = 0; i < 60 && (await S()).modal !== 'utrittKlar'; i++) await p.waitForTimeout(100);
  await p.waitForTimeout(1500); await bild('utritt-klar');
  if((await S()).modal !== 'utrittKlar') fel.push('utrittens resultat visades inte');
  const res5 = await p.evaluate(() => window.SPEL.T.senastRes);
  if(res5?.loppTyp !== 'utritt' || res5.mynt !== res5.sko * 3) fel.push('utrittens belöning stämmer inte: ' + JSON.stringify(res5));
  if(Math.round((await p.evaluate(() => window.SPEL.S().mynt)) - fore5) < (res5?.mynt | 0)) fel.push('mynten för hästskorna kom inte in');
  await stang(); await p.evaluate(() => { window.SPEL.T.lopp = null; window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });

  // ---- s9: mer hästvård: hovar, fläta och bad i boxen, en gång per dag ----
  await p.evaluate(() => { const s = window.SPEL.S(), h = s.hastar[0]; h.smuts = [1, 1, 1, 0, 1, 1, 0, 1]; h.behov = { mat: 90, ren: 30, glad: 50 }; h.vard = null; h.flatad = null; s.tips.vard = false; s.tips.utritt = true;
    window.SPEL.T.tipsNu = null; window.SPEL.oppnaBox(h.id); window.SPEL.T.boxAnim = { typ: 'idle', t: 0 }; });
  await p.waitForTimeout(900); await bild('vard-tips');
  for(const id of ['hovar', 'flata', 'bad']) if(!(await kn()).some((k) => k.id === 'vard_' + id)) fel.push('vårdknappen saknas: ' + id);
  await p.evaluate(() => { window.SPEL.T.tipsNu = null; });
  const fore9 = await p.evaluate(() => window.SPEL.S().mynt);
  await tryck(/^vard_hovar$/, 900); await bild('vard-hovar');
  if((await p.evaluate(() => window.SPEL.T.boxAnim.typ)) !== 'hov') fel.push('hovarna rensades inte');
  await p.waitForFunction(() => window.SPEL.T.boxAnim.typ === 'idle', null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200); await tryck(/^vard_flata$/, 1900); await bild('vard-flata');
  if(!(await p.evaluate(() => !!window.SPEL.flatHex(window.SPEL.S().hastar[0])))) fel.push('manen fick inga flätor');
  await p.waitForFunction(() => window.SPEL.T.boxAnim.typ === 'idle', null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(200); await tryck(/^vard_bad$/, 900); await bild('vard-bad');
  if((await p.evaluate(() => window.SPEL.T.boxAnim.typ)) !== 'bad') fel.push('badet startade inte');
  await p.waitForFunction(() => window.SPEL.T.boxAnim.typ === 'idle', null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(400); await bild('vard-klar');
  const v9 = await p.evaluate(() => { const h = window.SPEL.S().hastar[0]; return { ren: h.behov.ren, smuts: h.smuts.some(Boolean), vard: h.vard }; });
  if(v9.ren < 99 || v9.smuts) fel.push('badet gjorde inte hästen ren: ' + JSON.stringify(v9));
  if(!(v9.vard?.hovar && v9.vard?.flata && v9.vard?.bad)) fel.push('vården sparades inte: ' + JSON.stringify(v9.vard));
  const plus9 = await p.evaluate((f) => Math.round(window.SPEL.S().mynt - f), fore9);
  if(plus9 < 14) fel.push('vården gav för lite mynt: ' + plus9);
  await tryck(/^vard_hovar$/, 300);
  if((await p.evaluate(() => window.SPEL.T.boxAnim.typ)) === 'hov') fel.push('hovarna gick att rensa två gånger samma dag');
  await p.evaluate(() => { window.SPEL.T.box = null; window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });

  }
  if(DRESSYR){
  // ---- s8: dressyr i takt: från boxen till fliken Dressyr, ett program med tryck på slagen, pausen stannar klockan ----
  await p.evaluate(() => { const s = window.SPEL.S(), h = s.hastar[0]; h.behov = { mat: 100, ren: 100, glad: 100 }; window.SPEL.T.tipsNu = null; window.SPEL.oppnaBox(h.id); window.SPEL.T.boxAnim = { typ: 'idle', t: 0 }; });
  await p.waitForTimeout(500); await tryck(/^dressyr$/, 600); await bild('dressyr-flik');
  if(!(await kn()).some((k) => /^dressyr_c(_k)?$/.test(k.id))) fel.push('fliken Dressyr saknar klasserna');
  const fore8 = await p.evaluate(() => ({ mynt: window.SPEL.S().mynt, ros: window.SPEL.S().rosetter.tot, lyd: window.SPEL.S().hastar[0].stats[2] }));
  await tryck(/^dressyr_c(_k)?$/, 300);
  if((await S()).scen !== 'dressyr') fel.push('dressyren startade inte: ' + JSON.stringify(await S()));
  // spelaren trycker på varje slag utom vart fjärde (tryck görs i sidan, på musikens eller bildrutornas klocka)
  await p.evaluate(() => { let n = 0, sist = null; const tick = () => { const Dr = window.SPEL.T.dressyr; if(!Dr || Dr.slut) return; const t = window.SPEL.dressyrTid();
    if(t != null){ const c = Dr.cues.find((q) => !q.res); if(c && c !== sist && Math.abs(c.t - t) < 0.035){ sist = c; if(++n % 4) window.SPEL.dressyrTryck(); } } requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  await p.waitForTimeout(9000); await bild('dressyr-ritt');
  const fp = await p.evaluate(() => window.SPEL.dressyrTid()); await p.evaluate(() => window.SPEL.oppna('paus')); await p.waitForTimeout(1500);
  const fp2 = await p.evaluate(() => window.SPEL.dressyrTid()); await bild('dressyr-paus');
  if(fp2 - fp > 0.25) fel.push('pausen stannade inte dressyrens klocka: ' + (fp2 - fp).toFixed(2) + ' s');
  await stang();   // spelaren från början fortsätter trycka (den står still medan pausrutan är öppen)
  const kalla = await p.evaluate(() => window.SPEL.T.dressyr?.kalla); console.log('dressyrens klocka:', kalla);
  for(let i = 0; i < 80 && (await S()).modal !== 'dressyrKlar'; i++) await p.waitForTimeout(250);
  await p.waitForTimeout(2600); await bild('dressyr-klar');
  if((await S()).modal !== 'dressyrKlar') fel.push('dressyrens resultat visades inte');
  const r8 = await p.evaluate(() => window.SPEL.T.senastRes), efter8 = await p.evaluate(() => ({ mynt: window.SPEL.S().mynt, ros: window.SPEL.S().rosetter.tot, lyd: window.SPEL.S().hastar[0].stats[2] }));
  const n8 = r8?.res ? r8.res.perfekt + r8.res.bra + r8.res.miss : 0;
  if(r8?.loppTyp !== 'dressyr' || n8 !== 16) fel.push('dressyren räknade fel antal steg: ' + JSON.stringify(r8));
  else { if(r8.res.miss < 3 || r8.res.perfekt + r8.res.bra < 10) fel.push('takten bedömdes konstigt: ' + JSON.stringify(r8.res));
    if(r8.plac && efter8.ros !== fore8.ros + 1) fel.push('rosetten för dressyren kom inte');
    if(Math.round(efter8.mynt - fore8.mynt) < r8.mynt) fel.push('pengarna för dressyren kom inte in');
    if(!(efter8.lyd > fore8.lyd)) fel.push('lydnaden ökade inte'); }
  console.log('dressyr:', JSON.stringify(r8?.res), r8?.pct + ' %', 'plats', r8?.plac);
  await p.evaluate(() => { window.SPEL.C.modal = null; window.SPEL.T.dressyr = null; window.SPEL.T.box = null; window.SPEL.C.scen = 'gard'; window.SPEL.cam.y = 0; });

  }
  if(NYTT){
  // ---- s7: kompisar: morötter och spökritt. Den riktiga servern är fortsatt spärrad; kompisvägarna får fasta svar här ----
  const idag7 = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  await p.evaluate(() => { localStorage.removeItem('pixelranch.vanner'); const C = window.SPEL.C; C.modal = null; C.scen = 'gard'; window.SPEL.T.box = null; });
  // utan server (500; 503 provas av rutan ovan): inga kompisar, inga fel, och spökbanan går ändå att rida
  const RE7 = /pixelranch\.8bitcat\.io\/vanner/;
  await p.route(RE7, (r) => r.fulfill({ status: 500, contentType: 'text/html', body: '<h1>500</h1>' }));
  await p.evaluate(() => window.SPEL.oppna('kompisar')); await p.waitForTimeout(900); await bild('kompisar-server-500');
  if((await kn()).some((k) => /^morot_/.test(k.id))) fel.push('kompisar visades fast servern svarade 500');
  if(!(await kn()).some((k) => /^spoke_c(_k)?$/.test(k.id))) fel.push('spökbanan saknas när servern inte svarar');
  await stang(); await p.unroute(RE7);
  const van7 = { vanner: 0, morot: [], spoke: [] };
  const spoke7 = { tid: 1335, fel: 0, hopp: [247, 452, 657, 862, 1067, 1272], riv: 0, look: 'arab:skimmel' };
  const lista7 = () => ({ kod: '654321', vanner: [
    { kod: '111111', namn: 'Ella', rang: 3, streak: 4, idag: { stjarnor: 2, tips: 0, ledtradar: 0, t: 1 }, inne: true, lanad: null, morot: false, spoke: { c: spoke7 } },
    { kod: '222222', namn: 'Theo', rang: 1, streak: 0, idag: null, inne: false, lanad: null, morot: true, spoke: {} }],
  moroter: [{ kod: '222222', namn: 'Theo', dag: idag7 }], mina: {} });
  const RE7b = /pixelranch\.8bitcat\.io\/(vanner|morot|spoke|reg)/;
  await p.route(RE7b, (r) => { const u = r.request().url(), b = r.request().postData() || '', j = (o) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) });
    if(/\/vanner/.test(u)){ van7.vanner++; return j(lista7()); }
    if(/\/morot/.test(u)){ van7.morot.push(JSON.parse(b || '{}')); return j({ ok: true }); }
    if(/\/spoke/.test(u)){ van7.spoke.push(b); return j({ ok: true }); }
    return j({ kod: '654321' }); });
  const extra0 = await p.evaluate(() => window.SPEL.S().morotExtra | 0);
  await p.evaluate(() => window.SPEL.oppna('kompisar')); await p.waitForTimeout(900); await bild('kompisar-morot-spoke');
  const extra1 = await p.evaluate(() => window.SPEL.S().morotExtra | 0);
  if(extra1 !== extra0 + 1) fel.push(`moroten från Theo blev inte en extra morot (${extra0} → ${extra1})`);
  for(const id of ['morot_111111_k', 'morot_222222_k', 'spoke_c_k']) if(!(await kn()).some((k) => k.id === id)) fel.push('kompisrutan saknar ' + id);
  await tryck(/^morot_111111_k$/, 700); await bild('kompisar-morot-given');
  await tryck(/^morot_111111_k$/, 400); await tryck(/^morot_222222_k$/, 400);
  if(van7.morot.length !== 1 || van7.morot[0].kod !== '111111' || van7.morot[0].dag !== idag7) fel.push('moroten skickades fel: ' + JSON.stringify(van7.morot));
  await stang(); await p.evaluate(() => window.SPEL.oppna('kompisar')); await p.waitForTimeout(600); await stang();
  if(van7.vanner !== 1) fel.push(`kompislistan hämtades ${van7.vanner} gånger inom 10 minuter (ska vara 1)`);
  if((await p.evaluate(() => window.SPEL.S().morotExtra | 0)) !== extra1) fel.push('samma morot räknades två gånger');
  // spökritten på bana C mot Ellas spöke; en spelare som hoppar i tid på varje hinder
  await p.evaluate(() => { const s = window.SPEL.S(); for(const h of s.hastar) h.behov = { mat: 100, ren: 100, glad: 100 }; });
  const spela7 = () => p.evaluate(() => { let sist = null; const tick = () => { const Lp = window.SPEL.T.lopp; if(!Lp || Lp.slut) return; const o = Lp.hinder.find((q) => !q.res);
    if(o && !Lp.hopp && Lp.start <= 0 && o !== sist && o.x - Lp.x - Lp.v * Lp.J / 2 <= 6){ sist = o; window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const lopp7 = () => p.evaluate(() => { const Lp = window.SPEL.T.lopp; return Lp ? { typ: Lp.typ, spoke: Lp.spoke?.namn || null, x: Lp.hinder.map((o) => `${o.id}@${Math.round(o.x)}`).join(' ') } : null; });
  await p.evaluate(() => window.SPEL.oppna('kompisar')); await p.waitForTimeout(500); await tryck(/^spoke_c_k$/, 300);
  const L7 = await lopp7();
  if(L7?.typ !== 'spoke' || L7?.spoke !== 'Ella') fel.push('spökritten startade inte mot Ellas spöke: ' + JSON.stringify(L7));
  await bild('spokritt-start'); await spela7();
  let spokeBild = false;
  for(let i = 0; i < 150 && (await S()).scen === 'bana' && !(await S()).modal; i++){ await p.waitForTimeout(150);
    if(!spokeBild){ const g7 = await p.evaluate(() => { const s = window.SPEL.spokeLage(), Lp = window.SPEL.T.lopp; return s && Lp ? { d: s.x - Lp.x, hopp: s.hopp ? s.hopp.p : null, t: Lp.tid } : null; });
      if(g7 && g7.t > 3 && g7.hopp != null && g7.hopp > 0.2 && g7.hopp < 0.5 && Math.abs(g7.d) < 200){ spokeBild = true; await bild('spokritt-hopp'); } } }
  if(!spokeBild) fel.push('spöket syntes aldrig hoppa nära hästen');
  await p.waitForTimeout(2600); await bild('spokritt-klar');
  const r7 = await p.evaluate(() => window.SPEL.T.senastRes);
  if((await S()).modal !== 'spokeKlar' || r7?.loppTyp !== 'spoke') fel.push('spökrittens resultat visades inte: ' + JSON.stringify(await S()));
  else { if(!r7.nyBast || r7.spoke?.namn !== 'Ella' || r7.egen?.hopp?.length !== 6) fel.push('spökritten räknades fel: ' + JSON.stringify(r7));
    if(van7.spoke.length !== 1) fel.push(`rekordet skickades ${van7.spoke.length} gånger (ska vara 1)`);
    else { const sb = JSON.parse(van7.spoke[0]); if(sb.bana !== 'c' || sb.hopp.length !== 6 || van7.spoke[0].length > 300 || sb.tid !== r7.egen.tid) fel.push('rekordet skickades fel: ' + van7.spoke[0]); }
    if(!(await p.evaluate(() => window.SPEL.S().spoke?.c?.sand))) fel.push('rekordet märktes inte som skickat'); }
  console.log('spökritt:', JSON.stringify({ egen: r7?.egen && { tid: r7.egen.tid, fel: r7.egen.fel, hopp: r7.egen.hopp }, spoke: r7?.spoke, slog: r7?.slog, mynt: r7?.mynt, bonus: r7?.bonus || 0 }), 'skickat:', van7.spoke[0]);
  // rid igen: samma bana (fröet), och sämre än rekordet skickas inte
  await tryck(/^spokeIgen$/, 400); const L7b = await lopp7();
  if(L7b?.x !== L7?.x) fel.push('spökbanan blev inte samma andra gången: ' + L7?.x + ' / ' + L7b?.x);
  await p.evaluate(() => window.SPEL.oppna('paus')); await p.waitForTimeout(300); await tryck(/^pausAvbryt$/, 400);
  if(van7.spoke.length !== 1) fel.push('en avbruten ritt skickades');
  await p.unroute(RE7b); await p.evaluate(() => { const C = window.SPEL.C; C.modal = null; C.scen = 'gard'; window.SPEL.T.box = null; window.SPEL.T.lopp = null; });
  console.log('kompisar: listan hämtad', van7.vanner, 'gång, morötter skickade', van7.morot.length, ', rekord skickade', van7.spoke.length);

  }
  // ---- nivåerna: hoppa upp nivå för nivå ----
  for(let i = 0; i < 9; i++){
    await p.evaluate(() => { const s = window.SPEL.S(); s.mynt += 2e6; window.SPEL.nastaNiva(true); window.SPEL.C.modal = null; });
    await p.waitForTimeout(300);
  }
  await p.evaluate(() => { const s = window.SPEL.S(); s.boxar = 8; for(const id of ['sadel', 'bete', 'ridhus', 'folstall', 'bassang', 'arena']) s.bygg[id] = { klar: Date.now() - 1000 }; });
  await p.waitForTimeout(1500); await bild('niva-10');
  await p.mouse.move(195, 300); await p.mouse.down(); await p.mouse.move(195, 700, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(400);
  await bild('niva-10-skrollad');
  await p.mouse.move(195, 700); await p.mouse.down(); await p.mouse.move(195, 100, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(400);
  await bild('niva-10-nere');

  console.log('slut:', await S());
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 1500))]);   // Edge kan hänga i över en minut vid stängning
  srv.close(); process.exit(fel.length ? 1 : 0);
});
