// Plockar ut alla texter i spelet (par ['English', 'Svenska'] i spel/js) till tools/texter.json: { "English": "Svenska" }.
// Översättningarna ligger i spel/js/i18n/<språk>.js med engelskan som nyckel. Kör: node tools/texter.mjs
import fs from 'fs';
const DIR = 'spel/js', FILER = ['spel.js', 'menyer.js', 'data.js', 'ui.js', 'plattform.js'];
const RE = /\[\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*\]/g;
const ut = {};
for (const f of FILER) { if (!fs.existsSync(`${DIR}/${f}`)) continue;
  const s = fs.readFileSync(`${DIR}/${f}`, 'utf8');
  for (const m of s.matchAll(RE)) {
    const en = m[1].replace(/\\'/g, "'"), sv = m[2].replace(/\\'/g, "'");
    if (/^[a-z0-9_]+$/.test(en) && /^[a-z0-9_]+$/.test(sv)) continue;   // id-par (ritordning m.m.), ingen text
    ut[en] = sv;
  }
}
fs.writeFileSync('tools/texter.json', JSON.stringify(ut, null, 1) + '\n');
console.log(`${Object.keys(ut).length} texter → tools/texter.json`);
