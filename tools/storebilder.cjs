// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik ovanför (K27).
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Sjukhuset byggs upp med spelets egna funktioner (nivå 5, tolv rum med saker och personal) och får gå en stund.
// Bilderna: 1 sjukhuset fullt av patienter (kärnmomentet), 2 byggmenyn, 3 journalboken med sjukdomarna, 4 de tio nivåerna, 5 personalen.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('D:/Qisy/QISYFrontend/QISYFrontend-1/node_modules/playwright');
const ROT = path.resolve(__dirname, '..'), SPEL = path.join(ROT, 'spel');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const IAP = process.argv[2] === 'iap';
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const VP = IAP ? { w: 402, h: 874 } : { w: 440, h: 956 };   // × 3 = 1206×2622 / 1320×2868
const TYP = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.m4a': 'audio/mp4', '.ttf': 'font/ttf' };
setTimeout(() => { console.error('tidsgräns'); process.exit(2); }, 1500000);

// rubrikerna (K27), en per bild och språk
const RUBRIK = {
  en: ['Build your own pixel hospital', '19 kinds of rooms to build', 'Cure silly made-up illnesses', 'Ten levels from clinic to hospital', 'Hire doctors and nurses'],
  sv: ['Bygg ditt eget pixelsjukhus', '19 sorters rum att bygga', 'Bota tokiga påhittade sjukdomar', 'Tio nivåer från mottagning till sjukhus', 'Anställ läkare och sjuksköterskor'],
  de: ['Bau dein eigenes Pixel-Krankenhaus', '19 Arten von Räumen', 'Heile verrückte Fantasie-Krankheiten', 'Zehn Level von der Praxis zum Krankenhaus', 'Stell Ärzte und Pflegekräfte ein'],
  fr: ['Construis ton hôpital en pixels', '19 types de salles à construire', 'Soigne des maladies loufoques', 'Dix niveaux, du cabinet à l\'hôpital', 'Engage médecins et infirmiers'],
  es: ['Crea tu propio hospital pixelado', '19 tipos de salas para construir', 'Cura enfermedades disparatadas', 'Diez niveles de consulta a hospital', 'Contrata médicos y enfermeros'],
  it: ['Costruisci il tuo ospedale in pixel', '19 tipi di stanze da costruire', 'Cura malattie buffe e inventate', 'Dieci livelli da ambulatorio a ospedale', 'Assumi medici e infermieri'],
  pt: ['Construa seu hospital em pixels', '19 tipos de salas para construir', 'Cure doenças malucas e inventadas', 'Dez níveis de clínica a hospital', 'Contrate médicos e enfermeiros'],
  nl: ['Bouw je eigen pixelziekenhuis', '19 soorten kamers om te bouwen', 'Genees gekke verzonnen kwaaltjes', 'Tien levels van praktijk tot ziekenhuis', 'Neem artsen en verpleging aan'],
  da: ['Byg dit eget pixelhospital', '19 slags rum at bygge', 'Helbred skøre opdigtede sygdomme', 'Ti niveauer fra klinik til hospital', 'Ansæt læger og sygeplejersker'],
  nb: ['Bygg ditt eget pikselsykehus', '19 typer rom å bygge', 'Kurer sprø, oppdiktede sykdommer', 'Ti nivåer fra legekontor til sykehus', 'Ansett leger og sykepleiere'],
  fi: ['Rakenna oma pikselisairaala', '19 erilaista huonetta', 'Paranna hassuja keksittyjä tauteja', 'Kymmenen tasoa klinikasta sairaalaksi', 'Palkkaa lääkäreitä ja hoitajia'],
  pl: ['Zbuduj własny pikselowy szpital', '19 rodzajów sal do zbudowania', 'Lecz zabawne, zmyślone choroby', 'Dziesięć poziomów: od przychodni do szpitala', 'Zatrudniaj lekarzy i pielęgniarki'],
  tr: ['Kendi piksel hastaneni kur', 'İnşa edilecek 19 çeşit oda', 'Komik, uydurma hastalıkları iyileştir', 'Klinikten hastaneye on seviye', 'Doktor ve hemşire işe al'],
  id: ['Bangun rumah sakit pikselmu', '19 jenis ruangan untuk dibangun', 'Sembuhkan penyakit lucu buatan', 'Sepuluh level dari klinik ke rumah sakit', 'Rekrut dokter dan perawat'],
  ms: ['Bina hospital piksel anda sendiri', '19 jenis bilik untuk dibina', 'Rawat penyakit rekaan yang lucu', 'Sepuluh tahap dari klinik ke hospital', 'Ambil doktor dan jururawat'],
};

// bygger ett sjukhus på nivå 5 med spelets egna funktioner (i sidan)
async function byggSjukhus(pg) {
  await pg.evaluate(async () => {
    const v = await import('./js/varld.js'), d = await import('./js/data.js'), SP = window.SPEL, S = SP.S();
    S.guide = { steg: 7, klar: true }; SP.T.guideSpawnStopp = false; SP.T.guideVantaLakare = false; SP.T.guide5 = false; S.introKlar = true; S.startpaket.visad = 1; S.sessioner = 30;
    for (let i = 0; i < 4; i++) { S.mynt = 1e7; SP.nastaNiva(true); SP.C.modal = null; }
    for (const typ of ['unders', 'apotek', 'wc', 'labb', 'rontgen', 'gips', 'tand', 'cafe', 'barn', 'vardsal']) { v.bygg(S); const pl = v.platsForRum(S, typ, 1); if (pl) v.nyttRum(S, typ, pl.x, pl.y, 1); }
    v.bygg(S);
    for (const r of S.rum) { const R = d.RUM[r.typ]; if (r.typ !== 'reception' && r.typ !== 'vantrum' && r.steg < 1 && v.kanRum(S, r.typ, r.x, r.y, 1, r.id)) { r.steg = 1; v.bygg(S); } }
    for (const r of S.rum) { const R = d.RUM[r.typ];
      for (const sak of R.saker) for (let k = 0; k < (R.station.includes(sak) ? 3 : 1); k++) { const p = v.platsForSak(S, r, sak); if (!p) break; S.saker.push({ id: S.nid++, sak, rum: r.id, x: p.x, y: p.y, tier: 1 + (k % 2) }); v.bygg(S); } }
    for (const r of S.rum) { const roll = d.RUM[r.typ].roll; if (roll && !v.personalI(S, r)) v.anstall(S, roll); }
    v.bygg(S); v.placeraPersonal(S); for (const e of SP.T.pers.values()) e.sover = false; SP.centrera(); S.mynt = 48250; S.dia = 185; S.hjartan = Array(30).fill(96);
    for (const k of Object.keys(d.SJUK).slice(0, 17)) S.bok[k] = 1 + (k.length % 5);
    S.gava.senast = ''; S.turboTill = Date.now() + 15 * 60e3; SP.spara();
  });
}

const srv = http.createServer((q, s) => { const f = path.join(SPEL, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(SPEL) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': TYP[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0, '127.0.0.1', async () => {
  const port = srv.address().port, fel = [];
  const br = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] });
  const font = 'data:font/ttf;base64,' + fs.readFileSync(path.join(SPEL, 'fonts', 'PixelifySans.ttf')).toString('base64');
  for (const lang of SPRAK) {
    const pg = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang}: ${e.message}`));
    await pg.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|clinic\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript(() => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); sessionStorage.setItem('lagd', '1'); } });
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}&notch=1${IAP ? '&testkop=1' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { window.SPEL.C.modal = null; });
    const tryck = async (re) => { const k = (await ev(() => window.SPEL.kn())).filter((k) => re.test(k.id || '')).pop(); if (!k) { fel.push(`${lang}: ingen tryckyta ${re}`); return; } await pg.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await pg.waitForTimeout(600); };
    await pg.waitForTimeout(1200); await byggSjukhus(pg); await stang(); await pg.waitForTimeout(400);
    if (IAP) {
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await tryck(/^navButik$/); await pg.waitForTimeout(600);
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
    }
    const mapp = path.join(ROT, 'app', 'store', 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    const raa = []; const bild = async (vanta) => { await pg.waitForTimeout(vanta); raa.push(await pg.screenshot()); };
    await pg.waitForTimeout(40000); await stang();                                   // patienterna fyller rummen (med turbo)
    await bild(200);                                                                 // 1 sjukhuset med patienter
    await tryck(/^navBygg$/); await bild(400); await stang(); await pg.waitForTimeout(300);           // 2 byggmenyn
    await ev(() => window.SPEL.oppna('bok')); await bild(500); await stang();                         // 3 journalboken
    await ev(() => window.SPEL.oppna('mal')); await bild(500); await stang();                         // 4 de tio nivåerna
    await tryck(/^navPersonal$/); await bild(400); await stang();                                      // 5 personalen
    // rubriken ovanför bilden: spelbilden förminskas till 84 % och ramas in i spelets färger
    const rub = RUBRIK[lang] || RUBRIK.en;
    const sida = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    for (let i = 0; i < raa.length; i++) {
      await sida.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Pix;src:url(${font})}
        html,body{margin:0;width:${VP.w}px;height:${VP.h}px;background:#7cbc9e;overflow:hidden}
        .r{position:absolute;left:0;right:0;top:34px;height:104px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 22px;
          font:28px/1.15 Pix,monospace;color:#fff8ec;text-shadow:2px 2px 0 #2a1c1e}
        img{position:absolute;left:${Math.round(VP.w * 0.08)}px;top:152px;width:${Math.round(VP.w * 0.84)}px;border:4px solid #2a1c1e;border-radius:18px;image-rendering:pixelated}
        </style><div class="r">${rub[i]}</div><img src="data:image/png;base64,${raa[i].toString('base64')}">`);
      await sida.evaluate(() => document.fonts.ready); await sida.waitForTimeout(150);
      await sida.screenshot({ path: path.join(mapp, `iphone69-${i + 1}.png`) });
    }
    await sida.close();
    console.log(`✓ ${lang}: ${raa.length} bilder`);
    await pg.close();
  }
  await br.close(); srv.close();
  if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exit(1); }
  process.exit(0);
});
