// Gemensamt för spel.js och menyer.js: ritytan, tryckytorna, text och knappar i sjukhusets eget formspråk
// (journaltavla, gräddvita ark med mintgrön remsa, runda knappar med läpp). Allt mäts i CSS-px; grafiken ritas ×2.
import * as G from './grafik.js';
import { L } from './i18n.js';

export const FARG = { text: '#3a2626', ljus: '#fff8ec', mint: '#5f8f7e', mintLjus: '#a8d8c4', rod: '#e0574a', guld: '#f2b84b', gra: '#8a7e78', mork: '#2a1c1e', gron: '#4c8a36' };
export const C = { g: null, W: 390, H: 844, st: 0, sb: 0, dpr: 1, S: null, T: null, KN: [], t: 0, modal: null, tryck: null, ljud: () => {}, toast: [] };

// ---------- tryckytor ----------
// Varje ruta registrerar det som går att trycka på, i ritordning. Ett tryck går till den översta som träffas.
// id används av guiden (vad som får tryckas) och av testerna (window.SPEL.kn()).
export function kn(id, x, y, w, h, fn, o = {}){ if(w < 44){ x -= (44 - w) / 2; w = 44; } if(h < 44){ y -= (44 - h) / 2; h = 44; }   // K1: minst 44×44 pt
  const k = { id, x, y, w, h, fn, ...o }; C.KN.push(k); return k; }
export function traff(x, y){ for(let i = C.KN.length - 1; i >= 0; i--){ const k = C.KN[i]; if(x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h) return k; } return null; }
export const nere = (id) => C.tryck && C.tryck.id === id;

// ---------- text ----------
export function font(storlek = 16){ return `${storlek}px Pix, monospace`; }
export function text(s, x, y, o = {}){
  const g = C.g, st = o.storlek || 16; g.font = font(st); g.textAlign = o.just || 'left'; g.textBaseline = 'alphabetic';
  s = String(s);
  if(o.max){ while(s.length > 1 && g.measureText(s).width > o.max) s = s.slice(0, -2) + '…'; }
  if(o.skugga !== false && o.skugga){ g.fillStyle = o.skugga; g.fillText(s, Math.round(x), Math.round(y) + 2); }
  g.fillStyle = o.farg || FARG.text; g.fillText(s, Math.round(x), Math.round(y));
  return g.measureText(s).width;
}
export function bredd(s, st = 16){ C.g.font = font(st); return C.g.measureText(String(s)).width; }
export function radbryt(s, max, st = 16){
  C.g.font = font(st); const ut = [];
  for(const stycke of String(s).split('\n')){ let rad = '';
    for(const ord of stycke.split(' ')){ const t = rad ? rad + ' ' + ord : ord; if(C.g.measureText(t).width > max && rad){ ut.push(rad); rad = ord; } else rad = t; }
    ut.push(rad); }
  return ut;
}
export function stycke(s, x, y, max, o = {}){ const st = o.storlek || 16, rh = o.rad || Math.round(st * 1.3); const r = radbryt(s, max, st); r.forEach((l, i) => text(l, x, y + i * rh, o)); return r.length * rh; }
export const tal = (n) => { n = Math.floor(n); if(n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.0', '') + 'M'; if(n >= 1e4) return Math.floor(n / 1e3) + 'k'; return n.toLocaleString('sv-SE').replace(/\u00a0/g, ' '); };
export const tid = (s) => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };

// ---------- grafik ----------
const jamn = (v) => Math.round(v / 2) * 2;
export function ikon(namn, x, y, skala = 2){ const c = G.ikon(namn); if(!c) return; const g = C.g; g.imageSmoothingEnabled = false; g.drawImage(c, jamn(x), jamn(y), c.width * skala, c.height * skala); }
export function bild(c, x, y, skala = 2){ if(!c) return; C.g.imageSmoothingEnabled = false; C.g.drawImage(c, jamn(x), jamn(y), c.width * skala, c.height * skala); }
export function panel(x, y, w, h, typ = 'papper'){ bild(G.panel(Math.round(w / 2), Math.round(h / 2), typ), x, y); }

// Rund knapp (brickan nederst, sidoknapparna): d = diameter i CSS-px
export function rundKnapp(id, x, y, d, farg, ikonNamn, etikett, fn, o = {}){
  const ner = nere(id); bild(G.rundKnapp(Math.round(d / 2), farg, ner), x, y);
  const ik = G.ikon(ikonNamn); if(ik) bild(ik, x + d / 2 - ik.width, y + d / 2 - ik.height - (ner ? -1 : 1) * 1 - 1);
  if(etikett) text(etikett, x + d / 2, y + d + 14, { just: 'center', storlek: 13, farg: o.etikettFarg || FARG.ljus, skugga: o.etikettSkugga ?? '#2a1c1e', max: d + 22 });
  if(o.prick) bild(G.prick(), x + d - 12, y - 2);
  return kn(id, x - 4, y - 4, d + 8, d + 8 + (etikett ? 14 : 0), fn, o);
}
// Rektangulär knapp med text (och ev. ikon framför)
export function knapp(id, x, y, w, h, etikett, fn, o = {}){
  const ner = nere(id), farg = o.av ? 'gra' : (o.farg || 'mint');
  bild(G.knapp(Math.round(w / 2), Math.round(h / 2), farg, ner), x, y);
  const dy = ner ? 2 : 0, st = o.storlek || (h < 40 ? 14 : 16);
  let tx = x + w / 2;
  if(o.ikon){ const iw = 32 + 4 + bredd(etikett, st); const ix = x + w / 2 - iw / 2; ikon(o.ikon, ix, y + h / 2 - 17 + dy); tx = ix + 36 + bredd(etikett, st) / 2; }
  text(etikett, tx, y + h / 2 + st * 0.36 + dy - 2, { just: 'center', storlek: st, farg: farg === 'vit' || farg === 'gul' ? FARG.text : FARG.ljus, skugga: farg === 'vit' || farg === 'gul' ? null : 'rgba(42,28,30,.5)', max: w - 12 });
  if(o.prick) bild(G.prick(), x + w - 10, y - 3);
  return kn(id, x, y, w, h, o.av ? () => { C.ljud('nej'); o.nar?.(); } : fn, o);
}
export function matare(x, y, w, h, andel, farg = 'gron'){ G.matare(C.g, jamn(x), jamn(y), jamn(w), jamn(h), Math.max(0, Math.min(1, andel)), farg); }

// ---------- små meddelanden som glider upp ----------
export function toast(s, ikonNamn = null){ C.toast = C.toast.filter((t) => t.s !== s); C.toast.push({ s, ikon: ikonNamn, t: 0 }); if(C.toast.length > 3) C.toast.shift(); }
export function ritaToast(dt){
  // K5: med en ruta öppen ligger lapparna längst ner, så att de inte skymmer rutans rubrik och ✕
  const g = C.g; let y = C.modal ? C.H - C.sb - 60 - (C.toast.length - 1) * 42 : C.st + 128;
  for(const t of C.toast){ t.t += dt; const a = t.t < 0.2 ? t.t / 0.2 : t.t > 2.6 ? Math.max(0, 1 - (t.t - 2.6) / 0.4) : 1;
    g.globalAlpha = a; const w = Math.min(C.W - 40, bredd(t.s, 14) + (t.ikon ? 44 : 24)); const x = Math.round((C.W - w) / 2);
    panel(x, y, jamn(w), 36, 'mork'); if(t.ikon) ikon(t.ikon, x + 6, y + 2); text(t.s, x + (t.ikon ? 40 : 12), y + 23, { storlek: 14, farg: FARG.ljus, max: w - 20 }); y += 42; g.globalAlpha = 1; }
  C.toast = C.toast.filter((t) => t.t < 3);
}
export { L };
