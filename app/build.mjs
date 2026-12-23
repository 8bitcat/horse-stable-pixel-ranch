// Bygger app/www/ – Horse Stable: Pixel Ranch som det ligger i iPhone-appen (Capacitor). Spelet (spel/) har inga
// byggsteg, så det här kopierar bara filerna och kontrollerar att index.html inte hämtar något utifrån (allt ska ligga
// lokalt, så att appen startar utan nät). Grafiken ritas i koden (spel/js), ikonen och startbilden ligger i
// spel/assets/ui/ och ljuden i spel/audio/. (Kopierad från heroes-tycoon/app/build.mjs 2026-12-20.)
//   node build.mjs       (körs av "npm run sync" och av ios-linux/bygg.sh steg 1)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const APP = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(APP, '..'), SPEL = path.join(ROOT, 'spel'), WWW = path.join(APP, 'www');
fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });

// spelet: index.html och js/ måste finnas; audio/ och assets/ följer med när de finns
// Bara godkänt ljud (OMRITNING.md): spel/audio följer med först när spel/audio/GODKANT.md är incheckad, alltså när Carl har
// godkänt ljudet, och aldrig med en fil som inte finns i git. Utan mappen spelar spelet syntljuden, som i 1.0.
const ljudGit = execFileSync('git', ['ls-files', 'spel/audio'], { cwd: ROOT, encoding: 'utf8' }).trim().split('\n');
const ljudOk = ljudGit.includes('spel/audio/GODKANT.md');
if (ljudOk) { const extra = fs.readdirSync(path.join(SPEL, 'audio'), { recursive: true }).map((f) => 'spel/audio/' + String(f).replace(/\\/g, '/')).filter((f) => /\.\w+$/.test(f) && !ljudGit.includes(f)); if (extra.length) throw new Error('ljud som inte är incheckat: ' + extra.join(', ')); }
else console.warn('- spel/audio är inte godkänt och tas inte med (syntljud)');
for (const f of ['index.html', 'js', 'fonts', 'audio', 'assets']) {
  if (f === 'audio' && !ljudOk) continue;
  if (!fs.existsSync(path.join(SPEL, f))) { if (f === 'audio' || f === 'assets') { console.warn(`⚠ spel/${f} saknas än – hoppas över`); continue; } throw new Error(`saknas i spelet: spel/${f}`); }
  fs.cpSync(path.join(SPEL, f), path.join(WWW, f), { recursive: true, filter: (src) => !/README\.md$|CREDITS\.md$/.test(src) && !/[\\/]_preview([\\/]|$)/.test(src) });
}
for (const f of ['privacy.html', 'support.html']) if (fs.existsSync(path.join(SPEL, f))) fs.copyFileSync(path.join(SPEL, f), path.join(WWW, f));

// appikonen och startbilden (spel/assets/ui/, RGB utan alfa) in i Xcode-katalogen. Saknas de: varna, stoppa inte
// (ikonen ritas senare). Utan dem får bygget Capacitors standardikon – APPLE-FEL.md C: titta på AppIcon före bygget.
const XC = path.join(APP, 'ios', 'App', 'App', 'Assets.xcassets');
if (fs.existsSync(XC)) {
  const ikon = path.join(SPEL, 'assets', 'ui', 'appicon.png'), splash = path.join(SPEL, 'assets', 'ui', 'splash.png');
  if (fs.existsSync(ikon)) fs.copyFileSync(ikon, path.join(XC, 'AppIcon.appiconset', 'AppIcon-512@2x.png'));
  else console.warn('⚠ spel/assets/ui/appicon.png saknas – appen har Capacitors standardikon. Bygg INTE till TestFlight förrän ikonen finns.');
  if (fs.existsSync(splash)) for (const n of ['splash-2732x2732.png', 'splash-2732x2732-1.png', 'splash-2732x2732-2.png']) fs.copyFileSync(splash, path.join(XC, 'Splash.imageset', n));
  else console.warn('⚠ spel/assets/ui/splash.png saknas – startbilden är Capacitors standard.');
}

// index.html får inte hämta något utifrån (CDN, typsnitt …) – då startar appen inte utan nät och Apple klagar
const html = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
if (/(src|href)\s*=\s*["']?(https?:)?\/\//i.test(html)) throw new Error('index.html hämtar något utifrån – lägg filen lokalt');
if (/"https?:\/\//.test(html.match(/<script type="importmap">[\s\S]*?<\/script>/)?.[0] || '')) throw new Error('importmap pekar på ett CDN');

// varning (stoppar inte): skript som laddas från ett CDN i spelkoden
const cdn = [];
(function leta(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { leta(p); continue; }
    if (!p.endsWith('.js')) continue;
    const m = fs.readFileSync(p, 'utf8').match(/https?:\/\/(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|fonts\.g[a-z]+\.com)[^'"`\s]*/g);
    if (m) cdn.push(`${path.relative(WWW, p)}: ${m.join(', ')}`);
  }
})(path.join(WWW, 'js'));
if (cdn.length) console.warn(`⚠ spelkoden hämtar från CDN (fungerar inte utan nät):\n  ${cdn.join('\n  ')}`);

const antal = (function n(d) { let k = 0; for (const e of fs.readdirSync(d, { withFileTypes: true })) k += e.isDirectory() ? n(path.join(d, e.name)) : 1; return k; })(WWW);
console.log(`✓ app/www byggd: ${antal} filer`);
