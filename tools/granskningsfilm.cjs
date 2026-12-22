// Granskningsfilmen till App Review (engelska, stående iPhone 390×844 inspelad i 780×1688), ur spelet med Playwright:
//   node tools/granskningsfilm.cjs [ut.mp4]        → app/store/granskningsfilm.mp4
// Visar: första starten med guiden (Kanels box: hö, morot, borsta, mocka → första hoppbanan med tryck i rätt stund),
// spelets egen fråga om notiser, gården, boxen, hästarna och tävlingstavlan, en ponnytävling till rosett,
// bygglistan, butiken (inget köp), dagens gåva, uppdragen, pälsboken, kompisarna och menyn med «Show the guide again»
// och «More games from 8bitcat». Allt görs med riktiga tryck (ringen visar var).
// Servrarna (statistik, kompisar) är låtsade, så inget skickas någonstans. Inga köp görs (i appen går de via StoreKit).
// Ladda upp: node asc/asc-app.mjs film app/store/granskningsfilm.mp4
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const UT = path.resolve(process.argv[2] || path.join(ROT, 'app', 'store', 'granskningsfilm.mp4'));
const W = 390, H = 844, DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'hsfilm-'));
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 600000);

const INIT = `(() => {
  window.open = () => null; window.prompt = () => null;
  try { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); } catch {}
  const ring = 'position:fixed;z-index:9;pointer-events:none;width:40px;height:40px;border-radius:50%;border:4px solid rgba(255,248,236,.95);background:rgba(217,104,74,.40);box-shadow:0 0 0 2px rgba(42,28,30,.6);';
  window.__dot = (x, y) => { const d = document.createElement('div'); d.style.cssText = ring + 'left:' + (x - 24) + 'px;top:' + (y - 24) + 'px;transition:opacity .45s, transform .45s'; document.body.appendChild(d); setTimeout(() => { d.style.opacity = '0'; d.style.transform = 'scale(1.5)'; }, 180); setTimeout(() => d.remove(), 700); };
  window.__finger = (x, y, on) => { let d = document.getElementById('__f'); if (!d) { d = document.createElement('div'); d.id = '__f'; d.style.cssText = ring; document.body.appendChild(d); } d.style.display = on ? 'block' : 'none'; d.style.left = (x - 24) + 'px'; d.style.top = (y - 24) + 'px'; };
})();`;
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Clover Hoof', rang: 6, stjarnor: 3, inne: true },
  { kod: '555111', namn: 'Maple Mane', rang: 4, stjarnor: 1, inne: false },
] };

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ channel: 'msedge' });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-US', recordVideo: { dir: DIR, size: { width: W * 2, height: H * 2 } } });
  await ctx.addInitScript(INIT);
  const p = await ctx.newPage(), fel = [];
  p.on('pageerror', (e) => fel.push(String(e.stack || e)));
  await p.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await p.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await p.route('**/8bitcat.github.io/**', (r) => r.fulfill({ status: 404, body: '' }));
  await p.route('**/pixelranch.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' }, body: JSON.stringify(VANNER) }));
  let video = null;
  try {
    await p.goto(`http://127.0.0.1:${port}/index.html?lang=en&testkop=1&testnotis=1&notch=1`);
    await p.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    video = p.video();
    const kn = () => p.evaluate(() => window.SPEL.kn());
    const S = () => p.evaluate(() => { const s = window.SPEL.S(), C = window.SPEL.C; return { steg: s.guide.steg, klar: s.guide.klar, scen: C.scen, modal: C.modal?.typ || null }; });
    const klick = async (x, y, vant) => { await p.evaluate(([x, y]) => window.__dot(x, y), [x, y]); await sleep(140); await p.mouse.click(x, y); await sleep(vant); };
    const tryck = async (id, vant = 1400) => {
      const k = (await kn()).filter((k) => k.id === id).pop();
      if(!k){ fel.push(`hittar ingen tryckyta ${id} (finns: ${(await kn()).map((k) => k.id).join(', ')})`); return false; }
      await klick(k.x + k.w / 2, k.y + k.h / 2, vant); return true;
    };
    const stang = (vant = 1000) => tryck('stang', vant);

    console.log('1 första starten och guiden');
    await sleep(2500);
    let senast = '';
    for(const T0 = Date.now(); Date.now() - T0 < 180000;){
      const s = await S(); if(s.klar) break;
      const m = await p.evaluate(() => window.SPEL.guideMal());
      if(!m || !m.mal){ await sleep(120); continue; }
      const k = m.mal, nytt = m.mal.id + s.steg !== senast; senast = m.mal.id + s.steg;
      if(nytt && k.id !== 'hoppa') await sleep(1600);   // hinn läsa guidens text
      if(m.drag){
        for(let r = 0; r < 6; r++){ const y = k.y + k.h * (0.2 + r * 0.12); await p.evaluate(([x, y]) => window.__finger(x, y, true), [k.x + 4, y]); await p.mouse.move(k.x + 4, y); await p.mouse.down();
          for(let i = 1; i <= 14; i++){ const x = k.x + 4 + (k.w - 8) * i / 14; await p.mouse.move(x, y); await p.evaluate(([x, y]) => window.__finger(x, y, true), [x, y]); await sleep(30); }
          await p.mouse.up(); }
        await p.evaluate(() => window.__finger(0, 0, false)); await sleep(600);
      } else await klick(k.x + k.w / 2, k.y + k.h / 2, k.id === 'hoppa' ? 150 : 900);
    }
    if(!(await S()).klar) fel.push('guiden blev inte klar');
    console.log('2 spelets egen fråga om notiser');
    await sleep(2500);
    if((await S()).modal === 'notis') await tryck('notisJa', 2000);
    for(let i = 0; i < 3 && (await S()).modal; i++) await stang();
    console.log('3 gården och boxen');
    await sleep(2000);
    await tryck('box0', 2000);
    await tryck('verk_vatten', 1200); await tryck('verk_grep', 1500);
    await tryck('tillbaka', 1500);
    console.log('4 hästarna och tävlingstavlan');
    await tryck('navHastar', 2500); await tryck('flik_kop', 2000); await tryck('flik_folf', 2000); await stang();
    await tryck('navTavla', 2500); await tryck('flik_helg', 2000); await tryck('flik_klass', 1200);
    console.log('5 en tävling i ponnyklassen');
    await p.evaluate(() => { const s = window.SPEL.S(); for(const h of s.hastar) h.behov = { mat: 100, ren: 100, glad: 100 }; window.SPEL.C.modal = null; window.SPEL.startLopp('tav', null, 'c'); });
    await sleep(1500);
    for(let i = 0; i < 80 && (await S()).scen === 'bana' && !(await S()).modal; i++){
      await p.keyboard.press('Space'); await sleep(450);
    }
    await sleep(3500);
    if((await S()).modal === 'resultat') await tryck('resGard', 2000);
    for(let i = 0; i < 3 && (await S()).modal; i++){ await sleep(1500); await stang(); }
    await p.evaluate(() => { if(window.SPEL.C.scen !== 'gard') window.SPEL.C.scen = 'gard'; });
    console.log('6 bygget');
    await tryck('navBygg', 3000); await stang();
    console.log('7 butiken (inget köp)');
    await tryck('navButik', 4500); await stang();
    console.log('8 gåvan, uppdragen, pälsboken');
    await tryck('sidGava', 2000);
    if((await kn()).some((k) => k.id === 'gavaTa')) await tryck('gavaTa', 2000);
    if((await S()).modal) await stang();
    await tryck('sidUppdrag', 2500); await stang();
    await tryck('sidPals', 2500); await stang();
    console.log('9 menyn: kompisar, fler spel, guiden igen');
    await tryck('meny', 2500);
    await tryck('menyKompisar', 3000); await stang(); await tryck('meny', 1500);
    await tryck('menyFler', 3000); await stang(); await tryck('meny', 1500);
    await tryck('menyGuide', 3000);
    await sleep(1000);
    if(fel.length) throw new Error('filmen: ' + fel.join(' | '));
  } finally {
    await ctx.close(); await Promise.race([b.close(), new Promise(r => setTimeout(r, 1500))]);   // Edge kan hänga i över en minut vid stängning
  srv.close();
    const webm = video ? await video.path() : null;
    if(webm && fs.existsSync(webm)){
      fs.mkdirSync(path.dirname(UT), { recursive: true });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-vf', 'scale=720:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-r', '30', '-movflags', '+faststart', UT]);
      const dur = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', UT]).toString().trim();
      console.log(`Filmen: ${UT} (${(fs.statSync(UT).size / 1e6).toFixed(1)} MB, ${Math.round(+dur)} s)`);
    }
    console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
    process.exit(fel.length ? 1 : 0);
  }
});
