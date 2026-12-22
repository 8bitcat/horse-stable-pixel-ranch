// Skärmbilder till App Store ur det riktiga spelet (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik ovanför (K27).
//   node tools/storebilder.cjs [en|sv|de…|alla]   → app/store/skarmbilder/<spelspråk>/iphone69-N.png (1320×2868)
//   node tools/storebilder.cjs iap                → app/store/iap/granskning.jpg (butiken med köpen, 1206×2622)
// Bara 6,9" behövs: Apple skalar ner till 6,5" (UIDeviceFamily [1], ingen iPad).
// Gården byggs upp med spelets egna funktioner (nivå 6, sex hästar, föl, byggnader) innan bilderna tas.
// Bilderna: 1 gården med stallet och hagen (kärnmomentet), 2 skötseln i boxen, 3 hoppet på banan, 4 pälsboken, 5 garderoben.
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
  en: ['Run your own horse ranch', 'Feed, brush and muck out', 'Jump the course, win rosettes', 'Breed foals in rare colours', 'Dress up for the show'],
  sv: ['Driv din egen hästgård', 'Ge hö, borsta och mocka', 'Hoppa banan, vinn rosetter', 'Föd upp föl i sällsynta färger', 'Klä upp till tävlingen'],
  de: ['Führe deinen eigenen Pferdehof', 'Füttern, putzen, ausmisten', 'Spring den Parcours, hol Schleifen', 'Züchte Fohlen in seltenen Farben', 'Mach dich schick fürs Turnier'],
  fr: ['Dirige ton propre ranch', 'Nourris, brosse et cure le box', 'Saute le parcours, gagne des flots', 'Fais naître des poulains rares', 'Fais-toi belle pour le concours'],
  es: ['Dirige tu propio rancho', 'Da heno, cepilla y limpia', 'Salta el recorrido, gana escarapelas', 'Cría potros de colores raros', 'Ponte elegante para el concurso'],
  it: ['Gestisci il tuo ranch di cavalli', 'Dai il fieno, striglia e pulisci', 'Salta il percorso, vinci coccarde', 'Alleva puledri dai colori rari', 'Fatti bella per la gara'],
  pt: ['Cuide do seu próprio rancho', 'Dê feno, escove e limpe a baia', 'Salte o percurso e ganhe rosetas', 'Crie potros de cores raras', 'Arrume-se para a competição'],
  nl: ['Run je eigen paardenranch', 'Hooi geven, borstelen, uitmesten', 'Spring het parcours, win rozetten', 'Fok veulens in zeldzame kleuren', 'Kleed je mooi aan voor de wedstrijd'],
  da: ['Driv din egen hestegård', 'Giv hø, strigl og muk ud', 'Spring banen, vind rosetter', 'Opdræt føl i sjældne farver', 'Klæd dig fint på til stævnet'],
  nb: ['Driv din egen hestegård', 'Gi høy, børst og møkk ut', 'Hopp banen, vinn rosetter', 'Avl føll i sjeldne farger', 'Pynt deg til stevnet'],
  fi: ['Pyöritä omaa hevostilaa', 'Ruoki, harjaa ja siivoa karsina', 'Hyppää rata, voita ruusukkeita', 'Kasvata varsoja harvinaisissa väreissä', 'Pukeudu hienosti kisoihin'],
  pl: ['Prowadź własne ranczo koni', 'Karm, czesz i sprzątaj boks', 'Skacz przez przeszkody, zdobywaj rozety', 'Hoduj źrebaki w rzadkich maściach', 'Wystrój się na zawody'],
  tr: ['Kendi at çiftliğini yönet', 'Saman ver, tımarla, ahırı temizle', 'Parkuru atla, rozet kazan', 'Nadir renklerde tay yetiştir', 'Yarışma için şıklaş'],
  id: ['Kelola peternakan kudamu sendiri', 'Beri jerami, sikat, bersihkan kandang', 'Lompati rintangan, menangkan roset', 'Ternakkan anak kuda warna langka', 'Tampil keren untuk lomba'],
  ms: ['Uruskan ladang kuda anda sendiri', 'Beri jerami, berus dan bersihkan', 'Lompat halangan, menang roset', 'Biakkan anak kuda warna jarang', 'Bergaya untuk pertandingan'],
};

// bygger en gård på nivå 6 med spelets egna funktioner (i sidan)
async function byggGard(pg) {
  await pg.evaluate(async () => {
    const sp = await import('./js/spel.js'), SP = window.SPEL, S = SP.S();
    S.guide = { steg: 6, klar: true }; S.introKlar = true; S.startpaket.visad = 1; S.sessioner = 30;
    for (let i = 0; i < 5; i++) { S.mynt = 1e7; SP.nastaNiva(true); SP.C.modal = null; }
    S.boxar = 6; for (const id of ['sadel', 'bete', 'ridhus', 'folstall']) S.bygg[id] = { klar: Date.now() - 1000 };
    S.bygg.bassang = { klar: Date.now() + 3 * 3600e3 };
    const k = S.hastar[0]; k.ut = { schabrak: 'rod', flator: 'gul', lindor: 'bla' }; k.rosetter = 7;
    for (const [ras, pals] of [['fjord', 'black'], ['arab', 'skimmel'], ['ponny', 'palomino'], ['kallblod', 'skack'], ['arab', 'tigrerad']]) { const h = sp.nyHast({ ras, pals }); h.behov = { mat: 70 + (h.id * 7) % 30, ren: 60 + (h.id * 11) % 40, glad: 75 }; h.rosetter = h.id % 4; }
    sp.nyHast({ ras: 'ponny', pals: 'isabell', fol: true, vuxen: Date.now() + 9 * 3600e3 });
    for (const p of ['fux', 'brun', 'svart', 'skimmel', 'palomino', 'black', 'skack', 'tigrerad', 'isabell']) S.pals[p] = true;
    for (const f of ['rod', 'bla', 'gron', 'gul', 'lila', 'rosa', 'turkos']) S.farger[f] = true;
    S.rosetter = { tot: 23, bla: 11, rod: 7, gul: 4, regnbage: 1 }; for (const h of S.hastar) h.t = Date.now();
    k.behov = { mat: 92, ren: 55, glad: 88 }; k.smuts = [1, 0, 1, 0, 1, 0, 0, 1];
    S.mynt = 18450; S.gava.senast = ''; SP.spara();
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
    await pg.route(/stats\.8bitcat\.io|appar\.8bitcat\.io|pixelranch\.8bitcat\.io|github\.io/, (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript(() => { if (!sessionStorage.getItem('lagd')) { localStorage.clear(); sessionStorage.setItem('lagd', '1'); } });
    await pg.goto(`http://127.0.0.1:${port}/index.html?lang=${lang}&notch=1${IAP ? '&testkop=1' : ''}`);
    await pg.waitForFunction(() => window.SPEL, null, { timeout: 60000 });
    const ev = (f, a) => pg.evaluate(f, a);
    const stang = () => ev(() => { window.SPEL.C.modal = null; });
    const tryck = async (re) => { const k = (await ev(() => window.SPEL.kn())).filter((k) => re.test(k.id || '')).pop(); if (!k) { fel.push(`${lang}: ingen tryckyta ${re}`); return; } await pg.mouse.click(k.x + k.w / 2, k.y + k.h / 2); await pg.waitForTimeout(600); };
    await pg.waitForTimeout(1200); await byggGard(pg); await stang(); await pg.waitForTimeout(400);
    if (IAP) {
      const mapp = path.join(ROT, 'app', 'store', 'iap'); fs.mkdirSync(mapp, { recursive: true });
      await tryck(/^navButik$/); await pg.waitForTimeout(600); await ev(() => { window.SPEL.C.toast.length = 0; }); await pg.waitForTimeout(80);
      await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
      console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
    }
    const mapp = path.join(ROT, 'app', 'store', 'skarmbilder', lang); fs.mkdirSync(mapp, { recursive: true });
    for (const f of fs.readdirSync(mapp)) if (f.startsWith('iphone69-')) fs.unlinkSync(path.join(mapp, f));
    const raa = []; const bild = async (vanta) => { await ev(() => { const T = window.SPEL.T; if(!T.__utanTips){ T.__utanTips = true; Object.defineProperty(T, "tipsNu", { get: () => null, set(){} }); } }); await pg.waitForTimeout(vanta); await ev(() => { window.SPEL.C.toast.length = 0; }); await pg.waitForTimeout(60); raa.push(await pg.screenshot()); };
    await pg.waitForTimeout(6000); await stang();                                    // hästarna strövar ut i hagen
    await bild(200);                                                                 // 1 gården
    await tryck(/^box0$/); await pg.waitForTimeout(500); await tryck(/^verk_borste$/);           // 2 borsta Kanel
    { const k = (await ev(() => window.SPEL.kn())).find((q) => q.id === 'hastStor'); if (k) { await pg.mouse.move(k.x + k.w * 0.3, k.y + k.h * 0.45); await pg.mouse.down(); await pg.mouse.move(k.x + k.w * 0.55, k.y + k.h * 0.5, { steps: 8 }); await bild(150); await pg.mouse.up(); } else await bild(200); }
    await tryck(/^tillbaka$/); await pg.waitForTimeout(400);
    // 3 hoppet: hoppa i rätt ögonblick och ta bilden mitt i luften
    await ev(() => { const S = window.SPEL.S(); for (const h of S.hastar) h.behov = { mat: 100, ren: 100, glad: 100 }; window.SPEL.startLopp('tav', null, 'b'); });
    await ev(() => new Promise((klar) => { const T = window.SPEL.T; let n = 0; const steg = () => { const L = T.lopp; if (!L) return klar(); const o = L.hinder.find((q) => !q.res);
      if (o && !L.hopp && L.start <= 0 && o.x - L.x <= L.v * L.J / 2 + 4) { window.SPEL.hoppa(); n++; }
      if (L.hopp && n >= 2 && L.hopp.t > L.J * 0.45) return klar(); requestAnimationFrame(steg); }; requestAnimationFrame(steg); }));
    await bild(0);
    await ev(() => { window.SPEL.C.modal = null; const C = window.SPEL.C; window.SPEL.T.lopp = null; C.scen = 'gard'; }); await pg.waitForTimeout(400);
    await ev(() => window.SPEL.oppna('palsbok')); await bild(500); await stang();                     // 4 pälsboken
    await ev(() => window.SPEL.oppna('garderob', { id: 1 })); await bild(500); await stang();           // 5 garderoben
    // rubriken ovanför bilden: spelbilden förminskas till 84 % och ramas in i spelets färger
    const rub = RUBRIK[lang] || RUBRIK.en;
    const sida = await br.newPage({ viewport: { width: VP.w, height: VP.h }, deviceScaleFactor: 3 });
    for (let i = 0; i < raa.length; i++) {
      await sida.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Pix;src:url(${font})}
        html,body{margin:0;width:${VP.w}px;height:${VP.h}px;background:#7fae4e;overflow:hidden}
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
