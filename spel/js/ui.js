// Gemensamt för spel.js och menyer.js: ritytan, tryckytorna, text och knappar i stallets eget formspråk
// (träskyltar, pergament, runda knappar med läpp). Allt mäts i CSS-px; grafiken ritas ×2 (1 bildpunkt = 2×2).
import * as G from './grafik.js';
import { L } from './i18n.js';

export const FARG = { text: '#3a2626', ljus: '#fff8ec', gron: '#4c8a36', gronLjus: '#a8d65a', rod: '#c23e3a', guld: '#f6d050', gra: '#8a7e78', mork: '#2a1c1e', bla: '#3d6cb8', tra: '#7c4a2a', papper: '#fff4dc' };
export const C = { g: null, W: 390, H: 844, st: 0, sb: 0, dpr: 1, S: null, T: null, KN: [], t: 0, modal: null, tryck: null, ljud: () => {}, toast: [], scen: 'gard', upptagna: [], toastRekt: [] };

// ---------- tryckytor ----------
// Varje bildruta registrerar det som går att trycka på, i ritordning. Ett tryck går till den översta som träffas.
// id används av guiden (vad som får tryckas) och av testerna (window.SPEL.kn()).
export function kn(id, x, y, w, h, fn, o = {}){ if(w < 44){ x -= (44 - w) / 2; w = 44; } if(h < 44){ y -= (44 - h) / 2; h = 44; }   // K1: minst 44×44 pt
  const k = { id, x, y, w, h, fn, ...o }; C.KN.push(k); return k; }
export function traff(x, y){ for(let i = C.KN.length - 1; i >= 0; i--){ const k = C.KN[i]; if(x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h) return k; } return null; }
export const nere = (id) => C.tryck && C.tryck.id === id;

// ---------- text ----------
export function font(storlek = 16){ return `${storlek}px Pix, monospace`; }
export function text(s, x, y, o = {}){
  const g = C.g; let st = o.storlek || 16; g.font = font(st); g.textAlign = o.just || 'left'; g.textBaseline = 'alphabetic';
  s = String(s);
  // för lång text: först mindre typsnitt (steg om 2, ner till 70 % och minst 12), sist «…»
  if(o.max){ const minst = Math.max(12, Math.round(st * 0.7)); while(st - 2 >= minst && g.measureText(s).width > o.max){ st -= 2; g.font = font(st); }
    while(s.length > 1 && g.measureText(s).width > o.max) s = s.slice(0, -2) + '…'; }
  if(o.skugga){ g.fillStyle = o.skugga; g.fillText(s, Math.round(x), Math.round(y) + 2); }
  g.fillStyle = o.farg || FARG.text; g.fillText(s, Math.round(x), Math.round(y));
  return g.measureText(s).width;
}
export function bredd(s, st = 16){ C.g.font = font(st); return C.g.measureText(String(s)).width; }
// K4: texten bryts på ord; ett tal med mellanslag («5 000») bryts aldrig isär
export function radbryt(s, max, st = 16){
  C.g.font = font(st); const ut = [];
  for(const stycke of String(s).split('\n')){ let rad = '';
    const ord = stycke.replace(/(\d) (\d{3})/g, '$1\u00a0$2').split(' ');
    for(const o of ord){ const t = rad ? rad + ' ' + o : o; if(C.g.measureText(t).width > max && rad){ ut.push(rad); rad = o; } else rad = t; }
    ut.push(rad); }
  return ut;
}
export function stycke(s, x, y, max, o = {}){ const st = o.storlek || 16, rh = o.rad || Math.round(st * 1.3); const r = radbryt(s, max, st); r.forEach((l, i) => text(l, x, y + i * rh, o)); return r.length * rh; }
// Text på högst två rader i en knapp eller etikett (K4: bryts i stället för att kapas)
export function tvaRader(s, x, y, max, o = {}){ const st = o.storlek || 14; const r = radbryt(s, max, st);
  if(r.length <= 1) return text(s, x, y, { ...o, max });
  const rh = Math.round(st * 1.1); text(r[0], x, y - rh / 2, { ...o, max }); text(r.slice(1).join(' '), x, y + rh / 2, { ...o, max }); return max; }
export const tal = (n) => { n = Math.floor(n); if(n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + 'M'; if(n >= 1e5) return Math.floor(n / 1e3) + 'k'; return n.toLocaleString('sv-SE').replace(/[\u00a0\u202f]/g, ' '); };
// K23: tider i timmar och minuter, aldrig «4319m»
export const tid = (s) => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60), h = Math.floor(m / 60);
  if(h >= 24) return L(['{0} d {1} h', '{0} d {1} h'], Math.floor(h / 24), h % 24);
  if(h) return `${h} h ${String(m % 60).padStart(2, '0')} min`; if(m) return `${m} min ${String(s % 60).padStart(2, '0')} s`; return `${s} s`; };

// ---------- grafik ----------
const jamn = (v) => Math.round(v / 2) * 2;
export function ikon(namn, x, y, skala = 2){ const c = G.ikon(namn); if(!c) return; const g = C.g; g.imageSmoothingEnabled = false; g.drawImage(c, jamn(x), jamn(y), c.width * skala, c.height * skala); }
export function bild(c, x, y, skala = 2, spegel = false){ if(!c) return; const g = C.g; g.imageSmoothingEnabled = false;
  if(spegel){ g.save(); g.translate(jamn(x) + c.width * skala, jamn(y)); g.scale(-1, 1); g.drawImage(c, 0, 0, c.width * skala, c.height * skala); g.restore(); }
  else g.drawImage(c, jamn(x), jamn(y), c.width * skala, c.height * skala); }
// förankrad i underkant–mitt
export function bildFot(c, cx, by, spegel = false){ if(!c) return; bild(c, cx - c.width, by - c.height * 2, 2, spegel); }
export function panel(x, y, w, h, typ = 'papper'){ bild(G.panel(Math.round(w / 2), Math.round(h / 2), typ), x, y); }

// Rund knapp (bottenlisten, sidoknapparna): d = diameter i CSS-px. K3: ordet står under ikonen.
export function rundKnapp(id, x, y, d, farg, ikonNamn, etikett, fn, o = {}){
  const ner = nere(id); bild(G.rundKnapp(Math.round(d / 2), farg, ner), x, y);
  const ik = G.ikon(ikonNamn); if(ik) bild(ik, x + d / 2 - ik.width, y + d / 2 - ik.height - (ner ? -1 : 1) * 1 - 1);
  if(etikett) text(etikett, x + d / 2, y + d + 14, { just: 'center', storlek: 13, farg: o.etikettFarg || FARG.ljus, skugga: o.etikettSkugga ?? '#2a1c1e', max: d + 26 });
  if(o.prick) bild(G.prick(), x + d - 12, y - 2);
  return kn(id, x - 4, y - 4, d + 8, d + 8 + (etikett ? 14 : 0), fn, o);
}
// Rektangulär knapp med text (och ev. ikon framför)
export function knapp(id, x, y, w, h, etikett, fn, o = {}){
  const ner = nere(id), farg = o.av ? 'gra' : (o.farg || 'gron');
  bild(G.knapp(Math.round(w / 2), Math.round(h / 2), farg, ner), x, y);
  const dy = ner ? 2 : 0, st = o.storlek || (h < 40 ? 14 : 16);
  const ljusText = !(farg === 'vit' || farg === 'gul');
  const to = { just: 'center', storlek: st, farg: ljusText ? FARG.ljus : FARG.text, skugga: ljusText ? 'rgba(42,28,30,.5)' : null };
  if(o.ikon){ const tw = Math.min(bredd(etikett, st), w - 52); const iw = 32 + 4 + tw; const ix = x + w / 2 - iw / 2; ikon(o.ikon, ix, y + h / 2 - 17 + dy);
    if(bredd(etikett, st) > w - 52) tvaRader(etikett, ix + 36 + tw / 2, y + h / 2 + st * 0.36 + dy - 2, w - 52, to); else text(etikett, ix + 36 + tw / 2, y + h / 2 + st * 0.36 + dy - 2, { ...to, max: w - 52 }); }
  else if(bredd(etikett, st) > w - 14 && h >= 40) tvaRader(etikett, x + w / 2, y + h / 2 + st * 0.36 + dy - 2, w - 14, to);
  else text(etikett, x + w / 2, y + h / 2 + st * 0.36 + dy - 2, { ...to, max: w - 12 });
  if(o.prick) bild(G.prick(), x + w - 10, y - 3);
  return kn(id, x, y, w, h, o.av ? () => { C.ljud('nej'); o.nar?.(); } : fn, o);
}
export function matare(x, y, w, h, andel, farg = 'gron'){ G.matare(C.g, jamn(x), jamn(y), jamn(w), jamn(h), Math.max(0, Math.min(1, andel)), farg); }

// ---------- små meddelanden som glider upp ----------
export function toast(s, ikonNamn = null){ C.toast = C.toast.filter((t) => t.s !== s); C.toast.push({ s, ikon: ikonNamn, t: 0 }); if(C.toast.length > 3) C.toast.shift(); }
// Ytor som en lapp aldrig får ligga över: öppen ruta eller ark ('modal'), tipsrutan och guidens textruta. Varje ritning
// lägger till sin yta, och listan töms i början av varje bildruta.
export function upptagen(typ, x, y, w, h){ C.upptagna.push({ typ, x, y, w, h }); }
export function ritaToast(dt){
  // fix(notis): en lapp ligger aldrig över en ruta, ett tips eller guiden. Med en ruta öppen hamnar lapparna i en fri
  // remsa under eller över rutan; finns ingen väntar de (tiden står still) tills rutan stängs. Utan ruta flyttas de bort
  // från tipset eller guiden, närmast sitt vanliga läge (på gården under snabbraden, i boxen över hästen, i banan nertill).
  const g = C.g; C.toastRekt = []; if(!C.toast.length) return;
  const matt = C.toast.map((t) => { const dx = t.ikon ? 42 : 14, w = Math.min(C.W - 40, bredd(t.s, 14) + dx + 14), x = Math.round((C.W - w) / 4) * 2;
    // u4: en lapp som är bredare än skärmen bryts på två rader i stället för att klippas i kanten
    const r = bredd(t.s, 14) + dx + 14 > w ? radbryt(t.s, w - dx - 12, 14).slice(0, 2) : [t.s]; return { t, dx, w, x, r, ph: r.length > 1 ? 52 : 36 }; });
  const tot = matt.reduce((s, m) => s + m.ph + 6, 0) - 6, golv = C.H - C.sb - 4, tak = C.st + 4;
  const y0 = C.scen === 'bana' && !C.modal ? C.H - C.sb - 150 - (C.toast.length - 1) * 42 : C.scen === 'box' ? C.st + 146 : C.st + 252;
  const fri = (y) => y >= tak && y + tot <= golv && !C.upptagna.some((u) => y < u.y + u.h + 4 && y + tot > u.y - 4);
  const modal = C.modal ? C.upptagna.filter((u) => u.typ === 'modal') : [];
  let kand;
  if(C.modal) kand = modal.length ? [...modal.map((u) => u.y + u.h + 8), tak] : [];
  else kand = [y0, ...C.upptagna.flatMap((u) => [u.y + u.h + 8, u.y - tot - 8])].sort((a, b) => Math.abs(a - y0) - Math.abs(b - y0));
  let y = kand.map((v) => Math.round(v / 2) * 2).find(fri);
  if(y == null) return;   // ingen fri plats: lapparna väntar
  for(const m of matt){ const t = m.t; t.t += dt; const a = t.t < 0.2 ? t.t / 0.2 : t.t > 2.6 ? Math.max(0, 1 - (t.t - 2.6) / 0.4) : 1;
    g.globalAlpha = a; panel(m.x, y, jamn(m.w), m.ph, 'mork'); if(t.ikon) ikon(t.ikon, m.x + 6, y + m.ph / 2 - 16);
    m.r.forEach((s, i) => text(s, m.x + m.dx, y + 23 + i * 17 - (m.r.length - 1) * 1, { storlek: 14, farg: FARG.ljus, max: m.w - m.dx - 10 }));
    C.toastRekt.push({ x: m.x, y, w: jamn(m.w), h: m.ph }); y += m.ph + 6; g.globalAlpha = 1; }
  C.toast = C.toast.filter((t) => t.t < 3);
}
export { L };
