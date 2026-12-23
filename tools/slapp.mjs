// Släpp en ny spelversion till iPhone-appen som självuppdatering (inget nytt App Store-bygge):
//   node tools/slapp.mjs 1.0.1 "Vad som är nytt"
// 1. VERSION i spel/js/config.js.  2. app/paket.mjs bygger app/www och packar app-paket/ranch-<version>.zip.
// 3. version.json i repots rot: {version, title, zip, sha256} – appen (spel/js/plattform.js) läser WEB + version.json,
//    hämtar paketet och byter vid nästa start.  4. commit, tagg v<version>, push (tools/push.sh) → GitHub Pages (~1 min).
// Släpp ALDRIG medan en version ligger hos App Review (App Store-läget 21 dec), bara när den är READY_FOR_SALE.
// Ett nytt App Store-bygge behövs bara när något i app/ (Capacitor, tillägg, Info.plist) ändrats.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [V, title = ''] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(V || '')) { console.log('använd: node tools/slapp.mjs 1.0.1 "Vad som är nytt"'); process.exit(1); }
const cfgF = path.join(ROOT, 'spel', 'js', 'config.js');
fs.writeFileSync(cfgF, fs.readFileSync(cfgF, 'utf8').replace(/export const VERSION = '[^']*';/, `export const VERSION = '${V}';`));
const ut = execFileSync(process.execPath, [path.join(ROOT, 'app', 'paket.mjs')], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
process.stdout.write(ut);
const { zip, sha256 } = JSON.parse(ut.trim().split('\n').pop());
fs.writeFileSync(path.join(ROOT, 'version.json'), JSON.stringify({ version: V, title, zip, sha256 }, null, 2) + '\n');
const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: 'inherit' });
git('add', '-A', 'spel', 'app', 'app-paket', 'version.json');
git('commit', '-q', '-m', `chore(release): ${V}${title ? ' – ' + title : ''}\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`);
git('tag', `v${V}`);
execFileSync('bash', [path.join(ROOT, 'tools', 'push.sh'), 'origin', 'HEAD:master', `v${V}`], { cwd: ROOT, stdio: 'inherit' });
console.log(`✓ ${V} släppt: Pages om ~1 min, appen vid nästa start (+ en omstart)`);
