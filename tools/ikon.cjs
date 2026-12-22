// Ritar appikonen (spel/assets/ui/appicon.png, 1024×1024 = G.appikon() ×16) och startbilden (splash.png, 2732×2732 =
// G.splash() ×28 mitt på bakgrundsfärgen G.SPLASHBG) och sparar dem som RGB utan alfa (Apple).   node tools/ikon.cjs
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const SPEL = path.resolve(__dirname, '..', 'spel'), UT = path.join(SPEL, 'assets', 'ui');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
const SIDA = `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script src="js/kit.js"></script>
<script type="module">
import * as G from './js/grafik.js';
const stor = (c, k, W, bg) => { const d = document.createElement('canvas'); d.width = d.height = W; const g = d.getContext('2d'); g.imageSmoothingEnabled = false;
  g.fillStyle = bg; g.fillRect(0, 0, W, W); const w = c.width * k, h = c.height * k; g.drawImage(c, Math.round((W - w) / 2), Math.round((W - h) / 2), w, h); return d.toDataURL('image/png'); };
window.__ut = { appicon: () => stor(G.appikon(), 16, 1024, "#7fae4e"), splash: () => stor(G.appikon(), 20, 2732, "#7fae4e") };
</script>`;
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if(u === '/__ikon.html'){ s.writeHead(200, { 'Content-Type': TYP['.html'] }); return s.end(SIDA); }
  const f = path.join(SPEL, u); if(!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage(), fel = [];
  p.on('console', m => { if(m.type() === 'error' || m.type() === 'warning') fel.push('konsol: ' + m.text()); });
  p.on('pageerror', e => fel.push(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/__ikon.html`); await p.waitForFunction(() => window.__ut, null, { timeout: 30000 }).catch(() => fel.push('sidan blev aldrig klar'));
  if(fel.length){ console.error(fel.join('\n')); await Promise.race([b.close(), new Promise(r => setTimeout(r, 1500))]);   // Edge kan hänga i över en minut vid stängning
  srv.close(); process.exit(1); }
  fs.mkdirSync(UT, { recursive: true });
  console.log('ritar');
  for(const n of ['appicon', 'splash']){ const d = await p.evaluate(n => window.__ut[n](), n); fs.writeFileSync(path.join(UT, n + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 1500))]);   // Edge kan hänga i över en minut vid stängning
  srv.close();
  console.log('stangd');
  const ut = execFileSync('python', ['-c', "from PIL import Image\nimport sys\nfor f in sys.argv[1:]:\n    Image.open(f).convert('RGB').save(f)\n    i = Image.open(f); print(f, i.mode, i.size)", path.join(UT, 'appicon.png'), path.join(UT, 'splash.png')]).toString();
  console.log(ut.trim()); console.log('✓ spel/assets/ui/appicon.png (1024, RGB) och splash.png (2732, RGB)'); process.exit(0);
});
