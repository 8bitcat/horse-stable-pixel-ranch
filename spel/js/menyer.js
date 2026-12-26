// Menyerna och rutorna i Horse Stable: Pixel Ranch. Två former: arket som glider upp nerifrån (listor med skroll)
// och den lilla rutan mitt på skärmen (belöningar, frågor). Allt i stallets formspråk: pergament med trälist,
// runda och rundade knappar med läpp. Tryckytornas id används av guiden och testerna.
import * as G from './grafik.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import * as D from './data.js';
import { C, FARG, kn, upptagen, text, bredd, stycke, ikon, bild, bildFot, panel, rundKnapp, knapp, matare, toast, tal, tid, radbryt } from './ui.js';
import * as P from './plattform.js';
import { VERSION, APP_STORE_ID, NYTT, DRESSYR } from './config.js';
import { installning, satt as sattLjud } from './ljud.js';

let F = {};
export function init(f){ F = f; }
const S = () => C.S, T = () => C.T;
const ljud = (n) => C.ljud(n);
const hex = (f) => (f && D.FARGER[f] ? D.FARGER[f].hex : null);

export function oppna(typ, o = {}){
  if(typ === 'namn' && !NYTT){ if(o.sedan) oppna(...o.sedan); else C.modal = null; return; }   // namnrutan hör till 1.1
  C.modal = { sk: 0, skMax: 0, ...o, typ };
  if(typ === 'butik') P.h('butik_oppnad', { fran: o.fran || o.flik || 'meny' });
  // s7: kompislistan hämtas när rutan öppnas, högst var 10:e minut (ingen polling); nya morötter blir extra morötter
  if(typ === 'kompisar') P.vanner.lista(undefined, D.SPOKE.lista).then((l) => { const ny = F.kompisLista ? F.kompisLista(l) : []; if(C.modal?.typ === 'kompisar'){ C.modal.lista = l; if(ny.length) C.modal.nyaMoroter = ny; } }).catch(() => {});
  if(typ === 'saga' && kopTillat()) P.h('erbjudande_visat', { kop: 'saga' });
  if(typ === 'notis') P.h('notis_visad');   // p1
  // s1: tangentbordet öppnas direkt när rutan öppnas av ett tryck (fokus inom samma tryck, annars vägrar iOS)
  if(typ === 'namn'){ const f = namnFalt(); f.value = ''; f.style.display = 'block'; f.style.left = '20px'; f.style.top = Math.round(C.H * 0.4) + 'px'; f.style.width = (C.W - 40) + 'px'; f.style.height = '44px'; faltSedd = true; try { f.focus({ preventScroll: true }); } catch { /* ok */ } }
}
export function stang(){ ljud('stang'); C.modal = null; }

// ---------- s1: namnfältet ----------
// Ett riktigt <input> ligger osynligt (genomskinlig text och markör) precis över fältet som ritas i rutan. Ett tryck på
// fältet träffar alltså ett äkta textfält, som i WKWebView alltid öppnar tangentbordet. Spelet ritar texten själv i
// pixeltypsnittet. Fältet göms så fort namnrutan inte ritas.
let falt = null, faltSedd = false;
function namnFalt(){
  if(falt) return falt;
  falt = document.createElement('input'); falt.type = 'text'; falt.maxLength = 12; falt.autocomplete = 'off'; falt.spellcheck = false;
  falt.setAttribute('autocapitalize', 'words'); falt.setAttribute('autocorrect', 'off'); falt.setAttribute('enterkeyhint', 'done'); falt.setAttribute('aria-label', 'name');
  falt.style.cssText = 'position:fixed;z-index:5;display:none;border:0;outline:0;background:transparent;color:transparent;caret-color:transparent;font-size:16px;padding:0;margin:0;-webkit-appearance:none;appearance:none;-webkit-user-select:text;user-select:text;';
  falt.addEventListener('keydown', (e) => { if(e.key === 'Enter'){ e.preventDefault(); C.modal?.spara?.(); } });
  document.body.appendChild(falt); return falt;
}
export function faltKoll(){ if(falt && !faltSedd && falt.style.display !== 'none'){ falt.blur(); falt.style.display = 'none'; } faltSedd = false; }
const rensaNamn = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 12);
// K23: inga köpknappar under första passet
const kopTillat = () => S().guide.klar && S().sessioner >= 2;
async function kopa(k, plats){
  ljud('klick'); const r = await P.kop(k, plats);
  if(r === 'web') toast(L(['Purchases work in the iPhone app.', 'Köp fungerar i iPhone-appen.']), 'butik');
  else if(r === 'fel') toast(L(['The purchase did not go through.', 'Köpet gick inte igenom.']), 'butik');
  else if(r === 'vantar') toast(L(['Waiting for approval…', 'Väntar på godkännande…']), 'klocka');
  else if(r === 'agt') toast(L(['You already own it.', 'Det har du redan.']), 'ok');
  return r;
}

// ---------- skroll i arken ----------
let skrollRegion = null, skrollFart = 0;
export function skrollStart(x, y){ const r = skrollRegion; skrollFart = 0; if(!r || !C.modal || x < r.x || y < r.y || x > r.x + r.w || y > r.y + r.h) return false; C.modal.sk0 = C.modal.sk; return true; }
export function skroll(dy, hjul = false){ const m = C.modal; if(!m) return; if(hjul){ m.sk = Math.max(0, Math.min(m.skMax, m.sk - dy)); return; } m.sk = Math.max(0, Math.min(m.skMax, (m.sk0 ?? m.sk) - dy)); skrollFart = -dy * 0; }
export function skrollSlut(){ if(C.modal) C.modal.sk0 = null; }
export function utanfor(){ if(C.modal && !C.modal.las) stang(); }

// Arket: titel, ✕, flikar och en lista rader {h, rita(x, y, w)}
function ark(titel, ikonNamn, rader, o = {}){
  const m = C.modal, W = C.W, top = Math.max(C.st + 40, Math.round(C.H * (o.hog ? 0.1 : 0.2) / 2) * 2), h = C.H - top - 4;
  C.g.fillStyle = 'rgba(42,28,30,0.45)'; C.g.fillRect(0, 0, W, C.H);
  kn('bakgrund', 0, 0, W, top, () => stang());
  panel(6, top, Math.round((W - 12) / 2) * 2, Math.round(h / 2) * 2, 'papper');
  kn('ark', 6, top, W - 12, h, () => {}); upptagen('modal', 6, top, W - 12, h);
  ikon(ikonNamn, 18, top + 10); text(titel, 56, top + 34, { storlek: 20, max: W - 130 });
  rundKnapp('stang', W - 60, top + 6, 44, 'vit', 'stang', '', () => stang());   // K7: ✕ uppe till höger, 44 pt
  let y0 = top + 58;
  if(o.flikar){ const fw = Math.floor((W - 36) / o.flikar.length);
    o.flikar.forEach(([id, namn], i) => { const akt = (m.flik || o.flikar[0][0]) === id; bild(G.flik(Math.round(fw / 2) - 1, 20, akt), 18 + i * fw, y0); text(namn, 18 + i * fw + fw / 2, y0 + 26, { just: 'center', storlek: 14, farg: akt ? FARG.text : FARG.gra, max: fw - 8 });
      kn('flik_' + id, 18 + i * fw, y0, fw, 40, () => { ljud('klick'); m.flik = id; m.sk = 0; }); });
    y0 += 46; }
  if(o.huvud){ y0 += o.huvud(18, y0, W - 36); }
  const regH = top + h - y0 - (o.fot ? o.fotH || 56 : 10) - C.sb * 0.6;
  skrollRegion = { x: 6, y: y0, w: W - 12, h: regH };
  const tot = rader.reduce((a, r) => a + r.h, 0); m.skMax = Math.max(0, tot - regH + 8);
  const g = C.g; g.save(); g.beginPath(); g.rect(6, y0, W - 12, regH); g.clip();
  let y = y0 - Math.round(m.sk / 2) * 2; const kn0 = C.KN.length;
  for(const r of rader){ if(y + r.h > y0 - 4 && y < y0 + regH + 4) r.rita(18, y, W - 36); y += r.h; }
  g.restore();
  // K6: en lista som fortsätter under kanten tonas ut och säger hur många rader som är kvar
  if(m.skMax > 0 && m.sk < m.skMax - 4){ const yb = y0 + regH; let kvar = 0, yy = y0 - m.sk; for(const r of rader){ if(yy + r.h / 2 > yb) kvar++; yy += r.h; }
    for(let i = 0; i < 3; i++){ g.fillStyle = `rgba(255,244,220,${0.35 + i * 0.3})`; g.fillRect(8, yb - 36 + i * 12, W - 16, 12); }
    if(kvar > 0){ const t = L(['{0} more', '{0} till'], kvar), tw = bredd(t, 13), px = Math.round((W / 2 - tw / 2 - 16) / 2) * 2; g.fillStyle = FARG.gra; for(let i = 0; i < 4; i++) g.fillRect(px + i * 2, yb - 16 + i * 2, 14 - i * 4, 2);
      text(t, W / 2 + 6, yb - 6, { just: 'center', storlek: 13, farg: FARG.gra }); } }
  for(let i = C.KN.length - 1; i >= kn0; i--){ const k = C.KN[i]; if(k.y + k.h / 2 < y0 || k.y + k.h / 2 > y0 + regH) C.KN.splice(i, 1); }
  if(o.fot) o.fot(18, top + h - (o.fotH || 56) - C.sb * 0.6, W - 36);
}
// Rutan mitt på skärmen
function ruta(titel, ikonNamn, rita, h, o = {}){
  const W = Math.min(C.W - 28, 362), x = Math.round((C.W - W) / 4) * 2, y = Math.max(C.st + 8, Math.round((C.H - h) / 4) * 2);
  C.g.fillStyle = 'rgba(42,28,30,0.55)'; C.g.fillRect(0, 0, C.W, C.H);
  kn('bakgrund', 0, 0, C.W, C.H, () => { if(!o.las) stang(); });
  panel(x, y, Math.round(W / 2) * 2, Math.round(h / 2) * 2, 'papper'); kn('ruta', x, y, W, h, () => {}); upptagen('modal', x, y, W, h);
  if(ikonNamn) ikon(ikonNamn, x + 12, y + 10);
  text(titel, x + (ikonNamn ? 50 : 16), y + 34, { storlek: 20, max: W - (o.las ? 64 : 110) });
  if(!o.las) rundKnapp('stang', x + W - 54, y + 6, 44, 'vit', 'stang', '', () => stang());
  rita(x + 16, y + 58, W - 32, y + h);
}
// En listrad med ikon/bild, rubrik, underrad och en knapp till höger
// u4: rubriken och underraden bryts på ord (högst två rader var) i stället för att klippas med «…»
function radMatt(w, ik, rubrik, under, knappText, o = {}){
  const kw = knappText ? Math.max(84, Math.min(150, bredd(knappText, 14) + (o.knappIkon ? 56 : 24))) : 0, dx = ik ? (typeof ik === 'string' ? 46 : ik.width * 2 + 12) : 10, max = w - dx - kw - 8;
  const br = (s, st) => { if(!s) return []; if(bredd(s, st >= 14 ? st - 2 : st) <= max) return [s]; const r = radbryt(String(s).replace(/ (?=\d)/g, '\u00a0'), max, st);   // ett tal stannar hos ordet före («Lydnad 2»)
    return r.length > 2 ? [r[0], r.slice(1).join(' ')] : r; };
  return { kw, dx, max, rr: br(rubrik, 16), ur: br(under, 13) };
}
// hur mycket högre raden behöver vara när texten bryts
const radExtra = (w, ik, rubrik, under, knappText, o) => { const m = radMatt(w, ik, rubrik, under, knappText, o); return Math.max(0, m.rr.length + m.ur.length - 2) * 17; };
const W0 = () => C.W - 36;   // bredden som arkets rader ritas med
function rad(x, y, w, h, ik, rubrik, under, knappText, fn, o = {}){
  if(o.bakgrund !== false){ C.g.fillStyle = o.markerad ? 'rgba(246,208,80,0.28)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, h - 4); }
  if(typeof ik === 'string') ikon(ik, x + 6, y + h / 2 - 16); else if(ik) bild(ik, x + 4, y + h / 2 - ik.height);
  const { kw, dx, max, rr, ur } = radMatt(w, ik, rubrik, under, knappText, o), tx = x + dx;
  const ty = y + (o.mitt ?? h / 2) - (rr.length * 18 + ur.length * 16) / 2;
  rr.forEach((t, i) => text(t, tx, Math.round(ty + 14 + i * 18), { storlek: 16, max, farg: o.av ? FARG.gra : FARG.text }));
  ur.forEach((t, i) => text(t, tx, Math.round(ty + rr.length * 18 + 14 + i * 16), { storlek: 13, farg: o.underFarg || FARG.gra, max }));
  const bock = knappText === '✓';
  if(knappText) knapp(o.id ? o.id + '_k' : 'radk', x + w - kw, y + h / 2 - 21, kw, 42, bock ? '' : knappText, fn, { farg: o.farg || 'gron', av: o.knappAv, storlek: 14, ikon: bock ? 'ok' : o.knappIkon });
  else if(o.id) kn(o.id, x, y + 2, w, h - 4, fn || (() => {}));
}
const R = (h, rita) => ({ h, rita });
// vad mynten kostar i pengar, överst där man handlar för mynt (minsta myntpaketet utan annat i)
function myntPris(x, y, w){ if(!kopTillat()) return 0; text(L(['{0} coins = {1}', '{0} mynt = {1}'], tal(D.KOP.hoskulle.mynt), P.prisText('hoskulle')), x + w, y, { just: 'right', storlek: 12, farg: FARG.gra, max: w }); return 14; }
// s7: en spökritts tid: «18,4 s» och felen om det finns några
const spokeTid = (r) => r ? `${(r.tid / 100).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s` + (r.fel ? ' · ' + L(['{0} faults', '{0} fel'], r.fel) : '') : '–';
// m6/a3: mynten flyger till räknaren i rutan, och räknaren räknar upp när de landar
function flygTill(m, fx, fy, tx, ty, n){ m.landat = 0; m.nFlyg = n; F.flyg(fx, fy, 'mynt', 0, n, { mal: { x: tx, y: ty }, landa: () => { m.landat++; m.studs = C.t; } }); }
function raknare(m, x, y){ const n = m.nFlyg || 1, v = m.landat == null ? 0 : m.landat >= n ? m.mynt || 0 : Math.round((m.mynt || 0) * m.landat / n), st = m.studs && C.t - m.studs < 0.15 ? -2 : 0;
  ikon('mynt', x, y + st); text('+' + tal(v), x + 38, y + 26 + st, { storlek: 22 }); }
// u4: «Fart 1/5 · Hopp 1/5 · Lydnad 1/5» flödar på fler rader i stället för att klippas
const stjarnLayout = (h, maxW) => { const namn = [L(['Speed', 'Fart']), L(['Jump', 'Hopp']), L(['Obedience', 'Lydnad'])], delar = []; let cx = 0, r = 0;
  ['fart', 'hopp', 'lydnad'].forEach((k, i) => { const t = `${namn[i]} ${F.stjarnor(h.stats[i])}/5`, bw = 20 + bredd(t, 11); if(cx > 0 && cx + bw > maxW){ r++; cx = 0; } delar.push({ k, t, cx, r }); cx += bw + 12; });
  return { delar, rader: r + 1 }; };
const stjarnRad = (h, x, y, maxW) => { for(const d of stjarnLayout(h, maxW).delar){ bild(G.mini(d.k), Math.round((x + d.cx - 1) / 2) * 2, y - 23 + d.r * 18); text(d.t, x + d.cx + 20, y - 8 + d.r * 18, { storlek: 11, farg: FARG.gra }); } };
// en hästrad (Mina hästar, Vilken häst?): texten och stjärnorna får plats, raden blir högre vid behov
const hastRadMatt = (h, p, under, knappText, o) => { const ext = radExtra(W0(), p, h.namn, under, knappText, o), sl = h.fol ? 1 : stjarnLayout(h, W0() - 132).rader; return { ext, H: 92 + ext + (sl - 1) * 18 }; };

export function rita(dt){
  const m = C.modal; if(!m) return;
  const f = TYPER[m.typ]; if(!f){ C.modal = null; return; }
  // K16: rutan glider upp och tonas in på 0,2 s
  if(m.t0 == null) m.t0 = C.t; const a = Math.min(1, (C.t - m.t0) / 0.2), e = 1 - (1 - a) * (1 - a);
  if(a < 1){ C.g.save(); C.g.globalAlpha = 0.35 + 0.65 * e; C.g.translate(0, Math.round((1 - e) * 12) * 2); f(m, dt); C.g.restore(); } else f(m, dt);
}

const TYPER = {
  // ---------- hästarna: mina hästar, köpa nya, föl ----------
  hastar(m){
    const s = S(), flik = m.flik || 'mina', rader = [];
    if(flik === 'mina'){
      for(const h of s.hastar){
        const p = G.portratt({ ras: h.ras, pals: h.pals, fol: !!h.fol, flator: hex(h.ut.flator) });
        const under = h.fol ? L(['Foal · grown in {0}', 'Föl · vuxen om {0}'], tid((h.vuxen - Date.now()) / 1000)) : `${L(D.RASER[h.ras].namn)} · ${L(D.PALS[h.pals].namn)}` + (h.rosetter ? ' · ' + (h.rosetter === 1 ? L(['1 rosette', '1 rosett']) : L(['{0} rosettes', '{0} rosetter'], h.rosetter)) : '')
          + (NYTT ? ' · ' + L(['bond {0}/5', 'band {0}/5'], F.bandNiva(h)) : '');   // s3
        const kt = h.fol ? null : L(['Care', 'Sköt om']), o = { id: 'hast_' + h.id, farg: 'brun' }, { ext, H } = hastRadMatt(h, p, under, kt, o);
        rader.push(R(H, (x, y, w) => {
          rad(x, y, w, H, p, h.namn, under, kt, () => { C.modal = null; F.oppnaBox(h.id); }, { ...o, mitt: 46 + ext / 2 });
          if(!h.fol){ stjarnRad(h, x + 62, y + 86 + ext, w - 132); const b = F.snittBehov(h); matare(x + w - 60, y + H - 16, 56, 8, b / 100, b > 60 ? 'gron' : b > 30 ? 'gul' : 'rod'); } })); }
      rader.push(R(60, (x, y, w) => knapp('tillKop', x, y + 8, w, 44, L(['Buy a new horse', 'Köp en ny häst']), () => { ljud('klick'); m.flik = 'kop'; m.sk = 0; }, { farg: 'gul', ikon: 'plus' })));
    } else if(flik === 'kop'){
      const ledig = F.ledigBox();
      rader.push(R(46, (x, y, w) => stycke(ledig < 0 ? L(['All stalls are taken. Build a new stall first.', 'Alla boxar är upptagna. Bygg en ny box först.']) : L(['A new horse moves into a free stall.', 'En ny häst flyttar in i en ledig box.']), x, y + 18, w, { storlek: 13, farg: ledig < 0 ? FARG.rod : FARG.gra })));
      for(const id of D.RASORDNING){ const d = D.RASER[id], last = d.niva > s.niva;
        d.pals.filter((p) => !D.BARA_FOL[p]).forEach((pals, j) => { if(j > 1 && last) return;   // m16: sällsynta färger bara med föl
          const p = G.portratt({ ras: id, pals, okand: false }), rub = `${L(d.namn)} · ${L(D.PALS[pals].namn)}`, under = last ? L(['Opens at level {0}', 'Öppnar på nivå {0}'], d.niva + 1) : L(['Speed {0} · Jump {1} · Obedience {2}', 'Fart {0} · Hopp {1} · Lydnad {2}'], F.stjarnor(d.bas[0]) + 1, F.stjarnor(d.bas[1]) + 1, F.stjarnor(d.bas[2]) + 1);
          const H = 82 + Math.max(0, radExtra(W0(), p, rub, under, last ? null : tal(d.pris), { knappIkon: 'mynt' }) - 17);
          rader.push(R(H, (x, y, w) => {
          rad(x, y, w, H, p, rub, under,
            last ? null : tal(d.pris), () => { if(ledig < 0){ ljud('nej'); oppna('nyBox'); return; } if(!F.betala(d.pris, 'hast', L(d.namn))) return; const h = F.nyHast({ ras: id, pals }); P.h('hast_kopt', { ras: id, pals, mynt: d.pris }); ljud('gnagg'); F.fest(); F.spara(); oppna('namn', { id: h.id, ny: true }); },
            { id: 'kop_' + id + '_' + pals, knappIkon: 'mynt', knappAv: s.mynt < d.pris, av: last, farg: 'gul' }); if(last) ikon('las', x + w - 40, y + 24); })); }); }
      if(!s.hastar.some((h) => h.saga)) rader.push(R(82, (x, y, w) => rad(x, y, w, 82, G.portratt({ ras: 'fjord', pals: 'saga' }), L(['Saga the Fjord Horse', 'Fjordhästen Saga']), L(['Unique silver dun · only as a purchase', 'Unik silverblack · finns bara som köp']), kopTillat() ? P.prisText('saga') : null, () => kopa('saga', 'hastar'), { id: 'sagaRad', farg: 'gul' })));
    } else {
      rader.push(R(100, (x, y, w) => { if(!F.byggKlar('folstall')){ stycke(L(['Build the Foaling barn (level {0}) and two of your horses can have a foal. Foals are born with a coat colour that fills the coat book.', 'Bygg Fölstallet (nivå {0}) så kan två av dina hästar få ett föl. Fölet föds med en pälsfärg som fylls i pälsboken.'], D.BYGG.folstall.niva + 1), x, y + 18, w, { storlek: 14 }); return; }
        knapp('folOppna', x, y + 20, w, 48, L(['Have a foal', 'Få ett föl']), () => oppna('fol'), { farg: 'gul', ikon: 'fol' }); }));
    }
    ark(L(['Horses', 'Hästar']), 'hastar', rader, { huvud: (x, y, w) => flik === 'kop' ? 4 + myntPris(x, y + 12, w) : 0, flikar: [['mina', L(['My horses', 'Mina hästar'])], ['kop', L(['Buy', 'Köp'])], ['folf', L(['Foals', 'Föl'])]] });
  },
  // ---------- välj häst (träning) ----------
  valjHast(m){
    const l = F.vuxna();
    ark(L(['Which horse?', 'Vilken häst?']), 'trana', l.map((h) => { const fel = F.kanRida(h), p = G.portratt({ ras: h.ras, pals: h.pals, flator: hex(h.ut.flator) });
      const under = fel ? fel : L(['Ready to ride', 'Redo att rida']), kt = fel ? L(['Care', 'Sköt om']) : L(['Train', 'Träna']), o = { id: 'valj_' + h.id, farg: fel ? 'brun' : 'gron', underFarg: fel ? FARG.rod : FARG.gron }, { ext, H } = hastRadMatt(h, p, under, kt, o);
      return R(H, (x, y, w) => {
        rad(x, y, w, H, p, h.namn, under, kt, () => { C.modal = null; if(fel) F.oppnaBox(h.id); else F.forsokLopp('tran', h.id); }, { ...o, mitt: 46 + ext / 2 });
        stjarnRad(h, x + 62, y + 86 + ext, w - 132); }); }));
  },
  // ---------- K11: hästen är för trött eller hungrig ----------
  trott(m){
    const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    ruta(h.namn, 'hjarta', (x, y, w) => { stycke(m.text, x, y + 12, w, { storlek: 15 });
      stycke(L(['Hay fills the food bar and a carrot makes her happy. Then she can ride again.', 'Hö fyller matmätaren och en morot gör henne glad. Sedan orkar hon rida igen.']), x, y + 62, w, { storlek: 13, farg: FARG.gra });
      knapp('trottSkot', x, y + 120, w, 46, L(['Care for {0}', 'Sköt om {0}'], h.namn), () => { C.modal = null; F.oppnaBox(h.id); }, { farg: 'gron', ikon: 'ho' }); }, 240);
  },
  // ---------- tävla: klasserna, helgcupen och förberedelsen ----------
  tavla(m){
    const s = S(), l = F.vuxna(); if(!m.hast || !F.hast(m.hast)) m.hast = (l.find((h) => !F.kanRida(h)) || l[0])?.id;
    const h = F.hast(m.hast), flik = m.flik || 'klass', rader = [];
    const huvud = (x, y, w) => { if(!h) return 0;
      const c = G.hast({ ras: h.ras, pals: h.pals, anim: 'idle', fi: Math.floor(C.t * 3) % 4, flator: hex(h.ut.flator) });
      // u4: statusen och bonusen bryts på två rader i stället för att klippas, och kortet växer
      const tw = w - 220, fel = F.kanRida(h), fin = h.ut.schabrak && h.ut.flator && h.ut.lindor;
      const r1 = radbryt(fel ? L(['Needs care first', 'Behöver skötas först']) : F.snittBehov(h) >= 70 ? L(['Happy horse: easier jumps', 'Glad häst: lättare hopp']) : L(['Ready', 'Redo']), tw, 13);
      const r2 = radbryt((fin ? L(['Dressed up: +6 % jump window', 'Fin: +6 % hoppfönster']) : L(['Dress up for a bonus', 'Klä upp för en bonus'])) + (F.bandNiva(h) >= 5 ? ' · ' + L(['Bond 5: +8 % jump window', 'Band 5: +8 % hoppfönster']) : ''), tw, 12);
      const kh = Math.max(84, 46 + r1.length * 16 + r2.length * 15);
      C.g.fillStyle = 'rgba(127,174,78,0.35)'; C.g.fillRect(x, y + 4, w, kh); bildFot(c, x + 48, y + kh - 4);
      text(h.namn, x + 100, y + 28, { storlek: 17, max: tw });
      r1.forEach((t, i) => text(t, x + 100, y + 48 + i * 16, { storlek: 13, farg: fel ? FARG.rod : FARG.gron, max: tw }));
      r2.forEach((t, i) => text(t, x + 100, y + 50 + r1.length * 16 + i * 15, { storlek: 12, farg: FARG.gra, max: tw }));
      const kla = L(['Dress up', 'Klä upp']);   // u4: ikonen ger plats åt texten när ordet är långt («Schmücken»)
      knapp('tavKla', x + w - 112, y + 10, 108, 34, kla, () => oppna('garderob', { id: h.id, tillbaka: 'tavla' }), { farg: 'vit', storlek: 13, ikon: bredd(kla, 13) <= 56 ? 'garderob' : null });
      if(l.length > 1) knapp('tavByt', x + w - 112, y + 50, 108, 34, L(['Switch', 'Byt häst']), () => { const i = l.indexOf(h); m.hast = l[(i + 1) % l.length].id; ljud('klick'); }, { farg: 'brun', storlek: 13 });
      return kh + 12; };
    if(flik === 'klass'){
      for(const k of D.KLASSER){ const last = k.niva > s.niva, arena = F.byggKlar('arena') ? 1.25 : 1, pris = Math.round(k.pris[0] * arena * F.gardBonus());
        const under = last ? L(['Opens at level {0}', 'Öppnar på nivå {0}'], k.niva + 1) : L(['1st prize {0} · {1} jumps', '1:a pris {0} · {1} hinder'], tal(pris), k.hinder) + (k.avgift ? ' · ' + L(['entry {0}', 'avgift {0}'], tal(k.avgift)) : '');
        const H = 78 + Math.max(0, radExtra(W0(), 'tavla', L(k.namn), under, last ? null : L(['Start', 'Starta'])) - 17);
        rader.push(R(H, (x, y, w) => {
        rad(x, y, w, H, s.klass[k.id] ? 'rosett' : 'tavla', L(k.namn), under,
          last ? null : L(['Start', 'Starta']), () => { if(!h){ ljud('nej'); return; } if(F.kanRida(h)){ oppna('trott', { id: h.id, text: F.kanRida(h) }); return; } C.modal = null; F.forsokLopp('tav', h.id, k.id); },
          { id: 'klass_' + k.id, av: last, farg: 'bla', markerad: !last && !s.klass[k.id] }); if(last) ikon('las', x + w - 40, y + 22); })); }
    } else if(flik === 'dressyr'){
      // s8: dressyren: samma klasser (nivå, avgift och priser) som hoppningen, men ett program i takt med musiken
      const info = radbryt(L(['Ride a programme in time with the music: tap when the horseshoe reaches the ring. Piaffe, side pass and halt with salute. Same prizes and rosettes as the jumping classes.', 'Rid ett program i takt med musiken: tryck när hästskon når ringen. Piaff, sidförflyttning och halt med hälsning. Samma priser och rosetter som i hoppklasserna.']), W0() - 8, 13);
      rader.push(R(info.length * 17 + 16, (x, y) => info.forEach((t, i) => text(t, x + 4, y + 18 + i * 17, { storlek: 13, farg: FARG.gra }))));
      for(const k of D.KLASSER){ const last = k.niva > s.niva, arena = F.byggKlar('arena') ? 1.25 : 1, pris = Math.round(k.pris[0] * arena * F.gardBonus()), namn = F.dressyrNamn(k.id);
        const under = last ? L(['Opens at level {0}', 'Öppnar på nivå {0}'], k.niva + 1) : L(['1st prize {0} · {1} steps', '1:a pris {0} · {1} steg'], tal(pris), F.dressyrSteg(k.id)) + (k.avgift ? ' · ' + L(['entry {0}', 'avgift {0}'], tal(k.avgift)) : '');
        const H = 78 + Math.max(0, radExtra(W0(), 'dressyr', namn, under, last ? null : L(['Start', 'Starta'])) - 17);
        rader.push(R(H, (x, y, w) => {
          rad(x, y, w, H, s.dressyr?.[k.id] ? 'rosett' : 'dressyr', namn, under, last ? null : L(['Start', 'Starta']),
            () => { if(!h){ ljud('nej'); return; } if(F.kanRida(h)){ oppna('trott', { id: h.id, text: F.kanRida(h) }); return; } C.modal = null; F.forsokDressyr(h.id, k.id); },
            { id: 'dressyr_' + k.id, av: last, farg: 'gul', markerad: !last && !s.dressyr?.[k.id] }); if(last) ikon('las', x + w - 40, y + 22); })); }
    } else if(flik !== 'helg' && F.cupFor(flik)){
      // s2: säsongens cup (Nyårscupen), en egen flik bara under säsongen
      const c = F.cupFor(flik), sas = D.SASONGER.find((q) => q.cup === c), oppen = F.sasongCup() === c, klar = F.cupKlar(c);
      const datum = (md) => new Date(F.idag().getFullYear(), md[0] - 1, md[1]).toLocaleDateString(LANG, { day: 'numeric', month: 'long' });
      rader.push(R(188, (x, y, w) => { bild(G.rosett(c.rosett), x, y + 14); text(L(c.namn), x + 40, y + 36, { storlek: 18, max: w - 44 });
        stycke(L(c.text, datum(sas.fran), datum(sas.till)), x, y + 78, w, { storlek: 13, farg: FARG.gra });
        knapp('cupStart', x, y + 130, w, 48, klar || !oppen ? L(['Done today – back tomorrow', 'Klar i dag – åter i morgon']) : L(c.rid),
          () => { if(!oppen || klar || !h){ ljud('nej'); return; } if(F.kanRida(h)){ oppna('trott', { id: h.id, text: F.kanRida(h) }); return; } C.modal = null; F.forsokLopp(c.id, h.id); }, { farg: oppen && !klar ? 'bla' : 'gra', ikon: c.ikon }); }));
    } else {
      const helg = F.arHelg(), klar = F.helgKlar();
      rader.push(R(188, (x, y, w) => { bild(G.rosett('regnbage'), x, y + 14); text(L(D.HELGCUP.namn), x + 40, y + 36, { storlek: 18 });
        stycke(L(['Every Saturday and Sunday: a special course and a rainbow rosette for the top three. Once a day.', 'Varje lördag och söndag: en egen bana och en regnbågsrosett till de tre bästa. En gång per dag.']), x, y + 78, w, { storlek: 13, farg: FARG.gra });
        const d = new Date(), tillLor = (6 - d.getDay() + 7) % 7;
        knapp('helgStart', x, y + 130, w, 48, helg ? (klar ? L(['Done today – back tomorrow', 'Klar i dag – åter i morgon']) : L(['Ride the Weekend Cup', 'Rid Helgcupen'])) : L(['Opens on Saturday ({0} d)', 'Öppnar på lördag ({0} d)'], tillLor || 7),
          () => { if(!helg || klar || !h){ ljud('nej'); return; } if(F.kanRida(h)){ oppna('trott', { id: h.id, text: F.kanRida(h) }); return; } C.modal = null; F.forsokLopp('helg', h.id); }, { farg: helg && !klar ? 'gul' : 'gra', ikon: 'helg' }); }));
    }
    // K22: förberedelserutan visar garderoben där hästen ska se fin ut
    if(m.garderobRad == null){ m.garderobRad = kopTillat() && !s.kop.garderob && s.sessioner % 2 === 0 && !F.erbjudandeKan() && F.erbjFritt(); if(m.garderobRad) F.erbjTa(); }   // varannan gång, så att platsen räcker till de andra erbjudandena
    if(m.garderobRad && !s.kop.garderob) rader.push(R(70, (x, y, w) => rad(x, y, w, 70, 'kop_garderob', L(D.KOP.garderob.namn), L(['12 colours for the show', '12 färger till tävlingen']), P.prisText('garderob'), () => kopa('garderob', 'tavla'), { id: 'tavGarderob', farg: 'gul' })));
    if(m.garderobRad && !m.garderobVisad){ m.garderobVisad = true; P.h('erbjudande_visat', { kop: 'garderob', fran: 'tavla' }); }
    const sc = F.sasongCup();
    ark(L(['Shows', 'Tävla']), 'tavla', rader, { flikar: [['klass', L(['Classes', 'Klasser'])], ...(DRESSYR ? [['dressyr', L(['Dressage', 'Dressyr'])]] : []), ['helg', L(D.HELGCUP.namn)], ...(sc ? [[sc.id, L(sc.namn)]] : [])], huvud, hog: true });
  },
  // ---------- resultatet efter ett lopp ----------
  resultat(m){
    const h = F.hast(m.hast), tran = m.loppTyp === 'tran'; if(!h){ C.modal = null; return; }
    // u3/m8: ny färg och nivåmålen som loppet klarade, brutna på ord (aldrig «…»)
    const iw = Math.min(C.W - 28, 362) - 32, extra = [];
    if(!tran && m.nyFarg) extra.push({ r: radbryt(L(['New colour unlocked: {0}', 'Ny färg upplåst: {0}'], L(D.FARGER[m.nyFarg].namn)), iw, 13), ok: false });
    if(!tran) for(const mal of m.malKlar || []) extra.push({ r: radbryt(L(['Level goal done: {0}', 'Nivåmål klart: {0}'], F.malText(mal)), iw - 26, 13), ok: true });
    const extraH = extra.reduce((a, e) => a + e.r.length * 17 + 5, 0);
    // p6: efter en vinst visas Ryttarpaketet direkt i rutan (från pass 3, efter första rosetten), så att även den som trycker «Rid igen» ser det
    if(m.erbj == null) m.erbj = !tran && !!m.rosett && F.erbjudandeKan() && F.erbjFritt();
    const hh = tran ? 400 : 492 + Math.max(0, extraH - 24) + (m.erbj ? 76 : 0);
    ruta(tran ? L(['Training done!', 'Träningen klar!']) : m.rosett ? L(['Place {0}!', 'Plats {0}!'], m.plac) : L(['Place {0}', 'Plats {0}'], m.plac), tran ? 'trana' : 'tavla', (x, y, w) => {
      const dt = C.t - (m.t0 || C.t);
      if(tran){
        const namn = [L(['Speed', 'Fart']), L(['Jump', 'Hopp']), L(['Obedience', 'Lydnad'])];
        // K17: stjärnorna tänds en i taget
        for(let i = 0; i < 3; i++){ const tand = dt > 0.3 + i * 0.35 && m.stjarnor[i]; const cx = x + w / 2 + (i - 1) * 96;
          if(dt > 0.3 + i * 0.35 && !m['lj' + i]){ m['lj' + i] = true; ljud(m.stjarnor[i] ? 'pling' : 'klick'); }
          C.g.globalAlpha = tand ? 1 : 0.25; ikon('stjarna', cx - 16, y + 12, 2); C.g.globalAlpha = 1;
          text(namn[i], cx, y + 70, { just: 'center', storlek: 14 }); text(`+${m.okning[i]}`, cx, y + 90, { just: 'center', storlek: 14, farg: FARG.gron }); }
        stycke(m.riv ? L(['{0} knocked poles. Tap when the horse reaches the green arrow!', '{0} rivningar. Tryck när hästen når den gröna pilen!'], m.riv) : L(['Clear round! {0} perfect take-offs.', 'Felfri runda! {0} perfekta avsprång.'], m.perfekt), x, y + 120, w, { storlek: 14, farg: m.riv ? FARG.rod : FARG.gron });
        if(!m.flugit && dt > 1.3){ m.flugit = true; flygTill(m, x + w / 2, y + 30, x + w / 2 - 34, y + 166, 5); }
        raknare(m, x + w / 2 - 50, y + 150);
        stycke(L(['{0}: speed {1} · jump {2} · obedience {3} stars', '{0}: fart {1} · hopp {2} · lydnad {3} stjärnor'], h.namn, F.stjarnor(h.stats[0]), F.stjarnor(h.stats[1]), F.stjarnor(h.stats[2])), x, y + 206, w, { storlek: 12, farg: FARG.gra });
        const igen = !F.kanRida(h);
        knapp('resNasta', x, y + 236, w, 48, S().guide.klar ? (igen ? L(['Train again', 'Träna igen']) : L(['Back to {0}', 'Tillbaka till {0}'], h.namn)) : L(['Continue', 'Fortsätt']), () => {
          if(!S().guide.klar){ F.tillbakaFranLopp(); return; }
          if(igen){ C.modal = null; F.forsokLopp('tran', h.id); } else { F.tillbakaFranLopp(); F.oppnaBox(h.id); } }, { farg: 'gron', ikon: igen ? 'trana' : 'ho' });
        if(S().guide.klar) knapp('resGard', x, y + 292, w, 40, L(['Back to the farm', 'Tillbaka till gården']), () => F.tillbakaFranLopp(), { farg: 'vit', storlek: 14 });
      } else {
        // K18: vinsten firas med rosett, konfetti och ljud innan listan
        if(m.rosett){ bild(G.rosett(m.rosett), x + w / 2 - 14, y + 18 - Math.round(Math.max(0, 0.4 - dt) * 30) * 2); if(!m.fest){ m.fest = true; F.fest(C.W / 2, y + 40); } }
        else { stycke(L(['So close! Fewer knocked poles gives a better place. Train to get more stars.', 'Så nära! Färre rivningar ger bättre plats. Träna för fler stjärnor.']), x, y + 8, w, { storlek: 14, farg: FARG.gra }); }
        const ly = y + 96; m.lista.slice(0, 6).forEach((a, i) => { const yy = ly + i * 26; if(a.jag){ C.g.fillStyle = 'rgba(246,208,80,0.35)'; C.g.fillRect(x, yy - 18, w, 24); }
          text(`${i + 1}. ${a.namn}`, x + 6, yy, { storlek: 14, max: w - 130 }); text(L(['{0} faults', '{0} fel'], a.fel), x + w - 70, yy, { just: 'right', storlek: 13, farg: FARG.gra }); text(`${a.tid.toFixed(1)} s`, x + w - 4, yy, { just: 'right', storlek: 13, farg: FARG.gra }); });
        if(!m.flugit && dt > 1.0){ m.flugit = true; flygTill(m, x + w / 2, m.rosett ? y + 40 : ly - 40, x + w / 2 - 34, ly + 176, m.rosett ? 8 : 3); }
        raknare(m, x + w / 2 - 50, ly + 160);
        let ry = ly + 208;
        for(const e of extra){ if(e.ok) bild(G.mini('ok'), x + 2, ry - 15); e.r.forEach((t, i) => text(t, e.ok ? x + 26 : x + w / 2, ry + i * 17, { just: e.ok ? 'left' : 'center', storlek: 13, farg: FARG.gron })); ry += e.r.length * 17 + 5; }
        let by = Math.max(ly + 224, ry - 2);
        if(m.erbj){ const k = 'ryttarpaket', d = D.KOP[k], kvar = (S().startpaket.visad + 72 * 3600e3 - Date.now()) / 1000;
          if(!m.erbjVisat){ m.erbjVisat = true; F.erbjTa(); F.erbjudandeStart(); P.h('erbjudande_visat', { kop: k, fran: 'resultat' }); }
          if(S().kop[k]) m.erbj = false;
          else { rad(x, by, w, 68, 'kop_' + k, L(d.namn), L(['Only for {0}', 'Bara i {0}'], tid(Math.max(0, kvar))), P.prisText(k), () => kopa(k, 'resultat'), { id: 'resErbj', farg: 'gul', markerad: true }); by += 76; } }
        const k = D.KLASSER.find((q) => q.id === m.klass), nasta = k && m.plac === 1 ? D.KLASSER[D.KLASSER.indexOf(k) + 1] : null;
        const nastaOk = nasta && nasta.niva <= S().niva && !F.kanRida(h), igen = !F.kanRida(h) && !F.cupFor(m.loppTyp);
        const rid = () => { if(nastaOk){ C.modal = null; F.forsokLopp('tav', h.id, nasta.id); } else if(igen){ C.modal = null; F.forsokLopp('tav', h.id, m.klass); } else { F.tillbakaFranLopp(); F.oppnaBox(h.id); } };
        if(m.rosett){
          // u3/m8: efter en vinst leder huvudknappen hem till gården, där nivån och gåvan väntar
          knapp('resGard', x, by, w, 48, L(['Back to the farm', 'Tillbaka till gården']), () => F.tillbakaFranLopp(), { farg: 'gul' });
          knapp('resNasta', x, by + 56, w, 40, nastaOk ? L(['Next class: {0}', 'Nästa klass: {0}'], L(nasta.namn)) : igen ? L(['Ride again', 'Rid igen']) : L(['Back to {0}', 'Tillbaka till {0}'], h.namn), rid, { farg: 'vit', storlek: 14 });
        } else {
          knapp('resNasta', x, by, w, 48, igen ? L(['Try again', 'Försök igen']) : L(['Back to {0}', 'Tillbaka till {0}'], h.namn), rid, { farg: 'gron' });
          knapp('resGard', x, by + 56, w, 40, L(['Back to the farm', 'Tillbaka till gården']), () => F.tillbakaFranLopp(), { farg: 'vit', storlek: 14 });
        }
      } }, hh, { las: true });
  },
  // ---------- K8: pausen i hinderbanan ----------
  paus(){
    const inst = installning();
    ruta(L(['Paused', 'Paus']), 'meny', (x, y, w) => {
      knapp('pausFortsatt', x, y + 6, w, 48, L(['Continue', 'Fortsätt']), () => stang(), { farg: 'gron' });
      knapp('pausLjud', x, y + 62, w / 2 - 4, 42, L(['Sounds: {0}', 'Ljud: {0}'], inst.effekter ? L(['on', 'på']) : L(['off', 'av'])), () => { sattLjud('effekter', !inst.effekter); }, { farg: 'vit', storlek: 13, ikon: 'ljud' });
      knapp('pausMusik', x + w / 2 + 4, y + 62, w / 2 - 4, 42, L(['Music: {0}', 'Musik: {0}'], inst.musik ? L(['on', 'på']) : L(['off', 'av'])), () => { sattLjud('musik', !inst.musik); }, { farg: 'vit', storlek: 13, ikon: 'musik' });
      knapp('pausSprak', x, y + 112, w / 2 - 4, 42, L(['Language', 'Språk']), () => oppna('sprak'), { farg: 'vit', storlek: 13, ikon: 'sprak' });
      knapp('pausGuide', x + w / 2 + 4, y + 112, w / 2 - 4, 42, L(['Guide', 'Guide']), () => { F.avbrytLopp(); F.guideStart(); }, { farg: 'vit', storlek: 13, ikon: 'guide' });
      knapp('pausAvbryt', x, y + 162, w, 44, L(['Leave the course', 'Lämna banan']), () => F.avbrytLopp(), { farg: 'brun', storlek: 14 }); }, 290);
  },
  // ---------- bygg ----------
  bygg(m){
    const s = S(), rader = [], flikar = [['bygg', L(['Build', 'Bygg'])], ['forb', L(['Improve', 'Förbättra'])]];
    if(m.flik === 'forb'){
      for(const f of F.forbLista()){ const klar = f.n >= f.max, vantar = !klar && f.n >= f.tak, nasta = vantar ? D.NIVAER.findIndex((_, i) => i > s.niva && D.FORB.steg[i]) + 1 : 0;
        const under = L(['Step {0} of {1}', 'Steg {0} av {1}'], f.n, f.max) + (vantar ? ' · ' + L(['more at level {0}', 'fler på nivå {0}'], nasta) : ''), kt = klar ? '✓' : vantar ? null : tal(f.pris), o = { knappIkon: 'mynt' };
        const H = 74 + radExtra(W0(), f.ikon, L(f.namn), under, kt, o);
        rader.push(R(H, (x, y, w) => { rad(x, y, w, H, f.ikon, L(f.namn), under, kt, () => { if(!klar) F.forbattra(f.id); }, { id: 'forb_' + f.id, farg: klar ? 'gra' : 'gul', knappIkon: klar ? null : 'mynt', knappAv: !klar && s.mynt < f.pris, mitt: H / 2 - 6 }); matare(x + 46, y + H - 14, w - 170, 8, f.n / f.max, 'gron'); })); }
      ark(L(['Build', 'Bygg']), 'bygg', rader, { hog: true, flikar, huvud: (x, y, w) => { const h1 = stycke(L(['Every step gives +1 % more coins from shows, training and lessons. Now: +{0} %.', 'Varje steg ger +1 % mer mynt från tävlingar, träning och lektioner. Nu: +{0} %.'], F.forbAntal()), x, y + 14, w, { storlek: 13, farg: FARG.gra }); return h1 + 10 + myntPris(x, y + 14 + h1, w); } });
      return; }
    const bTak = F.boxTak(), byggerBox = s.boxBygger && s.boxBygger > Date.now();
    rader.push(R(74, (x, y, w) => rad(x, y, w, 74, 'box', L(['New stall', 'Ny box']), byggerBox ? L(['Building… {0}', 'Byggs… {0}'], tid((s.boxBygger - Date.now()) / 1000)) : s.boxar >= bTak ? (s.boxar >= D.BOXAR_MAX ? L(['All 8 stalls built', 'Alla 8 boxar byggda']) : L(['{0}/{1} · more at the next level', '{0}/{1} · fler på nästa nivå'], s.boxar, bTak)) : L(['{0}/{1} stalls · {2}', '{0}/{1} boxar · {2}'], s.boxar, bTak, tid(D.boxTid(s.boxar))),
      s.boxar < bTak && !byggerBox ? tal(D.boxPris(s.boxar)) : null, () => { if(F.boxStart()){ C.modal = null; toast(L(['The stall is being built!', 'Boxen byggs!']), 'box'); } }, { id: 'byggBox', knappIkon: 'mynt', farg: 'gul', knappAv: s.mynt < D.boxPris(s.boxar), markerad: m.id === 'box' })));
    for(const id of D.BYGGORDNING){ const d = D.BYGG[id], st = s.bygg[id], last = d.niva > s.niva;
      rader.push(R(92, (x, y, w) => { C.g.fillStyle = m.id === id ? 'rgba(246,208,80,0.28)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, 88);
        rad(x, y, w, 64, last ? 'las' : st && st.klar <= Date.now() ? 'ok' : 'bygg', L(d.namn), last ? L(['Opens at level {0}', 'Öppnar på nivå {0}'], d.niva + 1) : st ? (st.klar > Date.now() ? L(['Building… {0}', 'Byggs… {0}'], tid((st.klar - Date.now()) / 1000)) : L(['Built', 'Byggd'])) : L(['Build time {0}', 'Byggtid {0}'], tid(d.tid)),
        !last && !st ? tal(d.pris) : null, () => { if(F.byggStart(id)){ C.modal = null; toast(L(['Building {0}!', 'Bygger {0}!'], L(d.namn)), 'bygg'); } }, { id: 'bygg_' + id, knappIkon: 'mynt', farg: 'gul', knappAv: s.mynt < d.pris, av: last, bakgrund: false });
        stycke(L(d.text), x + 46, y + 72, w - 56, { storlek: 11, farg: FARG.gra, rad: 13 }); })); }
    ark(L(['Build', 'Bygg']), 'bygg', rader, { hog: true, flikar, huvud: (x, y, w) => 6 + myntPris(x, y + 12, w) });
    if(m.id && !m.skrollad){ m.skrollad = true; const i = m.id === 'box' ? 0 : D.BYGGORDNING.indexOf(m.id) + 1; m.sk = Math.min(m.skMax, Math.max(0, 74 + (i - 1) * 92 - 60)); }
  },
  byggInfo(m){ const d = D.BYGG[m.id];
    ruta(L(d.namn), 'bygg', (x, y, w) => { bildFot(G.byggnad(m.id, Math.floor(C.t * 4) % 4), x + w / 2, y + 140); stycke(L(d.text), x, y + 166, w, { storlek: 14 });
      knapp('byggInfoOk', x, y + 226, w, 44, L(['Great!', 'Toppen!']), () => stang(), { farg: 'gron' }); }, 340); },
  nyBox(){
    const s = S(), t = F.boxTak(), pris = D.boxPris(s.boxar), bygger = s.boxBygger && s.boxBygger > Date.now();
    ruta(L(['New stall', 'Ny box']), 'box', (x, y, w) => {
      if(bygger){ stycke(L(['The stall is being built: {0} left.', 'Boxen byggs: {0} kvar.'], tid((s.boxBygger - Date.now()) / 1000)), x, y + 12, w, { storlek: 15 }); knapp('nyBoxOk', x, y + 80, w, 44, L(['OK', 'Okej']), () => stang(), { farg: 'gron' }); return; }
      if(s.boxar >= t){ stycke(L(['More stalls open at the next farm level.', 'Fler boxar öppnar på nästa gårdsnivå.']), x, y + 12, w, { storlek: 15 }); knapp('nyBoxOk', x, y + 80, w, 44, L(['See goals', 'Se målen']), () => oppna('mal'), { farg: 'gron' }); return; }
      stycke(L(['A new stall gives room for one more horse. Build time: {0}.', 'En ny box ger plats för en häst till. Byggtid: {0}.'], tid(D.boxTid(s.boxar))), x, y + 12, w, { storlek: 15 });
      knapp('nyBoxBygg', x, y + 80, w, 48, L(['Build for {0}', 'Bygg för {0}'], tal(pris)), () => { if(F.boxStart()) C.modal = null; }, { farg: 'gul', ikon: 'mynt' }); }, 210);
  },
  ingenBox(m){ const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    ruta(h.namn, 'box', (x, y, w) => { stycke(L(['{0} has no stall yet and waits in the paddock. Build a new stall so she can move in.', '{0} har ingen box än och väntar i hagen. Bygg en ny box så att hon kan flytta in.'], h.namn), x, y + 12, w, { storlek: 15 });
      knapp('ingenBoxBygg', x, y + 96, w, 48, L(['Build a stall', 'Bygg en box']), () => oppna('nyBox'), { farg: 'gul', ikon: 'box' }); }, 230); },
  // ---------- garderoben ----------
  garderob(m){
    const s = S(), h = F.hast(m.id) || F.vuxna()[0]; if(!h){ C.modal = null; return; }
    const del = m.del || 'schabrak';
    const huvud = (x, y, w) => {
      C.g.fillStyle = 'rgba(127,174,78,0.35)'; C.g.fillRect(x, y + 4, w, 140);
      const c = G.hastStor({ ras: h.ras, pals: h.pals, anim: 'idle', fi: Math.floor(C.t * 3) % 4, schabrak: hex(h.ut.schabrak), flator: hex(h.ut.flator), lindor: hex(h.ut.lindor), sadel: true, smuts: [], glans: 0 });
      bild(c, x + Math.round((w - c.width * 2 - 64) / 4) * 2, y + 140 - c.height * 2);
      const rp = G.ryttarePortratt(hex(s.hjalm)); if(rp){ bild(rp, x + w - rp.width * 2 - 10, y + 20); if(del === 'hjalm') text(L(D.DELAR.hjalm), x + w - rp.width - 10, y + 36 + rp.height * 2, { just: 'center', storlek: 12, farg: FARG.gra }); }
      return 150; };
    const rader = [R(56, (x, y, w) => { const bw = Math.floor(w / 4); D.DELORDNING.forEach((d, i) => knapp('del_' + d, x + i * bw, y + 6, bw - 6, 44, L(D.DELAR[d]), () => { m.del = d; ljud('klick'); }, { farg: d === del ? 'gul' : 'vit', storlek: 12 })); })];
    const fl = D.FARGORDNING.filter((f) => D.FARGER[f].las !== 'paket' || s.farger[f]);   // paketfärgen syns först när man har den
    const kol = 4; for(let i = 0; i < fl.length; i += kol) rader.push(R(78, (x, y, w) => { const cw = Math.floor(w / kol);
      for(let j = 0; j < kol && i + j < fl.length; j++){ const f = fl[i + j], d = D.FARGER[f], har = s.farger[f], cx = x + j * cw, vald = del === 'hjalm' ? s.hjalm === f : h.ut[del] === f;
        C.g.fillStyle = vald ? 'rgba(246,208,80,0.45)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(cx + 2, y + 2, cw - 4, 72);
        C.g.fillStyle = d.hex; C.g.fillRect(cx + cw / 2 - 16, y + 10, 32, 28); C.g.fillStyle = FARG.mork; C.g.fillRect(cx + cw / 2 - 16, y + 36, 32, 2);
        if(!har) ikon('las', cx + cw / 2 - 16, y + 8);
        text(har ? L(d.namn) : d.las === 'rosett' ? L(['{0} rosettes', '{0} rosetter'], d.n) : L(['Wardrobe', 'Garderob']), cx + cw / 2, y + 60, { just: 'center', storlek: 11, farg: har ? FARG.text : FARG.gra, max: cw - 6 });
        kn('farg_' + f, cx, y, cw, 76, () => { if(!har){ ljud('nej'); if(d.las === 'kop'){ if(kopTillat()){ P.h('erbjudande_visat', { kop: 'garderob', fran: 'garderob' }); oppna('butik', { markera: 'garderob', fran: 'garderob' }); } else toast(L(['Comes with the Show Wardrobe.', 'Följer med Tävlingsgarderoben.']), 'garderob'); } else toast(L(['Unlocks at {0} rosettes.', 'Låses upp vid {0} rosetter.'], d.n), 'rosett'); return; }
          ljud('klick'); if(del === 'hjalm') s.hjalm = f; else h.ut[del] = vald ? null : f; F.spara(); }); } }));
    ark(L(['Wardrobe · {0}', 'Garderob · {0}'], h.namn), 'garderob', rader, { huvud, hog: true });
  },
  // ---------- föl ----------
  fol(m){
    const s = S(), l = F.vuxna(), val = m.val || [];
    if(!F.byggKlar('folstall')){ ruta(L(['Foals', 'Föl']), 'fol', (x, y, w) => { stycke(L(['Build the Foaling barn first (level {0}).', 'Bygg Fölstallet först (nivå {0}).'], D.BYGG.folstall.niva + 1), x, y + 12, w, { storlek: 15 }); knapp('folBygg', x, y + 70, w, 44, L(['Build', 'Bygg']), () => oppna('bygg', { id: 'folstall' }), { farg: 'gul', ikon: 'bygg' }); }, 200); return; }
    const pagar = s.hastar.some((h) => h.fol);
    const rader = l.map((h) => R(78, (x, y, w) => { const v = val.includes(h.id);
      rad(x, y, w, 78, G.portratt({ ras: h.ras, pals: h.pals }), h.namn, `${L(D.RASER[h.ras].namn)} · ${L(D.PALS[h.pals].namn)}`, v ? '✓' : L(['Pick', 'Välj']), () => { ljud('klick'); m.val = v ? val.filter((q) => q !== h.id) : [...val.slice(-1), h.id]; }, { id: 'folVal_' + h.id, farg: v ? 'gul' : 'vit', markerad: v }); }));
    ark(L(['Have a foal', 'Få ett föl']), 'fol', rader, { huvud: (x, y, w) => { const hh0 = stycke(pagar ? L(['A foal is already growing up in the paddock.', 'Ett föl växer redan upp i hagen.']) : L(['Pick two horses. The foal grows up in {0} and is born with a coat colour from the parents – or a brand new one!', 'Välj två hästar. Fölet växer upp på {0} och föds med en pälsfärg från föräldrarna – eller en helt ny!'], tid(D.folTim(s.tot.fol) * 3600)), x, y + 16, w, { storlek: 13, farg: FARG.gra }) + 4;
      const h2 = pagar ? 0 : stycke(L(['Rare colours need the right parents: see the coat book.', 'Sällsynta färger kräver rätt föräldrar: se pälsboken.']), x, y + 16 + hh0, w, { storlek: 13, farg: FARG.gron }); return hh0 + h2 + 16; },
      fot: (x, y, w) => knapp('folStart', x, y + 4, w, 48, L(['Have a foal · {0}', 'Få ett föl · {0}'], tal(D.FOL.pris)), () => {
        if(pagar || val.length < 2){ ljud('nej'); toast(pagar ? L(['Wait until the foal has grown.', 'Vänta tills fölet har vuxit upp.']) : L(['Pick two horses.', 'Välj två hästar.']), 'fol'); return; }
        if(!F.betala(D.FOL.pris, 'fol', L(['A foal', 'Ett föl']))) return; const [a, b] = val.map(F.hast), pals = F.folPals(a, b), ras = Math.random() < 0.5 ? a.ras : b.ras;
        const ny = !s.pals[pals], h = F.nyHast({ ras, pals, fol: true, vuxen: Date.now() + D.folTim(s.tot.fol) * 3600e3, foraldrar: [a.id, b.id], stats: [0, 1, 2].map((i) => Math.round((a.stats[i] + b.stats[i]) / 2 + 4)) });
        s.tot.fol++; F.spara(); ljud('gnagg'); F.fest(); P.h('fol', { pals }); C.modal = null; oppna('namn', { id: h.id, ny: true, sedan: ['folFodd', { id: h.id, ny }] }); }, { farg: pagar || val.length < 2 ? 'gra' : 'gul', ikon: 'fol' }) });
  },
  // s1: döp hästen. ny = en ny häst eller ett nytt föl (rutan kan inte stängas utanför, «Behåll Sol» tar förslaget),
  // annars döps en häst om. sedan = [typ, o] för rutan som ska öppnas efteråt (fölrutan). Högst 12 tecken.
  namn(m){ const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    const f = namnFalt(); if(m.forslag == null) m.forslag = h.namn; faltSedd = true;
    const klar = (v) => { v = rensaNamn(v); f.blur(); if(v) h.namn = v; F.spara(); P.h('hast_dopt', { byt: v && v !== m.forslag ? 1 : 0, fol: h.fol ? 1 : 0, ny: m.ny ? 1 : 0 });
      ljud(v ? 'gnagg' : 'klick'); C.modal = null; if(m.ny && !h.fol) toast(L(['{0} moved in!', '{0} har flyttat in!'], h.namn), 'hastar'); if(m.sedan) oppna(m.sedan[0], m.sedan[1]); };
    m.spara = () => klar(f.value);
    const titel = m.ny ? (h.fol ? L(['Name your foal', 'Döp ditt föl']) : L(['Name your new horse', 'Döp din nya häst'])) : L(['New name for {0}', 'Nytt namn på {0}'], m.forslag);
    ruta(titel, 'penna', (x, y, w) => { const g = C.g;
      bild(G.portratt({ ras: h.ras, pals: h.pals, fol: !!h.fol }), x, y + 2);
      stycke(L(['Type a name, at most 12 letters.', 'Skriv ett namn, högst 12 tecken.']), x + 60, y + 20, w - 60, { storlek: 13, farg: FARG.gra });
      // fältet: gräddvitt med brun kant, texten i pixeltypsnittet och en blinkande markör
      const fx = x, fy = y + 62, fw = Math.round(w / 2) * 2, fh = 48, v = f.value, fokus = document.activeElement === f;
      g.fillStyle = '#9c7a48'; g.fillRect(fx, fy, fw, fh); g.fillStyle = fokus ? '#fff8ec' : '#f2e0b8'; g.fillRect(fx + 2, fy + 2, fw - 4, fh - 4); g.fillStyle = '#c8a468'; g.fillRect(fx + 2, fy + 2, fw - 4, 2);
      const tw = text(v || m.forslag, fx + 14, fy + 31, { storlek: 20, farg: v ? FARG.text : '#c8a468', max: fw - 60 });
      if(fokus && Math.floor(C.t * 2) % 2 === 0){ g.fillStyle = FARG.text; g.fillRect(Math.round((fx + 16 + (v ? tw : 0)) / 2) * 2, fy + 12, 2, 24); }
      ikon('penna', fx + fw - 42, fy + 8);
      f.style.display = 'block'; f.style.left = fx + 'px'; f.style.top = fy + 'px'; f.style.width = fw + 'px'; f.style.height = fh + 'px';
      kn('namnFalt', fx, fy, fw, fh, () => { try { f.focus({ preventScroll: true }); } catch { /* ok */ } });
      knapp('namnOk', x, y + 124, w, 46, L(['Save', 'Spara']), () => m.spara(), { farg: 'gul', ikon: 'ok' });
      knapp('namnHoppa', x, y + 178, w, 40, L(['Keep {0}', 'Behåll {0}'], m.forslag), () => klar(''), { farg: 'vit', storlek: 14 }); }, 296, { las: !!m.ny }); },
  // s5: utritten är klar: äpplen och hästskor, vad de gav, och rid igen eller hem
  // s8: dressyrens resultat: procenten räknas upp, placeringen med rosett, pengarna och lydnaden
  dressyrKlar(m){ const h = F.hast(m.hast); if(!h){ C.modal = null; return; }
    ruta(L(['Dressage done!', 'Dressyren klar!']), 'dressyr', (x, y, w) => { const dt = C.t - (m.t0 || C.t), k = Math.min(1, dt / 1.2);
      bildFot(G.hast({ ras: h.ras, pals: h.pals, anim: m.plac ? 'happy' : 'idle', fi: Math.floor(C.t * 5) % 4, flator: hex(h.ut.flator) }), x + 50, y + 74);
      text(`${(m.pct * k).toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`, x + w - 8, y + 50, { just: 'right', storlek: 30 });
      text(L(['from the judges', 'av domarna']), x + w - 8, y + 72, { just: 'right', storlek: 13, farg: FARG.gra });
      if(dt > 1.2){ if(m.rosett){ bild(G.rosett(m.rosett), x + 4, y + 92); if(!m.fest){ m.fest = true; F.fest(C.W / 2, y + 100); } }
        text(m.plac ? L(['Place {0}!', 'Plats {0}!'], m.plac) : L(['No placing this time', 'Ingen placering den här gången']), x + (m.rosett ? 40 : 4), y + 116, { storlek: 17, max: w - 44, farg: m.plac ? FARG.mork : FARG.gra }); }
      const r = m.res; text(L(['Perfect {0} · Good {1} · Miss {2}', 'Perfekt {0} · Bra {1} · Miss {2}'], r.perfekt, r.bra, r.miss), x + 4, y + 158, { storlek: 13, farg: FARG.gra, max: w - 8 });
      ikon('lydnad', x + 4, y + 168); text(L(['Obedience +{0}', 'Lydnad +{0}'], m.lydnad), x + 42, y + 190, { storlek: 14, farg: FARG.gron, max: w - 46 });
      if(!m.flugit && dt > 1.3){ m.flugit = true; flygTill(m, x + w / 2, y + 100, x + w / 2 - 34, y + 222, m.rosett ? 6 : 3); }
      raknare(m, x + w / 2 - 50, y + 206);
      const igen = !F.kanRida(h);
      knapp('dressyrIgen', x, y + 258, w, 48, igen ? L(['Ride again', 'Rid igen']) : L(['Back to {0}', 'Tillbaka till {0}'], h.namn), () => { if(igen){ C.modal = null; if(!F.forsokDressyr(h.id, m.klass)){ F.tillbakaFranLopp(); } } else { F.tillbakaFranLopp(); F.oppnaBox(h.id); } }, { farg: 'gron', ikon: igen ? 'dressyr' : 'ho' });
      knapp('dressyrHem', x, y + 314, w, 40, L(['Back to the farm', 'Tillbaka till gården']), () => F.tillbakaFranLopp(), { farg: 'vit', storlek: 14 }); }, 430, { las: true }); },
  // s7: spökritten klar: min tid mot spökets, personbästa, bonusen för att slå en kompis och pengarna
  spokeKlar(m){ const h = F.hast(m.hast); if(!h){ C.modal = null; return; }
    const titel = m.slog ? L(['You beat the ghost!', 'Du slog spöket!']) : m.spoke ? L(['The ghost won', 'Spöket vann']) : L(['Ghost ride done!', 'Spökritten klar!']);
    ruta(titel, 'spoke', (x, y, w) => { const dt = C.t - (m.t0 || C.t), tx = x + 108;
      bildFot(G.hast({ ras: h.ras, pals: h.pals, anim: m.slog || m.nyBast ? 'happy' : 'idle', fi: Math.floor(C.t * 5) % 4, flator: hex(h.ut.flator) }), x + 50, y + 74);
      text(h.namn, tx, y + 22, { storlek: 13, farg: FARG.gra, max: w - 210 }); text(spokeTid(m.egen), x + w - 4, y + 22, { just: 'right', storlek: 17, farg: m.slog ? FARG.gron : FARG.text });
      if(m.spoke){ text(m.spoke.namn, tx, y + 52, { storlek: 13, farg: FARG.gra, max: w - 210 }); text(spokeTid(m.spoke), x + w - 4, y + 52, { just: 'right', storlek: 17, farg: FARG.gra }); }
      const r1 = m.nyBast ? (m.fore ? L(['New personal best!', 'Nytt personbästa!']) : L(['Your first time on this course!', 'Din första tid på banan!'])) : L(['Your best: {0}', 'Ditt bästa: {0}'], spokeTid(m.fore));
      text(r1, x + 4, y + 104, { storlek: 16, farg: m.nyBast ? FARG.gron : FARG.text, max: w - 8 });
      stycke(m.nyBast ? L(['Your friends now ride against this ghost.', 'Dina kompisar rider nu mot det här spöket.']) : L(['Beat your best time and your ghost gets faster.', 'Slå din bästa tid så blir ditt spöke snabbare.']), x + 4, y + 124, w - 8, { storlek: 13, farg: FARG.gra });
      if(m.bonus){ ikon('spoke', x + 4, y + 148); text(L(['+{0} for beating {1}', '+{0} för att du slog {1}'], m.bonus, m.spoke.namn), x + 42, y + 170, { storlek: 14, max: w - 46 }); }
      if(!m.flugit && dt > 0.6){ m.flugit = true; flygTill(m, x + w / 2, y + 100, x + w / 2 - 34, y + 212, m.slog ? 6 : 3); }
      raknare(m, x + w / 2 - 50, y + 196);
      const igen = !F.kanRida(h);
      knapp('spokeIgen', x, y + 250, w, 48, igen ? L(['Ride again', 'Rid igen']) : L(['Back to {0}', 'Tillbaka till {0}'], h.namn), () => { if(igen){ C.modal = null; if(!F.forsokSpoke(m.bana, m.spoke?.kod)) F.tillbakaFranLopp(); } else { F.tillbakaFranLopp(); F.oppnaBox(h.id); } }, { farg: 'gron', ikon: igen ? 'spoke' : 'ho' });
      knapp('spokeKompisar', x, y + 306, w, 40, L(['Back to your friends', 'Tillbaka till kompisarna']), () => { F.tillbakaFranLopp(); oppna('kompisar'); }, { farg: 'vit', storlek: 14 }); }, 420, { las: true }); },
  utrittKlar(m){ const h = F.hast(m.hast); if(!h){ C.modal = null; return; }
    ruta(L(['Trail ride done!', 'Utritten klar!']), 'utritt', (x, y, w) => { const dt = C.t - (m.t0 || C.t);
      bildFot(G.hast({ ras: h.ras, pals: h.pals, anim: 'happy', fi: Math.floor(C.t * 5) % 4, flator: hex(h.ut.flator) }), x + w / 2, y + 74);
      const c1 = x + w / 2 - 80, c2 = x + w / 2 + 40;
      bild(G.apple(), c1, y + 92); text(`× ${dt > 0.3 ? m.apple : 0}`, c1 + 26, y + 112, { storlek: 18 });
      bild(G.sko(), c2, y + 94); text(`× ${dt > 0.6 ? m.sko : 0}`, c2 + 26, y + 112, { storlek: 18 });
      if(dt > 0.3 && !m.lj1){ m.lj1 = true; ljud('mums'); } if(dt > 0.6 && !m.lj2){ m.lj2 = true; ljud('pling'); }
      ikon('mynt', x + 4, y + 130); text(L(['+{0} coins for the horseshoes', '+{0} mynt för hästskorna'], m.mynt), x + 42, y + 152, { storlek: 14, max: w - 46 });
      ikon('hjarta', x + 4, y + 168); text(m.apple ? L(['The apples made {0} happy.', 'Äpplena gjorde {0} glad.'], h.namn) : L(['Next time: pick apples for {0}.', 'Nästa gång: plocka äpplen åt {0}.'], h.namn), x + 42, y + 190, { storlek: 14, max: w - 46 });
      const igen = !F.kanRida(h);
      knapp('utrittIgen', x, y + 214, w, 48, igen ? L(['Ride out again', 'Rid ut igen']) : L(['Back to {0}', 'Tillbaka till {0}'], h.namn), () => { if(igen){ C.modal = null; F.forsokLopp('utritt', h.id); } else { F.tillbakaFranLopp(); F.oppnaBox(h.id); } }, { farg: 'gron', ikon: igen ? 'utritt' : 'ho' });
      knapp('utrittHem', x, y + 270, w, 40, L(['Back to the farm', 'Tillbaka till gården']), () => F.tillbakaFranLopp(), { farg: 'vit', storlek: 14 }); }, 384, { las: true }); },
  // s4: ridskolan: kassan (hämta), hur lektionerna tjänar, och vilken häst som är lärarhäst
  ridskola(m){ const s = S(), rader = [], lh = F.larare(), l = F.vuxna().filter((h) => h.box >= 0), W = W0();
    rader.push(R(150, (x, y, w) => { const n = F.lektionKassa(), tim = F.lektionTimmar(), full = tim >= D.LEKTION.maxTim;
      ikon('mynt', x + 2, y + 10); text(tal(n), x + 42, y + 34, { storlek: 24 });
      text(full ? L(['The till is full!', 'Kassan är full!']) : L(['Full in {0}', 'Full om {0}'], tid((D.LEKTION.maxTim - tim) * 3600)), x + w, y + 32, { just: 'right', storlek: 13, farg: full ? FARG.rod : FARG.gra, max: w - 130 });
      matare(x, y + 52, w, 10, tim / D.LEKTION.maxTim, 'gul');
      knapp('lektionHamta', x, y + 76, w, 48, n > 0 ? L(['Collect {0}', 'Hämta {0}'], tal(n)) : L(['The till is empty', 'Kassan är tom']), (xx, yy) => { F.hamtaLektion(xx ?? x + w / 2, yy ?? y + 100); }, { farg: n > 0 ? 'gul' : 'gra', ikon: 'mynt' }); }));
    const info = L(['Every happy horse earns {0} coins an hour on lessons. The teacher horse earns double and gets hearts when you collect.', 'Varje glad häst tjänar {0} mynt i timmen på lektioner. Lärarhästen tjänar dubbelt och får hjärtan när du hämtar.'], Math.floor(D.LEKTION.perTim * F.gardBonus()));
    const ir = radbryt(info, W - 8, 13);
    rader.push(R(ir.length * 17 + 44, (x, y, w) => { ir.forEach((t, i) => text(t, x + 4, y + 16 + i * 17, { storlek: 13, farg: FARG.gra })); text(L(['Teacher horse', 'Lärarhäst']), x + 4, y + ir.length * 17 + 36, { storlek: 16, farg: FARG.gron }); }));
    for(const h of l){ const p = G.portratt({ ras: h.ras, pals: h.pals, flator: hex(h.ut.flator) }), vald = h === lh, glad = h.behov.glad >= 50;
      const under = glad ? L(['Happy – ready to teach', 'Glad – redo att undervisa']) : L(['Needs care to teach', 'Behöver skötas för att undervisa']);
      const kt = vald ? L(['Teacher', 'Lärare']) : L(['Choose', 'Välj']), H = 66 + radExtra(W, p, h.namn, under, kt, {});
      rader.push(R(H, (x, y, w) => rad(x, y, w, H, p, h.namn, under, kt, () => { if(vald) return; s.lektion.larare = h.id; ljud('klick'); F.spara(); }, { id: 'larare_' + h.id, markerad: vald, farg: vald ? 'gron' : 'brun', underFarg: glad ? FARG.gron : FARG.rod }))); }
    ark(L(['Riding school', 'Ridskolan']), 'lektion', rader); },
  // s3: bandet till hästen: vad de fem nivåerna ger, var hästen är och hur många hjärtan som fattas till nästa
  band(m){ const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    const n = F.bandNiva(h), W = Math.min(C.W - 28, 362) - 32, g = D.BAND.grans;
    const nivaer = [L(['You are getting to know each other.', 'Ni lär känna varandra.']), L(['{0} comes up and greets you.', '{0} kommer fram och hälsar på dig.'], h.namn),
      L(['{0} learns to rear on command.', '{0} lär sig att stegra på kommando.'], h.namn), L(['{0} learns to bow.', '{0} lär sig att buga.'], h.namn),
      L(['A bigger jump window in every jump (+8 %).', 'Större hoppfönster i varje hopp (+8 %).'])];
    const intro = radbryt(L(['Care for {0}, give carrots and ride to fill the hearts.', 'Sköt om {0}, ge morötter och rid för att fylla hjärtana.'], h.namn), W, 14);
    const rad = nivaer.map((t) => radbryt(t, W - 44, 13)), hRad = rad.map((r) => 22 + r.length * 16);
    const H = 58 + intro.length * 18 + 10 + hRad.reduce((a, b) => a + b, 0) + 64 + 60;
    ruta(L(['Bond with {0}', 'Bandet till {0}'], h.namn), 'hjarta', (x, y, w) => {
      intro.forEach((t, i) => text(t, x, y + 16 + i * 18, { storlek: 14 }));
      let yy = y + intro.length * 18 + 14;
      rad.forEach((r, i) => { const nu = i + 1 === n, har = i < n;
        if(nu){ C.g.fillStyle = 'rgba(127,174,78,0.3)'; C.g.fillRect(x - 4, yy - 2, w + 8, hRad[i]); }
        for(let k = 0; k <= i; k++) bild(G.hjartaLiten(!har), x + (k % 3) * 12, yy + 2 + Math.floor(k / 3) * 12);
        text(L(['Level {0}', 'Nivå {0}'], i + 1), x + 44, yy + 14, { storlek: 13, farg: har ? FARG.gron : FARG.gra });
        r.forEach((t, j) => text(t, x + 44, yy + 30 + j * 16, { storlek: 13, farg: har ? FARG.text : FARG.gra }));
        yy += hRad[i]; });
      const nasta = g[n], kvar = nasta != null ? nasta - (h.hjartan | 0) : 0;
      text(nasta != null ? L(['{0} more hearts to level {1}', '{0} hjärtan till nivå {1}'], kvar, n + 1) : L(['The highest level!', 'Högsta nivån!']), x, yy + 20, { storlek: 13, farg: FARG.gra, max: w });
      matare(x, yy + 30, w, 10, nasta != null ? ((h.hjartan | 0) - g[n - 1]) / (nasta - g[n - 1]) : 1, 'rod');
      knapp('bandOk', x, yy + 54, w, 44, L(['OK', 'Okej']), () => stang(), { farg: 'gron' }); }, H); },
  folFodd(m){ const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    ruta(L(['A foal is born!', 'Ett föl är fött!']), 'fol', (x, y, w) => { bildFot(G.hast({ ras: h.ras, pals: h.pals, fol: true, anim: 'trot', fi: Math.floor(C.t * 6) % 4 }), x + w / 2, y + 90);
      text(`${h.namn} · ${L(D.PALS[h.pals].namn)}`, x + w / 2, y + 120, { just: 'center', storlek: 17 });
      if(m.ny) text(L(['New colour in the coat book!', 'Ny färg i pälsboken!']), x + w / 2, y + 144, { just: 'center', storlek: 14, farg: FARG.gron });
      stycke(L(['{0} grows up in the paddock. You can ride her in {1}.', '{0} växer upp i hagen. Du kan rida henne om {1}.'], h.namn, tid((h.vuxen - Date.now()) / 1000)), x, y + 168, w, { storlek: 13, farg: FARG.gra });
      knapp('folFoddOk', x, y + 218, w, 46, L(['Lovely!', 'Underbart!']), () => stang(), { farg: 'gron' }); }, 340); },
  folInfo(m){ const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    ruta(h.namn, 'fol', (x, y, w) => { bildFot(G.hast({ ras: h.ras, pals: h.pals, fol: true, anim: 'trot', fi: Math.floor(C.t * 6) % 4 }), x + w / 2, y + 80);
      stycke(L(['{0} is growing up. Ready to ride in {1}.', '{0} växer. Redo att ridas om {1}.'], h.namn, tid((h.vuxen - Date.now()) / 1000)), x, y + 104, w, { storlek: 14 });
      knapp('folInfoOk', x, y + 150, w, 44, L(['OK', 'Okej']), () => stang(), { farg: 'gron' }); }, 270); },
  // a10: fölet växer upp framför ögonen: glitter runt fölet, en ljus blixt, och sedan står den vuxna hästen där och skuttar.
  // Därefter visar rutan pälsfärgen (porträtt och namn) och hur många färger pälsboken har.
  folVuxen(m){ const h = F.hast(m.id); if(!h){ C.modal = null; return; }
    const dt = C.t - (m.t0 ?? C.t), VAXT = 1.2, vuxen = dt >= VAXT;
    if(vuxen && !m.lj1){ m.lj1 = true; ljud('niva'); } if(dt >= VAXT + 0.5 && !m.lj2){ m.lj2 = true; ljud('gnagg'); }
    ruta(L(['{0} has grown up!', '{0} har vuxit upp!'], h.namn), 'fol', (x, y, w) => {
      const g = C.g, cx = Math.round((x + w / 2) / 2) * 2, fy = y + 104;
      g.fillStyle = 'rgba(127,174,78,0.35)'; g.fillRect(x, y + 4, w, 106);
      if(vuxen) bildFot(G.hast({ ras: h.ras, pals: h.pals, anim: dt < VAXT + 1.4 ? 'happy' : 'idle', fi: Math.floor(C.t * 6) % 4 }), cx, fy);
      else bildFot(G.hast({ ras: h.ras, pals: h.pals, fol: true, anim: 'trot', fi: Math.floor(C.t * 6) % 4 }), cx, fy);
      // glittret: 2×2- och 4×4-block i hela spelpixlar som virvlar upp runt hästen, och några stjärnkors
      const GL = ['#fff0a0', '#f6d050', '#fff8ec', '#d8a030'], n = vuxen ? Math.max(0, Math.round(36 * (1 - (dt - VAXT) / 1.6))) : Math.round(12 + 24 * dt / VAXT);
      for(let i = 0; i < n; i++){ const a = i * 2.39 + dt * (1.6 + (i % 3) * 0.5), r = 22 + (i * 13) % 34 + (vuxen ? (dt - VAXT) * 30 : 0), yy = fy - 34 - ((i * 7 + dt * 40) % 70) + 20;
        const px = Math.round((cx + Math.cos(a) * r) / 2) * 2, py = Math.round((yy + Math.sin(a) * 6) / 2) * 2, s = i % 4 === 0 ? 4 : 2;
        g.fillStyle = GL[i % 4]; g.fillRect(px, py, s, s); }
      for(let i = 0; i < 6; i++){ const k = Math.floor(C.t * 8 + i) % 4, a = i * 1.7 + dt; if(!vuxen || dt < VAXT + 1.2) bild(G.glans(k), cx - 7 + Math.round(Math.cos(a) * 40 / 2) * 2, fy - 50 + Math.round(Math.sin(a * 1.3) * 26 / 2) * 2); }
      // blixten när fölet blir vuxet: en platt gräddvit yta som tonas bort
      const bl = dt < VAXT ? Math.max(0, (dt - VAXT + 0.25) / 0.25) : Math.max(0, 1 - (dt - VAXT) / 0.35);
      if(bl > 0){ g.fillStyle = `rgba(255,248,236,${(0.9 * bl).toFixed(3)})`; g.fillRect(x, y + 4, w, 106); }
      if(vuxen){ g.globalAlpha = Math.min(1, (dt - VAXT) / 0.3);   // färgen visas först när hästen är vuxen
        bild(G.portratt({ ras: h.ras, pals: h.pals }), x, y + 116);
        text(L(['Coat colour: {0}', 'Pälsfärg: {0}'], L(D.PALS[h.pals].namn)), x + 58, y + 136, { storlek: 16, max: w - 60 });
        text(L(['{0} colours in the coat book', '{0} färger i pälsboken'], `${D.PALSBOK.filter((p) => S().pals[p]).length}/${D.PALSBOK.length}`), x + 58, y + 156, { storlek: 13, farg: FARG.gron, max: w - 60 });
        g.globalAlpha = 1; }
      const sh = stycke(h.box >= 0 ? L(['{0} has moved into a stall and can be ridden today!', '{0} har flyttat in i en box och kan ridas idag!'], h.namn) : L(['{0} needs a free stall. Build one!', '{0} behöver en ledig box. Bygg en!'], h.namn), x, y + 186, w, { storlek: 14 }), ky = y + 186 + Math.max(40, sh) + 6;   // texten kan ta tre rader på vissa språk
      knapp('folVuxenOk', x, ky, w, 46, h.box >= 0 ? L(['Ride {0}', 'Rid {0}'], h.namn) : L(['Build a stall', 'Bygg en box']), () => { if(h.box >= 0){ C.modal = null; F.oppnaBox(h.id); } else oppna('nyBox'); }, { farg: 'gul' });
      knapp('folVuxenPals', x, ky + 54, w, 40, L(['Coat book', 'Pälsbok']), () => { ljud('oppna'); oppna('palsbok'); }, { farg: 'vit', storlek: 14, ikon: 'pals' }); }, 416); },
  // ---------- Saga i hagen (köpet visas där bristen syns) ----------
  saga(){
    const har = S().kop.saga || S().kop.mastargard;
    ruta(L(['Saga the Fjord Horse', 'Fjordhästen Saga']), 'kop_saga', (x, y, w) => {
      C.g.fillStyle = 'rgba(127,174,78,0.35)'; C.g.fillRect(x, y + 4, w, 92); bildFot(G.hast({ ras: 'fjord', pals: 'saga', anim: 'graze', fi: Math.floor(C.t * 3) % 2 }), x + w / 2, y + 88);
      stycke(L(['Saga grazes behind the fence. She is a unique silver dun fjord horse with a quicker take-off. Fjord horses in other colours can be bought with coins from level 2.', 'Saga betar bakom staketet. Hon är en unik fjordhäst i silverblack med snabbare hoppstart. Fjordhästar i andra färger kan köpas för mynt från nivå 2.']), x, y + 112, w, { storlek: 13, rad: 17 });
      if(har) return;
      if(kopTillat()) knapp('sagaKop', x, y + 206, w, 48, L(['Get Saga · {0}', 'Hämta Saga · {0}'], P.prisText('saga')), async () => { if(await kopa('saga', 'hagen') === 'ok') C.modal = null; }, { farg: 'gul', ikon: 'kop_saga' });
      else knapp('sagaOk', x, y + 206, w, 48, L(['Maybe later', 'Kanske senare']), () => stang(), { farg: 'vit' }); }, 330);
  },
  // ---------- butiken (K24) ----------
  butik(m){
    const s = S(), rader = [];
    const ordning = F.startpaketAktivt() ? ['ryttarpaket', ...D.KOPORDNING.filter((k) => k !== 'ryttarpaket')] : D.KOPORDNING.filter((k) => k !== 'ryttarpaket' || s.kop.ryttarpaket);
    for(const k of ordning){ const d = D.KOP[k], ager = d.once && s.kop[k];
      const rh = Math.max(76, (d.marke ? 60 : 46) + radbryt(L(d.text), C.W - 36 - 168, 12).length * 14);
      rader.push(R(rh, (x, y, w) => { C.g.fillStyle = m.markera === k ? 'rgba(246,208,80,0.35)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, rh - 4);
        ikon('kop_' + k, x + 6, y + 10); text(L(d.namn), x + 46, y + 26, { storlek: 16, max: w - 166 });
        if(d.marke){ const mt = L(d.marke), mw = bredd(mt, 12) + 12; C.g.fillStyle = FARG.rod; C.g.fillRect(x + 46, y + 32, mw, 18); text(mt, x + 52, y + 46, { storlek: 12, farg: FARG.ljus }); }
        stycke(L(d.text), x + 46, y + (d.marke ? 64 : 48), w - 166, { storlek: 12, farg: FARG.gra, rad: 14 });
        knapp('kop_' + k, x + w - 112, y + 14, 112, 44, ager ? '' : P.prisText(k), () => { if(ager){ ljud('nej'); return; } kopa(k, 'butik'); }, { farg: ager ? 'gra' : k === 'saga' ? 'gul' : 'gron', storlek: 15, ikon: ager ? 'ok' : null }); })); }
    ark(L(['Shop', 'Butik']), 'butik', rader, { hog: true, fotH: 92, fot: (x, y, w) => {
      knapp('aterstall', x, y + 2, w, 40, L(['Restore purchases', 'Återställ köp']), async () => { const n = await P.aterstall(); toast(typeof n === 'number' ? L(['{0} purchases restored', '{0} köp återställda'], n) : L(['Restore works in the iPhone app.', 'Återställning fungerar i iPhone-appen.']), 'aterstall'); }, { farg: 'vit', storlek: 14 });
      stycke(L(['One-time purchases. Shows are won with training, never with purchases.', 'Engångsköp. Tävlingar vinns med träning, aldrig med köp.']), x + w / 2, y + 58, w, { just: 'center', storlek: 11, farg: FARG.gra, rad: 13 }); } });
  },
  // ---------- K22: för lite mynt ----------
  // u5/m13/p3: kort rubrik, vad som fattas, det minsta paketet som räcker först och Mästargården som andra val när det fattas mycket
  brist(m){
    const s = S(), paket = [];
    if(m.erbj == null){ m.erbj = kopTillat() && F.erbjFritt(); if(m.erbj) F.erbjTa(); }
    const kop = m.erbj;
    if(kop){ if(m.saknas <= D.KOP.morotspase.mynt) paket.push('morotspase', 'hoskulle');
      else { paket.push('hoskulle'); if(m.saknas > D.KOP.hoskulle.mynt && !s.kop.mastargard) paket.push('mastargard'); } }
    const iw = Math.min(C.W - 28, 362) - 32;
    const text1 = m.namn ? L(['{0} costs {1}. You have {2} and need {3} more.', '{0} kostar {1}. Du har {2} och behöver {3} till.'], m.namn, tal(m.pris), tal(m.har), tal(m.saknas))
      : L(['You need {0} more coins. Training, shows and riding lessons all earn coins.', 'Det saknas {0} mynt. Träning, tävlingar och ridlektioner ger mynt.'], tal(m.saknas));
    const th = radbryt(text1, iw, 15).length * 19;
    if(paket.length && !m.visat){ m.visat = true; P.h('erbjudande_visat', { kop: paket[0], fran: 'brist' }); }
    const hh = 58 + th + 16 + paket.length * 54 + (paket.length ? 26 : 0) + 54 + 52;
    ruta(L(['Not enough coins', 'För lite mynt']), 'mynt', (x, y, w) => {
      let yy = y + 10 + stycke(text1, x, y + 10, w, { storlek: 15, rad: 19 }) + 4;
      for(const k of paket){ const d = D.KOP[k];
        knapp('brist_' + k, x, yy, w, 46, `${L(d.namn)} · ${tal(d.mynt)} · ${P.prisText(k)}`, async () => { if(await kopa(k, 'brist') === 'ok') C.modal = null; }, { farg: k === paket[0] ? 'gul' : 'vit', ikon: 'kop_' + k, storlek: 14 }); yy += 54; }
      if(paket.length){ text(L(['Or earn coins:', 'Eller tjäna mynt:']), x, yy + 16, { storlek: 13, farg: FARG.gra }); yy += 26; }
      const hw = Math.floor((w - 8) / 2);
      knapp('bristTavla', x, yy, hw, 46, L(['Show', 'Tävla']), () => { C.modal = null; oppna('tavla'); }, { farg: 'bla', ikon: 'tavla', storlek: 14 });
      knapp('bristTrana', x + hw + 8, yy, hw, 46, L(['Train', 'Träna']), () => { C.modal = null; F.valjTrana(); }, { farg: 'gron', ikon: 'trana', storlek: 14 });
      knapp('bristOk', x, yy + 54, w, 40, L(['OK', 'Okej']), () => stang(), { farg: 'vit', storlek: 14 }); }, hh);
  },
  // ---------- u6/m12/p2: morötterna är slut ----------
  morotSlut(m){
    const k = 'morotspase', d = D.KOP[k];
    if(!m.visat){ m.visat = true; F.erbjTa(); P.h('erbjudande_visat', { kop: k, fran: 'morot' }); }
    ruta(L(['No more carrots today', 'Slut på morötter i dag']), 'morot', (x, y, w) => {
      stycke(L(['Three new ones come tomorrow.', 'Tre nya kommer i morgon.']), x, y + 12, w, { storlek: 15 });
      knapp('morotKop', x, y + 44, w, 48, `${L(d.namn)} · +10 · ${P.prisText(k)}`, async () => { if(await kopa(k, 'morot') === 'ok') C.modal = null; }, { farg: 'gul', ikon: 'kop_morotspase', storlek: 14 });
      knapp('morotOk', x, y + 100, w, 40, L(['OK', 'Okej']), () => stang(), { farg: 'vit', storlek: 14 }); }, 214);
  },
  // ---------- startpaketet (K23) ----------
  erbjudande(m){
    const s = S(), k = 'ryttarpaket', d = D.KOP[k], kvar = (s.startpaket.visad + 72 * 3600e3 - Date.now()) / 1000;
    if(!m.visat){ m.visat = true; P.h('erbjudande_visat', { kop: k, fran: m.fran || 'ko' }); }   // p1: när rutan faktiskt syns
    ruta(L(d.namn), 'kop_ryttarpaket', (x, y, w) => { text(L(['Only for {0}', 'Bara i {0}'], tid(kvar)), x, y + 12, { storlek: 14, farg: FARG.rod });
      stycke(L(['Congratulations on your rosette! A thank-you pack for new riders:', 'Grattis till rosetten! Ett tackpaket för nya ryttare:']), x, y + 36, w, { storlek: 14 });
      stycke(L(d.text), x, y + 80, w, { storlek: 15, farg: FARG.gron });
      for(const [i, k] of ['mynt', 'schabrak_guld', 'box'].entries()) ikon(k, x + w * (i + 0.5) / 3 - 16, y + 134, 2);
      knapp('erbjudandeKop', x, y + 188, w, 48, P.prisText(k), async () => { if(await kopa(k, 'erbjudande') === 'ok') C.modal = null; }, { farg: 'gul' });
      knapp('erbjudandeNej', x, y + 244, w, 40, L(['Maybe later', 'Kanske senare']), () => stang(), { farg: 'vit', storlek: 13 }); }, 360);
  },
  // ---------- målen, nivåerna och rosettväggen ----------
  mal(){
    const s = S(), niva = D.NIVAER[s.niva], rader = [];
    rader.push(R(44, (x, y) => text(L(['Level {0} of 10: {1}', 'Nivå {0} av 10: {1}'], s.niva + 1, F.gardNamn()), x + 4, y + 30, { storlek: 17, farg: FARG.gron })));
    niva.mal.forEach((mm, i) => { const H = 66 + radExtra(W0(), 'ok', F.malText(mm), '1/1', null); rader.push(R(H, (x, y, w) => { const [a, b] = F.malVarde(mm), klar = a >= b;
      rad(x, y, w, H, klar ? 'ok' : 'stjarna', F.malText(mm), `${tal(Math.min(a, b))}/${tal(b)}`, null, null, { id: 'mal' + i, markerad: klar, mitt: H / 2 - 1 }); matare(x + 46, y + H - 12, w - 60, 8, a / b, klar ? 'gron' : 'gul'); })); });
    if(F.nivaKlar()) rader.push(R(64, (x, y, w) => knapp('nastaNiva', x, y + 8, w, 48, L(['Open level {0}!', 'Öppna nivå {0}!'], s.niva + 2), () => { C.modal = null; F.nastaNiva(); }, { farg: 'gul', ikon: 'stjarna' })));
    rader.push(R(90, (x, y, w) => { text(L(['Rosette wall', 'Rosettväggen']), x + 4, y + 26, { storlek: 16, farg: FARG.gron });
      const typer = F.rosettTyper(), n = typer.length; typer.forEach((t, i) => { bild(G.rosett(t), x + 10 + i * (w / n), y + 36); text('× ' + (s.rosetter[t] || 0), x + (n > 4 ? 38 : 44) + i * (w / n), y + 70, { storlek: n > 4 ? 13 : 15 }); }); }));
    rader.push(R(44, (x, y) => text(L(['From two stalls to the Master Ranch', 'Från två boxar till Mästargården']), x + 4, y + 32, { storlek: 16, farg: FARG.gron })));
    D.NIVAER.forEach((n, i) => rader.push(R(64, (x, y, w) => { const nu = i === s.niva, klar = i < s.niva, las = i > s.niva;
      C.g.fillStyle = nu ? 'rgba(246,208,80,0.3)' : 'rgba(156,122,72,0.12)'; C.g.fillRect(x, y + 2, w, 60);
      text(String(i + 1), x + 22, y + 40, { just: 'center', storlek: 22, farg: klar ? FARG.gron : las ? FARG.gra : FARG.rod });
      text(L(n.namn), x + 48, y + 26, { storlek: 16, max: w - 60, farg: las ? FARG.gra : FARG.text });
      const nya = [...D.BYGGORDNING.filter((b) => D.BYGG[b].niva === i).map((b) => L(D.BYGG[b].namn)), ...D.RASORDNING.filter((r) => D.RASER[r].niva === i && i > 0).map((r) => L(D.RASER[r].namn)), ...D.KLASSER.filter((k) => k.niva === i && i > 0).map((k) => L(k.namn))];
      text((klar ? L(['Done', 'Klar']) : nu ? L(['Now', 'Nu']) : L(['Locked', 'Låst'])) + (nya.length ? ' · ' + nya.join(', ') : ''), x + 48, y + 46, { storlek: 12, farg: FARG.gra, max: w - 60 }); })));
    ark(L(['Goals', 'Mål']), 'stjarna', rader, { hog: true });
  },
  nyNiva(){
    const s = S(), i = s.niva;
    const nya = [...D.BYGGORDNING.filter((b) => D.BYGG[b].niva === i).map((b) => ['bygg', L(D.BYGG[b].namn)]), ...D.RASORDNING.filter((r) => D.RASER[r].niva === i).map((r) => ['hastar', L(D.RASER[r].namn)]), ...D.KLASSER.filter((k) => k.niva === i).map((k) => ['tavla', L(k.namn)])];
    const tak = F.boxTak(); if(tak > [3, 4, 4, 5, 5, 6, 6, 7, 8, 8][i - 1]) nya.push(['box', L(['Stall {0}', 'Box {0}'], tak)]);
    // m9: under det nya visas de tre målen för nästa nivå, så att spelaren vet vad som väntar
    const iw = Math.min(C.W - 28, 362) - 32, mal = i < D.NIVAER.length - 1 ? D.NIVAER[i].mal || [] : [];
    const malR = mal.map((mm) => radbryt(F.malText(mm), iw - 26, 14)), nyaH = nya.length ? Math.ceil(Math.min(6, nya.length) / 2) * 40 + 12 : 60;
    const malH = mal.length ? 28 + malR.reduce((a, r) => a + r.length * 17 + 6, 0) : 0;
    ruta(L(['Level {0}!', 'Nivå {0}!'], i + 1), 'stjarna', (x, y, w) => { text(F.gardNamn(), x, y + 14, { storlek: 18, farg: FARG.gron, max: w });
      if(!nya.length) stycke(L(['You have built the finest ranch in the valley! Keep winning rosettes and fill the coat book.', 'Du har byggt den finaste gården i dalen! Fortsätt vinna rosetter och fyll pälsboken.']), x, y + 44, w, { storlek: 14, rad: 18 });
      else stycke(L(['New on the farm:', 'Nytt på gården:']), x, y + 44, w, { storlek: 14 });
      nya.slice(0, 6).forEach(([ik, t], j) => { ikon(ik, x + (j % 2) * (w / 2), y + 56 + Math.floor(j / 2) * 40); text(t, x + (j % 2) * (w / 2) + 38, y + 80 + Math.floor(j / 2) * 40, { storlek: 13, max: w / 2 - 40 }); });
      let yy = y + 56 + nyaH;
      if(mal.length){ text(L(['Goals for the next level:', 'Målen till nästa nivå:']), x, yy + 4, { storlek: 14, farg: FARG.gron, max: w }); yy += 20;
        malR.forEach((r) => { bild(G.mini('stjarna'), x + 2, yy - 1); r.forEach((t, k) => text(t, x + 26, yy + 14 + k * 17, { storlek: 14, max: w - 26 })); yy += r.length * 17 + 6; }); yy += 8; }
      knapp('nyNivaOk', x, yy, w, 46, L(['Let\'s go!', 'Kör!']), () => { C.modal = null; if(nya.some(([ik]) => ik === 'bygg')) oppna('bygg'); }, { farg: 'gul', ikon: 'bygg' }); }, 58 + 56 + nyaH + malH + 46 + 18);
  },
  // ---------- dagens gåva (utan straff för en missad dag) ----------
  gava(){
    const s = S(), klar = F.dagStr() !== s.gava.senast;
    const steg = klar ? (s.gava.senast ? ((s.gava.svit | 0) + 1) % 7 : 0) : s.gava.svit | 0;   // en missad dag kostar ingenting
    ruta(L(['Daily gift', 'Dagens gåva']), 'gava', (x, y, w) => {
      stycke(L(['A bigger gift every day you visit. Miss a day and the next gift waits for you.', 'En större gåva varje dag du är här. Missar du en dag väntar nästa gåva på dig.']), x, y + 8, w, { storlek: 13, farg: FARG.gra, rad: 16 });
      const kw = Math.floor((w - 18) / 4);
      D.GAVOR.forEach((gv, i) => { const cx = x + (i % 4) * (kw + 6), cy = y + 46 + Math.floor(i / 4) * 86, nu = i === steg, tagen = i < steg || (!klar && i === steg);
        C.g.fillStyle = nu && klar ? 'rgba(246,208,80,0.5)' : tagen ? 'rgba(138,126,120,0.2)' : 'rgba(156,122,72,0.15)'; C.g.fillRect(cx, cy, kw, 80);
        text(L(['Day {0}', 'Dag {0}'], i + 1), cx + kw / 2, cy + 16, { just: 'center', storlek: 12, farg: FARG.gra });
        ikon(i === 6 ? 'gava' : gv.morot ? 'morot' : 'mynt', cx + kw / 2 - 16, cy + 20); text('+' + tal(gv.mynt), cx + kw / 2, cy + 72, { just: 'center', storlek: 13 });
        if(tagen) ikon('ok', cx + kw - 30, cy + 2); });
      // K17: gåvan skakas och öppnas innan belöningen flyger
      knapp('gavaTa', x, y + 226, w, 48, klar ? L(['Collect', 'Hämta']) : L(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if(!klar){ ljud('nej'); return; }
        const gv = D.GAVOR[steg]; F.mynt(gv.mynt, 'gava'); P.h('gava_hamtad', { dag: steg + 1, mynt: gv.mynt }); if(gv.morot) s.morotExtra += 3; if(gv.farg){ const f = D.FARGORDNING.find((q) => !s.farger[q] && D.FARGER[q].las === 'rosett'); if(f) s.farger[f] = true; }
        s.gava = { senast: F.dagStr(), svit: steg }; F.spara(); ljud('gava'); F.fest(C.W / 2, y + 120);
        F.flyg(x + w / 2, y + 200, 'mynt', 0.1, 8); toast(L(['Gift collected!', 'Gåvan är hämtad!']), 'gava'); C.modal = null; }, { farg: klar ? 'gul' : 'gra', ikon: 'gava' }); }, 350);
  },
  // ---------- dagens uppdrag ----------
  uppdrag(){
    const s = S(), l = s.dag.uppdrag;
    const t = (u) => u.n === 1 ? (u.typ === 'skota' ? L(['Care for a horse once', 'Sköt om en häst en gång']) : u.typ === 'trana' ? L(['Train once', 'Träna en gång']) : L(['Ride 1 show', 'Rid 1 tävling']))
      : u.typ === 'skota' ? L(['Care for horses {0} times', 'Sköt om hästar {0} gånger'], u.n) : u.typ === 'trana' ? L(['Train {0} times', 'Träna {0} gånger'], u.n) : L(['Ride {0} shows', 'Rid {0} tävlingar'], u.n);
    ark(L(['Today\'s tasks', 'Dagens uppdrag']), 'uppdrag', l.map((u, i) => { const H = 84 + radExtra(W0(), 'borste', t(u), '0/0 · ' + L(['reward', 'belöning']) + ' ' + tal(u.mynt), L(['Collect', 'Hämta']), { knappIkon: 'mynt' }); return R(H, (x, y, w) => { const v = Math.min(u.n, F.uppdragVarde(u)), klar = v >= u.n;
      rad(x, y, w, H, u.typ === 'skota' ? 'borste' : u.typ, t(u), `${v}/${u.n} · ${L(['reward', 'belöning'])} ${tal(u.mynt)}`, u.tagen ? '✓' : klar ? L(['Collect', 'Hämta']) : null,
        () => { if(u.tagen || !klar) return; u.tagen = true; F.mynt(u.mynt); F.flyg(x + w - 40, y + 40, 'mynt', 0, 5); F.spara(); ljud('gava'); }, { id: 'uppdrag' + i, farg: 'gul', knappIkon: u.tagen ? null : 'mynt', knappAv: u.tagen, mitt: (H - 14) / 2 + 4 });
      matare(x + 46, y + H - 14, w - 160, 8, v / u.n, 'gron'); }); }), { huvud: (x, y, w) => { stycke(L(['New tasks every morning.', 'Nya uppdrag varje morgon.']), x, y + 14, w, { storlek: 13, farg: FARG.gra }); return 30; } });
  },
  // ---------- pälsboken ----------
  palsbok(){
    const s = S(), alla = D.PALSBOK, kol = 3, rader = [], antal = alla.filter((p) => s.pals[p]).length, klar = antal >= alla.length;
    for(let i = 0; i < alla.length; i += kol) rader.push(R(110, (x, y, w) => { const cw = (w - (kol - 1) * 8) / kol;
      for(let j = 0; j < kol && i + j < alla.length; j++){ const p = alla[i + j], har = s.pals[p], cx = x + j * (cw + 8);
        C.g.fillStyle = D.PALS[p].sall >= 2 ? 'rgba(246,208,80,0.25)' : 'rgba(156,122,72,0.13)'; C.g.fillRect(cx, y + 2, cw, 104);
        bild(G.portratt({ ras: 'ponny', pals: p, okand: !har }), cx + cw / 2 - 24, y + 8);
        text(har ? L(D.PALS[p].namn) : '???', cx + cw / 2, y + 76, { just: 'center', storlek: 13, max: cw - 6 });
        const n = D.PALS[p].sall + 1; for(let k = 0; k < n; k++) bild(G.mini('stjarna'), cx + cw / 2 - n * 9 + k * 18, y + 82);
        const par = D.BARA_FOL[p]; if(par && !har){ ikon('fol', cx + cw - 34, y + 4); kn('pals_' + p, cx, y + 2, cw, 104, () => { ljud('klick'); toast(L(['Only from a foal: {0} + {1}', 'Bara med föl: {0} + {1}'], L(D.PALS[par[0]].namn), L(D.PALS[par[1]].namn)), 'fol'); }); } } }));
    if(klar) rader.push(R(70, (x, y, w) => knapp('palsTa', x, y + 10, w, 48, s.palsbokTagen ? L(['Collected', 'Hämtad']) : L(['Collect 5 000 coins', 'Hämta 5 000 mynt']), () => { if(s.palsbokTagen) return; s.palsbokTagen = true; F.mynt(5000); F.fest(); F.flyg(C.W / 2, y, 'mynt', 0, 10); F.spara(); }, { farg: s.palsbokTagen ? 'gra' : 'gul', ikon: 'mynt' })));
    ark(L(['Coat book', 'Pälsboken']), 'pals', rader, { huvud: (x, y, w) => { text(L(['{0} of {1} colours', '{0} av {1} färger'], antal, alla.length), x, y + 16, { storlek: 15, farg: FARG.gron }); const h1 = stycke(L(['Foals are born with new colours. Fill the book for 5 000 coins!', 'Föl föds med nya färger. Fyll boken för 5 000 mynt!']), x, y + 36, w, { storlek: 12, farg: FARG.gra });
      const h2 = stycke(L(['Colours marked with a foal can only be born. Tap one to see which parents it needs.', 'Färger med ett föl-märke kan bara födas. Tryck på en för att se vilka föräldrar som behövs.']), x, y + 38 + h1, w, { storlek: 12, farg: FARG.gra }); return 34 + h1 + h2 + 4; } });
  },
  // ---------- kompisar ----------
  kompisar(m){
    const v = P.vanner, kod = v.kod(), lst = m.lista || v.cachad(), l = lst?.vanner || [], s = S(), rader = [];
    // s7: morötterna kompisarna gett de senaste dagarna (de blir extra morötter i boxen)
    const fick = [...new Set((lst?.moroter || []).map((q) => q.namn || q.kod))];
    if(fick.length){ const rub = L(['{0} gave you a carrot', '{0} gav dig en morot'], fick.join(', ')), ex = s.morotExtra | 0, under = ex === 1 ? L(['1 extra carrot to give in the stall', '1 extra morot att ge i boxen']) : ex ? L(['{0} extra carrots to give in the stall', '{0} extra morötter att ge i boxen'], ex) : L(['Say thanks with a carrot back!', 'Tacka med en morot tillbaka!']);
      const H = 64 + radExtra(W0(), 'morot', rub, under, null, {});
      rader.push(R(H, (x, y, w) => rad(x, y, w, H, 'morot', rub, under, null, null, { markerad: !!m.nyaMoroter }))); }
    // kompisarna: nivå, dagens tävlingar, om de rider nu, och en morot att ge (en per kompis och dag)
    for(const f of l){ const under = L(['Level {0}', 'Nivå {0}'], f.rang || 1) + (f.idag?.stjarnor ? ' · ' + L(['{0} shows today', '{0} tävlingar i dag'], f.idag.stjarnor) : '') + (f.inne ? ' · ' + L(['riding now', 'rider nu']) : '');
      const kt = !NYTT ? null : f.morot ? '✓' : L(['Give', 'Ge']), o = { id: 'morot_' + f.kod, knappIkon: f.morot ? null : 'morot', farg: 'gul' }, H = 64 + radExtra(W0(), 'kompisar', f.namn || f.kod, under, kt, o);
      rader.push(R(H, (x, y, w) => rad(x, y, w, H, f.inne ? 'hjarta' : 'kompisar', f.namn || f.kod, under, kt, () => {
        if(f.morot){ ljud('klick'); toast(L(['{0} has already had a carrot from you today.', '{0} har redan fått en morot av dig i dag.'], f.namn || f.kod), 'morot'); return; }
        if(!m.ger) { m.ger = true; F.geMorot(f).finally(() => { m.ger = false; }); } }, o))); }
    if(!l.length) rader.push(R(80, (x, y, w) => stycke(L(['No friends yet. Share your code and see who wins the most rosettes!', 'Inga kompisar än. Dela din kod och se vem som vinner flest rosetter!']), x, y + 20, w, { storlek: 14, farg: FARG.gra })));
    // s7: spökritten: en bana per klass som är öppen. Kompisens bästa ritt rider bredvid som ett spöke.
    const intro = L(['Ride the same course as your friends. Their best ride runs beside you as a ghost.', 'Rid samma bana som dina kompisar. Deras bästa ritt rider bredvid dig som ett spöke.']), hI = 58 + radbryt(intro, W0(), 13).length * 17;
    if(NYTT) rader.push(R(hI, (x, y, w) => { ikon('spoke', x, y + 8); text(L(['Ghost rides', 'Spökritt']), x + 42, y + 32, { storlek: 17 }); stycke(intro, x, y + 60, w, { storlek: 13, farg: FARG.gra }); }));
    if(NYTT) for(const k of D.KLASSER.filter((q) => q.niva <= s.niva)){ const alla = F.spokenPa(k.id), b = alla[0], egen = s.spoke?.[k.id];
      const rub = F.spokeNamn(k.id) + ' · ' + L(['{0} jumps', '{0} hinder'], k.hinder);
      const under = (b ? L(['Best: {0} {1}', 'Bäst: {0} {1}'], b.namn, spokeTid(b)) : L(['No friend has ridden it yet', 'Ingen kompis har ridit den än'])) + ' · ' + (egen ? L(['You: {0}', 'Du: {0}'], spokeTid(egen)) : L(['You: not ridden yet', 'Du: inte riden än']));
      const kt = L(['Ride', 'Rid']), o = { id: 'spoke_' + k.id, farg: 'gron' }, H = 64 + radExtra(W0(), 'spoke', rub, under, kt, o);
      rader.push(R(H, (x, y, w) => rad(x, y, w, H, 'spoke', rub, under, kt, () => { C.modal = null; F.forsokSpoke(k.id, b?.kod); }, o))); }
    // integritetssidan: «Reset my friend code» raderar allt på servern och ger en ny kod
    rader.push(R(60, (x, y, w) => knapp('vanNollstall', x, y + 12, w, 40, m.nollFraga ? L(['Tap again to erase your friends and code', 'Tryck igen för att radera kompisar och kod']) : L(['Reset my friend code', 'Nollställ min kompiskod']), async () => {
      if(!m.nollFraga){ m.nollFraga = true; ljud('klick'); return; }
      m.nollFraga = false; const r = await v.nollstall(); m.lista = { vanner: [] };
      toast(r?.ok ? L(['New friend code: {0}', 'Ny kompiskod: {0}'], r.kod || '…') : L(['No connection. Try again later.', 'Ingen anslutning. Försök igen senare.']), 'kompisar'); }, { farg: m.nollFraga ? 'rod' : 'vit', storlek: 13 })));
    ark(L(['Friends', 'Kompisar']), 'kompisar', rader, { huvud: (x, y, w) => {
      text(L(['My code', 'Min kod']), x, y + 18, { storlek: 13, farg: FARG.gra }); text(kod ? kod.replace(/(\d{3})(\d{3})/, '$1 $2') : '…', x, y + 46, { storlek: 26 });
      knapp('vanDela', x + w - 132, y + 4, 132, 44, L(['Invite', 'Bjud in']), () => { const t = L(['Ride with me in Horse Stable: Pixel Ranch! My friend code: {0}', 'Rid med mig i Horse Stable: Pixel Ranch! Min kompiskod: {0}'], kod || ''); window.flerspel8 ? window.flerspel8.dela({ id: APP_STORE_ID, titel: 'Horse Stable: Pixel Ranch', text: t }) : P.dela(); }, { farg: 'gul', ikon: 'dela', storlek: 14 });
      knapp('vanLagg', x, y + 58, w, 44, L(['Add a friend\'s code', 'Lägg till en kompis kod']), async () => { const k = window.prompt(L(['Enter your friend\'s six-digit code', 'Skriv kompisens sexsiffriga kod']) || ''); if(!k) return; const r = await v.laggTill(v.kodUrLank(k) || k); toast(r?.ok ? L(['Friend added!', 'Kompisen är tillagd!']) : L(['Could not add the code.', 'Koden gick inte att lägga till.']), 'kompisar'); if(r?.ok) m.lista = { vanner: r.vanner }; }, { farg: 'gron', ikon: 'plus', storlek: 14 });
      return 110; } });
    if(!kod) P.vanner.reg({}).catch(() => {});
  },
  // ---------- menyn: inställningar och länkar (K8) ----------
  meny(){
    const inst = installning(), rader = [];
    const r2 = (id, ik, rub, under, fn) => rader.push(R(58, (x, y, w) => rad(x, y, w, 58, ik, rub, under, null, fn, { id })));
    r2('menyMusik', 'musik', L(['Music', 'Musik']), inst.musik ? L(['On', 'På']) : L(['Off', 'Av']), () => { sattLjud('musik', !inst.musik); ljud('klick'); });
    r2('menyLjud', 'ljud', L(['Sounds', 'Ljud']), inst.effekter ? L(['On', 'På']) : L(['Off', 'Av']), () => { sattLjud('effekter', !inst.effekter); ljud('klick'); });
    r2('menyNotis', 'notis', L(['Notifications', 'Notiser']), P.notisPa() ? L(['On', 'På']) : L(['Off', 'Av']), () => { P.satNotis(!P.notisPa()); ljud('klick'); });
    r2('menySprak', 'sprak', L(['Language', 'Språk']), langName(LANG), () => { ljud('klick'); oppna('sprak'); });
    r2('menyGuide', 'guide', L(['Show the guide again', 'Visa guiden igen']), '', () => { ljud('klick'); F.guideStart(); });
    r2('menyMal', 'stjarna', L(['Goals and the 10 levels', 'Målen och de 10 nivåerna']), '', () => { ljud('klick'); oppna('mal'); });
    r2('menyKompisar', 'kompisar', L(['Friends', 'Kompisar']), '', () => { ljud('klick'); oppna('kompisar'); });
    r2('menyFler', 'fler', L(['More games from 8bitcat', 'Fler spel från 8bitcat']), '', () => { ljud('klick'); oppna('fler'); });
    r2('menyDela', 'dela', L(['Share the game', 'Dela spelet']), '', () => { ljud('klick'); P.dela(); });
    r2('menyBetyg', 'betyg', L(['Rate the game', 'Betygsätt spelet']), '', () => { ljud('klick'); P.betygKnapp(); });
    r2('menyAterstall', 'aterstall', L(['Restore purchases', 'Återställ köp']), '', async () => { const n = await P.aterstall(); toast(typeof n === 'number' ? L(['{0} purchases restored', '{0} köp återställda'], n) : L(['Restore works in the iPhone app.', 'Återställning fungerar i iPhone-appen.']), 'aterstall'); });
    r2('menyIntegritet', 'info', L(['Privacy', 'Integritet']), '', () => P.oppna(P.integritetUrl()));
    r2('menySupport', 'info', L(['Support', 'Support']), '', () => P.oppna(P.integritetUrl().replace('privacy', 'support')));
    rader.push(R(40, (x, y, w) => text(`Horse Stable: Pixel Ranch ${VERSION}`, x + w / 2, y + 26, { just: 'center', storlek: 12, farg: FARG.gra })));
    ark(L(['Menu', 'Meny']), 'meny', rader);
  },
  sprak(){ ark(L(['Language', 'Språk']), 'sprak', LANGS.map(([id, namn]) => R(52, (x, y, w) => rad(x, y, w, 52, null, namn, '', null, () => { ljud('klick'); F.spara(); setLang(id); }, { id: 'lang_' + id, markerad: id === LANG })))); },
  fler(){
    const l = P.flerSpel();
    ark(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'fler', l.map((a) => R(60, (x, y, w) => { const ik = P.flerIkon(a, 40); if(ik){ C.g.imageSmoothingEnabled = true; C.g.drawImage(ik, x + 4, y + 10, 40, 40); C.g.imageSmoothingEnabled = false; } else ikon('fler', x + 6, y + 14);
      rad(x + 42, y, w - 42, 60, null, a.namn, 'App Store', L(['Open', 'Öppna']), () => P.oppnaSpel(a), { id: 'fler_' + a.id, bakgrund: false }); })));
  },
  // ---------- K26: notisfrågan som en egen ruta med ett konkret löfte ----------
  notis(){
    const namn = S().hastar[0]?.namn || 'Kanel';
    ruta(L(['Shall I remind you?', 'Ska jag påminna dig?']), 'notis', (x, y, w) => { stycke(L(['{0} wants her hay every morning. Shall I tell you when she is hungry, when a foal has grown and when the Weekend Cup opens? Never at night.', '{0} vill ha sitt hö varje morgon. Ska jag säga till när hon är hungrig, när ett föl har vuxit upp och när Helgcupen öppnar? Aldrig på natten.'], namn), x, y + 10, w, { storlek: 14, rad: 18 });
      knapp('notisJa', x, y + 120, w, 48, L(['Yes, remind me', 'Ja, påminn mig']), () => { C.modal = null; P.fragaNotis(); }, { farg: 'gron', ikon: 'notis' });
      knapp('notisNej', x, y + 176, w, 40, L(['No thanks', 'Nej tack']), () => { C.modal = null; P.nejNotis(); }, { farg: 'vit', storlek: 13 }); }, 300, { las: true });
  },
};
void T; void radbryt;
