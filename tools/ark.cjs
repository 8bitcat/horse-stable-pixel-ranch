// Tar en helsidesbild av granskningsarket (spel/ark.html) till spel/bilder/ark.png och en bild per sektion
// (spel/bilder/ark-<nr>.png), för jämförelse sida vid sida med Drömgårdens bilder.   node tools/ark.cjs
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..', 'spel'), UT = path.join(ROT, 'bilder');
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.ttf': 'font/ttf' };
const srv = http.createServer((q, s) => {
  const f = path.join(ROT, decodeURIComponent(q.url.split('?')[0]));
  if(!f.startsWith(ROT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(s);
}).listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ channel: 'msedge' }), p = await b.newPage({ viewport: { width: 1400, height: 900 } }), fel = [];
  p.on('console', m => { if(m.type() === 'error' || m.type() === 'warning') fel.push('konsol: ' + m.text()); });
  p.on('pageerror', e => fel.push('fel: ' + (e.stack || e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/ark.html`);
  await p.waitForFunction(() => window.__klar, null, { timeout: 60000 }).catch(() => fel.push('arket blev aldrig klart'));
  fs.mkdirSync(UT, { recursive: true });
  await p.screenshot({ path: path.join(UT, 'ark.png'), fullPage: true });
  const n = await p.locator('section').count();
  for(let i = 0; i < n; i++) await p.locator('section').nth(i).screenshot({ path: path.join(UT, `ark-${i + 1}.png`) });
  await b.close(); srv.close();
  if(fel.length){ console.error(fel.join('\n')); process.exit(1); }
  console.log(`✓ spel/bilder/ark.png och ${n} sektionsbilder, inga fel i konsolen`);
});
