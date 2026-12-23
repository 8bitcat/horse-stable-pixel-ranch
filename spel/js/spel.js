// Horse Stable: Pixel Ranch – huvudfilen: ritytan, gården (stallet, hagen, byggnaderna), boxen där man sköter hästen,
// hinderbanan (träning och tävling), skylten överst, bottenlisten, guiden, sparningen och kopplingarna till telefonen.
// Menyerna och rutorna ritas i menyer.js.
//   ?lang=de  ?notch=1 (simulerar iPhone-notch)  ?testkop=1  ?testnotis=1  ?ny=1 (börja om)
import { NYTT, DRESSYR } from './config.js';
import { L, LANG } from './i18n.js';
import * as G from './grafik.js';
import * as D from './data.js';
import { C, FARG, kn, upptagen, traff, text, bredd, radbryt, stycke, ikon, bild, bildFot, panel, rundKnapp, knapp, matare, toast, ritaToast, tal, tid } from './ui.js';
import * as M from './menyer.js';
import { ljudStart, ljud, musik, musikKlocka, ljudKor, pausaLjud } from './ljud.js';
import * as P from './plattform.js';

const KEY = 'pixelranch.spel';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('spel'), g = cv.getContext('2d');
C.g = g; C.ljud = (n) => ljud(n);
const pad = (n) => String(n).padStart(2, '0');
export const dagStr = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const slump = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- spara och ladda ----------
function nyttSpel(){
  const nu = Date.now();
  return {
    v: 1, regler: 2, forb: {}, mynt: 250, niva: 0, rosetter: { tot: 0, bla: 0, rod: 0, gul: 0, regnbage: 0 }, nivaStat: { trana: 0 },
    tot: { trana: 0, tavla: 0, skota: 0, fol: 0, mynt: 0 },
    hastar: [{ id: 1, namn: 'Kanel', ras: 'ponny', pals: 'fux', stats: [...D.RASER.ponny.bas], behov: { mat: 38, ren: 30, glad: 55 },
      godsel: 2, godselT: 0, smuts: [1, 1, 0, 1, 1, 0, 1, 0], t: nu, hjartan: 0, ut: { schabrak: 'rod', flator: null, lindor: null }, box: 0, rosetter: 0, morot: { dag: '', n: 0 } }],
    boxar: 2, boxBygger: 0, bygg: {}, hjalm: 'rod', farger: { rod: true, bla: true }, pals: { fux: true },
    gava: { senast: '', svit: 0 }, dag: null, speldagar: [], sessioner: 0, guide: { steg: 0, klar: false }, introKlar: false, forstaVinst: false,
    kop: {}, tx: [], startpaket: { visad: 0 }, helg: '', cup: {}, lektion: { t: nu }, klass: {}, morotExtra: 0, nid: 2, sistSedd: nu, tips: {}, palsbokTagen: false,
  };
}
let S, befintlig = false;
try { const r = Q.has('ny') ? null : localStorage.getItem(KEY); if(r){ const sp = JSON.parse(r); S = Object.assign(nyttSpel(), sp); befintlig = true;
  if(!sp.regler) S.regler = S.niva > 0 || S.rosetter.tot > 0 ? 1 : 2; } } catch { /* ok */ }   // sparfiler från före 1.1.1 behåller sina mål
if(!S) S = nyttSpel();
if(S.regler === 2) D.anvandRegler2();
if(!S.cup) S.cup = {};
if(S.kop.ryttarpaket) S.farger.rosettguld = true;   // m14/p4: den som redan köpt Ryttarpaketet får också guldschabraket
const T = { fx: [], flyg: [], vandrare: new Map(), anim: new Map(), lopp: null, box: null, verktyg: null, ko: [], tipsNu: null, skak: 0, studs: 0 };
C.S = S; C.T = T;
export function spara(){ S.sistSedd = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* fullt */ } }

// ---------- storlek och notch ----------
function storlekar(){
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  C.W = window.innerWidth; C.H = window.innerHeight; C.dpr = dpr;
  cv.width = Math.round(C.W * dpr); cv.height = Math.round(C.H * dpr); cv.style.width = C.W + 'px'; cv.style.height = C.H + 'px';
  const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(pr);
  const cs = getComputedStyle(pr); C.st = parseFloat(cs.paddingTop) || 0; C.sb = parseFloat(cs.paddingBottom) || 0; pr.remove();
  if(Q.has('notch')){ C.st = 47; C.sb = 34; }
  klampa();
}
window.addEventListener('resize', storlekar);

// ---------- hästarna ----------
export const hast = (id) => S.hastar.find((h) => h.id === id);
export const vuxna = () => S.hastar.filter((h) => !h.fol);
export const byggKlar = (id) => !!(S.bygg[id] && S.bygg[id].klar <= Date.now());
export const snittBehov = (h) => (h.behov.mat + h.behov.ren + h.behov.glad) / 3;
export const boxTak = () => [3, 4, 4, 5, 5, 6, 6, 7, 8, 8][S.niva];
export const stjarnor = (v) => Math.max(0, Math.min(5, Math.floor(v / 20)));
function hastTick(h, nu){
  if(!S.guide.klar){ h.t = nu; return; }   // guiden står still: hästen blir inte hungrigare medan man lär sig
  if(h.fol){ h.t = nu; return; }
  const dt = (nu - h.t) / 3600e3; h.t = nu; if(dt <= 0) return;
  const bete = byggKlar('bete') ? 0.7 : 1;
  h.behov.mat = Math.max(0, h.behov.mat - dt * 100 / D.BEHOV_TIM.mat);
  h.behov.ren = Math.max(0, h.behov.ren - dt * 100 / D.BEHOV_TIM.ren);
  h.behov.glad = Math.max(0, h.behov.glad - dt * 100 / D.BEHOV_TIM.glad * bete);
  h.godselT = (h.godselT || 0) + dt; while(h.godselT >= D.GODSEL_TIM){ h.godselT -= D.GODSEL_TIM; h.godsel = Math.min(3, (h.godsel || 0) + 1); }
  smutsFolj(h);
}
function smutsFolj(h){ const mal = Math.min(8, Math.round((100 - h.behov.ren) / 12.5)); let n = h.smuts.filter(Boolean).length;
  for(let i = 0; i < 8 && n < mal; i++){ const j = (i * 3 + h.id) % 8; if(!h.smuts[j]){ h.smuts[j] = 1; n++; } } }
// En häst är ute i hagen när den är glad och mätt (och inte är den man tittar på)
// a7: på natten (22–07 på telefonens klocka) står alla vuxna hästar i sina boxar och sover
export const natt = () => S.guide.klar && (T.natt ?? (() => { const t = new Date().getHours(); return t >= 22 || t < 7; })());   // guiden visar alltid en vaken Kanel
const iHagen = (h) => !h.fol && h.box >= 0 && S.guide.klar && !natt() && h.behov.mat >= 60 && h.behov.glad >= 60 && h.behov.ren >= 50 && (T.box !== h.id);
// a7: en mätt och glad häst i boxdörren gnäggar när man kommer ut på gården (en i taget, från vänster)
const gladIBox = (h) => (h.behov.glad >= 50 && h.behov.mat >= 40) || bandNiva(h) >= 2;   // s3: från band nivå 2 hälsar hästen alltid
// s3: bandet till hästen: hjärtana (0–100) som fem nivåer, och en ruta när hästen når en ny nivå
export const bandNiva = (h) => !NYTT ? 1 : D.BAND.grans.filter((g) => (h?.hjartan | 0) >= g).length;
function geHjartan(h, n){ const fore = bandNiva(h); h.hjartan = Math.min(100, (h.hjartan | 0) + n); const nu = bandNiva(h);
  if(nu > fore && S.guide.klar){ ljud('gnagg'); toast(L(['{0} trusts you more: bond level {1}!', '{0} litar mer på dig: band nivå {1}!'], h.namn, nu), 'hjarta'); } }
export function ledigBox(){ for(let i = 0; i < S.boxar; i++) if(!S.hastar.some((h) => !h.fol && h.box === i)) return i; return -1; }
export function nyHast(o){
  const h = { id: S.nid++, namn: o.namn || hittaNamn(), ras: o.ras, pals: o.pals, stats: o.stats ? [...o.stats] : [...D.RASER[o.ras].bas],
    behov: { mat: 80, ren: 80, glad: 80 }, godsel: 0, godselT: 0, smuts: [0, 0, 0, 0, 0, 0, 0, 0], t: Date.now(), hjartan: 0,
    ut: { schabrak: null, flator: null, lindor: null }, box: o.fol ? -1 : ledigBox(), rosetter: 0, morot: { dag: '', n: 0 }, saga: !!o.saga };
  if(o.fol){ h.fol = true; h.vuxen = o.vuxen; h.foraldrar = o.foraldrar; }
  S.hastar.push(h); if(!o.saga && D.PALS[h.pals] && !D.PALS[h.pals].kop) S.pals[h.pals] = true;
  return h;
}
function hittaNamn(){ const tagna = new Set(S.hastar.map((h) => h.namn)); return D.HASTNAMN.find((n) => !tagna.has(n)) || 'Häst ' + S.nid; }
// Fölet får en färg från föräldrarna eller (oftare om den saknas i pälsboken) en ny färg
// m16/s6: fölets färg beror på föräldrarna. Rätt par (eller en förälder med färgen) ger en sällsynt färg i 35 % av fallen,
// annars ärver fölet en förälders färg, och ibland (25 %) kommer en vanlig färg som saknas i pälsboken.
export function folPals(a, b){
  const pa = a.pals === 'saga' ? 'black' : a.pals, pb = b.pals === 'saga' ? 'black' : b.pals;
  const mojliga = Object.entries(D.BARA_FOL).filter(([f, [x, y]]) => pa === f || pb === f || (pa === x && pb === y) || (pa === y && pb === x)).map(([f]) => f);
  const r = Math.random();
  // tur ska inte stoppa den sista nivån: efter två föl utan den färg som saknas får det tredje den
  const nya = mojliga.filter((f) => !S.pals[f]);
  if(nya.length){ if(r < 0.35 || (S.folMiss | 0) >= 2){ S.folMiss = 0; return nya[Math.floor(Math.random() * nya.length)]; } S.folMiss = (S.folMiss | 0) + 1; }
  else if(mojliga.length && r < 0.35) return mojliga[Math.floor(Math.random() * mojliga.length)];
  const saknas = D.PALSBOK.filter((p) => !S.pals[p] && !D.BARA_FOL[p]);
  if(saknas.length && r > 0.75){ const vikt = saknas.map((p) => 4 - Math.min(3, D.PALS[p].sall)); let x = Math.random() * vikt.reduce((s, v) => s + v, 0); for(let i = 0; i < saknas.length; i++){ x -= vikt[i]; if(x <= 0) return saknas[i]; } return saknas[0]; }
  return Math.random() < 0.5 ? pa : pb;
}
function folTick(nu){
  for(const h of S.hastar){ if(!h.fol || h.vuxen > nu) continue;
    h.fol = false; h.box = ledigBox(); h.behov = { mat: 80, ren: 80, glad: 90 }; h.t = nu;
    ko('folVuxen', { id: h.id }); P.gladtOgonblick('fol', S.speldagar.length); spara(); }
}

// ---------- mynt ----------
export function mynt(n, kalla){ S.mynt += n; if(n > 0 && kalla !== 'kop'){ S.tot.mynt += n; } }
// förbättringarna: S.forb = { id: antal steg }. En byggnad går att förbättra när den är klar, ridskolan när den har öppnat.
export function forbLista(){ const l = [...Object.entries(D.FORB.saker), ...D.BYGGORDNING.map((id) => [id, D.BYGG[id]])];
  return l.map(([id, d], nr) => { const n = S.forb[id] | 0, tak = D.forbTak(d.niva, S.niva), max = D.forbTak(d.niva, 9);
    return { id, namn: d.namn, ikon: d.ikon || 'bygg', n, tak, max, finns: D.BYGG[id] ? byggKlar(id) : d.niva <= S.niva, pris: n < max ? D.forbPris(d.niva, n, nr) : 0 }; }).filter((f) => f.finns); }
export const forbAntal = () => Object.values(S.forb).reduce((a, b) => a + b, 0);
export const gardBonus = () => 1 + forbAntal() * D.FORB.bonus;
export function forbattra(id){ const f = forbLista().find((q) => q.id === id); if(!f || f.n >= f.tak || !betala(f.pris, 'forb', L(f.namn))) return false;
  S.forb[id] = f.n + 1; P.h('forbattring', { id, steg: f.n + 1 }); ljud('bygg'); spara(); return true; }
// högst ett erbjudande som visar sig självt per spelpass (en ny start, eller tillbaka efter en halvtimme)
let erbjPass = 0, gomd = 0;
export const erbjFritt = () => erbjPass < D.ERBJ_PASS;
export const erbjTa = () => { erbjPass++; };
document.addEventListener('visibilitychange', () => { if(document.hidden) gomd = Date.now(); else if(gomd && Date.now() - gomd > 30 * 60e3) erbjPass = 0; });
let bristVisad = false;
export function betala(n, varfor, namn){   // namn: vad som kostar (u5: «Arab kostar 3 200»)
  if(S.mynt < n){ ljud('nej'); const saknas = Math.ceil(n - S.mynt);
    if(S.guide.klar && !bristVisad){ bristVisad = true; P.h('pengar_racker_inte', { saknas, varfor: varfor || '' }); M.oppna('brist', { saknas, pris: n, har: S.mynt, namn: namn || null }); }
    else toast(L(['Not enough coins', 'För lite mynt']), 'mynt');
    return false; }
  S.mynt -= n; ljud('mynt'); return true;
}
const fx = (o) => T.fx.push({ t: 0, ...o });
export function fest(x = C.W / 2, y = C.H / 2){ for(let i = 0; i < 44; i++) T.fx.push({ typ: 'konf', x, y, vx: (Math.random() - 0.5) * 380, vy: -Math.random() * 400 - 80, i, t: 0, liv: 2.4 }); }
// K17: belöningar flyger i en båge till räknaren, som studsar
// m6/a3: o.mal = {x, y} är räknaren myntet ska till (rutans räknare), o.landa() körs när det landar.
// Utan mål går mynten till räknaren som syns just nu: skylten på gården eller räknaren i boxen (T.myntMal).
export function flyg(x, y, typ = 'mynt', vant = 0, n = 1, o = {}){ for(let i = 0; i < n; i++) T.flyg.push({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 20, typ, t: -vant - i * 0.07, mal: o.mal, landa: o.landa }); }
function ritaFlyg(dt){
  for(const f of T.flyg){ f.t += dt; if(f.t < 0) continue; const mal = f.mal || (f.typ === 'rosett' ? T.hudRosett : T.myntMal); if(!mal) { f.klar = true; f.landa?.(); continue; }
    const a = Math.min(1, f.t / 0.65), e = a * a * (3 - 2 * a), cx = (f.x + mal.x) / 2, cy = Math.min(f.y, mal.y) - 90, u = 1 - e;
    const px = u * u * f.x + 2 * u * e * cx + e * e * mal.x, py = u * u * f.y + 2 * u * e * cy + e * e * mal.y;
    if(f.typ === 'rosett') bild(G.rosett('bla'), px - 14, py - 22); else if(f.typ === 'hjarta') bild(G.hjartaLiten(), px - 7, py - 7); else bild(G.smaMynt(Math.floor(f.t * 12) % 4), px - 7, py - 7);
    if(a >= 1 && !f.klar){ f.klar = true; T.studs = C.t; if(f.typ === 'mynt') ljud('mynt'); f.landa?.(); } }
  T.flyg = T.flyg.filter((f) => !f.klar);
}

// ---------- dagen: uppdrag, gåva, helgcup, lektioner ----------
function dagen(){
  const d = dagStr();
  if(S.dag?.datum === d) return;
  if(!S.speldagar.includes(d)) S.speldagar = [...S.speldagar.slice(-60), d];
  const n = S.niva;
  S.dag = { datum: d, uppdrag: [
    { typ: 'skota', n: 6 + Math.min(6, n), mynt: 150 + n * 60 },
    { typ: 'trana', n: 2 + Math.floor(n / 3), mynt: 200 + n * 80 },
    { typ: 'tavla', n: 1 + Math.floor(n / 4), mynt: 300 + n * 120 },
  ].map((u) => ({ ...u, tagen: false })), st: { skota: 0, trana: 0, tavla: 0 } };
}
export function uppdragVarde(u){ return S.dag.st[u.typ] || 0; }
export const uppdragKlart = () => S.dag.uppdrag.filter((u) => !u.tagen && uppdragVarde(u) >= u.n).length;
export const gavaKlar = () => S.gava.senast !== dagStr();
export const arHelg = () => { const d = new Date().getDay(); return d === 0 || d === 6; };
export const helgKlar = () => S.helg === dagStr();
// s2: säsongen (D.SASONGER) räknas fram ur telefonens lokala datum varje gång, så den slår av sig själv efter sista dagen.
// T.datum tvingar ett datum (testerna).
export const idag = () => T.datum ? new Date(T.datum) : new Date();
export function sasong(){ if(!NYTT) return null; const d = idag(), md = (d.getMonth() + 1) * 100 + d.getDate();
  return D.SASONGER.find((s) => { const a = s.fran[0] * 100 + s.fran[1], b = s.till[0] * 100 + s.till[1]; return a <= b ? md >= a && md <= b : md >= a || md <= b; }) || null; }
export const sasongCup = () => sasong()?.cup || null;
// en cup är Helgcupen ('helg') eller säsongens cup (loppets typ = cupens id)
export const cupFor = (typ) => typ === 'helg' ? D.HELGCUP : D.SASONGER.map((s) => s.cup).find((c) => c && c.id === typ) || null;
export const cupKlar = (c) => S.cup[c.id] === dagStr();
// rosettväggen: de fyra vanliga och säsongernas rosetter som spelaren har vunnit
export const rosettTyper = () => ['bla', 'rod', 'gul', 'regnbage', ...D.SASONGER.map((s) => s.cup?.rosett).filter((r) => r && S.rosetter[r] > 0)];
export const lektionNiva = () => S.niva >= D.LEKTION.niva;
// s4: ridskolan med elever. Spelaren väljer en lärarhäst (S.lektion.larare); den tjänar dubbelt och får hjärtan när kassan
// hämtas. Alla andra glada hästar tjänar som förut, så ingen tjänar mindre än innan.
export function larare(){ const l = vuxna().filter((h) => h.box >= 0); return l.find((h) => h.id === S.lektion.larare) || l[0] || null; }
export const lektionTimmar = () => Math.min(D.LEKTION.maxTim, (Date.now() - S.lektion.t) / 3600e3);
export function lektionKassa(){ if(!lektionNiva()) return 0; const glada = vuxna().filter((h) => h.box >= 0 && h.behov.glad >= 50).length, lh = larare();
  return Math.floor(lektionTimmar() * (glada + (NYTT && lh && lh.behov.glad >= 50 ? D.LEKTION.larare : 0)) * D.LEKTION.perTim * gardBonus()); }
export function hamtaLektion(x, y){ const n = lektionKassa(); if(n <= 0){ toast(L(['The riding school till is empty. Happy horses earn lesson money.', 'Ridskolans kassa är tom. Glada hästar tjänar pengar på lektioner.']), 'lektion'); return; }
  mynt(n); S.lektion.t = Date.now(); flyg(x, y, 'mynt', 0, 6); fx({ typ: 'mynt', skarm: true, x, y, v: n }); const lh = larare(); if(lh && NYTT) geHjartan(lh, 2); spara(); }
const lektionPagar = () => NYTT && lektionNiva() && S.guide.klar && !natt();

// ---------- nivåmålen ----------
export function malVarde(m){
  switch(m.typ){
    case 'rosetter': return [S.rosetter.tot, m.n];
    case 'bygg': return [byggKlar(m.id) ? 1 : 0, 1];
    case 'boxar': return [S.boxar, m.n];
    case 'hastar': return [vuxna().length, m.n];
    case 'trana': return [S.nivaStat.trana, m.n];
    case 'klass': return [S.klass[m.id] ? 1 : 0, 1];
    case 'fol': return [S.tot.fol, m.n];
    case 'forb': return [forbAntal(), m.n];
    case 'pals': return [D.PALSBOK.filter((p) => S.pals[p]).length, m.n];
  }
  return [0, 1];
}
export function malText(m){
  switch(m.typ){
    case 'rosetter': return m.n === 1 ? L(['Win your first rosette', 'Vinn din första rosett']) : L(['Win {0} rosettes', 'Vinn {0} rosetter'], m.n);
    case 'bygg': return L(['Build: {0}', 'Bygg: {0}'], L(D.BYGG[m.id].namn));
    case 'boxar': return L(['Have {0} stalls', 'Ha {0} boxar'], m.n);
    case 'hastar': return L(['Own {0} horses', 'Äg {0} hästar'], m.n);
    case 'trana': return L(['Train {0} times', 'Träna {0} gånger'], m.n);
    case 'klass': return L(['Win a rosette in {0}', 'Vinn en rosett i {0}'], L(D.KLASSER.find((k) => k.id === m.id).namn));
    case 'fol': return L(['A foal is born', 'Ett föl föds']);
    case 'forb': return L(['Make {0} improvements on the farm', 'Gör {0} förbättringar på gården'], m.n);
    case 'pals': return L(['{0} colours in the coat book', '{0} färger i pälsboken'], m.n);
  }
  return '';
}
export const malKlara = () => D.NIVAER[S.niva].mal.filter((m) => { const [a, b] = malVarde(m); return a >= b; }).length;
export const nivaKlar = () => S.niva < D.NIVAER.length - 1 && malKlara() >= D.NIVAER[S.niva].mal.length;
export const gardNamn = () => L(D.NIVAER[S.niva].namn);
export function nastaNiva(tvinga = false){   // tvinga: bara testerna och butiksbilderna
  if(S.niva >= D.NIVAER.length - 1 || (!tvinga && !nivaKlar())) return;
  S.niva++; S.nivaStat = { trana: 0 };
  P.h('niva_upp', { niva: S.niva + 1 });
  ljud('niva'); fest(); ko('nyNiva', {}, true);
  P.gladtOgonblick('niva', S.speldagar.length);
  musik('stall'); spara(); P.tillServern();
}

// ---------- kön för rutor som öppnas av sig själva (K9) ----------
// En ruta i taget, aldrig under guiden eller ovanpå en annan ruta, och bara på gården.
export function ko(typ, o = {}, forst = false){ if(T.ko.some((k) => k.typ === typ && JSON.stringify(k.o) === JSON.stringify(o))) return; if(forst) T.ko.unshift({ typ, o }); else T.ko.push({ typ, o }); }
let autoRutor = 0;
function koTick(){
  if(C.modal || !T.ko.length || C.scen !== 'gard' || (!S.guide.klar && !['nyNiva'].includes(T.ko[0].typ))) return;
  if(T.svep || C.t - (T.scenT || 0) < 1.2) return;   // a9: gården hinner synas en stund innan en ruta öppnas av sig själv
  const k = T.ko.shift();
  if(['notis', 'erbjudande', 'saga'].includes(k.typ)){ if(autoRutor >= 1 || (k.typ === 'erbjudande' && !erbjFritt())) return; autoRutor++; if(k.typ === 'erbjudande') erbjTa(); }   // högst en egen ruta per start
  M.oppna(k.typ, k.o);
}

// ---------- K14: engångstips med pil ----------
export function tips(id, txt, knId){ if(S.tips[id] || !S.guide.klar) return; S.tips[id] = true; T.tipsNu = { txt, knId, t: C.t }; spara(); }
function ritaTips(){
  const tp = T.tipsNu; if(!tp || C.modal) return;
  const k = C.KN.find((k) => k.id === tp.knId); if(tp.knId && !k) return;   // bara där knappen den pekar på finns
  if(tp.sedd == null){ tp.sedd = C.t; } tp.t = tp.sedd; if(C.t - tp.t > 7){ T.tipsNu = null; return; } const w = Math.min(C.W - 32, 300), rad = radbryt(tp.txt, w - 24, 14), h = rad.length * 18 + 22;
  let y = k ? k.y - h - 22 : C.H / 2, x = k ? Math.max(16, Math.min(C.W - w - 16, k.x + k.w / 2 - w / 2)) : (C.W - w) / 2;
  if(k && y < C.st + 10) y = k.y + k.h + 18;
  const a = Math.min(1, (C.t - tp.t) / 0.2, (7 - (C.t - tp.t)) / 0.4); g.globalAlpha = Math.max(0, a);
  panel(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.round(w / 2) * 2, Math.round(h / 2) * 2, 'papper'); stycke(tp.txt, x + 12, y + 24, w - 24, { storlek: 14, rad: 18 }); upptagen('tips', x, y, w, h);
  if(k) bild(G.hand(Math.floor(C.t * 3) % 2), k.x + k.w / 2 - 16, (y < k.y ? k.y - 30 : k.y + k.h) + Math.round(Math.sin(C.t * 6) * 2) * 2);
  g.globalAlpha = 1;
}

// =====================================================================================================================
// GÅRDEN
// =====================================================================================================================
const cam = { y: 0 };
const topY = () => C.st + 188, botY = () => C.H - C.sb - 96;
let GL = null;
function gardLayout(){
  const WW = 390, ox = Math.round((C.W - WW) / 4) * 2, lay = { ox, stall: [], box: [] };
  let y = 6;
  const tvaStall = S.boxar >= 4 && boxTak() > 4;
  for(let r = 0; r < (tvaStall ? 2 : 1); r++){ lay.stall.push({ x: ox + 19, y, r }); for(let i = 0; i < 4; i++) lay.box.push({ i: r * 4 + i, x: ox + 19 + (12 + i * 40) * 2, y: y + 88, w: 60, h: 60 }); y += 172; }
  lay.grus1 = y; y += 34;
  lay.hage = { x: ox + 11, y, b: 184, h: 78 }; y += 156 + 16;
  lay.grus2 = y; y += 34;
  lay.platser = ['bana', ...D.BYGGORDNING, 'rosettvagg'].map((id, i) => ({ id, x: ox + 5 + (i % 2) * 190, y: y + Math.floor(i / 2) * 150, w: 190, h: 146 }));
  lay.hojd = y + 4 * 150 + 10;
  return lay;
}
function klampa(){ if(!GL) return; const vh = botY() - topY(); cam.y = Math.max(0, Math.min(Math.max(0, GL.hojd - vh), cam.y)); }
const wy = (y) => Math.round((y - cam.y + topY()) / 2) * 2;   // världens y → skärmens y
export function visaPa(y){ cam.y = y - (botY() - topY()) / 2 + topY() - topY(); klampa(); }

function ritaGard(dt){
  GL = gardLayout(); klampa();
  const nu = Date.now(), t0 = topY(), t1 = botY(), sas = sasong(), sno = !!sas?.sno;
  g.save(); g.beginPath(); g.rect(0, t0 - 6, C.W, t1 - t0 + 12); g.clip();
  // marken
  const ty0 = Math.floor((cam.y - 8) / 32), ty1 = Math.ceil((cam.y + t1 - t0 + 8) / 32), tx1 = Math.ceil(C.W / 32) + 1, ox = GL.ox % 32 - 32;
  const grusRad = (ty) => { const y = ty * 32; return (y >= GL.grus1 && y < GL.grus1 + 32) || (y >= GL.grus2 && y < GL.grus2 + 32); };
  for(let ty = ty0; ty <= ty1; ty++) for(let tx = 0; tx <= tx1; tx++){
    const x = ox + tx * 32, y = wy(ty * 32);
    if(grusRad(ty)) bild(G.grus(tx, ty, 2 | 8 | (grusRad(ty - 1) ? 1 : 0) | (grusRad(ty + 1) ? 4 : 0), sno), x, y); else bild(G.gras(tx, ty, sno), x, y);
  }
  // stallen och boxarna
  for(const st of GL.stall) bild(G.stall(4, S.niva, sno), st.x, wy(st.y));
  for(const b of GL.box) ritaBox(b, nu);
  // småsaker längs stigarna: blommor, buskar, mjölkkannor, lådor och stenar
  const deko = (c, x, y) => bildFot(c, GL.ox + x, wy(y)), hy0 = GL.hage.y, g2 = GL.grus2;
  if(!sno){ deko(G.blommor(1), 52, GL.grus1 + 6); deko(G.blommor(0), 334, GL.grus1 + 6); }
  deko(G.smasak('mjolk'), 22, GL.grus1 + 6); deko(G.smasak('lador'), 368, GL.grus1 + 6);
  // hagen
  const hg = GL.hage, hx = hg.x, hy = wy(hg.y);
  bild(G.vattenkar(), hx + 300, hy + 30); bild(G.hobal(0), hx + (sas?.gran ? 76 : 24), hy + 26);   // s2: höbalen flyttar åt julgranen
  bild(G.hage(hg.b, hg.h), hx, hy);
  const iHage = S.hastar.filter((h) => h.fol || h.box < 0 || iHagen(h));
  const sagaLast = !S.hastar.some((h) => h.saga);
  const figurer = iHage.map((h) => ({ h, v: vandra(h, dt, hg, false, sas?.gran ? 84 : 40) }));
  if(sagaLast) figurer.push({ h: { id: -1, ras: 'fjord', pals: 'saga', saga: true, ut: {} }, v: vandra({ id: -1 }, dt, hg, true) });
  hallAvstand(figurer, dt);
  // s4: ridlektion i hagen: lärarhästen och en häst till går runt en oval med ett barn på ryggen
  const lh = larare(), elever = lektionPagar() ? figurer.filter(({ h }) => !h.fol && !h.saga && h.box >= 0 && h.behov.glad >= 50).sort((a, b) => (b.h.id === lh?.id) - (a.h.id === lh?.id)).slice(0, 2) : [];
  T.lekA = (T.lekA || 0) + dt * 0.4;
  elever.forEach((f, i) => { const v = f.v, a = T.lekA + i * Math.PI; v.x = 168 + Math.cos(a) * 72; v.y = 100 + Math.sin(a) * 30; v.dir = Math.sin(a) > 0 ? -1 : 1; v.anim = 'walk'; v.mx = v.x; v.my = v.y; v.paus = 0.5; v.halsa = false; f.elev = i + 1; });
  if(sas?.gran) figurer.push({ gran: true, v: { x: 34, y: 136 } });   // s2: julgranen i hagens vänstra hörn, i djupordningen
  figurer.sort((a, b) => a.v.y - b.v.y);
  // u1/m11: ett tryck i hagen går till den häst vars mitt är närmast fingret, inte till den som ritades sist
  const val = [];
  const valjHage = (x, y) => { let b = null, bd = 1e9; for(const f of val){ const d = Math.hypot((x - f.cx) / 1.4, y - f.cy); if(d < bd){ bd = d; b = f; } } if(b) b.fn(); };
  if(T.gnagg) figurer.forEach(({ h, v, gran }, i) => { if(gran || !h || h.saga || h.fol || v.halsaT === T.gnagg.t0 || bandNiva(h) < 2) return;
    v.halsaT = T.gnagg.t0; v.halsa = true; v.paus = 0; v.mx = 150 + (i % 3) * 34; v.my = 144; });
  for(const { h, v, gran, elev } of figurer){
    if(gran){ bildFot(G.julgran(Math.floor(C.t * 2) & 1), hx + v.x, hy + v.y); continue; }
    if(elev){ const c = G.ryttareHast({ ras: h.ras, pals: h.pals, anim: 'walk', fi: Math.floor(v.fi) % 4, schabrak: (D.FARGER[h.ut?.schabrak] || D.FARGER.rod).hex, hjalm: HFARG[(h.id * 3 + elev) % HFARG.length], tacke: null });
      const sx = hx + v.x, sy = hy + v.y; bildFot(c, sx, sy, v.dir < 0); const cy = sy - c.height;
      if(h.id === lh?.id) bild(G.skumBubbla('not'), sx - 18, sy - c.height * 2 - 30 + Math.round(Math.sin(C.t * 3) * 2) * 2);
      val.push({ cx: sx, cy, fn: () => { ljud('oppna'); M.oppna('ridskola'); } }); kn('elev' + elev, sx - 34, sy - c.height * 2 - 10, 68, c.height * 2 + 14, valjHage); continue; }
    const tacke = sas?.tacke && !h.fol && !h.saga ? (D.FARGER[h.ut?.schabrak] || D.FARGER.rod).hex : null;   // s2: vintertäcke i schabrakets färg
    const c = G.hast({ ras: h.ras, pals: h.pals, fol: !!h.fol, anim: v.anim, fi: Math.floor(v.fi) % 4, flator: flatHex(h), tacke });
    const sx = hx + v.x, sy = hy + v.y; bildFot(c, sx, sy, v.dir < 0);
    const cy = sy - c.height;   // figurens mitt på höjden
    if(h.id === -1){ bild(G.skumBubbla('las'), sx - 18, sy - c.height * 2 - 34); val.push({ cx: sx, cy, fn: () => { ljud('gnagg'); M.oppna('saga'); } }); kn('saga', sx - 34, sy - c.height * 2 - 10, 68, c.height * 2 + 14, valjHage); }
    else { if(h.fol){ const kvar = (h.vuxen - nu) / 1000; text(tid(kvar), sx, sy + 16, { just: 'center', storlek: 12, farg: FARG.ljus, skugga: FARG.mork }); }
      else if(h.box < 0){ bild(G.skumBubbla('utrop'), sx - 18, sy - c.height * 2 - 34); }
      else if(v.hjarta && C.t - v.hjarta < 3.5) bild(G.skumBubbla('hjarta'), sx - 18, sy - c.height * 2 - 34 + Math.round(Math.sin(C.t * 4) * 2) * 2);
      val.push({ cx: sx, cy, fn: () => { ljud('frust'); if(h.fol) M.oppna('folInfo', { id: h.id }); else if(h.box < 0) M.oppna('ingenBox', { id: h.id }); else oppnaBox(h.id); } });
      kn('hage' + h.id, sx - 34, sy - c.height * 2 - 10, 68, c.height * 2 + 14, valjHage); }
  }
  bild(G.hageFram(hg.b), hx, hy + (hg.h - 12) * 2);
  if(!sno) for(const [i, x] of [[0, 34], [2, 96], [1, 284], [0, 352]]) deko(G.blommor(i), x, hy0 + 160);
  for(let r = 1; r < 4; r++){ const y = g2 + 34 + r * 150 - 4; if(!sno){ deko(G.blommor(r), 196, y - 40); } if(r !== 2) deko(G.smasak(r === 1 ? 'sten' : 'stubbe'), 196, y); }
  // platserna: banan, byggnaderna och rosettväggen
  for(const p of GL.platser) ritaPlats(p, nu);
  // effekter i världen
  for(const f of T.fx){ if(f.skarm || f.typ === 'konf') continue; const a = 1 - f.t / (f.liv || 1.4), yy = wy(f.y) - f.t * 36; g.globalAlpha = Math.max(0, Math.min(1, a * 2));
    if(f.typ === 'mynt'){ bild(G.smaMynt(Math.floor(f.t * 10) % 4), f.x - 22, yy - 12); text('+' + tal(f.v), f.x - 4, yy, { storlek: 16, farg: FARG.guld, skugga: FARG.mork }); }
    if(f.typ === 'puff'){ const c = G.puff(Math.min(3, Math.floor(f.t * 6))); bild(c, f.x - c.width, wy(f.y) - c.height * 2); }
    g.globalAlpha = 1; }
  if(sno) snofall(t0 - 6, t1 + 6, 70);
  g.restore();
  if(sas && S.guide.klar && !C.modal && !T.tipsNu && sas.cup) tips('sasong_' + sas.id + idag().getFullYear(), L(['Winter Week! Snow on the farm, and the New Year Cup is open until 6 January.', 'Vinterveckan! Snö på gården, och Nyårscupen är öppen till och med 6 januari.']), 'sid_' + sas.cup.id);
  void dt;
}
// s2: snöfall i block om 2×2 eller 4×4 skärmpunkter (1–2 bildpunkter), låsta till rutnätet med jämna punkter.
// Varje flinga har sin egen fart och svajar lite i sidled; läget räknas ur klockan, så inget behöver sparas.
function snofall(y0, y1, n){ const h = y1 - y0, w = C.W + 20; g.fillStyle = '#fff8ec';
  for(let i = 0; i < n; i++){ const r1 = ((i * 2654435761) >>> 0) / 4294967296, r2 = ((i * 2246822519 + 7) >>> 0) / 4294967296, v = 22 + r1 * 30;
    const x = ((r2 * w + Math.sin(C.t * (0.6 + r1) + i) * 10 + C.t * 8) % w + w) % w - 10, y = ((r1 * 7.3 % 1) * h + C.t * v) % h + y0, s = i % 6 === 0 ? 4 : 2;
    g.globalAlpha = i % 3 === 0 ? 0.7 : 1; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s); }
  g.globalAlpha = 1; }
function ritaBox(b, nu){
  const y = wy(b.y), x = b.x, byggd = b.i < S.boxar, h = S.hastar.find((q) => !q.fol && q.box === b.i);
  if(byggd){
    if(h && !iHagen(h)){
      let a = T.anim.get(h.id) || 'idle', fi = Math.floor(C.t * 4 + h.id) % 4;
      const sover = natt(), gn = T.gnagg && !sover && gladIBox(h) ? C.t - T.gnagg.t0 - b.i * 0.45 : -1;
      if(sover){ a = 'sover'; fi = 0; }
      else if(gn >= 0 && gn < 1.1){ a = 'gnagg'; fi = Math.floor(gn * 6) % 2; if(!T.gnagg.ljud){ T.gnagg.ljud = true; ljud('gnagg'); } }
      const c = G.hastHuvud({ ras: h.ras, pals: h.pals, anim: a, fi, flator: flatHex(h) });
      bild(c, x + 30 - c.width, y + 50 - c.height * 2);
      bild(G.boxDorr('oppen'), x, y + 32);
      const bub = sover ? 'zzz' : behovBubbla(h); if(bub) bild(G.skumBubbla(bub), x + 38, y - 18 + Math.round(Math.sin(C.t * (sover ? 1.6 : 4) + h.id) * 2) * 2);
    } else bild(G.boxDorr('tom'), x, y + 32);
    if(h){ bild(G.namnskylt('#e8b878'), x - 10, y - 16); text(h.namn, x + 30, y - 3, { just: 'center', storlek: bredd(h.namn, 12) > 72 ? 11 : 12, farg: FARG.ljus, skugga: FARG.mork, max: 76 });
      for(let i = 0; i < Math.min(3, h.godsel || 0); i++) bild(G.godselHog(i), x + 4 + i * 18, y + 62); }
    kn('box' + b.i, x - 6, y - 16, 72, 84, () => { if(h){ ljud('oppna'); oppnaBox(h.id); } else { ljud('oppna'); M.oppna('hastar', { flik: 'kop' }); } });
  } else if(b.i === S.boxar && b.i < boxTak()){
    const bygger = S.boxBygger && S.boxBygger > nu;
    if(bygger){ bild(G.boxDorr('stangd'), x, y); bild(G.byggplats(30, 30, Math.floor(C.t * 4) % 4), x, y); const kv = tid((S.boxBygger - nu) / 1000); panel(x - 8, y + 18, 76, 26, 'mork'); text(kv, x + 30, y + 36, { just: 'center', storlek: 11, farg: FARG.ljus, max: 70 }); }
    else { bild(G.boxDorr('stangd'), x, y); bild(G.skumBubbla('utrop'), x + 21, y - 14); text(tal(D.boxPris(S.boxar)), x + 30, y + 74, { just: 'center', storlek: 12, farg: FARG.ljus, skugga: FARG.mork }); }
    kn('box' + b.i, x - 6, y - 16, 72, 84, () => { ljud('oppna'); M.oppna('nyBox'); });
  } else {
    bild(G.boxDorr('las'), x, y);
    kn('box' + b.i, x - 6, y - 16, 72, 84, () => { ljud('nej'); const n = [3, 4, 4, 5, 5, 6, 6, 7, 8, 8].findIndex((m) => m > b.i); toast(L(['More stalls open at level {0}.', 'Fler boxar öppnar på nivå {0}.'], n + 1), 'las'); });
  }
}
export function behovBubbla(h){ if(h.behov.mat < 40) return 'ho'; if((h.godsel || 0) >= 2) return 'grep'; if(h.behov.ren < 40) return 'borste'; if(h.behov.glad < 40) return 'morot'; if(Math.sin(C.t * 0.7 + h.id * 2) > 0.92) return 'hjarta'; return null; }
// En häst eller ett föl som strövar i hagen: går mot en punkt, betar en stund, går vidare
function vandra(h, dt, hg, saga = false, vanster = 40){
  let v = T.vandrare.get(h.id);
  const xmin = saga ? 290 : vanster, xmax = saga ? 334 : 280;
  if(v && !saga && v.xmin !== xmin){ v.xmin = xmin; if(v.mx < xmin) v.mx = xmin + Math.random() * (xmax - xmin); }
  if(!v){ v = { x: xmin + Math.random() * (xmax - xmin), y: 60 + Math.random() * 80, mx: 0, my: 0, paus: Math.random() * 2, anim: 'graze', fi: 0, dir: 1, xmin, xmax }; v.mx = v.x; v.my = v.y; T.vandrare.set(h.id, v); }
  v.fi += dt * (v.anim === 'walk' || v.anim === 'trot' ? 7 : 3);
  if(v.paus > 0){ v.paus -= dt; v.anim = v.anim === 'happy' ? 'happy' : 'graze'; if(v.paus <= 0){ v.mx = xmin + Math.random() * (xmax - xmin); v.my = 60 + Math.random() * 80; } return v; }
  const dx = v.mx - v.x, dy = v.my - v.y, d = Math.hypot(dx, dy), f = (h.fol ? 34 : v.halsa ? 64 : 24) * dt;
  if(d < 2){ if(v.halsa){ v.halsa = false; v.hjarta = C.t; v.paus = 4; v.anim = 'happy'; v.dir = 1; if(!T.gnagg?.ljud){ ljud('gnagg'); if(T.gnagg) T.gnagg.ljud = true; } return v; }
    v.paus = 2 + Math.random() * 4; v.anim = Math.random() < 0.2 ? 'happy' : 'graze'; return v; }
  v.x += dx / d * Math.min(f, d); v.y += dy / d * Math.min(f, d); v.dir = dx < 0 ? -1 : 1; v.anim = h.fol || v.halsa ? 'trot' : 'walk';
  return v;
}
// m11/a6: hästarna i hagen håller avstånd. Två som kommer för nära glider isär (den som går viker undan mest), och en häst
// som är på väg mot en plats där någon annan står väljer en ny plats. Avståndet mäts som en ellips (hästarna är breda).
const AV_X = 54, AV_Y = 26;
function hallAvstand(fig, dt){
  const l = fig.map((f) => f.v);
  for(let i = 0; i < l.length; i++) for(let j = i + 1; j < l.length; j++){
    const a = l[i], b = l[j]; let ex = (b.x - a.x) / AV_X, ey = (b.y - a.y) / AV_Y, d = Math.hypot(ex, ey);
    if(d >= 1) continue;
    if(d < 0.01){ ex = (i & 1) ? 1 : -1; ey = 0.3; d = Math.hypot(ex, ey); }
    const nx = ex / d, ny = ey / d, kraft = (1 - d) * 70 * dt;
    const ga = a.paus <= 0 ? 1 : 0.35, gb = b.paus <= 0 ? 1 : 0.35;   // den som går viker undan mer än den som betar
    a.x -= nx * kraft * ga * AV_X / AV_Y * 0.5; a.y -= ny * kraft * ga; b.x += nx * kraft * gb * AV_X / AV_Y * 0.5; b.y += ny * kraft * gb;
  }
  for(const v of l){
    if(v.paus <= 0 && !v.halsa) for(const o of l){ if(o === v) continue; if(Math.hypot((v.mx - o.x) / AV_X, (v.my - o.y) / AV_Y) < 1.1){ v.mx = v.xmin + Math.random() * (v.xmax - v.xmin); v.my = 60 + Math.random() * 80; break; } }
    v.x = Math.max(v.xmin - 10, Math.min(v.xmax + 10, v.x)); v.y = Math.max(52, Math.min(146, v.y));
  }
}
function ritaPlats(p, nu){
  const y = wy(p.y), cx = p.x + p.w / 2, by = y + p.h - 14;
  if(y > C.H || y + p.h < 0) return;
  if(p.id === 'bana'){ bildFot(G.banaMini(), cx, by); etikett(L(['Training course', 'Träningsbana']), cx, by + 12);
    kn('platsBana', p.x, y, p.w, p.h, () => { ljud('klick'); valjTrana(); }); return; }
  if(p.id === 'rosettvagg'){ const c = G.hastskoSkylt(); bildFot(c, cx, by - 54);
    const typer = rosettTyper(); let ix = cx - 17 * typer.length + 4; for(const t of typer){ bild(G.rosett(t), ix, by - 46); text(String(S.rosetter[t] || 0), ix + 14, by + 2, { just: 'center', storlek: 13, farg: FARG.ljus, skugga: FARG.mork }); ix += 34; }
    etikett(L(['Rosette wall', 'Rosettväggen']), cx, by + 12); kn('platsRosett', p.x, y, p.w, p.h, () => { ljud('oppna'); M.oppna('mal'); }); return; }
  const d = D.BYGG[p.id], st = S.bygg[p.id], [b, h] = G.BYGGSTORLEK?.[p.id] || [64, 56];
  if(st && st.klar <= nu){ bildFot(G.byggnad(p.id, Math.floor(C.t * 4) % 4), cx, by); etikett(L(d.namn), cx, by + 12);
    kn('plats_' + p.id, p.x, y, p.w, p.h, () => { ljud('oppna'); platsTryck(p.id); }); }
  else if(st){ bildFot(G.byggplats(b, h, Math.floor(C.t * 4) % 4), cx, by); const kv = tid((st.klar - nu) / 1000); const w = bredd(kv, 13) + 44;
    panel(Math.round((cx - w / 2) / 2) * 2, by - h - 6, Math.round(w / 2) * 2, 30, 'mork'); ikon('klocka', cx - w / 2 + 4, by - h - 7); text(kv, cx - w / 2 + 38, by - h + 14, { storlek: 13, farg: FARG.ljus });
    kn('plats_' + p.id, p.x, y, p.w, p.h, () => { ljud('klick'); toast(L(['{0} is being built.', '{0} byggs.'], L(d.namn)), 'bygg'); }); }
  else { const last = d.niva > S.niva; bildFot(G.tomt(Math.min(b, 88), Math.min(h, 40), last), cx, by);
    etikett(last ? L(['{0} · level {1}', '{0} · nivå {1}'], L(d.namn), d.niva + 1) : `${L(d.namn)} · ${tal(d.pris)}`, cx, by + 12, last ? '#d8c8ac' : FARG.ljus);
    kn('plats_' + p.id, p.x, y, p.w, p.h, () => { ljud('oppna'); M.oppna('bygg', { id: p.id }); }); }
}
function etikett(s, cx, y, farg = FARG.ljus){ text(s, cx, y, { just: 'center', storlek: 13, farg, skugga: FARG.mork, max: 180 }); }
function platsTryck(id){
  if(id === 'folstall') M.oppna('fol');
  else if(id === 'sadel') M.oppna('garderob', { id: (vuxna()[0] || {}).id });
  else if(id === 'arena' || id === 'ridhus') valjTavla();
  else M.oppna('byggInfo', { id });
}
export function byggStart(id){
  const d = D.BYGG[id]; if(S.bygg[id] || d.niva > S.niva) return false;
  if(!betala(d.pris, 'bygg_' + id, L(d.namn))) return false;
  S.bygg[id] = { klar: Date.now() + d.tid * 1000 }; P.h('bygg', { id }); ljud('bygg'); spara();
  const p = GL?.platser.find((q) => q.id === id); if(p){ fx({ typ: 'puff', x: p.x + p.w / 2, y: p.y + p.h - 14 }); cam.y = p.y - 60; klampa(); }
  return true;
}
export function boxStart(){
  if(S.boxar >= boxTak() || (S.boxBygger && S.boxBygger > Date.now())) return false;
  if(!betala(D.boxPris(S.boxar), 'box', L(['A new stall', 'En ny box']))) return false;
  const t = D.boxTid(S.boxar); if(t <= 10){ S.boxar++; S.boxBygger = 0; } else S.boxBygger = Date.now() + t * 1000;
  ljud('bygg'); P.h('box', { n: S.boxar }); spara(); cam.y = 0; return true;
}
function byggTick(nu){
  if(S.boxBygger && S.boxBygger <= nu){ S.boxBygger = 0; S.boxar++; ljud('bygg'); if(S.guide.klar) toast(L(['The new stall is ready!', 'Den nya boxen är klar!']), 'box');
    for(const h of S.hastar) if(!h.fol && h.box < 0){ h.box = ledigBox(); break; } spara(); }
  for(const id of Object.keys(S.bygg)){ const b = S.bygg[id]; if(!b.firad && b.klar <= nu){ b.firad = true; ljud('bygg'); if(S.guide.klar){ toast(L(['{0} is ready!', '{0} är klar!'], L(D.BYGG[id].namn)), 'bygg'); fest(C.W / 2, C.H * 0.45); } spara(); } }
}

// =====================================================================================================================
// BOXEN: skötseln
// =====================================================================================================================
export function oppnaBox(id){ const h = hast(id); if(!h || h.fol) return; hastTick(h, Date.now()); T.box = id; T.verktyg = null; T.boxAnim = S.guide.klar && bandNiva(h) >= 2 ? { typ: 'halsa', t: 0, dur: 1.9 } : { typ: 'idle', t: 0 }; T.krubba = 0; T.hink = 0; C.scen = 'box'; C.modal = null; P.h('box_oppnad'); }
export function stangBox(){ T.box = null; T.verktyg = null; C.scen = 'gard'; ljud('stang'); spara(); }
function boxGeo(){
  const ix = Math.round((C.W - 390) / 4) * 2, top = C.st + 136, bh = Math.round(Math.min(520, Math.max(220, C.H - C.sb - 66 - 24 - 52 - 8 - top)) / 2) * 2;   // verktyg och knappar nedtill, nära tummen
  const hx = ix + 36, hy = top + bh - 30;   // hästens övre vänstra hörn räknas från fotlinjen
  // u6/m2: höhäcken står på golvet där mulen är när hästen äter (förr satt den på väggen uppe till höger)
  const ma = G.STOR.munAter, kx = Math.round((hx + ma[0] * 2 - 28) / 2) * 2, ky = Math.round((hy - 128 + ma[1] * 2 - 10) / 2) * 2;
  return { ix, top, bh, hx, hy, krubba: [kx, ky], hink: [ix + 326, top + bh - 46], karra: [ix + 6, top + bh - 50],
    godsel: [[ix + 150, top + bh - 20], [ix + 220, top + bh - 14], [ix + 90, top + bh - 12]] };
}
function hastStorPos(B){ const c = G.hastStor({ ras: 'ponny', pals: 'fux', anim: 'idle', fi: 0, smuts: [], glans: 0 }); return { x: B.hx, y: B.hy - c.height * 2, w: c.width * 2, h: c.height * 2 }; }
function ritaBoxScen(dt){
  const h = hast(T.box); if(!h){ C.scen = 'gard'; return; }
  hastTick(h, Date.now());
  const B = boxGeo(), a = T.boxAnim; a.t += dt; if(a.typ !== 'idle' && a.t > a.dur){ T.boxAnim = { typ: 'idle', t: 0 }; }
  g.fillStyle = '#56321e'; g.fillRect(0, 0, C.W, C.H);
  { const tv = G.takvagg(Math.ceil(C.W / 2), Math.ceil((B.top + 2) / 2)); bild(tv, 0, B.top + 2 - tv.height * 2); const by = B.top + Math.round(B.bh / 2) * 2; bild(G.bricka(Math.ceil(C.W / 2), Math.ceil((C.H - by) / 2)), 0, by); }
  bild(G.boxInne(Math.ceil(C.W / 2), Math.round(B.bh / 2)), 0, B.top);
  bild(G.hohack(T.krubba > 0 || h.behov.mat > 70), B.krubba[0], B.krubba[1]);
  bild(G.hink(T.hink > 0 || h.behov.mat > 50), B.hink[0], B.hink[1]);
  bild(G.skottkarra(Math.min(3, T.karra || 0)), B.karra[0], B.karra[1]);
  T.krubba = Math.max(0, T.krubba - dt); T.hink = Math.max(0, T.hink - dt);
  // gödseln på halmen
  for(let i = 0; i < Math.min(3, h.godsel || 0); i++){ const [gx, gy] = B.godsel[i]; bild(G.godsel(i), gx - 12, gy - 16);
    kn('godsel' + i, gx - 24, gy - 30, 48, 40, () => mocka(h, i, gx, gy)); }
  // hästen
  let anim = a.typ === 'idle' ? 'idle' : a.typ, fi = Math.floor(C.t * (anim === 'idle' ? 3 : 6)) % 4, gaX = 0;
  // a8: vid Vatten går hästen fram till hinken, dricker två klunkar och backar tillbaka
  if(a.typ === 'drick'){ const md = G.munStor(h.ras, 'drick'), dx = Math.round((B.hink[0] + 14 - (B.hx + md[0] * 2)) / 2) * 2, ut = 0.9, dr = 1.8, e = (v) => v * v * (3 - 2 * v);
    if(a.t < ut){ gaX = dx * e(a.t / ut); anim = 'walk'; fi = Math.floor(a.t * 7) % 4; }
    else if(a.t < ut + dr){ gaX = dx; anim = 'drick'; fi = Math.floor((a.t - ut) / 0.45) % 4; if(!a.ljud){ a.ljud = true; ljud('vatten'); } }
    else { const k = Math.min(1, (a.t - ut - dr) / ut); gaX = dx * (1 - e(k)); anim = 'walk'; fi = 3 - Math.floor(k * ut * 7) % 4; }
    gaX = Math.round(gaX / 2) * 2; }
  // s3: band nivå 2: hästen kliver fram ur boxens bortre del, nickar och gnäggar; nivå 3–4: tricken stegra och buga
  if(a.typ === 'halsa'){ const ga = 0.8, e = (v) => v * v * (3 - 2 * v);
    if(a.t < ga){ gaX = Math.round(-64 * (1 - e(a.t / ga)) / 2) * 2; anim = 'walk'; fi = Math.floor(a.t * 7) % 4; }
    else { anim = 'nick'; fi = Math.min(3, Math.floor((a.t - ga) / 0.22)); if(!a.ljud){ a.ljud = true; ljud('gnagg'); for(let i = 0; i < 3; i++) fx({ typ: 'hjartaUpp', x: B.hx + 120 + i * 20, y: B.hy - 120 - i * 10, liv: 1.3 }); } } }
  if(a.typ === 'trick'){ const seq = a.vad === 'stegra' ? [0, 1, 2, 2, 2, 3, 3, 0] : [0, 1, 2, 3, 3, 3, 2, 1]; anim = a.vad; fi = seq[Math.min(seq.length - 1, Math.floor(a.t / 0.22))];
    if(!a.ljud && a.t > 0.3){ a.ljud = true; ljud(a.vad === 'stegra' ? 'gnagg' : 'frust'); for(let i = 0; i < 3; i++) fx({ typ: 'hjartaUpp', x: B.hx + 110 + i * 22, y: B.hy - 150 - i * 12, liv: 1.4 }); } }
  if(a.typ === 'hov'){ anim = 'hov'; fi = (a.t < 1.35 ? 0 : 2) + (Math.floor(a.t * 5) & 1); }
  if(a.typ === 'flata'){ anim = 'idle'; fi = 0; }
  if(a.typ === 'bad'){ if(a.t > 2.6){ anim = 'skak'; fi = Math.floor((a.t - 2.6) * 12) % 4; } else { anim = 'idle'; fi = 0; } }
  const o = { ras: h.ras, pals: h.pals, anim, fi, smuts: h.smuts.map(Boolean), glans: T.glans > 0 ? 1 : (h.behov.ren > 95 ? 0.5 : 0),
    schabrak: null, flator: a.typ === 'flata' && a.t < 1.7 && !h.ut.flator ? null : flatHex(h), lindor: null, sadel: false };
  const c = G.hastStor(o); const hp = { x: B.hx + gaX, y: B.hy - c.height * 2, w: c.width * 2, h: c.height * 2 }; T.hastPos = hp;
  bild(c, hp.x, hp.y);
  if(T.glans > 0){ T.glans -= dt; for(let i = 0; i < 4; i++){ const k = G.STOR?.smuts?.[(i * 2 + Math.floor(C.t * 3)) % 8] || [40, 30]; bild(G.glans(Math.floor(C.t * 8 + i) % 4), hp.x + k[0] * 2 - 7, hp.y + k[1] * 2 - 7); } }
  kn('hastStor', hp.x + 20, hp.y + 10, hp.w - 40, hp.h - 20, (x, y) => tryckHast(h, x, y));
  if(a.typ === 'hov' || a.typ === 'flata' || a.typ === 'bad' || T.vardP?.length) ritaVard(h, a, hp, dt);
  // s3: bandet som fem hjärtan på väggen (ett tryck visar vad nivåerna ger) och trickknappen från nivå 3
  if(NYTT){ const n = bandNiva(h), bx = 12, by = B.top + 100; panel(bx, by, 112, 36, 'mork');
    for(let i = 0; i < 5; i++) bild(G.hjartaLiten(i >= n), bx + 8 + i * 20, by + 11);
    kn('band', bx - 4, by - 4, 120, 44, () => { ljud('oppna'); if(T.tipsNu?.knId === 'band') T.tipsNu = null; M.oppna('band', { id: h.id }); });
    if(S.guide.klar && !T.tipsNu && !C.modal && S.tips.dop) tips('band', L(['The hearts show your bond with {0}. Tap them to see what it gives.', 'Hjärtana visar bandet till {0}. Tryck på dem och se vad det ger.'], h.namn), 'band');
    if(n >= 3){ rundKnapp('trick', bx + 2, by + 50, 44, 'vit', 'stjarna', L(['Trick', 'Trick']), () => {
        if(animUpptagen()){ ljud('klick'); return; } T.trickN = (T.trickN | 0) + 1;
        T.boxAnim = { typ: 'trick', vad: n >= 4 && T.trickN % 2 === 0 ? 'buga' : 'stegra', t: 0, dur: 1.8 }; S.klappat = Math.max(3, S.klappat | 0); }, { etikettFarg: FARG.ljus });
      if(S.guide.klar && !T.tipsNu && !C.modal) tips('trick', L(['{0} has learned a trick! Tap Trick.', '{0} har lärt sig ett trick! Tryck på Trick.'], h.namn), 'trick'); } }
  // s9: hovar, fläta och bad på väggen mellan Trick och Utritt, en gång per dag (en bock när det är gjort)
  if(NYTT && S.guide.klar){ const steg = (C.W - 70) / 4;
    D.VARDORDNING.forEach((id, i) => { const x = Math.round((14 + steg * (i + 1)) / 2) * 2, y = B.top + 150, klar = vardKlar(h, id);
      rundKnapp('vard_' + id, x, y, 44, 'vit', D.SKOTSEL[id].ikon, L(D.SKOTSEL[id].namn), () => vard(h, id), { etikettFarg: FARG.ljus });
      if(klar) bild(G.bock(), x + 28, y - 2); });
    if(!T.tipsNu && !C.modal && S.tips.utritt) tips('vard', L(['New: more horse care! Pick the hooves, braid the mane and give a bath, once a day.', 'Nytt: mer hästvård! Rensa hovarna, fläta manen och bada, en gång om dagen.']), 'vard_hovar'); }
  // s5: utritten startas från boxen, med en rund knapp under myntens räknare
  if(NYTT && S.guide.klar){ rundKnapp('utritt', C.W - 56, B.top + 150, 44, 'vit', 'utritt', L(['Trail ride', 'Utritt']), () => { ljud('klick'); forsokLopp('utritt', h.id); }, { etikettFarg: FARG.ljus });
    if(!T.tipsNu && !C.modal && S.tips.dop) tips('utritt', L(['New: trail rides! Ride calmly through the forest and along the beach and pick apples and horseshoes.', 'Nytt: utritt! Rid lugnt genom skogen och längs stranden och plocka äpplen och hästskor.']), 'utritt'); }
  // u6: en hand på halsen visar att man kan klappa hästen, tills man har klappat tre gånger
  if(S.guide.klar && !T.verktyg && (S.klappat | 0) < 3 && a.typ === 'idle' && !C.modal){ const hand = G.hand(Math.floor(C.t * 2) % 2); bild(hand, hp.x + Math.round((hp.w * 0.5 - 12) / 2) * 2, hp.y + Math.round(hp.h * 0.42 / 2) * 2 + (Math.floor(C.t * 2) % 2) * 4); }
  // borsten följer fingret
  if(T.verktyg === 'borste' && T.borstPos){ const bc = G.verktyg('borste'); bild(bc, T.borstPos.x - bc.width, T.borstPos.y - bc.height); }
  if(T.verktyg === 'borste' && h.smuts.some(Boolean) && !T.borstPos){ const hand = G.hand(Math.floor(C.t * 3) % 2), px = hp.x + hp.w * (0.35 + 0.25 * Math.sin(C.t * 2)), py = hp.y + hp.h * 0.45; bild(hand, px, py); }
  // effekterna i boxen
  for(const f of T.fx){ if(!f.box) continue; const k = Math.min(1, f.t / (f.liv || 0.8)), e = k * k * (3 - 2 * k);
    const x = f.x + (f.tx - f.x) * e, y = f.y + (f.ty - f.y) * e - Math.sin(Math.PI * k) * 60;
    if(k < 1){ const ic = G.verktyg(f.verk); bild(ic, x - ic.width, y - ic.height); } }
  for(const f of T.fx){ if(f.typ !== 'hjartaUpp') continue; const yy = f.y - f.t * 50; g.globalAlpha = Math.max(0, 1 - f.t / 1.2); bild(G.hjartaLiten(), f.x - 7, yy); g.globalAlpha = 1; }
  // m6/a3: myntens räknare i boxen, till höger på väggen, så att mynten från skötseln har ett mål
  { const studs = T.studs && C.t - T.studs < 0.25 ? -2 : 0, mt = tal(S.mynt), mw = Math.round((bredd(mt, 15) + 54) / 2) * 2, mx = C.W - 12 - mw, my = B.top + 100;   // under lapparna, där häcken satt förut
    panel(mx, my, mw, 36, 'mork'); ikon('mynt', mx + 4, my + 2 + studs); text(mt, mx + 40, my + 24 + studs, { storlek: 15, farg: FARG.ljus });
    T.myntMal = { x: mx + 20, y: my + 18 }; }
  // överst: tillbaka, namnet, behoven
  knapp('tillbaka', 8, C.st + 6, 116, 44, L(['‹ Farm', '‹ Gården']), () => stangBox(), { farg: 'brun', storlek: 15 });
  const nw = text(h.namn, C.W / 2 + 30, C.st + 26, { just: 'center', storlek: 20, farg: FARG.ljus, skugga: FARG.mork, max: C.W - 170 });
  // s1: pennan bredvid namnet döper om hästen
  if(NYTT){ const px = Math.min(C.W - 96, Math.round((C.W / 2 + 30 + nw / 2 + 4) / 2) * 2); ikon('penna', px, C.st + 2);
    kn('dop', px - 6, C.st, 44, 40, () => { ljud('oppna'); if(T.tipsNu?.knId === 'dop') T.tipsNu = null; M.oppna('namn', { id: h.id }); });
    if(S.guide.klar && !T.tipsNu && !C.modal) tips('dop', L(['Tap the pencil to give {0} a new name.', 'Tryck på pennan för att ge {0} ett nytt namn.'], h.namn), 'dop'); }
  text(`${L(D.RASER[h.ras].namn)} · ${L(D.PALS[h.pals].namn)}`, C.W / 2 + 30, C.st + 44, { just: 'center', storlek: 12, farg: '#f0e4cc', max: C.W - 170 });
  rundKnapp('kla', C.W - 54, C.st + 4, 44, 'vit', 'garderob', '', () => { ljud('oppna'); M.oppna('garderob', { id: h.id }); });
  const bars = [['ho', L(['Food', 'Mat']), h.behov.mat, 'gul'], ['borste', L(['Clean', 'Ren']), h.behov.ren, 'bla'], ['hjarta', L(['Happy', 'Glad']), h.behov.glad, 'rod']];
  const bw = Math.floor((C.W - 24) / 3);
  bars.forEach(([ik, nm, v, f], i) => { const x = 12 + i * bw; ikon(ik, x, C.st + 62); text(nm, x + 36, C.st + 76, { storlek: 13, farg: FARG.ljus, max: bw - 40 }); matare(x + 36, C.st + 82, bw - 46, 12, v / 100, f); });
  text(L(['Stars: speed {0} · jump {1} · obedience {2}', 'Stjärnor: fart {0} · hopp {1} · lydnad {2}'], stjarnor(h.stats[0]), stjarnor(h.stats[1]), stjarnor(h.stats[2])), C.W / 2, C.st + 120, { just: 'center', storlek: 12, farg: '#f0e4cc', max: C.W - 20 });
  // verktygen
  const ty = B.top + B.bh + 8, d = 52, gap = (C.W - 5 * d) / 6;
  D.SKOTSELORDNING.forEach((id, i) => { const vald = T.verktyg === id, x = Math.round(gap + i * (d + gap));
    let et = L(D.SKOTSEL[id].namn); if(id === 'morot') et += ` ${morotKvar(h)}`;
    rundKnapp('verk_' + id, x, ty, d, vald ? 'gul' : 'vit', D.SKOTSEL[id].ikon, et, () => verktyg(h, id, x + d / 2, ty + d / 2), { etikettFarg: FARG.ljus }); });
  // träna och tävla
  // s8: Dressyr mellan Träna och Tävla (öppnar Tävla på fliken Dressyr)
  const ay = ty + d + 24, aw = Math.floor((DRESSYR ? (C.W - 48) / 3 : (C.W - 36) / 2) / 2) * 2, ik3 = (t, ik) => bredd(t, 15) <= aw - 52 ? ik : null;
  const tTr = L(['Train', 'Träna']), tDr = L(['Dressage', 'Dressyr']), tTv = L(['Show', 'Tävla']);
  knapp('trana', 12, ay, aw, 48, tTr, () => { ljud('klick'); forsokLopp('tran', h.id); }, { farg: 'gron', ikon: ik3(tTr, 'trana') });
  if(DRESSYR) knapp('dressyr', 24 + aw, ay, aw, 48, tDr, () => { ljud('oppna'); M.oppna('tavla', { hast: h.id, flik: 'dressyr' }); }, { farg: 'gul', ikon: ik3(tDr, 'dressyr'), av: !S.guide.klar });
  knapp('tavla', DRESSYR ? 36 + aw * 2 : 24 + aw, ay, aw, 48, tTv, () => { ljud('oppna'); M.oppna('tavla', { hast: h.id }); }, { farg: 'bla', ikon: ik3(tTv, 'tavla'), av: !S.guide.klar });
}
// s9: medan hästen dricker, gör ett trick eller sköts med hovar, fläta eller bad väntar de andra verktygen
const animUpptagen = () => ['drick', 'trick', 'hov', 'flata', 'bad'].includes(T.boxAnim?.typ);
// s9: flätorna: köpta band i garderoben, annars ett rött band den dag manen har flätats
export const flatHex = (h) => h.ut?.flator ? D.FARGER[h.ut.flator].hex : h.flatad && h.flatad === dagStr() ? D.SKOTSEL.flata.band : null;
export const vardKlar = (h, id) => h.vard?.dag === dagStr() && !!h.vard[id];
// s9: mer hästvård: rensa hovarna, fläta manen och bada, en gång per häst och dag
function vard(h, id){
  ljudStart(); if(animUpptagen()){ ljud('klick'); return; }
  const V = D.SKOTSEL[id], d = dagStr();
  if(vardKlar(h, id)){ ljud('klick'); toast(id === 'hovar' ? L(['The hooves are already clean today.', 'Hovarna är redan rensade i dag.']) : id === 'flata' ? L(['The mane is already braided today.', 'Manen är redan flätad i dag.']) : L(['{0} has already had a bath today.', '{0} har redan badat i dag.'], h.namn), V.ikon); return; }
  if(h.vard?.dag !== d) h.vard = { dag: d }; h.vard[id] = true;
  if(T.tipsNu?.knId?.startsWith?.('vard_')) T.tipsNu = null;
  T.verktyg = null; T.borstPos = null; T.vardP = []; T.skum = [];
  T.boxAnim = { typ: id === 'hovar' ? 'hov' : id, t: 0, dur: V.dur, spawn: 0 };
  ljud(id === 'hovar' ? 'grep' : id === 'flata' ? 'borste' : 'vatten');
  if(id === 'flata') h.flatad = d;
  const hp = T.hastPos || hastStorPos(boxGeo());
  setTimeout(() => { h.behov.glad = Math.min(100, h.behov.glad + V.glad);
    if(V.ren){ h.behov.ren = 100; h.smuts = h.smuts.map(() => 0); T.glans = 1.8; }
    ljud('hjarta'); toast(id === 'hovar' ? L(['Clean hooves! {0} walks lighter.', 'Rena hovar! {0} går lättare.'], h.namn) : id === 'flata' ? L(['Pretty braids!', 'Fina flätor!']) : L(['Clean and fresh after the bath!', 'Ren och fräsch efter badet!']), V.ikon);
    belona(h, id, hp.x + hp.w / 2, hp.y + 20); }, Math.round(V.dur * 1000 - 300));
  P.h('vard', { vad: id });
}
// s9: småbitar i boxen (jord från hovarna, vattendroppar), 2×2 skärmpunkter på rutnätet
function vardBit(x, y, vx, vy, farg, liv = 0.7, s = 2){ (T.vardP ||= []).push({ x, y, vx, vy, farg, liv, s, t: 0 }); }
const VATTENF = ['#a8e4f0', '#6cc4e4', '#3e9ad0'];
function ritaVard(h, a, hp, dt){
  const r = (n) => Math.round(n / 2) * 2, rand = (a0, b0) => a0 + Math.random() * (b0 - a0);
  if(a.typ === 'hov'){ const fram = a.t < 1.35, fi = (fram ? 0 : 2) + (Math.floor(a.t * 5) & 1), hv = G.hovStor(h.ras, 'hov', fi, fram ? 1 : 0), hx = hp.x + hv[0] * 2, hy = hp.y + hv[1] * 2;
    const ic = G.verktyg('hovkrats'), sk = (Math.floor(a.t * 8) & 1) * 4; bild(ic, r(hx - 36 + sk), r(hy - 6));
    a.spawn = (a.spawn || 0) - dt; if(a.spawn <= 0 && a.t > 0.25 && Math.abs(a.t - 1.35) > 0.15){ a.spawn = 0.09; const F = ['#6c4a30', '#8a6442', '#523624'];
      vardBit(hx + rand(-4, 6), hy + rand(-6, 2), rand(-50, 50), rand(-80, -20), F[(Math.random() * 3) | 0], 0.8, Math.random() < 0.3 ? 4 : 2); if(Math.random() < 0.3) ljud('grep'); } }
  if(a.typ === 'flata'){ if(a.t < 1.7){ const tf = Math.round((0.1 + 0.85 * ((a.t / 0.85) % 1)) * 20) / 20, m = G.manStor(h.ras, tf), ic = G.verktyg('kam');
      bild(ic, r(hp.x + m[0] * 2 - ic.width), r(hp.y + m[1] * 2 - ic.height - 4 + (Math.floor(a.t * 10) & 1) * 2)); }
    else for(let i = 0; i < 4; i++){ const m = G.manStor(h.ras, [0.2, 0.4, 0.6, 0.8][i]); bild(G.glans(Math.floor(C.t * 8 + i) % 4), r(hp.x + m[0] * 2 - 7), r(hp.y + m[1] * 2 - 9)); } }
  if(a.typ === 'bad'){ const K = G.STOR.kropp, kx0 = hp.x + K[0] * 2, ky0 = hp.y + K[1] * 2, kx1 = hp.x + K[2] * 2, ky1 = hp.y + K[3] * 2;
    T.skum ||= [];
    if(a.t < 1.4){ const u = a.t / 1.4, sx = kx0 + (kx1 - kx0) * (0.5 + 0.5 * Math.sin(a.t * 9)), sy = ky0 - 8 + (ky1 - ky0) * u;
      a.spawn = (a.spawn || 0) - dt; if(a.spawn <= 0){ a.spawn = 0.05; T.skum.push({ x: r(sx + rand(-10, 10)), y: r(sy + rand(-6, 6)), n: (Math.random() * 3) | 0 }); }
      for(const b of T.skum) bild(G.skumBubbla(b.n), b.x - 4, b.y - 4);
      const ic = G.verktyg('svamp'); bild(ic, r(sx - ic.width), r(sy - ic.height)); }
    else if(a.t < 2.6){ const k = (a.t - 1.4) / 1.2; g.globalAlpha = Math.max(0, 1 - k); for(const b of T.skum) bild(G.skumBubbla(b.n), b.x - 4, b.y + r(k * 16) - 4); g.globalAlpha = 1;
      for(let i = 0; i < 5; i++) vardBit(rand(kx0 - 10, kx1 + 10), ky0 - 50, rand(-6, 6), rand(260, 320), VATTENF[i % 3], 0.45, i < 2 ? 4 : 2);
      if(!a.ljud2){ a.ljud2 = true; ljud('vatten'); } }
    else { if(!a.ljud3){ a.ljud3 = true; ljud('frust'); T.skum = []; } if(Math.random() < 0.8) for(let i = 0; i < 2; i++){ const v = rand(0, Math.PI * 2); vardBit(rand(kx0, kx1), rand(ky0, ky1), Math.cos(v) * 160, Math.sin(v) * 120 - 60, VATTENF[i], 0.5); } } }
  // bitarna faller och tonar bort
  for(const b of T.vardP || []){ b.t += dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.globalAlpha = Math.max(0, 1 - b.t / b.liv); g.fillStyle = b.farg; g.fillRect(r(b.x), r(b.y), b.s, b.s); }
  g.globalAlpha = 1; if(T.vardP) T.vardP = T.vardP.filter((b) => b.t < b.liv);
}
export const morotKvar = (h) => { const n = h.morot.dag !== dagStr() ? 0 : h.morot.n; return Math.max(0, D.SKOTSEL.morot.perDag - n) + (S.morotExtra | 0); };
function belona(h, id, x, y){
  const d = D.SKOTSEL[id]; mynt(d.mynt); flyg(x, y, 'mynt', 0.2, 1); geHjartan(h, 1);
  S.tot.skota++; S.dag.st.skota++; for(let i = 0; i < 2; i++) fx({ typ: 'hjartaUpp', x: (T.hastPos?.x || 100) + 120 + i * 18, y: (T.hastPos?.y || 300) + 20, liv: 1.2 });
  if(snittBehov(h) >= 85 && !h.klarIdag){ h.klarIdag = dagStr(); P.h('skotsel_klar', { vad: id, hast: h.ras || '' });   /* p1: en gång per häst och dag */ ljud('gnagg'); toast(L(['{0} is happy and ready to train!', '{0} är nöjd och redo att träna!'], h.namn), 'hjarta'); }
  spara();
}
function verktyg(h, id, bx, by){
  ljudStart(); if(animUpptagen()){ ljud('klick'); return; }   // a8: vänta tills hästen har druckit klart
  const B = boxGeo(), hp = T.hastPos || hastStorPos(B), mun = G.STOR?.mun || [80, 20];
  const mx = hp.x + mun[0] * 2, my = hp.y + mun[1] * 2;
  if(id === 'ho'){ if(h.behov.mat >= 95){ ljud('frust'); toast(L(['{0} is full.', '{0} är mätt.'], h.namn), 'ho'); return; }
    T.fx.push({ box: true, verk: 'ho', x: bx, y: by, tx: B.krubba[0] + 28, ty: B.krubba[1] + 10, t: 0, liv: 0.6 }); ljud('ho');
    setTimeout(() => { T.krubba = 3; T.boxAnim = { typ: 'ater', t: 0, dur: 2.2 }; h.behov.mat = Math.min(100, h.behov.mat + D.SKOTSEL.ho.mat); h.behov.glad = Math.min(100, h.behov.glad + D.SKOTSEL.ho.glad); belona(h, 'ho', B.krubba[0] + 28, B.krubba[1]); guideHandling('ho'); }, 600); }
  else if(id === 'vatten'){ T.fx.push({ box: true, verk: 'vatten', x: bx, y: by, tx: B.hink[0] + 14, ty: B.hink[1], t: 0, liv: 0.5 }); ljud('vatten');
    setTimeout(() => { T.hink = 4.2; T.boxAnim = { typ: 'drick', t: 0, dur: 3.6 }; h.behov.mat = Math.min(100, h.behov.mat + D.SKOTSEL.vatten.mat); h.behov.glad = Math.min(100, h.behov.glad + 4); belona(h, 'vatten', B.hink[0], B.hink[1]); }, 500); }
  else if(id === 'morot'){ const d = dagStr(); if(h.morot.dag !== d) h.morot = { dag: d, n: 0 };
    if(h.morot.n >= D.SKOTSEL.morot.perDag){ if(S.morotExtra > 0){ S.morotExtra--; h.morot.n--; } else { ljud('nej'); if(S.guide.klar && S.sessioner >= 2 && erbjFritt()) M.oppna('morotSlut', { id: h.id }); else toast(L(['No more carrots today. New ones come tomorrow!', 'Inga fler morötter i dag. Nya kommer i morgon!']), 'morot'); return; } }
    h.morot.n++; T.fx.push({ box: true, verk: 'morot', x: bx, y: by, tx: mx, ty: my, t: 0, liv: 0.55 });
    setTimeout(() => { ljud('mums'); T.boxAnim = { typ: 'tugg', t: 0, dur: 1.8 }; h.behov.glad = Math.min(100, h.behov.glad + D.SKOTSEL.morot.glad); h.behov.mat = Math.min(100, h.behov.mat + D.SKOTSEL.morot.mat); geHjartan(h, 2); belona(h, 'morot', mx, my); guideHandling('morot'); }, 550); }
  else if(id === 'borste'){ if(!h.smuts.some(Boolean)){ T.glans = 1.2; ljud('borste'); toast(L(['The coat already shines!', 'Pälsen glänser redan!']), 'borste'); return; }
    T.verktyg = T.verktyg === 'borste' ? null : 'borste'; ljud('klick'); if(T.verktyg) toast(L(['Rub the coat with your finger.', 'Dra med fingret över pälsen.']), 'borste'); }
  else if(id === 'grep'){ if(!(h.godsel > 0)){ ljud('klick'); toast(L(['The stall is already clean.', 'Boxen är redan ren.']), 'grep'); return; }
    T.verktyg = 'grep'; const [gx, gy] = B.godsel[(h.godsel || 1) - 1]; mocka(h, (h.godsel || 1) - 1, gx, gy); }
}
function mocka(h, i, gx, gy){ if(!(h.godsel > i)) return; const B = boxGeo(); h.godsel--; T.karra = (T.karra || 0) + 1; ljud('grep');
  T.fx.push({ box: true, verk: 'grep', x: gx, y: gy - 10, tx: B.karra[0] + 26, ty: B.karra[1], t: 0, liv: 0.5 });
  h.behov.glad = Math.min(100, h.behov.glad + D.SKOTSEL.grep.glad); belona(h, 'grep', gx, gy); }
function borsta(h, x, y){
  const hp = T.hastPos; if(!hp || !G.STOR?.smuts) return; let n = 0;
  G.STOR.smuts.forEach(([sx, sy], j) => { if(!h.smuts[j]) return; const px = hp.x + sx * 2 + 8, py = hp.y + sy * 2 + 6; if(Math.hypot(px - x, py - y) < 34){ h.smuts[j] = 0; n++; fx({ typ: 'glitter', skarm: true, x: px, y: py, liv: 0.6 }); } });
  if(n){ ljud('borste'); h.behov.ren = Math.min(100, h.behov.ren + n * 12.5);
    if(!h.smuts.some(Boolean)){ h.behov.ren = 100; h.behov.glad = Math.min(100, h.behov.glad + D.SKOTSEL.borste.glad); T.glans = 1.8; T.verktyg = null; T.borstPos = null; T.boxAnim = { typ: 'glad', t: 0, dur: 1.6 }; ljud('hjarta');
      toast(L(['The coat shines!', 'Pälsen glänser!']), 'borste'); belona(h, 'borste', hp.x + hp.w / 2, hp.y + 20); guideHandling('borste'); } }
}
function tryckHast(h, x, y){
  if(T.verktyg === 'borste'){ borsta(h, x, y); return; }
  if(animUpptagen()) return;
  ljud('gnagg'); T.boxAnim = { typ: 'glad', t: 0, dur: 1.2 }; fx({ typ: 'hjartaUpp', x, y: y - 20, liv: 1.2 }); S.klappat = (S.klappat | 0) + 1;
}

// =====================================================================================================================
// HINDERBANAN: träning, tävling och helgcupen
// =====================================================================================================================
export function kanRida(h){ if(!h || h.fol) return L(['Foals are too small to ride.', 'Föl är för små för att ridas.']);
  if(h.behov.mat < 25) return L(['{0} is too hungry. Give her hay first.', '{0} är för hungrig. Ge hö först.'], h.namn);
  if(h.behov.glad < 25) return L(['{0} is tired and sad. Give her a carrot first.', '{0} är trött och ledsen. Ge en morot först.'], h.namn);
  return null; }
export function valjTrana(){ const l = vuxna(); if(l.length === 1) return forsokLopp('tran', l[0].id); M.oppna('valjHast', { mal: 'tran' }); }
export function valjTavla(){ M.oppna('tavla', {}); }
export function forsokLopp(typ, hastId, klassId){
  const h = hast(hastId), fel = kanRida(h);
  if(fel){ ljud('nej'); M.oppna('trott', { id: hastId, text: fel }); return false; }
  if(typ === 'tav'){ const k = D.KLASSER.find((q) => q.id === klassId); if(!k || k.niva > S.niva) return false; if(k.avgift && !betala(k.avgift, 'avgift', L(['The entry fee for {0}', 'Avgiften till {0}'], L(k.namn)))) return false; }
  startLopp(typ, h, klassId); return true;
}
const HFARG = ['#c23e3a', '#3d6cb8', '#4c8a36', '#d8a030', '#7a4ca8', '#e07a30'];
function startLopp(typ, h, klassId, spoke){
  const sp = typ === 'spoke', k = typ === 'tav' || sp ? D.KLASSER.find((q) => q.id === klassId) : null;
  const guide = typ === 'tran' && !S.guide.klar;
  const cup = cupFor(typ), ut = typ === 'utritt';
  const n = guide ? 3 : ut ? 0 : typ === 'tran' ? D.TRANING.hinder : cup ? cup.hinder : k.hinder;
  const hojd = k ? k.hojd : cup ? Math.min(5, Math.floor(S.niva / 2)) : Math.min(2, Math.floor(S.niva / 3));
  const ids = guide ? ['kryss', 'stang', 'blom'] : null, pool = ['kryss', 'stang', 'blom', ...(hojd >= 1 ? ['oxer', 'mur'] : []), ...(hojd >= 2 ? ['vatten'] : [])];
  // s7: spökbanan är samma för alla (fröet är banans id), så att kompisarnas ritter går att jämföra
  const rnd = sp ? fro('spoke-' + klassId) : Math.random, hinder = []; let x = 560;
  for(let i = 0; i < n; i++){ const id = ids ? ids[i] : sp ? pool[Math.floor(rnd() * pool.length)] : slump(pool); hinder.push({ x, id, farg: HFARG[(i + (sp ? 0 : S.tot.trana)) % HFARG.length], res: null, rivT: 0 }); x += 360 + rnd() * 100 + (D.HINDER[id].lang ? 50 : 0); }
  const ridhus = typ === 'tran' && byggKlar('ridhus') ? 1.1 : 1;
  const fart = 190 * (0.86 + h.stats[0] / 100 * 0.5) * (k?.fart || (cup ? 1.15 : ut ? D.UTRITT.fart : 1)) * ridhus;
  const vard = snittBehov(h) >= 70 ? 1.15 : snittBehov(h) >= 40 ? 1 : 0.85;
  const fin = h.ut.schabrak && h.ut.flator && h.ut.lindor ? 1 + D.FIN_BONUS : 1, saga = h.saga ? D.SAGA.hoppstart : 1, sadel = byggKlar('sadel') ? 1.1 : 1;
  const band = bandNiva(h) >= 5 ? D.BAND.hopp : 1;   // s3: band nivå 5
  const bra = 52 * (0.8 + h.stats[1] / 100 * 0.6) * vard * fin * saga * band * (guide ? 1.6 : 1);
  const perf = 17 * (0.8 + h.stats[2] / 100 * 0.6) * vard * sadel * (guide ? 2 : 1);
  const L0 = { typ, guide, hast: h.id, klass: klassId || null, hinder, mal: x + 120, x: 0, fart, v: fart, hopp: null, tid: 0, res: { perfekt: 0, bra: 0, riv: 0 }, slut: 0, start: 1.1, bra, perf, J: 0.7, hojd, txt: [], slowmo: 1, fi: 0 };
  if(ut){ L0.mal = D.UTRITT.langd; L0.byte = Math.round(L0.mal * 0.5); L0.saker = []; L0.plock = { apple: 0, sko: 0 };   // s5: äpplen och hästskor längs vägen, en del högt upp
    for(let sx = 480; sx < L0.mal - 260; sx += 150 + Math.random() * 90){ L0.saker.push({ x: sx, typ: Math.random() < 0.62 ? 'apple' : 'sko', hog: Math.random() < 0.4 }); } }
  L0.par = L0.mal / fart;
  L0.malFore = (D.NIVAER[S.niva].mal || []).map((m) => { const [a, b] = malVarde(m); return a >= b; });   // u3: vilka nivåmål loppet klarade
  if(sp) L0.spoke = spoke ? { ...spoke, kn: null } : null;
  if(typ !== 'tran' && !ut && !sp){ const mot = cup ? Math.min(0.8, 0.25 + S.niva * 0.06) : k.mot; L0.mot = D.MOTSTANDARE.slice().sort(() => Math.random() - 0.5).slice(0, 5).map((namn) => {
      let fel = 0; for(let i = 0; i < n; i++) if(Math.random() < Math.max(0.03, 0.34 - mot * 0.32)) fel += 4; return { namn, fel, tid: L0.par * (1.1 - mot * 0.1 + Math.random() * 0.08) }; }); }
  if(L0.mot) L0.folk = folkTill(L0);
  T.lopp = L0; C.scen = 'bana'; C.modal = null; musik(ut ? 'stall' : typ === 'tran' || sp ? 'bana' : 'tavling'); P.h('lopp_start', { typ, klass: klassId || '' });
  if(guide) guideSteg(GS.HOPP);
}
const markY = () => Math.round(C.H * 0.66 / 2) * 2;
// a11: motståndarna syns. Tre väntar i startfållan vid starten, en galopperar förbi bakom banan och en rider tillbaka åt
// andra hållet mot framridningen. De är ritade i gårdens storlek (samma 2×2-pixlar), så att de ser ut att vara längre bort.
const FOLK_RAS = ['ponny', 'fjord', 'arab', 'varmblod', 'kallblod'], FOLK_PALS = ['brun', 'svart', 'skimmel', 'palomino', 'black', 'skack', 'fux'];
function folkTill(Lp){
  return Lp.mot.map((m, i) => { const k = [...m.namn].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0;
    const look = { ras: FOLK_RAS[k % FOLK_RAS.length], pals: FOLK_PALS[(k >> 3) % FOLK_PALS.length], schabrak: HFARG[(k >> 6) % HFARG.length], hjalm: HFARG[(k >> 9) % HFARG.length], ryttare: true, sadel: true };
    if(i < 3) return { namn: m.namn, look, x: 58 + i * 46, falla: true, spegel: i === 1 };
    return i === 3 ? { namn: m.namn, look, v: Lp.fart * 1.6, vid: Lp.mal * 0.22 } : { namn: m.namn, look, v: -Lp.fart * 0.45, vid: Lp.mal * 0.55, spegel: true }; });
}
function folkTick(Lp, dt){
  const hx = Math.round(C.W * 0.27 / 2) * 2;
  for(const f of Lp.folk || []){ if(f.falla || f.borta) continue;
    if(!f.aktiv){ if(Lp.x >= f.vid){ f.aktiv = true; f.x = f.v > 0 ? Lp.x - (hx + 110) / BZ : Lp.x + (C.W - hx + 110) / BZ; } continue; }
    f.x += f.v * dt; const sx = f.x * BZ - (Lp.x * BZ - hx); if(sx < -200 || sx > C.W + 200) f.borta = true; }
}
const BZ = 1.6;   // u2: hur mycket fortare banan rullar på skärmen när kameran är närmare (världens x → skärmens x)
function nastaHinder(Lp){ return Lp.hinder.find((o) => !o.res); }
function hoppa(){
  const Lp = T.lopp; if(!Lp || Lp.slut || Lp.start > 0 || Lp.hopp) return;
  if(Lp.typ === 'utritt'){ Lp.hopp = { t: 0, o: null }; ljud('hopp'); return; }   // s5: ett fritt hopp efter det som hänger högt
  const o = nastaHinder(Lp); if(!o) return;
  const dStar = Lp.v * Lp.J / 2 + (D.HINDER[o.id].lang ? 14 : 0), d = o.x - Lp.x, e = d - dStar;
  if(d > dStar + Lp.bra * 2.5) return;   // för tidigt: inget hopp alls (förlåtande)
  Lp.hopp = { t: 0, o }; o.ht = Lp.tid; Lp.slowmo = 1; ljud('hopp');
  if(Math.abs(e) <= Lp.perf){ o.res = 'perfekt'; Lp.res.perfekt++; Lp.txt.push({ s: L(['Perfect!', 'Perfekt!']), f: FARG.guld, t: 0 }); ljud('pling'); try { navigator.vibrate?.(10); } catch { /* ok */ } }
  else if(Math.abs(e) <= Lp.bra){ o.res = 'bra'; Lp.res.bra++; Lp.txt.push({ s: L(['Good!', 'Bra!']), f: FARG.ljus, t: 0 }); }
  else { o.res = 'riv'; o.sen = e < 0; }
}
function loppTick(dt){
  const Lp = T.lopp; if(!Lp) return;
  if(C.modal?.typ === 'paus') return;
  if(Lp.start > 0){ Lp.start -= dt; if(Lp.start <= 0) ljud('galopp'); return; }
  if(Lp.slut){ Lp.slut += dt; Lp.v = Math.max(40, Lp.v - 160 * dt); Lp.x += Lp.v * dt; if(Lp.slut > 1.3 && !Lp.visad){ Lp.visad = true; loppKlart(); } return; }
  const o = nastaHinder(Lp);
  // guiden: slowmotion och en hand när första hindret är i fönstret
  // (1c: i guiden står hästen still vid avsprånget tills spelaren trycker, så hindret kan aldrig rivas av sig självt)
  if(Lp.guide && o && !Lp.hopp){ const e = o.x - Lp.x - Lp.v * Lp.J / 2; Lp.handNu = e < Lp.bra * 0.6; Lp.slowmo = !Lp.handNu ? 1 : e > 0 ? 0.18 : 0; }
  else { Lp.handNu = false; if(!Lp.hopp) Lp.slowmo = 1; }
  const sdt = dt * Lp.slowmo; Lp.tid += sdt; Lp.fi += sdt * Lp.v / 30;
  Lp.v += (Lp.fart - Lp.v) * Math.min(1, sdt * 1.2); Lp.x += Lp.v * sdt;
  if(Lp.hopp){ Lp.hopp.t += sdt;
    // a1: mitt över hindret slår hästen i bommen, som flyger loss mot kameran (vattengraven stänker i stället)
    const ho = Lp.hopp.o; if(ho && ho.res === 'riv' && !ho.los && Lp.hopp.t >= Lp.J * 0.5){ ho.los = bomSlapp(ho, Lp); ljud('riv'); Lp.skak = 0.32; }
    if(Lp.hopp.t >= Lp.J){ const ob = Lp.hopp.o, snubbel = !!Lp.hopp.snubbel; Lp.hopp = null; ljud('landa');
      if(ob?.res === 'riv'){ ob.rivT = 0.01; Lp.res.riv++; Lp.v *= snubbel ? 0.55 : 0.7; Lp.txt.push({ s: L(['Knocked a pole', 'Rivning']), f: '#ff9a84', t: 0 }); T.skak = C.t; T.missar = (T.missar | 0) + 1;
        Lp.vingel = { t: 0, seq: snubbel ? [0, 0, 1, 1, 2, 3, 2, 3] : [2, 3, 2, 3] }; if(snubbel) Lp.skak = 0.3; }
      else T.missar = 0; } }
  // missat hinder (inget hopp): hästen snubblar igenom i en låg, klumpig båge och river
  if(o && !Lp.hopp && o.x - Lp.x < Lp.v * Lp.J / 2 - Lp.bra){ o.res = 'riv'; o.ht = Lp.tid; Lp.hopp = { t: Lp.J * 0.3, o, snubbel: true }; ljud('hopp'); }
  for(const ob of Lp.hinder) if(ob.rivT > 0) ob.rivT += sdt;
  if(Lp.vingel){ Lp.vingel.t += sdt; if(Lp.vingel.t >= Lp.vingel.seq.length * 0.09) Lp.vingel = null; }
  if(Lp.skak > 0) Lp.skak -= dt;
  for(const ob of Lp.hinder) for(const b of ob.los || []) bomTick(b, sdt);
  folkTick(Lp, sdt);
  // s5: plocka det hästen rider förbi. Det som ligger lågt tas alltid; det som hänger högt bara mitt i ett hopp. Inget är fel.
  if(Lp.saker){ const p = Lp.hopp ? Lp.hopp.t / Lp.J : -1;
    for(const s of Lp.saker){ if(s.tagen || s.miss) continue; const d = s.x - (Lp.x + 14);
      if(Math.abs(d) < 26 && (!s.hog || (p > 0.2 && p < 0.8))){ s.tagen = C.t; Lp.plock[s.typ]++; ljud(s.typ === 'apple' ? 'mums' : 'pling'); }
      else if(d < -26) s.miss = true; } }
  for(const t of Lp.txt) t.t += dt; Lp.txt = Lp.txt.filter((t) => t.t < 1.1);
  if(Lp.x >= Lp.mal - 60 && !Lp.slut){ Lp.slut = 0.01; ljud(Lp.typ === 'tran' || Lp.typ === 'utritt' ? 'gnagg' : 'applad'); }
}
// a1: de lösa bommarna. x i världens enheter, y i skärmpunkter under marklinjen (minus = ovanför), studsar en gång framför banan.
function bomSlapp(o, Lp){
  if(o.id === 'vatten') return [];
  const d = D.HINDER[o.id], hojd = (d.h + Math.round(Math.min(5, Lp.hojd) * 2.4)) * 4 - 8, [w] = G.hinderMattStor(o.id, Lp.hojd), n = o.id === 'oxer' ? 2 : 1;
  return Array.from({ length: n }, (_, i) => ({ x: o.x + i * 12, y: -hojd + i * 10, vx: Lp.v * (0.82 + i * 0.1), vy: -170 - i * 50, rot: 0.2, vr: 9 + i * 3, mark: 70 + i * 16, studs: 0,
    len: o.id === 'mur' ? 12 : w - 13, farg: o.farg }));
}
function bomTick(b, dt){
  if(b.vila) return;
  b.x += b.vx * dt; b.vy += 1100 * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
  if(b.y >= b.mark){ b.y = b.mark; if(!b.studs){ b.studs = 1; b.vy = -b.vy * 0.32; b.vx *= 0.5; b.vr *= 0.4; b.damm = 0.01; } else { b.vila = true; b.rot = Math.round(b.rot / Math.PI) * Math.PI; } }
  if(b.damm > 0) b.damm += dt;
}
function loppKlart(){
  const Lp = T.lopp, h = hast(Lp.hast); const n = Lp.hinder.length;
  if(Lp.typ === 'utritt') return utrittKlar(Lp, h);
  const ork = D.TRANING.ork * (byggKlar('bassang') ? 0.5 : 1);
  h.behov.mat = Math.max(0, h.behov.mat - ork); h.behov.glad = Math.max(0, h.behov.glad - ork * 0.6); h.behov.ren = Math.max(0, h.behov.ren - 10); smutsFolj(h);
  geHjartan(h, 2);
  const st = [Lp.tid <= Lp.par * 1.04 || Lp.res.riv === 0 && Lp.tid <= Lp.par * 1.12, Lp.res.riv === 0, Lp.res.perfekt >= Math.ceil(n * 0.5)];
  const okning = [0, 1, 2].map((i) => { const s = h.stats[i], plus = Math.max(1, Math.round((st[i] ? 3 : 1) * (1 - s / 115))); h.stats[i] = Math.min(100, s + plus); return plus; });
  const res = { loppTyp: Lp.typ, hast: h.id, stjarnor: st, okning, riv: Lp.res.riv, perfekt: Lp.res.perfekt, n, tid: Lp.tid, klass: Lp.klass };
  if(Lp.typ === 'tran' || Lp.typ === 'spoke'){
    const antal = st.filter(Boolean).length, m = Math.round(D.TRANING.mynt[antal] * gardBonus()); res.mynt = m; mynt(m);
    S.tot.trana++; S.nivaStat.trana++; S.dag.st.trana++;
    if(Lp.typ === 'spoke') spokeResultat(Lp, h, res); else P.h('traning_klar', { stjarnor: antal, riv: Lp.res.riv, guide: Lp.guide ? 1 : 0 });   // p1
    if(antal === 3) P.gladtOgonblick('tre_stjarnor', S.speldagar.length);
  } else {
    S.tot.tavla++; S.dag.st.tavla++;
    const alla = [...Lp.mot, { namn: h.namn, fel: Lp.res.riv * 4, tid: Lp.tid, jag: true }].sort((a, b) => a.fel - b.fel || a.tid - b.tid);
    const plac = alla.findIndex((a) => a.jag) + 1; res.lista = alla; res.plac = plac;
    const k = Lp.typ === 'tav' ? D.KLASSER.find((q) => q.id === Lp.klass) : null;
    const cup = cupFor(Lp.typ), prisBas = cup ? Math.round((D.KLASSER[Math.min(5, Math.floor(S.niva / 2))].pris[0]) * cup.pris) : 0;
    const arena = byggKlar('arena') ? 1.25 : 1;
    if(plac <= 3){
      const typ = cup ? cup.rosett : D.ROSETTER[plac];
      S.rosetter.tot++; S.rosetter[typ] = (S.rosetter[typ] || 0) + 1; h.rosetter++; res.rosett = typ;
      res.mynt = Math.round((cup ? prisBas / plac : k.pris[plac - 1]) * arena * gardBonus()); mynt(res.mynt);
      if(k) S.klass[k.id] = true;
      if(!S.forstaVinst){ S.forstaVinst = true; P.h('forsta_vinst'); }
      for(const [id, f] of Object.entries(D.FARGER)) if(f.las === 'rosett' && S.rosetter.tot >= f.n && !S.farger[id]){ S.farger[id] = true; res.nyFarg = id; }
      P.gladtOgonblick('rosett', S.speldagar.length);
      if(plac === 1) ljud('fanfar');
    } else { res.mynt = Math.round((k ? k.pris[2] : prisBas / 3) * 0.15 * gardBonus()); mynt(res.mynt); }
    if(Lp.typ === 'helg') S.helg = dagStr(); else if(cup) S.cup[cup.id] = dagStr();
    P.h('tavling', { klass: Lp.klass || Lp.typ, plac });
  }
  res.malKlar = (D.NIVAER[S.niva].mal || []).filter((m, i) => { const [a, b] = malVarde(m); return Lp.malFore && !Lp.malFore[i] && a >= b; });
  T.senastRes = res; spara(); P.tillServern();
  M.oppna(Lp.typ === 'spoke' ? 'spokeKlar' : 'resultat', res);
}
// =====================================================================================================================
// s7: KOMPISAR: MORÖTTER OCH SPÖKRITT. Spökbanorna har samma id som klasserna och byggs av ett frö, så att alla rider
// samma hinder. Servern sparar bara den bästa ritten per spelare och bana: tiden, felen, när varje hinder hoppades
// (hundradelar) och vilka som revs. Spöket rids upp ur det: rakt mellan hoppen, och en båge vid varje hopp.
// =====================================================================================================================
export const spokeNamn = (id) => L(['Ghost course {0}', 'Spökbana {0}'], id === 'gp' ? 'GP' : String(id).toUpperCase());
function fro(s){ let a = [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 2166136261);
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const spokeBattre = (a, b) => !!a && (!b || a.fel < b.fel || (a.fel === b.fel && a.tid < b.tid));   // färre fel, sedan kortare tid
const LOOK_OK = (ras, pals) => D.RASER[ras] && D.PALS[pals] && /^[a-z]{2,12}$/.test(ras) && /^[a-z]{2,12}$/.test(pals);
// kompisarnas spöken på en bana ur den sparade kompislistan, bäst först
export function spokenPa(bana){ const l = P.vanner.cachad()?.vanner || [];
  return l.filter((f) => f.spoke?.[bana]?.hopp?.length).map((f) => ({ kod: f.kod, namn: f.namn || f.kod, ...f.spoke[bana] })).sort((a, b) => a.fel - b.fel || a.tid - b.tid); }
export function forsokSpoke(bana, kod){
  const k = D.KLASSER.find((q) => q.id === bana); if(!k || k.niva > S.niva) return false;
  const l = vuxna(), h = l.find((x) => !kanRida(x)) || l[0]; if(!h) return false;
  const fel = kanRida(h); if(fel){ ljud('nej'); M.oppna('trott', { id: h.id, text: fel }); return false; }
  const alla = spokenPa(bana), egen = S.spoke?.[bana];
  let sp = (kod && alla.find((f) => f.kod === kod)) || alla[0] || null;
  if(!sp && egen?.hopp?.length) sp = { kod: null, namn: L(['Your best', 'Ditt bästa']), ...egen, egen: true };   // ingen kompis än: rid mot dig själv
  ljudStart(); startLopp('spoke', h, bana, sp); P.h('spokritt_start', { bana, spoke: sp ? (sp.egen ? 'egen' : 'kompis') : 'ingen' }); return true;
}
// var spöket är vid loppets tid t (sekunder): rakt mellan hoppen, en båge i varje hopp
function spokeLage(Lp, t){ const sp = Lp.spoke; if(!sp) return null;
  if(!sp.kn){ sp.kn = [[0, 0]]; sp.hopp.forEach((c, i) => { const o = Lp.hinder[i]; if(o) sp.kn.push([c / 100, o.x - Lp.fart * Lp.J / 2]); }); sp.kn.push([sp.tid / 100, Lp.mal - 60]); }
  const kn = sp.kn, sl = kn[kn.length - 1];
  let x; if(t >= sl[0]) x = sl[1] + (t - sl[0]) * 80;
  else { let i = 1; while(i < kn.length - 1 && kn[i][0] <= t) i++; const [t0, x0] = kn[i - 1], [t1, x1] = kn[i]; x = x0 + (x1 - x0) * Math.max(0, Math.min(1, (t - t0) / Math.max(0.01, t1 - t0))); }
  let hopp = null; sp.hopp.forEach((c, i) => { const p = (t - c / 100) / Lp.J; if(p >= 0 && p < 1) hopp = { p, riv: !!(sp.riv & (1 << i)) }; });
  return { x, hopp, klar: t >= sl[0] }; }
function ritaSpoke(Lp, wx, my){ const sp = Lp.spoke; if(!sp) return;
  const t = Lp.start > 0 ? 0 : Lp.tid, s = spokeLage(Lp, t); if(!s) return;
  const sx = wx(s.x), [ras, pals] = String(sp.look || '').split(':'), look = LOOK_OK(ras, pals) ? { ras, pals } : { ras: 'ponny', pals: 'skimmel' };
  if(sx < -60 || sx > C.W + 60){ if(Lp.start <= 0 && !Lp.slut){ const fore = sx > 0, tt = fore ? L(['{0} ahead', '{0} före'], sp.namn) : L(['{0} behind', '{0} efter'], sp.namn);
      const pw = Math.round((bredd(tt, 13) + 24) / 2) * 2, px = fore ? C.W - 10 - pw : 10;
      panel(px, my - 196, pw, 28, 'mork'); text(tt, px + pw / 2, my - 177, { just: 'center', storlek: 13, farg: '#b8d8ff' }); } return; }
  let hy = 0, anim = 'galopp', fi = Math.floor(t * 9) % 6;
  if(Lp.start > 0){ anim = 'skritt'; fi = Math.floor(C.t * 6) % 4; }
  else if(s.hopp){ const p = s.hopp.p; hy = Math.sin(Math.PI * p) * (54 + Lp.hojd * 6) * 1.45 * (s.hopp.riv ? 0.24 : 1); anim = 'hopp'; fi = p < 0.22 ? 0 : p < 0.78 ? 1 : 2; }
  else if(s.klar){ anim = 'glad'; fi = Math.floor(C.t * 6) % 4; }
  const rc = G.ryttareHastStor({ ...look, anim, fi, schabrak: null, flator: null, lindor: null, hjalm: '#b8d8ff', ryttare: true, sadel: true }), R0 = G.STOR_RYTTARE;
  g.globalAlpha = 0.45; bild(rc, sx - R0.ox * 2, my + 4 - R0.oy * 2 - Math.round(hy / 2) * 2); g.globalAlpha = 1;
  // namnet på en liten mörk platta ovanför spöket, så att det går att läsa mot himlen
  const ny = my - 168 - Math.round(hy / 2) * 2, nw = Math.round((bredd(sp.namn, 13) + 18) / 2) * 2, nx = Math.round((sx + 20 - nw / 2) / 2) * 2;
  panel(nx, ny, nw, 24, 'mork'); text(sp.namn, nx + nw / 2, ny + 17, { just: 'center', storlek: 13, farg: '#b8d8ff' }); }
// efter ritten: jämför med spöket, spara ett nytt eget rekord och skicka det (en rad på servern, bara när det är bättre)
function spokeResultat(Lp, h, res){ const bana = Lp.klass, sp = Lp.spoke;
  const hopp = Lp.hinder.map((o) => Math.round((o.ht ?? Lp.tid) * 100)); for(let i = 1; i < hopp.length; i++) if(hopp[i] <= hopp[i - 1]) hopp[i] = hopp[i - 1] + 1;
  const mitt = { tid: Math.max(Math.round(Lp.tid * 100), hopp[hopp.length - 1] + 1), fel: Lp.res.riv * 4, hopp, riv: Lp.hinder.reduce((a, o, i) => a | (o.res === 'riv' ? 1 << i : 0), 0), look: LOOK_OK(h.ras, h.pals) ? `${h.ras}:${h.pals}` : null };
  S.spoke = S.spoke || {}; const fore = S.spoke[bana] || null, nyBast = spokeBattre(mitt, fore);
  res.bana = bana; res.egen = mitt; res.fore = fore ? { tid: fore.tid, fel: fore.fel } : null; res.nyBast = nyBast;
  res.spoke = sp ? { kod: sp.kod || null, namn: sp.namn, tid: sp.tid, fel: sp.fel, egen: !!sp.egen } : null;
  res.slog = !!sp && spokeBattre(mitt, sp);
  // att slå en kompis spöke ger en bonus en gång per kompis och dag
  const d = dagStr(); if(S.spokeSlog?.dag !== d) S.spokeSlog = { dag: d, koder: [] };
  if(res.slog && sp.kod && !S.spokeSlog.koder.includes(sp.kod)){ S.spokeSlog.koder.push(sp.kod); res.bonus = D.SPOKE.bonus; res.mynt += res.bonus; mynt(res.bonus); }
  if(nyBast){ S.spoke[bana] = { ...mitt, sand: false }; spokeSkicka(bana); }
  P.h('spokritt_klar', { bana, slog: res.slog ? 1 : 0, nyBast: nyBast ? 1 : 0, fel: mitt.fel }); }
// skickar ett eget rekord som inte gått fram (utan nät eller vid servergränsen). Högst var 10:e minut per bana.
function spokeSkicka(bana){ const r = S.spoke?.[bana]; if(!r || r.sand || !r.hopp) return; const nu = Date.now();
  T.spokeForsok = T.spokeForsok || {}; if(nu - (T.spokeForsok[bana] || 0) < D.SPOKE.vanta && T.spokeForsok[bana]) return; T.spokeForsok[bana] = nu;
  P.vanner.spoke({ bana, tid: r.tid, fel: r.fel, hopp: r.hopp, riv: r.riv, look: r.look }).then((j) => { if(j?.ok || j?.fel === 'samre'){ r.sand = true; spara(); } }).catch(() => {}); }
// kompislistan har kommit: nya morötter blir extra morötter i boxen, och servern kan ha bättre egna rekord (ny telefon)
export function kompisLista(l){ if(!l) return [];
  S.spoke = S.spoke || {};
  for(const [b, m] of Object.entries(l.mina || {})){ const r = S.spoke[b]; if(m && Number.isFinite(m.tid) && spokeBattre(m, r)) S.spoke[b] = { tid: m.tid, fel: m.fel, sand: true }; else if(r && !r.sand && !spokeBattre(r, m)) r.sand = true; }
  for(const b of Object.keys(S.spoke)) spokeSkicka(b);
  const d = dagStr(), grans = dagStr(Date.now() - 5 * 864e5), ny = []; S.morotFick = S.morotFick || {};
  for(const m of l.moroter || []){ const k = m.kod + ':' + m.dag; if(S.morotFick[k]) continue; S.morotFick[k] = d; ny.push(m.namn || m.kod); }
  for(const [k, v] of Object.entries(S.morotFick)) if(v < grans) delete S.morotFick[k];
  if(ny.length){ S.morotExtra = (S.morotExtra | 0) + ny.length; ljud('mums'); P.h('morot_fick', { n: ny.length }); spara(); }
  return ny; }
export async function geMorot(f){ ljud('klick'); const r = await P.vanner.morot(f.kod);
  if(r.ok){ f.morot = true; S.tot.morotGav = (S.tot.morotGav | 0) + 1; P.h('morot_gav'); spara(); toast(L(['{0} got a carrot from you!', '{0} fick en morot av dig!'], f.namn || f.kod), 'morot'); ljud('mums'); }
  else if(r.fel === 'redan'){ f.morot = true; toast(L(['{0} has already had a carrot from you today.', '{0} har redan fått en morot av dig i dag.'], f.namn || f.kod), 'morot'); }
  else toast(L(['No connection. Try again later.', 'Ingen anslutning. Försök igen senare.']), 'kompisar');
  return r; }
// s5: utrittens belöning: hästskorna blir mynt, äpplena gör hästen glad och lite mätt. Turen tröttar mindre än en träning
// och höjer inga stjärnor, så den är ett lugnt komplement och ingen genväg (en träning ger 12–40 mynt).
function utrittKlar(Lp, h){ const U = D.UTRITT, a = Lp.plock.apple, s = Lp.plock.sko;
  h.behov.mat = Math.max(0, Math.min(100, h.behov.mat - U.ork + a * U.appleMat)); h.behov.glad = Math.max(0, Math.min(100, h.behov.glad - U.ork * 0.6 + a * U.appleGlad)); h.behov.ren = Math.max(0, h.behov.ren - 8); smutsFolj(h);
  geHjartan(h, 2); const m = s * U.skoMynt; mynt(m); S.tot.utritt = (S.tot.utritt | 0) + 1; S.dag.st.trana++;
  T.senastRes = { loppTyp: 'utritt', hast: h.id, apple: a, sko: s, mynt: m, glad: Math.round(a * U.appleGlad - U.ork * 0.6), av: Lp.saker.length };
  P.h('utritt_klar', { apple: a, sko: s }); spara(); M.oppna('utrittKlar', T.senastRes); }
export function forsokUtritt(id){ return forsokLopp('utritt', id); }
export function avbrytLopp(){ if(T.lopp) P.h('lopp_avbrutet', { typ: T.lopp.typ, klass: T.lopp.klass || '', hinder: T.lopp.hinder.filter((o) => o.res).length });   // p1
  if(T.dressyr){ P.h('dressyr_avbruten', { klass: T.dressyr.klass }); T.dressyr = null; pausaLjud(false); }
  T.lopp = null; C.scen = T.box ? 'box' : 'gard'; C.modal = null; musik('stall'); }
export function tillbakaFranLopp(){ T.lopp = null; if(T.dressyr){ T.dressyr = null; pausaLjud(false); } C.modal = null; musik('stall'); if(T.box && hast(T.box)) C.scen = 'box'; else C.scen = 'gard';
  if(!S.guide.klar && S.guide.steg === GS.HOPP) guideSteg(GS.GAVA);
  // K23: startpaketet en gång efter första vunna rosetten, från pass 3, aldrig efter en förlust
  if(T.senastRes?.rosett) kollaErbjudande(); }
// =====================================================================================================================
// s8: DRESSYR I TAKT. Man trycker när hästskon når ringen, på slagen i tävlingsmusiken. Tiden tas från ljudets klocka
// (AudioContext.currentTime minus fördröjningen), inte från bildrutorna; går inget ljud används bildrutornas tid med samma slag.
// =====================================================================================================================
const DRKL = (id) => D.KLASSER.find((q) => q.id === id);
export const dressyrNamn = (id) => L(['Dressage {0}', 'Dressyr {0}'], id === 'gp' ? 'GP' : String(id).toUpperCase());
const DRNAMN = { in: ['Entry at trot', 'Inridning i trav'], halt: ['Halt and salute', 'Halt och hälsning'], piaff: ['Piaffe', 'Piaff'], sid: ['Side pass', 'Sidförflyttning'] };
export const dressyrRorelse = (mv) => L(DRNAMN[mv] || DRNAMN.in);
// programmet: rörelserna i ordning och hur många tryck var och en har. Högre klasser får fler rörelser och tätare takt
export function dressyrProgram(id){ const ci = Math.max(0, D.KLASSER.findIndex((q) => q.id === id)), r = [['in', 4], ['halt', 2], ['piaff', 4], ['sid', 4]];
  const extra = [['piaff', 4], ['sid', 4], ['piaff', 4], ['sid', 4], ['piaff', 4]]; for(let i = 0; i < ci; i++) r.push(extra[i]); r.push(['halt', 2]); return r; }
export const dressyrSteg = (id) => dressyrProgram(id).reduce((a, m) => a + m[1], 0);
export function forsokDressyr(hastId, klassId){ const h = hast(hastId), fel = kanRida(h), k = DRKL(klassId);
  if(fel){ ljud('nej'); M.oppna('trott', { id: hastId, text: fel }); return false; }
  if(!k || k.niva > S.niva) return false;
  if(k.avgift && !betala(k.avgift, 'avgift', L(['The entry fee for {0}', 'Avgiften till {0}'], dressyrNamn(k.id)))) return false;
  ljudStart(); T.lopp = null;
  T.dressyr = { hast: h.id, klass: k.id, start: 2.2, kalla: null, ram: 0, t: 0, cues: null, res: { perfekt: 0, bra: 0, miss: 0 }, txt: [], slut: 0, lys: 0, stor: null };
  C.scen = 'dressyr'; C.modal = null; musik(D.DRESSYR.musik); P.h('dressyr_start', { klass: k.id }); return true; }
const drSlag = (Dr, i) => { const s = D.DRESSYR.slag, n = s.length; return s[((i % n) + n) % n] + Math.floor(i / n) * (Dr.langd || D.DRESSYR.langd); };
const drSlagLangd = () => { const s = D.DRESSYR.slag; return (s[s.length - 1] - s[0]) / (s.length - 1); };
// klockan: musikens läge när ljudet går, annars bildrutornas tid (räknas bara när ingen ruta är öppen)
function drTid(Dr){ if(Dr.kalla === 'ljud'){ const m = musikKlocka(); if(m && m.namn === D.DRESSYR.musik){ Dr.langd = m.langd; return m.pos; }
    if(C.modal || Dr.pausad != null) return Dr.t;   // pausat: klockan står still tills ljudet går igen
    Dr.kalla = 'ram'; Dr.ram = Dr.t; } return Dr.ram; }
function drBorja(Dr){ const m = T.dressyrRam ? null : musikKlocka();   // T.dressyrRam: testerna kan välja bildrutornas klocka
  if(m && m.namn === D.DRESSYR.musik){ Dr.kalla = 'ljud'; Dr.langd = m.langd; Dr.t = m.pos; } else { Dr.kalla = 'ram'; Dr.ram = 0; Dr.t = 0; }
  const ci = Math.max(0, D.KLASSER.findIndex((q) => q.id === Dr.klass)), s = D.DRESSYR.slag, n = s.length;
  let i = Math.floor((Dr.t - s[0]) / (Dr.langd || D.DRESSYR.langd)) * n; while(drSlag(Dr, i) < Dr.t + D.DRESSYR.framfor) i++;
  Dr.i0 = i; Dr.t0 = Dr.t; Dr.cues = []; let k = 0;
  const cx = Math.round(C.W * 0.44 / 2) * 2, x0 = 70; let px = cx, py = 0, sid = 0;
  for(const [mv, antal] of dressyrProgram(Dr.klass)){ const dir = sid++ % 2 ? -1 : 1;
    for(let j = 0; j < antal; j++){ if(mv === 'in') px = Math.round((x0 + (cx - x0) * (j + 1) / antal) / 2) * 2; if(mv === 'sid'){ px += dir * 14; py += dir * 4; }
      Dr.cues.push({ t: drSlag(Dr, i), i, mv, j, res: null, x: px, y: py, forst: j === 0 }); i += ci <= 1 ? 2 : ci <= 3 ? (k % 2 ? 1 : 2) : 1; k++; } }
  Dr.x0 = x0; Dr.i1 = i; }
function drText(Dr, s, f){ Dr.txt.push({ s, f, a: 0 }); }
function dressyrTick(dt){ const Dr = T.dressyr;
  if(C.modal){ if(!Dr.slut && Dr.kalla === 'ljud' && ljudKor()){ pausaLjud(true); Dr.pausad = 0; } return; }
  if(Dr.pausad != null){ pausaLjud(false); Dr.pausad += dt; if(!ljudKor() && Dr.pausad < 1) return; Dr.pausad = null; }   // vänta tills ljudet går igen
  for(const x of Dr.txt) x.a += dt; Dr.txt = Dr.txt.filter((x) => x.a < 1.1); Dr.lys = Math.max(0, Dr.lys - dt);
  if(Dr.start > 0){ Dr.start -= dt; if(Dr.start <= 0) drBorja(Dr); return; }
  if(Dr.kalla === 'ram') Dr.ram += dt;
  const t = drTid(Dr); Dr.t = t; if(Dr.slut) return;
  for(const c of Dr.cues) if(!c.res && t - c.t > D.DRESSYR.bra){ c.res = 'miss'; c.rt = t; Dr.res.miss++; drText(Dr, L(['Miss', 'Miss']), '#ff9a84'); }
  if(t > Dr.cues[Dr.cues.length - 1].t + 1.6){ Dr.slut = 1; dressyrKlar(Dr); } }
export function dressyrTryck(){ const Dr = T.dressyr; if(!Dr || !Dr.cues || Dr.slut || C.modal) return; ljudStart();
  const t = drTid(Dr), DD = D.DRESSYR; let b = null; for(const c of Dr.cues){ if(c.res) continue; const d = Math.abs(c.t - t); if(d <= 0.32 && (!b || d < Math.abs(b.t - t))) b = c; }
  if(!b) return; const d = Math.abs(b.t - t); b.rt = t;
  if(d <= DD.perfekt){ b.res = 'perfekt'; Dr.res.perfekt++; drText(Dr, L(['Perfect!', 'Perfekt!']), FARG.guld); ljud('hovar'); Dr.lys = 0.25; }
  else if(d <= DD.bra){ b.res = 'bra'; Dr.res.bra++; drText(Dr, L(['Good!', 'Bra!']), FARG.ljus); ljud('hovar'); Dr.lys = 0.15; }
  else { b.res = 'miss'; Dr.res.miss++; drText(Dr, b.t > t ? L(['Too early', 'För tidigt']) : L(['Too late', 'För sent']), '#ff9a84'); ljud('klick'); } }
export const dressyrProcent = (r) => { const n = r.perfekt + r.bra + r.miss; return n ? Math.round((r.perfekt * D.DRESSYR.poang.perfekt + r.bra * D.DRESSYR.poang.bra) / (n * D.DRESSYR.poang.perfekt) * 1000) / 10 : 0; };
// belöningen: samma pengar och rosetter som hoppklassen med samma bokstav, och lydnaden ökar som efter en träning
function dressyrKlar(Dr){ const h = hast(Dr.hast), k = DRKL(Dr.klass), pct = dressyrProcent(Dr.res), G0 = D.DRESSYR.grans;
  const plac = pct >= G0[0] ? 1 : pct >= G0[1] ? 2 : pct >= G0[2] ? 3 : 0, arena = byggKlar('arena') ? 1.25 : 1;
  const ork = D.TRANING.ork * (byggKlar('bassang') ? 0.5 : 1);
  h.behov.mat = Math.max(0, h.behov.mat - ork); h.behov.glad = Math.max(0, h.behov.glad - ork * 0.6); h.behov.ren = Math.max(0, h.behov.ren - 8); smutsFolj(h); geHjartan(h, 2);
  const s = h.stats[2], plus = Math.max(1, Math.round((pct >= 70 ? 3 : 1) * (1 - s / 115))); h.stats[2] = Math.min(100, s + plus);
  const res = { loppTyp: 'dressyr', hast: h.id, klass: k.id, pct, plac, res: { ...Dr.res }, lydnad: plus };
  S.tot.dressyr = (S.tot.dressyr | 0) + 1; S.dag.st.tavla++;
  if(plac){ const typ = D.ROSETTER[plac]; S.rosetter.tot++; S.rosetter[typ] = (S.rosetter[typ] || 0) + 1; h.rosetter++; res.rosett = typ; (S.dressyr ||= {})[k.id] = true;
    res.mynt = Math.round(k.pris[plac - 1] * arena * gardBonus());
    for(const [id, f] of Object.entries(D.FARGER)) if(f.las === 'rosett' && S.rosetter.tot >= f.n && !S.farger[id]){ S.farger[id] = true; res.nyFarg = id; }
    if(plac === 1) ljud('fanfar'); else ljud('applad'); }
  else { res.mynt = Math.round(k.pris[2] * 0.15 * gardBonus()); ljud('applad'); }
  mynt(res.mynt); T.senastRes = res; P.h('dressyr_klar', { klass: k.id, pct: Math.round(pct), plac }); spara(); P.tillServern();
  M.oppna('dressyrKlar', res); }
// var hästen står och vad den gör vid tiden t
function drLage(Dr, t){
  const cs = Dr.cues, bl = drSlagLangd(); if(!cs) return { x: Dr.x0 || 70, y: 0, anim: 'halt', fi: 0, mv: 'in' };
  let k = -1; while(k + 1 < cs.length && cs[k + 1].t <= t) k++;
  const sist = cs[k], nasta = cs[k + 1], fran = sist || { x: Dr.x0, y: 0, t: Dr.t0 };
  let x = fran.x, y = fran.y; const rorlig = nasta && (nasta.mv === 'in' || nasta.mv === 'sid');
  if(rorlig){ const u = Math.max(0, Math.min(1, (t - fran.t) / Math.max(0.01, nasta.t - fran.t))); x = fran.x + (nasta.x - fran.x) * u; y = fran.y + (nasta.y - fran.y) * u; }
  const mv = nasta ? nasta.mv : 'halt', slag = Math.floor((t - Dr.t0) / bl);
  let anim = 'halt', fi = 0;
  if(mv === 'in'){ anim = 'trot'; fi = Math.floor((t - Dr.t0) / bl * 4) & 3; }
  else if(mv === 'piaff'){ anim = 'piaff'; fi = slag & 1; }
  else if(mv === 'sid'){ anim = 'sid'; fi = slag & 1; }
  else if(sist?.mv === 'halt' && sist.j === 1 && (t - sist.t < 1.4 || !nasta)) fi = 1;
  if(!nasta && sist?.mv === 'halt') fi = 1;
  if(sist?.res === 'miss' && t - sist.t < 0.45 && nasta){ anim = 'idle'; fi = 1; }
  return { x: Math.round(x / 2) * 2, y: Math.round(y / 2) * 2, anim, fi, mv: nasta ? nasta.mv : sist?.mv || 'halt', nasta, sist };
}
// molnen glider sakta och rör sig lite när kameran rullar
function ritaMoln(my, tema, camX = 0){ for(let i = 0; i < 6; i++){ const c = G.moln(i, tema), bana = C.W + 160, x = (((i * 137 + 40 - camX * 0.05 + C.t * (3 + i % 3)) % bana) + bana) % bana - 120, y = my - 250 - [0, 96, 40, 150, 210, 270][i]; if(y > C.st + 70 || y + c.height * 2 < 0) bild(c, x, y); else if(y > C.st - 40) bild(c, x, y); } }
function ritaDressyr(dt){
  const Dr = T.dressyr; if(!Dr){ C.scen = 'gard'; return; }
  const h = hast(Dr.hast); if(!h){ T.dressyr = null; C.scen = 'gard'; return; }
  dressyrTick(dt); if(!T.dressyr) return;
  const my = markY(), t = Dr.t; g.imageSmoothingEnabled = false;
  // himlen, läktarna och publiken (stilla), sanden, staketet, bokstäverna och domarbåset
  const him = G.himmel('tav'), hh = him.height * 2, ytop = my - 40 - hh;
  if(ytop > 0) g.drawImage(him, 0, 0, 1, 1, 0, 0, C.W, ytop + 2);
  g.drawImage(him, 0, 0, 1, him.height, 0, ytop, C.W, hh); ritaMoln(my, 'tav');
  for(const [i, y] of [[0, my - 40 - 128 - 70], [1, my - 40 - 112 + 10], [2, my - 40 - 80 + 40]]){ const c = G.bakgrund(i, 'tav'), w = c.width * 2; for(let x = 0; x < C.W; x += w) bild(c, x, y); }
  const pc = G.publik(Math.floor(C.t * 4) % 2); for(let x = -64; x < C.W; x += 128) bild(pc, x, my - 70);
  for(let y = my - 24; y < C.H; y += 32) for(let x = 0; x < C.W; x += 32) bild(G.arenaYta(x >> 5, (y - my) >> 5), x, y);
  const st = G.dressyrStaket(); for(let x = 0; x < C.W; x += 64) bild(st, x, my - 40);
  bild(G.domarbas(Math.floor(C.t * 2) % 2), C.W - 66, my - 90);
  for(const [b, f] of [['K', 0.1], ['E', 0.44], ['H', 0.76]]){ const sx = Math.round(C.W * f / 2) * 2; bild(G.bokstavSkylt(), sx - 14, my - 56); text(b, sx, my - 37, { just: 'center', storlek: 14, farg: FARG.mork }); }
  // hästen
  const L0 = drLage(Dr, t), hx = L0.x, hy = my + 4 + L0.y;
  const sk = G.skuggaHast(62); bild(sk, hx - sk.width, hy - 2);
  const rc = G.ryttareHastStor({ ras: h.ras, pals: h.pals, anim: L0.anim, fi: L0.fi, schabrak: h.ut.schabrak ? D.FARGER[h.ut.schabrak].hex : null, flator: flatHex(h), lindor: h.ut.lindor ? D.FARGER[h.ut.lindor].hex : null, hjalm: D.FARGER[S.hjalm].hex, ryttare: true, sadel: true });
  const R0 = G.STOR_RYTTARE; bild(rc, hx - R0.ox * 2, hy - R0.oy * 2);
  for(const x of Dr.txt){ g.globalAlpha = Math.max(0, 1 - x.a / 1.1); text(x.s, hx + 20, my - 176 - Math.round(x.a * 20) * 2, { just: 'center', storlek: 22, farg: x.f, skugga: FARG.mork }); g.globalAlpha = 1; }
  // nästa rörelse stort när den börjar
  const ny = Dr.cues?.find((c) => c.forst && c.t - t < 1.4 && c.t - t > -0.6);
  if(ny){ const a = Math.min(1, (1.4 - (ny.t - t)) / 0.3, (ny.t - t + 0.6) / 0.3); g.globalAlpha = Math.max(0, a); text(dressyrRorelse(ny.mv), C.W / 2, C.st + 124, { just: 'center', storlek: 26, farg: FARG.ljus, skugga: FARG.mork, max: C.W - 24 }); g.globalAlpha = 1; }
  if(Dr.start > 0) text(Dr.start > 0.6 ? L(['Ready…', 'Redo…']) : L(['Ride in!', 'Rid in!']), C.W / 2, C.H * 0.32, { just: 'center', storlek: 30, farg: FARG.ljus, skugga: FARG.mork });
  // taktlisten: hästskorna glider mot ringen och ska träffas när de når den; prickarna är musikens slag
  const ly = Math.round((my + 96) / 2) * 2, tx = 64, fart = 150;
  panel(8, ly - 30, C.W - 16, 60, 'mork'); upptagen('takt', 8, ly - 30, C.W - 16, 60);
  if(Dr.cues){ for(let i = Dr.i0 - 6; i < Dr.i1 + 4; i++){ const sx = Math.round((tx + (drSlag(Dr, i) - t) * fart) / 2) * 2; if(sx > 14 && sx < C.W - 14){ g.fillStyle = '#f0e4cc'; g.fillRect(sx - 2, ly + 20, 4, 4); } }
    for(const c of Dr.cues){ const sx = Math.round((tx + (c.t - t) * fart) / 2) * 2; if(sx > C.W - 20 || sx < -20) continue; const ik = G.ikon('hastsko');
      if(c.res === 'perfekt' || c.res === 'bra'){ const k = (t - c.rt) / 0.4; if(k >= 1) continue; g.globalAlpha = 1 - k; bild(ik, tx - 16, ly - 16 - Math.round(k * 10) * 2); g.globalAlpha = 1; continue; }
      if(c.res === 'miss'){ g.globalAlpha = 0.35; bild(ik, sx - 16, ly - 16); g.globalAlpha = 1; continue; }
      bild(ik, sx - 16, ly - 16); } }
  bild(G.taktRing(Dr.lys > 0), tx - 24, ly - 24);
  if(Dr.lys > 0.1){ for(let i = 0; i < 3; i++) bild(G.glans(Math.floor(C.t * 10 + i) % 4), tx - 20 + i * 14, ly - 34 + (i & 1) * 8); }
  // första gångerna: förklaringen på en mörk platta under listen
  if((S.tot.dressyr | 0) < 3 && !Dr.slut){ const tt = L(['Tap when the horseshoe reaches the ring, in time with the music', 'Tryck när hästskon når ringen, i takt med musiken']), pw = Math.round(Math.min(C.W - 16, bredd(tt, 14) + 28) / 2) * 2, py = ly + 40;
    panel(Math.round((C.W - pw) / 4) * 2, py, pw, 34, 'mork'); text(tt, C.W / 2, py + 23, { just: 'center', storlek: 14, farg: FARG.ljus, skugga: FARG.mork, max: pw - 20 }); }
  // överst: paus, klassen, rörelsen, poängen
  rundKnapp('paus', 10, C.st + 6, 44, 'vit', 'meny', L(['Pause', 'Paus']), () => { ljud('oppna'); M.oppna('paus'); });
  panel(66, C.st + 8, C.W - 76, 48, 'tra');
  text(dressyrNamn(Dr.klass), 80, C.st + 28, { storlek: 14, farg: FARG.ljus, max: C.W - 200 });
  text(dressyrRorelse(L0.mv), 80, C.st + 46, { storlek: 13, farg: '#f0e4cc', max: C.W - 200 });
  const gjort = Dr.res.perfekt + Dr.res.bra + Dr.res.miss, n = Dr.cues ? Dr.cues.length : dressyrSteg(Dr.klass);
  text(`${dressyrProcent(Dr.res).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`, C.W - 20, C.st + 28, { just: 'right', storlek: 14, farg: FARG.ljus });
  text(`${gjort}/${n}`, C.W - 20, C.st + 46, { just: 'right', storlek: 13, farg: '#f0e4cc' });
  matare(80, C.st + 62, C.W - 100, 8, gjort / n, 'gul');
  kn('dressyrTryck', 0, C.st + 80, C.W, C.H - C.st - 80, () => dressyrTryck());
}
function ritaBana(dt){
  const Lp = T.lopp; if(!Lp){ C.scen = 'gard'; return; }
  loppTick(dt);
  const h = hast(Lp.hast), my = markY(), cup = cupFor(Lp.typ), ut = Lp.typ === 'utritt', tema = Lp.typ === 'tran' || Lp.typ === 'spoke' || ut ? 'tran' : cup ? cup.tema || 'helg' : 'tav', vinter = tema === 'vinter';
  // u2: kameran närmare. Hästen och hindren är ritade på nytt i dubbel storlek (fortfarande 1 bp = 2×2 punkter), och
  // banan rullar BZ gånger fortare på skärmen. Spelets avstånd och tider är desamma som förut.
  const hx = Math.round(C.W * 0.27 / 2) * 2, camX = Lp.x * BZ - hx, wx = (x) => Math.round(x * BZ - camX);
  // a1: kameran skakar till när bommen rivs (hela pixlar, 2 punkter i taget)
  const skX = Lp.skak > 0 ? Math.round(Math.sin(C.t * 73) * 1.4) * 2 : 0, skY = Lp.skak > 0 ? Math.round(Math.cos(C.t * 59)) * 2 : 0;
  g.save(); g.translate(skX, skY);
  // himlen och lagren
  // himlen är 1 bp bred och ritas 2× lodrätt, förankrad mot horisonten; ovanför fylls den översta tonen ut
  const him = G.himmel(tema), hh = him.height * 2, ytop = my - 40 - hh; g.imageSmoothingEnabled = false;
  if(ytop > 0) g.drawImage(him, 0, 0, 1, 1, 0, 0, C.W, ytop + 2);
  g.drawImage(him, 0, 0, 1, him.height, 0, ytop, C.W, hh); ritaMoln(my, tema, camX);
  const lager = [[0, 0.15, my - 40 - 128 - 70], [1, 0.4, my - 40 - 112 + 10], [2, 0.75, my - 40 - 80 + 40]];
  // s5: på utritten är första halvan skog och andra halvan strand. Gränsen följer varje lagers egen fart, så att det som
  // ligger längre bort byter först.
  const lagerRit = (i, f, y, tm) => { const c = G.bakgrund(i, tm); const w = c.width * 2; let x0 = -((camX * f) % w); if(x0 > 0) x0 -= w; for(let x = x0; x < C.W; x += w) bild(c, x, y); };
  const grans = (f) => Math.round(f * (Lp.byte * BZ - camX + C.W * (1 / f - 1) * 0.5) / 2) * 2;
  for(const [i, f, y] of lager){
    if(!ut){ lagerRit(i, f, y, tema); continue; }
    const bx = Math.max(0, Math.min(C.W, grans(f)));
    // kanten är en trappa i 2-punktssteg (ingen utjämning) som lutar som en sluttning ner mot stranden
    const hh2 = G.bakgrund(i, 'skog').height * 2, kant = (r) => bx + Math.round((r - hh2 * 0.5) * 0.7 / 2) * 2;
    const trapp = (v) => { g.beginPath(); for(let r = 0; r < hh2; r += 4){ const e = Math.max(0, Math.min(C.W, kant(r))); if(v){ if(e > 0) g.rect(0, y + r, e, 4); } else if(e < C.W) g.rect(e, y + r, C.W - e, 4); } g.clip(); };
    if(kant(hh2) > 0){ g.save(); trapp(true); lagerRit(i, f, y, 'skog'); g.restore(); }
    if(kant(0) < C.W){ g.save(); trapp(false); lagerRit(i, f, y, 'strand'); g.restore(); } }
  const ytaVid = (sx) => !ut ? vinter : (sx + camX) / BZ < Lp.byte ? 'skog' : 'strand';
  // marken
  const mx0 = Math.floor(camX / 32);
  for(let i = 0; i <= Math.ceil(C.W / 32) + 1; i++){ const sx = (mx0 + i) * 32 - camX, c = G.banmark(mx0 + i, ytaVid(sx)); bild(c, sx, my - 16); }
  // förgrunden under banan: gräs med buskar och blommor som rullar med kameran (inga tomma ytor)
  const fy = my - 16 + 56, gx0 = Math.floor(camX / 32);
  for(let j = 0; fy + j * 32 < C.H; j++) for(let i = 0; i <= Math.ceil(C.W / 32) + 1; i++){ const sx = (gx0 + i) * 32 - camX; bild(ytaVid(sx) === 'strand' ? G.strandYta(gx0 + i, j) : G.gras(gx0 + i, j, vinter), sx, fy + j * 32); }
  if(!vinter) for(let i = gx0 - 2; i <= gx0 + Math.ceil(C.W / 32) + 2; i++){ const r = ((i * 2654435761) >>> 0) % 7, sx = i * 32 - camX; if(ytaVid(sx) === 'strand') continue;
    if(r === 0) bild(G.buske(i), sx, fy + 18); else if(r === 3) bild(G.blommor(i), sx + 6, fy + 30); else if(r === 5) bild(G.blommor(i + 1), sx + 10, fy + 92); }
  if(Lp.typ !== 'tran' && Lp.typ !== 'spoke' && !ut){ const pc = G.publik(Math.floor(C.t * 4) % 2); for(let x = -((camX * 0.75) % 128) - 128; x < C.W; x += 128) bild(pc, x, my - 70); }
  // a11: motståndarna bakom banan (fötterna på gräskanten bortom sanden), med namnet ovanför
  if(Lp.folk){ const fot = my - 6, sk = G.skuggaHast(30);
    Lp.folk.forEach((f, i) => { if(!f.falla && (!f.aktiv || f.borta)) return; const sx = wx(f.x); if(sx < -120 || sx > C.W + 120) return;
      const rid = !f.falla, c = G.ryttareHast({ ...f.look, anim: rid ? 'galopp' : 'idle', fi: rid ? Math.floor(C.t * 12 + i) % 6 : Math.floor(C.t * 2 + i) % 4 });
      bild(sk, sx - sk.width, fot - 4); bildFot(c, sx, fot, !!f.spegel);
      text(f.namn, sx, fot - c.height * 2 + 16, { just: 'center', storlek: 11, farg: FARG.ljus, skugga: FARG.mork }); });
    const fs = Lp.folk.filter((f) => f.falla); if(fs.length){ const fc = G.falla(80), mitt = (fs[0].x + fs[fs.length - 1].x) / 2; bildFot(fc, wx(mitt), fot + 2); } }
  // avsprångspilarna och hindren. a5: pilen ligger där hästens framhovar ska vara när man trycker (FRAM punkter framför
  // hästens mitt), och den tänds och blinkar när det är dags.
  const FRAM = 16, nasta = nastaHinder(Lp);
  for(const o of Lp.hinder){ const sx = wx(o.x); if(sx < -200 || sx > C.W + 200) continue;
    if(!o.res){ const dStar = Lp.v * Lp.J / 2 + (D.HINDER[o.id].lang ? 14 : 0), e = o.x - Lp.x - dStar, nu = o === nasta && !Lp.hopp && Math.abs(e) <= Lp.bra;
      const pc = G.avsprangPil(nu ? 1 + (Math.floor(C.t * 8) & 1) : 0); bild(pc, wx(o.x - dStar) + FRAM - G.PIL_SPETS * 2, my + 6); }
    const c = o.los?.length ? G.hinderRivenStor(o.id, o.farg, Lp.hojd, 4) : o.rivT > 0 ? G.hinderRivenStor(o.id, o.farg, Lp.hojd, Math.min(3, Math.floor(o.rivT * 8))) : G.hinderStor(o.id, o.farg, Lp.hojd);
    bildFot(c, sx, my + 4); }
  const mf = G.malflaggaStor(Math.floor(C.t * 6) % 4); bildFot(mf, wx(Lp.mal), my + 4);
  // s5: äpplena och hästskorna. De låga hänger i bröstets höjd, de höga i hopphöjd; det plockade lyfter och tonar bort
  if(Lp.saker) for(const s of Lp.saker){ const sx = wx(s.x); if(sx < -40 || sx > C.W + 40 || s.miss) continue; const c = s.typ === 'apple' ? G.apple() : G.sko();
    let y = my - (s.hog ? 150 : 76) + Math.round(Math.sin(C.t * 3 + s.x) * 1.5) * 2;
    if(s.tagen){ const k = (C.t - s.tagen) / 0.5; if(k >= 1) continue; g.globalAlpha = 1 - k; y -= Math.round(k * 20) * 2; }
    if(s.hog && !s.tagen) bild(G.glans(Math.floor(C.t * 6 + s.x) % 4), sx - 7, y - 10);
    bild(c, sx - c.width, y - c.height); g.globalAlpha = 1; }
  // hästen
  let hy = 0, anim = 'galopp', fi = Math.floor(Lp.fi) % 6;
  if(Lp.start > 0){ anim = 'skritt'; fi = Math.floor(C.t * 6) % 4; }
  if(Lp.hopp){ const p = Math.min(1, Lp.hopp.t / Lp.J); hy = Math.sin(Math.PI * p) * (54 + Lp.hojd * 6) * 1.45; anim = 'hopp'; fi = p < 0.22 ? 0 : p < 0.78 ? 1 : 2;
    if(Lp.hopp.snubbel){ hy *= 0.24; fi = 0; if(p > 0.62){ anim = 'snubbla'; fi = 0; } } }   // a1: en låg, klumpig båge rakt genom hindret
  else if(Lp.vingel && !Lp.slut){ anim = 'snubbla'; fi = Lp.vingel.seq[Math.min(Lp.vingel.seq.length - 1, Math.floor(Lp.vingel.t / 0.09))]; }
  if(Lp.slut){ anim = Lp.slut > 0.5 ? 'glad' : 'galopp'; fi = Math.floor(C.t * 6) % (anim === 'glad' ? 4 : 6); }
  if(ut && Lp.hopp) hy *= 0.85;   // s5: ett lagom hopp, högt nog för det som hänger högt
  ritaSpoke(Lp, wx, my);   // s7: kompisens spöke, halvt genomskinligt bakom den egna hästen
  const sk = G.skuggaHast(62 - Math.round(hy / 8) * 2); bild(sk, hx - sk.width, my + 2);
  const rc = G.ryttareHastStor({ ras: h.ras, pals: h.pals, anim, fi, schabrak: h.ut.schabrak ? D.FARGER[h.ut.schabrak].hex : null, flator: flatHex(h), lindor: h.ut.lindor ? D.FARGER[h.ut.lindor].hex : null, hjalm: D.FARGER[S.hjalm].hex, ryttare: true, sadel: true });
  const R0 = G.STOR_RYTTARE; bild(rc, hx - R0.ox * 2, my + 4 - R0.oy * 2 - Math.round(hy / 2) * 2);
  if(!Lp.hopp && !Lp.slut && Lp.start <= 0 && Math.floor(Lp.fi * 0.5) % 6 === 0){ const dp = G.dammpuff(Math.floor(C.t * 8) % 4); bild(dp, hx - 84, my - 8); bild(G.dammpuff((Math.floor(C.t * 8) + 2) % 4), hx - 58, my - 4); }
  if(Lp.vingel?.seq.length > 4 && Lp.vingel.t < 0.3){ bild(G.dammpuff(Math.min(3, Math.floor(Lp.vingel.t * 12))), hx + 10, my - 10); bild(G.dammpuff(Math.min(3, Math.floor(Lp.vingel.t * 12) + 1)), hx + 40, my - 6); }
  // a1: de lösa bommarna snurrar fram mot kameran, framför hästen, och studsar i gräset framför banan
  for(const o of Lp.hinder) for(const b of o.los || []){ const sx = wx(b.x); if(sx < -120 || sx > C.W + 120) continue;
    const bc = G.bomLos(b.farg, b.len, Math.round(b.rot / (Math.PI / 8))); bild(bc, sx - bc.width, my + 4 + Math.round(b.y) - bc.height);
    if(b.damm > 0 && b.damm < 0.45){ const dc = G.dammpuff(Math.min(3, Math.floor(b.damm * 9))); bild(dc, sx - 24, my + b.mark - 6); bild(dc, sx + 4, my + b.mark - 4); } }
  if(vinter) snofall(0, C.H, 60);   // s2: snöfall över banan i Nyårscupen, under texterna och knapparna
  g.restore();
  // texterna (Perfekt!, Bra!, Rivning) ovanför hästen
  for(const t of Lp.txt){ g.globalAlpha = Math.max(0, 1 - t.t / 1.1); text(t.s, hx + 30, my - 150 - Math.round(hy) - t.t * 40, { just: 'center', storlek: 22, farg: t.f, skugga: FARG.mork }); g.globalAlpha = 1; }
  // överst: paus, framsteg, fel
  rundKnapp('paus', 10, C.st + 6, 44, 'vit', 'meny', L(['Pause', 'Paus']), () => { ljud('oppna'); M.oppna('paus'); });
  const klar = Lp.hinder.filter((o) => o.res).length;
  panel(66, C.st + 8, C.W - 76, 48, 'tra');
  text(ut ? L(['Trail ride', 'Utritt']) : Lp.typ === 'tran' ? L(['Training', 'Träning']) : Lp.typ === 'spoke' ? spokeNamn(Lp.klass) : cup ? L(cup.namn) : L(D.KLASSER.find((k) => k.id === Lp.klass).namn), 80, C.st + 28, { storlek: 14, farg: FARG.ljus, max: C.W - 200 });
  if(ut){ bild(G.apple(), 80, C.st + 33); text(String(Lp.plock.apple), 104, C.st + 49, { storlek: 13, farg: '#f0e4cc' }); bild(G.sko(), 140, C.st + 34); text(String(Lp.plock.sko), 164, C.st + 49, { storlek: 13, farg: '#f0e4cc' }); }
  else { text(L(['Jumps {0}/{1}', 'Hinder {0}/{1}'], klar, Lp.hinder.length), 80, C.st + 46, { storlek: 13, farg: '#f0e4cc' });
    text(L(['Faults {0}', 'Fel {0}'], Lp.res.riv * 4), C.W - 20, C.st + 28, { just: 'right', storlek: 14, farg: Lp.res.riv ? '#8c2430' : FARG.ljus }); }
  text(`${Lp.tid.toFixed(1)} s`, C.W - 20, C.st + 46, { just: 'right', storlek: 13, farg: '#f0e4cc' });
  matare(80, C.st + 62, C.W - 100, 8, Math.min(1, Lp.x / Lp.mal), 'gul');
  // starten och handen
  if(Lp.start > 0) text(Lp.start > 0.5 ? L(['Ready…', 'Redo…']) : L(['Gallop!', 'Galopp!']), C.W / 2, C.H * 0.32, { just: 'center', storlek: 30, farg: FARG.ljus, skugga: FARG.mork });
  // m5: hopptexten står kvar de fem första loppen och kommer tillbaka efter två missar i rad
  // s5: på den ljusa sanden står tipset på en mörk platta, så att det går att läsa
  if(ut){ if(!Lp.slut && Lp.start <= 0 && (S.tot.utritt | 0) < 3){ const tt = L(['Tap to jump for what hangs high up', 'Tryck för att hoppa efter det som hänger högt']), pw = Math.round(Math.min(C.W - 16, bredd(tt, 15) + 28) / 2) * 2, py = C.H - C.sb - 62;
      panel(Math.round((C.W - pw) / 4) * 2, py, pw, 34, 'mork'); text(tt, C.W / 2, py + 23, { just: 'center', storlek: 15, farg: FARG.ljus, skugga: FARG.mork, max: pw - 20 }); } }
  else if(!Lp.slut && Lp.start <= 0 && (S.tot.trana + S.tot.tavla < 5 || (T.missar | 0) >= 2 || Lp.guide)){ const tt = L(['Tap when the horse reaches the green arrow', 'Tryck när hästen når den gröna pilen']), pw = Math.round(Math.min(C.W - 16, bredd(tt, 15) + 28) / 2) * 2, py = C.H - C.sb - 62;
    panel(Math.round((C.W - pw) / 4) * 2, py, pw, 34, 'mork'); text(tt, C.W / 2, py + 23, { just: 'center', storlek: 15, farg: FARG.ljus, skugga: FARG.mork, max: pw - 20 }); }
  if(Lp.handNu){ bild(G.hand(Math.floor(C.t * 4) % 2), C.W / 2 - 16, my + 70); text(L(['Tap now!', 'Tryck nu!']), C.W / 2, my + 130, { just: 'center', storlek: 22, farg: FARG.guld, skugga: FARG.mork }); }
  kn('hoppa', 0, C.st + 80, C.W, C.H - C.st - 80, () => hoppa());
}

// =====================================================================================================================
// SKYLTEN ÖVERST, SNABBRADEN OCH BOTTENLISTEN (gården)
// =====================================================================================================================
function ritaHud(){
  const x = 6, y = C.st + 4, w = C.W - 12, h = 80;
  // bandet bakom skylten och snabbraden målas om varje bild (annars ligger gamla bildrutor kvar där gården inte ritar),
  // och det tar emot tryck i glappen mellan knapparna så att de inte går igenom till gården under
  { const tv = G.takvagg(Math.ceil(C.W / 2), Math.ceil((topY() + 8) / 2)); bild(tv, 0, topY() + 8 - tv.height * 2); }
  kn('hudBand', 0, 0, C.W, topY() - 6, () => {});
  bild(G.skylt(Math.round(w / 2), h / 2), x, y);
  text(L(['Level {0}/10', 'Nivå {0}/10'], S.niva + 1), x + 16, y + 32, { storlek: 13, farg: '#fff0d0', skugga: '#7c4a2a' });
  text(gardNamn(), x + 16, y + 60, { storlek: 17, farg: FARG.ljus, skugga: FARG.mork, max: w * 0.6 });
  const nb = bredd(L(['Level {0}/10', 'Nivå {0}/10'], S.niva + 1), 13); ikon('rosett', x + 30 + nb, y + 10); text(String(S.rosetter.tot), x + 66 + nb, y + 33, { storlek: 15, farg: FARG.ljus, skugga: FARG.mork });
  T.hudRosett = { x: x + 46 + nb, y: y + 26 };
  const studs = T.studs && C.t - T.studs < 0.25 ? -2 : 0, mtxt = tal(S.mynt), mw = bredd(mtxt, 17);
  const mx = x + w - 112 - mw;
  ikon('mynt', mx, y + 10 + studs); text(mtxt, mx + 36, y + 34 + studs, { storlek: 17, farg: FARG.ljus, skugga: FARG.mork });
  T.hudMynt = { x: mx + 16, y: y + 26 }; T.myntMal = T.hudMynt;
  kn('hudMynt', mx - 4, y + 6, mw + 44, 38, () => { ljud('oppna'); M.oppna('butik', { fran: 'mynt' }); });
  knapp('meny', x + w - 104, y + 40, 96, 34, L(['Menu', 'Meny']), () => { ljud('oppna'); M.oppna('meny'); }, { farg: 'brun', storlek: 14, ikon: 'meny' });
  // målraden: nästa mål med stapel (K10)
  const gy = y + h + 4, mal = D.NIVAER[S.niva].mal.find((m) => { const [a, b] = malVarde(m); return a < b; });
  panel(x, gy, Math.round(w / 2) * 2, 34, 'gron');
  if(nivaKlar()){ const pul = Math.sin(C.t * 6) > 0; ikon('stjarna', x + 4, gy + 1); text(L(['All goals done! Tap for the next level', 'Alla mål klara! Tryck för nästa nivå']), x + 40, gy + 23, { storlek: 14, farg: pul ? FARG.guld : FARG.ljus, max: w - 50 }); }
  else if(mal){ const [a, b] = malVarde(mal); ikon('pil', x + 4, gy + 1); const t = L(['Next: {0}', 'Nästa: {0}'], malText(mal)); text(t, x + 40, gy + 23, { storlek: 14, farg: FARG.ljus, max: w - 150 });
    matare(x + w - 104, gy + 12, 50, 10, a / b, 'gul'); text(`${Math.min(a, b)}/${b}`, x + w - 10, gy + 23, { just: 'right', storlek: 13, farg: FARG.ljus }); }
  else { ikon('stjarna', x + 4, gy + 1); text(L(['Master Ranch complete!', 'Mästargården är klar!']), x + 40, gy + 23, { storlek: 14, farg: FARG.ljus }); }
  kn('malrad', x, gy, w, 34, () => { ljud('oppna'); if(nivaKlar()) nastaNiva(); else M.oppna('mal'); });
  // snabbraden: gåva, uppdrag, pälsbok, kompisar och det som gäller just nu
  const ry = gy + 42, d = 40, lista = [
    ['sidGava', 'gava', L(['Gift', 'Gåva']), gavaKlar(), () => M.oppna('gava')],
    ['sidUppdrag', 'uppdrag', L(['Tasks', 'Uppdrag']), uppdragKlart() > 0, () => M.oppna('uppdrag')],
    ['sidPals', 'pals', L(['Coat book', 'Pälsbok']), D.PALSBOK.every((p) => S.pals[p]) && !S.palsbokTagen, () => M.oppna('palsbok')],
    ['sidVanner', 'kompisar', L(['Friends', 'Kompisar']), false, () => M.oppna('kompisar')],
  ];
  if(startpaketAktivt()) lista.push(['sidErbjudande', 'kop_ryttarpaket', tidKort((S.startpaket.visad + 72 * 3600e3 - Date.now()) / 1000), true, () => M.oppna('erbjudande', { fran: 'knapp' })]);
  else if(sasongCup() && S.guide.klar){ const c = sasongCup(); lista.push(['sid_' + c.id, c.ikon, L(c.kort || c.namn), !cupKlar(c), () => M.oppna('tavla', { flik: c.id })]); }
  else if(arHelg() && S.guide.klar) lista.push(['sidHelg', 'helg', L(['Weekend Cup', 'Helgcupen']), !helgKlar(), () => M.oppna('tavla', { flik: 'helg' })]);
  else if(lektionNiva()){ const n = lektionKassa(); lista.push(['sidLektion', 'lektion', n > 0 ? tal(n) : L(['Lessons', 'Lektioner']), n >= 50, (xx, yy) => NYTT ? M.oppna('ridskola') : hamtaLektion(xx, yy)]);
    if(NYTT && !C.modal && !T.tipsNu) tips('ridskola', L(['The riding school is open! Choose a teacher horse and collect the lesson money here.', 'Ridskolan har öppnat! Välj en lärarhäst och hämta lektionspengarna här.']), 'sidLektion'); }
  if(!C.modal && !T.tipsNu && S.rosetter.tot > 0 && S.tips.tavla && !forbAntal() && forbLista().some((f) => S.mynt >= f.pris)) tips('forb', L(['Improve the farm for coins under Build. Every step gives you more coins!', 'Förbättra gården för mynt under Bygg. Varje steg ger dig mer mynt!']), 'navBygg');
  const gap = (C.W - lista.length * d) / (lista.length + 1);
  lista.forEach(([id, ik, et, prick, fn], i) => rundKnapp(id, Math.round(gap + i * (d + gap)), ry, d, 'vit', ik, et, (xx, yy) => { ljud('oppna'); fn(xx, yy); }, { prick }));
}
const tidKort = (s) => { const h = Math.floor(s / 3600); return h >= 1 ? L(['{0} h left', '{0} h kvar'], h) : L(['{0} min left', '{0} min kvar'], Math.max(1, Math.floor(s / 60))); };
export const startpaketAktivt = () => S.startpaket.visad && !S.kop.ryttarpaket && !S.kop.mastargard && Date.now() < S.startpaket.visad + 72 * 3600e3;
function ritaBricka(){
  const h = 92 + C.sb, y = C.H - h;
  bild(G.bricka(Math.ceil(C.W / 2), Math.ceil(h / 2)), 0, y);
  kn('brickaBand', 0, y, C.W, h, () => {});   // tryck mellan knapparna går inte igenom till gården
  const d = 52, gap = (C.W - 5 * d) / 6;
  const nav = [['navHastar', 'hastar', 'brun', L(['Horses', 'Hästar']), () => M.oppna('hastar')], ['navTrana', 'trana', 'gron', L(['Train', 'Träna']), () => valjTrana()],
    ['navTavla', 'tavla', 'bla', L(['Show', 'Tävla']), () => valjTavla()], ['navBygg', 'bygg', 'gul', L(['Build', 'Bygg']), () => M.oppna('bygg')],
    ['navButik', 'butik', 'rod', L(['Shop', 'Butik']), () => M.oppna('butik', { fran: 'nav' })]];
  nav.forEach(([id, ik, f, et, fn], i) => rundKnapp(id, Math.round(gap + i * (d + gap)), y + 8, d, f, ik, et, () => { ljud('oppna'); fn(); },
    { prick: (id === 'navButik' && startpaketAktivt()) || (id === 'navBygg' && kanBygga()) || (id === 'navTavla' && S.guide.klar && ((arHelg() && !helgKlar()) || (sasongCup() && !cupKlar(sasongCup())))) }));
}
const kanBygga = () => D.BYGGORDNING.some((id) => !S.bygg[id] && D.BYGG[id].niva <= S.niva && S.mynt >= D.BYGG[id].pris) || (S.boxar < boxTak() && !S.boxBygger && S.mynt >= D.boxPris(S.boxar)) || forbLista().some((f) => f.n < f.tak && S.mynt >= f.pris);

// =====================================================================================================================
// GUIDEN: spelaren gör varje steg (1c, K14, K15)
// =====================================================================================================================
// 0 tryck på Kanels box · 1 hö · 2 morot · 3 borsta pälsen · 4 träna → hoppa i banan · 5 hämta dagens gåva
const GS = { BOX: 0, HO: 1, MOROT: 2, BORSTE: 3, TRANA: 4, HOPP: 4, GAVA: 5 };
export function guideStart(){ S.guide = { steg: GS.BOX, klar: false }; const k = S.hastar[0]; if(k){ k.behov = { mat: 38, ren: 30, glad: 55 }; k.smuts = [1, 1, 0, 1, 1, 0, 1, 0]; k.godsel = Math.max(1, k.godsel || 0); k.morot = { dag: '', n: 0 }; }
  T.box = null; C.scen = 'gard'; C.modal = null; cam.y = 0; P.h('guide_steg_0'); spara(); }
function guideAvsluta(hoppa = false){
  S.guide.klar = true; for(const h of S.hastar) h.t = Date.now();
  if(!S.introKlar){ S.introKlar = true; P.h('intro_klar', { hoppade: hoppa ? 1 : 0 }); }
  if(hoppa && C.scen === 'bana') avbrytLopp();
  spara();
  if(P.kanFraga()) ko('notis');
  setTimeout(() => tips('tavla', L(['Shows give rosettes and prize money. Tap Show!', 'Tävlingar ger rosetter och prispengar. Tryck på Tävla!']), 'navTavla'), 1500);
}
export function guideHoppa(){ ljud('klick'); guideAvsluta(true); }
function guideSteg(n){ S.guide.steg = n; P.h('guide_steg_' + n); spara(); }
function guideHandling(typ){
  if(S.guide.klar) return;
  if(typ === 'ho' && S.guide.steg === GS.HO) guideSteg(GS.MOROT);
  else if(typ === 'morot' && S.guide.steg === GS.MOROT) guideSteg(GS.BORSTE);
  else if(typ === 'borste' && S.guide.steg === GS.BORSTE) guideSteg(GS.TRANA);
}
// Vad guiden pekar på just nu: { id: RegExp för tryckytan, text, nasta?, drag? }
function guideMal(){
  if(S.guide.klar) return null;
  const n = S.guide.steg, k = S.hastar[0], namn = k?.namn || 'Kanel';
  if(C.modal && !['resultat', 'gava'].includes(C.modal.typ)) return null;
  if(n === GS.BOX){ if(C.scen === 'box'){ guideSteg(GS.HO); return guideMal(); }
    return { id: /^box0$/, text: L(['Welcome to {0}! You have taken over an old stable with one tired pony. {1} is peeking out of her stall. Tap her!', 'Välkommen till {0}! Du har tagit över ett gammalt stall med en trött ponny. {1} tittar ut ur sin box. Tryck på henne!'], L(D.GARDNAMN), namn) }; }
  if(C.scen === 'gard' && n >= GS.HO && n < GS.HOPP) return { id: /^box0$/, text: L(['Tap {0} to go into her stall.', 'Tryck på {0} för att gå in i boxen.'], namn) };
  if(n === GS.HO) return { id: /^verk_ho$/, text: L(['{0} is hungry. Give her hay!', '{0} är hungrig. Ge henne hö!'], namn) };
  if(n === GS.MOROT) return { id: /^verk_morot$/, text: L(['She loves carrots. Give her a carrot!', 'Hon älskar morötter. Ge henne en morot!']) };
  if(n === GS.BORSTE){ if(T.verktyg !== 'borste') return { id: /^verk_borste$/, text: L(['Her coat is muddy. Take the brush!', 'Pälsen är lerig. Ta borsten!']) };
    return { id: /^hastStor$/, text: L(['Rub the mud spots off her coat with your finger.', 'Dra med fingret över lerfläckarna på pälsen.']), drag: true }; }
  if(n === GS.HOPP && C.scen === 'box') return { id: /^trana$/, text: L(['{0} is clean and happy. Time to train! Tap Train.', '{0} är ren och glad. Dags att träna! Tryck på Träna.'], namn) };
  if(n === GS.HOPP && C.modal?.typ === 'resultat') return { id: /^resNasta$/, text: L(['Great riding! Training makes {0} better at speed, jumping and obedience.', 'Snyggt ridet! Träningen gör {0} bättre på fart, hopp och lydnad.'], namn), liten: true };
  if(n === GS.HOPP && C.scen === 'bana') return T.lopp?.handNu ? { id: /^hoppa$/, text: L(['Tap now to jump!', 'Tryck nu för att hoppa!']), liten: true } : null;
  if(n === GS.HOPP && C.scen === 'gard'){ guideSteg(GS.GAVA); return guideMal(); }
  if(n === GS.GAVA){ if(!gavaKlar()){ guideAvsluta(); return null; }
    if(C.scen === 'box') return { id: /^tillbaka$/, text: L(['Go back out to the farm.', 'Gå ut till gården igen.']) };
    if(C.modal?.typ === 'gava') return { id: /^gavaTa$/, text: L(['Tap Collect.', 'Tryck på Hämta.']), liten: true };
    return { id: /^sidGava$/, text: L(['A gift waits in the stable every day. Tap Gift!', 'En gåva väntar i stallet varje dag. Tryck på Gåva!']) }; }
  return null;
}
function ritaGuide(){
  const m = guideMal(); if(!m) return;
  const mal = m.id ? C.KN.filter((k) => m.id.test(k.id)).pop() : null;
  const skak = T.skak && C.t - T.skak < 0.35 ? Math.round(Math.sin((C.t - T.skak) * 50) * 3) * 2 : 0;
  if(C.scen !== 'bana'){
    g.fillStyle = 'rgba(42,28,30,0.55)';
    if(mal){ const pad = 6, x = mal.x - pad + skak, y = mal.y - pad, w = mal.w + pad * 2, h = mal.h + pad * 2;
      g.beginPath(); g.rect(0, 0, C.W, C.H); g.rect(x + w, y, -w, h); g.fill('evenodd');
      g.strokeStyle = skak ? '#e8604c' : Math.sin(C.t * 8) > 0 ? '#f6d050' : '#fff8ec'; g.lineWidth = 4; g.strokeRect(x, y, w, h);
      if(!m.drag){ const hc = G.hand(Math.floor(C.t * 3) % 2); bild(hc, x + w / 2 - 8, y + h + 2 + Math.round(Math.sin(C.t * 6) * 2) * 2); }
    } else g.fillRect(0, 0, C.W, C.H);
  }
  // textrutan (K5): på motsatt sida om målet, aldrig över det
  const tw = C.W - 32, st = 15, rad = radbryt(m.text, tw - 92, st), bh = Math.max(m.liten ? 96 : 112, rad.length * 20 + 70);
  const golv = C.H - C.sb - 104;
  let by = !mal ? C.H * 0.4 : (mal.y + mal.h / 2 > C.H / 2) ? Math.max(C.st + 8, mal.y - bh - 40) : Math.min(golv - bh, mal.y + mal.h + 44);
  if(C.scen === 'bana' || C.scen === 'dressyr') by = C.st + 90;
  const bx = 16; by = Math.round(by / 2) * 2;
  panel(bx, by, Math.round(tw / 2) * 2, Math.round(bh / 2) * 2, 'papper'); upptagen('guide', bx, by, tw, bh);
  bild(G.ryttarePortratt(D.FARGER[S.hjalm].hex), bx + 10, by + 12);
  stycke(m.text, bx + 70, by + 28, tw - 92, { storlek: st, rad: 20 });
  // K7: «Hoppa över» är en riktig knapp i bubblans hörn
  knapp('ghoppa', bx + tw - 132, by + bh - 50, 120, 40, L(['Skip guide', 'Hoppa över']), guideHoppa, { farg: 'vit', storlek: 13 });
}
function guideTillater(k){
  const m = guideMal(); if(!m) return true;
  if(k && k.id === 'ghoppa') return true;
  if(C.scen === 'bana' || C.scen === 'dressyr') return true;
  return !!(k && m.id && m.id.test(k.id));
}

// ---------- tryck och drag ----------
let ned = null;
cv.addEventListener('pointerdown', (e) => {
  ljudStart(); const x = e.clientX, y = e.clientY, k = traff(x, y);
  ned = { x, y, x0: x, y0: y, k, drag: false, camY: cam.y };
  if(C.modal && M.skrollStart?.(x, y)) ned.skroll = true;
  if(C.scen === 'bana' && !C.modal && k?.id === 'hoppa'){ hoppa(); ned.klar = true; }
  if(C.scen === 'dressyr' && !C.modal && k?.id === 'dressyrTryck'){ dressyrTryck(); ned.klar = true; }   // s8: trycket räknas när fingret når skärmen   // hoppet direkt vid nertrycket (känns snabbare)
  if(C.scen === 'box' && T.verktyg === 'borste' && !C.modal){ T.borstPos = { x, y }; const h = hast(T.box); if(h) borsta(h, x, y); }
  C.tryck = k && !ned.skroll ? k : null;
});
cv.addEventListener('pointermove', (e) => {
  if(!ned) return; const x = e.clientX, y = e.clientY;
  if(C.scen === 'box' && T.verktyg === 'borste' && !C.modal){ T.borstPos = { x, y }; const h = hast(T.box); if(h) borsta(h, x, y); ned.drag = true; C.tryck = null; return; }
  if(!ned.drag && Math.hypot(x - ned.x0, y - ned.y0) > 9){ ned.drag = true; C.tryck = null; }
  if(!ned.drag) return;
  if(ned.skroll) M.skroll?.(y - ned.y0);
  else if(!C.modal && C.scen === 'gard' && S.guide.klar){ cam.y = ned.camY - (y - ned.y0); klampa(); }
  ned.x = x; ned.y = y;
});
const slapp = (e) => {
  if(!ned) return; const x = e.clientX, y = e.clientY, v = ned; ned = null; C.tryck = null; T.borstPos = null;
  if(v.skroll){ M.skrollSlut?.(); if(v.drag) return; }
  if(v.drag || v.klar) return;
  const k = traff(x, y);
  if(!guideTillater(k)){ ljud('nej'); T.skak = C.t; return; }
  if(k){ k.fn(x, y); return; }
  if(C.modal) M.utanfor?.(x, y);
};
cv.addEventListener('pointerup', slapp);
cv.addEventListener('pointercancel', () => { ned = null; C.tryck = null; T.borstPos = null; });
cv.addEventListener('wheel', (e) => { if(C.modal) M.skroll?.(-e.deltaY, true); else if(C.scen === 'gard'){ cam.y += e.deltaY; klampa(); } }, { passive: true });
window.addEventListener('keydown', (e) => { if(e.code === 'Space' && C.scen === 'bana') hoppa(); if(e.code === 'Space' && C.scen === 'dressyr') dressyrTryck(); });

// ---------- erbjudandet (K23) ----------
function kollaErbjudande(){
  if(S.kop.ryttarpaket || S.kop.mastargard || S.startpaket.visad || S.sessioner < 3 || !S.guide.klar || S.rosetter.tot < 1 || !erbjFritt()) return;
  S.startpaket.visad = Date.now(); ko('erbjudande'); spara();   // p1: erbjudande_visat skickas när rutan syns, inte här
}
// p6: Ryttarpaketet kan visas på resultatskärmen efter en vinst: från pass 3, efter första rosetten, och bara medan erbjudandet gäller
export const erbjudandeKan = () => !S.kop.ryttarpaket && !S.kop.mastargard && S.guide.klar && S.sessioner >= 3 && S.rosetter.tot >= 1 && (!S.startpaket.visad || startpaketAktivt());
export function erbjudandeStart(){ if(!S.startpaket.visad){ S.startpaket.visad = Date.now(); spara(); } }

// ---------- köpen ----------
function geBox(){ if(S.boxar < D.BOXAR_MAX){ S.boxar++; for(const h of S.hastar) if(!h.fol && h.box < 0){ h.box = ledigBox(); break; } return true; } mynt(2000, 'kop'); return false; }
function geSaga(){ if(S.hastar.some((h) => h.saga)) return; geBox(); const h = nyHast({ ras: 'fjord', pals: 'saga', namn: 'Saga', stats: D.SAGA.stats, saga: true }); h.ut.flator = 'lila'; S.farger.lila = true; }
P.kopKopplingar({
  ge(k){ const d = D.KOP[k]; if(!d) return false;
    if(d.once) S.kop[k] = true;
    if(k === 'mastargard'){ mynt(30000, 'kop'); geSaga(); geBox(); geBox(); for(const f of Object.keys(D.FARGER)) if(D.FARGER[f].las !== 'paket') S.farger[f] = true; S.kop.garderob = true; }
    if(k === 'saga') geSaga();
    if(k === 'garderob') for(const f of Object.keys(D.FARGER)) if(D.FARGER[f].las !== 'paket') S.farger[f] = true;
    if(k === 'ryttarpaket'){ mynt(3000, 'kop'); geBox(); S.farger.rosettguld = true; const h = S.hastar[0]; if(h) h.ut.schabrak = 'rosettguld'; }
    if(k === 'hoskulle') mynt(5000, 'kop');
    if(k === 'morotspase'){ mynt(1500, 'kop'); S.morotExtra += 10; }
    spara(); fest(); ljud('kop'); flyg(C.W / 2, C.H / 2, 'mynt', 0, 8); return true; },
  harTx: (id) => S.tx.includes(id), sparaTx: (id) => { S.tx = [...S.tx.slice(-80), id]; spara(); }, agt: (k) => !!S.kop[k],
});

// ---------- a9: övergången mellan gården, boxen och banan ----------
// Den förra platsens sista bild glider undan åt sidan (in i boxen och ut på banan åt vänster, tillbaka åt höger) med en
// mörk kant, och den nya platsen tonas fram ur en mörk slöja. Bilden flyttas i hela spelpixlar (2 punkter i taget).
const ORDNING = { gard: 0, box: 1, bana: 2 }, SVEP = 0.38;
let svepDuk = null;
function overgang(fran, till){
  if(!svepDuk) svepDuk = document.createElement('canvas');
  if(svepDuk.width !== cv.width || svepDuk.height !== cv.height){ svepDuk.width = cv.width; svepDuk.height = cv.height; }
  const sg = svepDuk.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, cv.width, cv.height); sg.drawImage(cv, 0, 0);
  T.svep = { t0: C.t, dir: (ORDNING[till] ?? 0) > (ORDNING[fran] ?? 0) ? -1 : 1 }; T.scenT = C.t;
}
function ritaOvergang(){
  const sv = T.svep; if(!sv) return; const k = (C.t - sv.t0) / SVEP; if(k >= 1){ T.svep = null; return; }
  const e = k * k * (3 - 2 * k), x = Math.round(sv.dir * e * C.W / 2) * 2;
  g.fillStyle = `rgba(42,28,30,${(0.55 * (1 - e)).toFixed(3)})`; g.fillRect(0, 0, C.W, C.H);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(svepDuk, Math.round(x * C.dpr), 0); g.restore();
  g.fillStyle = '#2a1c1e'; g.fillRect(sv.dir < 0 ? x + C.W : x - 4, 0, 4, C.H);
}

// ---------- huvudloopen ----------
let sist = performance.now(), sparTid = 0;
function loop(nu){
  const dt = Math.min(0.1, (nu - sist) / 1000); sist = nu; C.t += dt;
  dagen(); const ms = Date.now();
  if(!document.hidden){ for(const h of S.hastar) hastTick(h, ms); folTick(ms); byggTick(ms); }
  for(const f of T.fx) f.t += dt; T.fx = T.fx.filter((f) => f.t < (f.liv || 1.4));
  sparTid += dt; if(sparTid > 5){ sparTid = 0; spara(); }
  g.setTransform(C.dpr, 0, 0, C.dpr, 0, 0); g.imageSmoothingEnabled = false;
  C.KN.length = 0; T.myntMal = null; C.upptagna.length = 0;
  if(T.forraScen && T.forraScen !== C.scen) overgang(T.forraScen, C.scen);
  if(C.scen === 'gard' && T.forraScen !== 'gard') T.gnagg = { t0: C.t + 0.35 };   // a7: man kommer ut på gården
  T.forraScen = C.scen;
  if(C.scen === 'gard'){ ritaGard(dt); ritaHud(); ritaBricka(); }
  else if(C.scen === 'box') ritaBoxScen(dt);
  else if(C.scen === 'bana') ritaBana(dt);
  else if(C.scen === 'dressyr') ritaDressyr(dt);
  ritaOvergang();
  // glitter och konfetti ovanpå allt
  for(const f of T.fx){ if(f.typ === 'konf'){ f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 600 * dt; bild(G.konfetti(f.i), f.x, f.y); }
    if(f.typ === 'glitter'){ bild(G.glans(Math.min(3, Math.floor(f.t * 7))), f.x - 7, f.y - 7 - f.t * 20); }
    if(f.typ === 'mynt' && f.skarm){ g.globalAlpha = Math.max(0, 1 - f.t / 1.4); text('+' + tal(f.v), f.x, f.y - f.t * 40, { just: 'center', storlek: 18, farg: FARG.guld, skugga: FARG.mork }); g.globalAlpha = 1; } }
  if(C.modal) M.rita(dt);
  M.faltKoll();   // s1: namnfältet göms när namnrutan inte syns
  ritaFlyg(dt);
  ritaTips();
  ritaGuide();
  ritaToast(dt);
  koTick();
  requestAnimationFrame(loop);
}

// ---------- start ----------
storlekar();
S.sessioner++; dagen();
P.startaStats(befintlig);
M.init({ spara, flyg, fest, mynt, betala, byggStart, boxStart, nyHast, ledigBox, folPals, oppnaBox, forsokLopp, tillbakaFranLopp, avbrytLopp, valjTrana,
  malVarde, malText, malKlara, nivaKlar, nastaNiva, gardNamn, uppdragVarde, guideStart, guideHoppa, startpaketAktivt, kanRida, byggKlar, boxTak, stjarnor,
  NYTT, DRESSYR, snittBehov, vuxna, hast, larare, forsokUtritt, lektionTimmar, arHelg, helgKlar, dagStr, bandNiva, idag, sasong, sasongCup, cupFor, cupKlar, rosettTyper, morotKvar, ko, tips, hamtaLektion, lektionKassa, erbjudandeKan, erbjudandeStart, forbLista, forbAntal, gardBonus, forbattra, erbjFritt, erbjTa,
  forsokDressyr, dressyrNamn, dressyrSteg, forsokSpoke, spokeNamn, spokenPa, spokeBattre, kompisLista, geMorot });
P.startaButik(() => {});
P.startaNotiser({ lage: () => { const f = S.hastar.filter((h) => h.fol).sort((a, b) => a.vuxen - b.vuxen)[0];
  return { hast: S.hastar[0]?.namn, fol: f ? { namn: f.namn, t: f.vuxen } : null, kassaFull: lektionNiva() ? S.lektion.t + D.LEKTION.maxTim * 3600e3 : null }; },
  serverInfo: () => ({ stjarnor: S.niva + 1, svit: S.gava.svit | 0, idag: S.dag?.st.tavla | 0 }), oppnad: () => {} });
P.startaUppdatering();
if(!S.guide.klar && S.guide.steg > GS.BOX) guideStart();
document.addEventListener('visibilitychange', () => { if(document.hidden) spara(); else { dagen(); if(C.scen === 'gard') T.gnagg = { t0: C.t + 0.5 }; } });
musik('stall');
document.fonts?.load?.('16px Pix').catch(() => {});
requestAnimationFrame(loop);

// för testerna och skärmbilderna
window.SPEL = { NYTT, DRESSYR, S: () => S, T, C, kn: () => C.KN.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
  guideMal: () => { const m = guideMal(); if(!m) return null; const k = m.id ? C.KN.filter((k) => m.id.test(k.id)).pop() : null; return { text: m.text, drag: !!m.drag, mal: k ? { id: k.id, x: k.x, y: k.y, w: k.w, h: k.h } : null }; },
  cam, nastaNiva, guideStart, oppna: (...a) => M.oppna(...a), oppnaBox, startLopp: (typ, id, k) => startLopp(typ, hast(id || S.hastar[0].id), k), hoppa, spara, mynt: (n) => mynt(n),
  lappar: () => ({ toast: C.toastRekt, upptagna: C.upptagna.slice(), modal: C.modal?.typ || null }),
  stor: () => ({ pos: T.hastPos, smuts: G.STOR?.smuts }), flatHex, forsokDressyr, forsokSpoke, kompisLista, spokeLage: () => T.lopp?.spoke ? spokeLage(T.lopp, T.lopp.tid) : null, dressyrTryck, dressyrTid: () => T.dressyr?.cues ? drTid(T.dressyr) : null, natt: (v) => { T.natt = v; }, datum: (d) => { T.datum = d || null; return sasong()?.id || null; },
  nyttFol: (pals = 'palomino', ms = 300) => nyHast({ ras: 'ponny', pals, fol: true, vuxen: Date.now() + ms, foraldrar: [] }).id };
