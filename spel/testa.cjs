// Spelar igenom Horse Stable: Pixel Ranch som en ny spelare i iPhone-storlek (390×844, notch) och tar bilder av alla skärmar.
// node spel/testa.cjs [--lang en] [--snabb]   → bilderna hamnar i spel/bilder/ (git ignorerar dem).
// Guiden spelas genom att trycka på de riktiga tryckytorna (window.SPEL.kn()), inte på fasta koordinater.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = __dirname, UT = path.join(ROT, 'bilder');
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LANG = arg('--lang') || 'sv', SNABB = process.argv.includes('--snabb'), STOR = process.argv.includes('--stor');   // --stor = 430×932
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 400000);
const srv = http.createServer((q, s) => { const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port; fs.mkdirSync(UT, { recursive: true });
  for(const f of fs.readdirSync(UT)) if(f.startsWith(LANG + (STOR ? 'S' : '') + '-')) fs.unlinkSync(path.join(UT, f));
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: STOR ? { width: 430, height: 932 } : { width: 390, height: 844 }, deviceScaleFactor: SNABB ? 1 : 3 }), fel = [];
  p.on('pageerror', e => fel.push(String(e.stack || e))); p.on('console', m => { if(m.type() === 'error' && !/Failed to load resource|ERR_NAME|net::/.test(m.text())) fel.push(m.text()); });
  await p.goto(`http://127.0.0.1:${port}/index.html?lang=${LANG}&testkop=1&testnotis=1&notch=1`);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
  let n = 0; const bild = async (namn) => { n++; await p.waitForTimeout(250); await p.screenshot({ path: path.join(UT, LANG + (STOR ? 'S' : '') + '-' + String(n).padStart(2, '0') + '-' + namn + '.png') }); };
  const kn = () => p.evaluate(() => window.SPEL.kn());
  const tryck = async (re, vant = 300) => {
    const k = (await kn()).filter(k => re.test(k.id || '')).pop();
    if(!k){ fel.push(`hittar ingen tryckyta ${re} (finns: ${(await kn()).map(k => k.id).join(', ')})`); return false; }
    await p.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await p.waitForTimeout(vant); return true;
  };
  const S = () => p.evaluate(() => { const s = window.SPEL.S(), T = window.SPEL.T, C = window.SPEL.C; return { steg: s.guide.steg, klar: s.guide.klar, mynt: Math.floor(s.mynt), dia: s.dia, niva: s.niva, rum: s.rum.length, pat: T.pat.length, modal: C.modal?.typ || null, plac: C.plac?.typ || null }; });
  const vanta = async (fn, text, ms = 40000) => { try { await p.waitForFunction(fn, null, { timeout: ms, polling: 200 }); return true; } catch { fel.push('väntade förgäves: ' + text + ' ' + JSON.stringify(await S())); return false; } };
  const tryckGuide = async () => { // tryck på det guiden pekar på (det enda utöver ghoppa som släpps igenom)
    const ks = (await kn()).filter(k => k.id && k.id !== 'ghoppa'); return ks.length ? ks : null; };

  // ---- guiden som ny spelare: tryck alltid på det guiden pekar på (window.SPEL.guideMal()) ----
  await p.waitForTimeout(1000); await bild('guide-0-valkommen');
  const steg0 = (await S()).steg; await p.mouse.click(195, 300); await p.waitForTimeout(300); console.log('tryck utanför under guiden:', (await S()).steg === steg0 && steg0 <= 1 ? 'ignorerat ✓' : 'FEL (steg ' + steg0 + ')');
  const gm = () => p.evaluate(() => window.SPEL.guideMal());
  let senast = '', varv = 0; const T0 = Date.now();
  while(varv++ < 60){
    const s = await S(); if(s.klar) break;
    let m = await gm(); const t0 = Date.now();
    while(m && m.vanta && Date.now() - t0 < 60000){ await p.waitForTimeout(400); m = await gm(); }
    if(!m) continue;
    if(m.vanta){ fel.push('guiden står och väntar: ' + m.text + ' ' + JSON.stringify(await S())); break; }
    const namn = 'guide-' + s.steg + '-' + (m.mal ? m.mal.id : 'nasta');
    if(namn !== senast){ await bild(namn); senast = namn; }
    console.log(((Date.now() - T0) / 1000).toFixed(1) + ' s', 'guide steg', s.steg, '→', m.mal ? m.mal.id : (m.nasta ? 'Nästa' : '?'), '|', m.text.slice(0, 70));
    if(m.mal){ await p.mouse.click(m.mal.x + m.mal.w / 2, m.mal.y + m.mal.h / 2); await p.waitForTimeout(600); }
    else if(m.nasta) await tryck(/^gnasta$/, 900);
    else { fel.push('guiden pekar inte på något: ' + m.text); break; }
  }
  if(!(await S()).klar) fel.push('guiden blev inte klar ' + JSON.stringify(await S()));
  console.log('efter guiden:', await S());
  await bild('notisfragan');
  if((await S()).modal === 'notis') await tryck(/^notisJa$/, 500);
  await p.evaluate(() => { window.SPEL.C.modal = null; });

  // ---- vanligt spel en stund ----
  await p.waitForTimeout(15000); await bild('spel-efter-guiden');
  console.log('efter 15 s:', await S());
  for(const [mod, namn] of [['navBygg', 'bygg'], ['navPersonal', 'personal'], ['navButik', 'butik'], ['navMer', 'mer']]){
    await tryck(new RegExp('^' + mod + '$'), 500); await bild('meny-' + namn);
    if(namn === 'butik'){ await tryck(/^flik_dia$/, 400); await bild('meny-butik-diamanter'); }
    await p.evaluate(() => { window.SPEL.C.modal = null; }); await p.waitForTimeout(200);
  }
  for(const m of ['sprak', 'fler', 'kompisar', 'gava', 'uppdrag', 'bok', 'mal', 'sasong', 'turbo', 'erbjudande']){
    await p.evaluate((m) => { try { window.SPEL.oppna(m); } catch(e){ console.error('oppna ' + m + ': ' + e); } }, m); await p.waitForTimeout(300); await bild('ruta-' + m);
    await p.evaluate(() => { window.SPEL.C.modal = null; });
  }
  await p.evaluate(() => { window.SPEL.oppna('valkommen', { summa: 4200, full: true, tim: 11 }); }); await bild('ruta-valkommen');
  await p.evaluate(() => { window.SPEL.C.modal = null; });
  // tryck på ett rum och en person i världen
  await tryck(/^rum/, 500); await bild('ruta-rum'); await p.evaluate(() => { window.SPEL.C.modal = null; });
  await tryck(/^pers/, 500); await bild('ruta-anstalld'); await p.evaluate(() => { window.SPEL.C.modal = null; });

  // ---- nivåerna: hoppa upp nivå för nivå och bygg det som låses upp ----
  for(let i = 0; i < 9; i++){
    await p.evaluate(() => { const s = window.SPEL.S(); s.mynt += 2e6; s.dia += 500; window.SPEL.nastaNiva(true); window.SPEL.C.modal = null; });
    await p.waitForTimeout(400);
    if(i === 0 || i === 4 || i === 8) await bild('niva-' + (i + 2));
  }
  console.log('nivå 10:', await S());
  await p.waitForTimeout(12000); await bild('niva-10-efter-12s');
  await p.mouse.move(195, 300); await p.mouse.down(); await p.mouse.move(195, 700, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(400);
  await bild('niva-10-skrollad');

  console.log('slut:', await S());
  console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
  await b.close(); srv.close(); process.exit(fel.length ? 1 : 0);
});
