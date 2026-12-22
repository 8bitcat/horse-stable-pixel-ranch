// @efter namnskylt
// brädor: vågräta plankor med ljus överkant, mörk fog, ådror i långa drag och enstaka skarvar
function plankor(P, x0, y0, w, h, ph, R, fro){ for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const r = Math.floor(y / ph), m = y % ph, t = hash(r, fro, 5), sk = Math.round(40 + t * 50); let c = m === ph - 1 ? R[3] : m === 0 ? R[0] : t < 0.35 ? mix(R[1], R[2], 0.35) : R[1]; if(m < ph - 1 && (x + Math.round(t * 60)) % 96 === sk) c = R[3]; P.px(x0 + x, y0 + y, c); }
  for(let i = 0; i < w * h / 130; i++){ const l = 5 + ((hash(i, fro, 7) * 12) | 0), x = (hash(i, fro, 8) * (w - l)) | 0, r = (hash(i, fro, 9) * Math.ceil(h / ph)) | 0, y = r * ph + 2 + ((hash(i, fro, 10) * Math.max(1, ph - 4)) | 0); if(y < h - 1) P.rect(x0 + x, y0 + y, l, 1, R[2]); } }
const spik = (P, x, y) => { P.px(x, y, STAL[1]); P.px(x, y + 1, TRA[4]); };
export function panel(w, h, typ){ return memo('pa' + typ + w + 'x' + h, () => { const P = Pix(w, h);
  if(typ === 'mork'){ platta(P, 0, 0, w, h, [0x7a5c50, 0x4a3432, 0x382626], 0x261a1c); return P.canvas(); }
  if(typ === 'gron'){ platta(P, 0, 0, w, h, [GRON[0], GRON[1], GRON[2]], GRON[3]); P.rect(2, h - 3, w - 4, 1, GRON[2]); P.rect(3, 2, w - 6, 1, mix(GRON[0], GRON[1], 0.5)); return P.canvas(); }
  if(typ === 'tra'){ platta(P, 0, 0, w, h, [TRA[0], TRA[1], TRA[2]], TRA[4]); plankor(P, 2, 2, w - 4, h - 4, Math.max(7, Math.round((h - 4) / Math.max(1, Math.round((h - 4) / 11)))), [TRA[0], TRA[1], mix(TRA[1], TRA[2], 0.6), TRA[2]], w);
    P.rect(1, 1, w - 2, 1, 0xf8d8a0); P.rect(1, 2, 1, h - 4, TRA[0]); P.rect(w - 2, 2, 1, h - 4, TRA[3]); P.rect(2, h - 2, w - 4, 1, TRA[3]); for(const [x, y] of [[3, 3], [w - 4, 3], [3, h - 5], [w - 4, h - 5]]) spik(P, x, y); return P.canvas(); }
  const K = PAPPER; platta(P, 0, 0, w, h, [0xfffcf2, K[0], K[2]], K[4]); P.rect(w - 2, 2, 1, h - 4, K[1]);
  if(w >= 24 && h >= 24){ P.rect(2, h - 3, w - 4, 1, K[1]); P.ram(3, 3, w - 6, h - 6, K[2]); for(const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]){ const x = sx ? w - 4 : 3, y = sy ? h - 4 : 3, dx = sx ? -1 : 1, dy = sy ? -1 : 1;
      for(let i = 0; i < 6; i++){ P.px(x + dx * i, y, K[3]); P.px(x, y + dy * i, K[3]); } P.px(x, y, K[0]); P.px(x + dx, y + dy, ROD[1]); P.px(x + dx * 2, y + dy, K[3]); P.px(x + dx, y + dy * 2, K[3]); P.px(x + dx * 2, y + dy * 2, K[2]); } }
  return P.canvas(); }); }
export function rundKnapp(d, farg, nere){ return memo('rk' + d + farg + (nere ? 1 : 0), () => { const P = Pix(d, d), F = FARG[farg] || FARG.gron, lip = d >= 14 ? 2 : 1, r = (d - lip) / 2, cx = (d - 1) / 2, K = mix(F[3], PAL.kontur, 0.45);
  const skiva = (oy, fyll) => { const cy = r - 0.5 + oy; for(let y = 0; y < d; y++) for(let x = 0; x < d; x++){ const dx = x - cx, dy = y - cy, q = Math.hypot(dx, dy); if(q > r + 0.1) continue;
    if(!fyll){ P.px(x, y, q > r - 1 ? K : F[3]); continue; }
    const kant = q > r - 1, ring = q > r - 2.1; P.px(x, y, kant ? K : ring ? (dx + dy * 1.3 < 0 ? F[0] : F[2]) : dy < -r * 0.5 && q > r - 4 && dx < r * 0.3 ? mix(F[0], F[1], 0.45) : F[1]); } };
  if(!nere){ skiva(lip, false); skiva(0, true); } else skiva(lip, true);
  return P.canvas(); }); }
export function knapp(w, h, farg, nere){ return memo('kn' + w + 'x' + h + farg + (nere ? 1 : 0), () => { const P = Pix(w, h), F = FARG[farg] || FARG.gron, lip = h >= 12 ? 2 : 1, K = mix(F[3], PAL.kontur, 0.45);
  if(!nere){ platta(P, 0, lip, w, h - lip, [F[3], F[3], F[3]], K); P.rect(1, h - 2, w - 2, 1, F[3]); }
  const y0 = nere ? lip : 0, hh = h - lip; platta(P, 0, y0, w, hh, [F[0], F[1], F[2]], K); P.rect(1, y0 + 2, 1, hh - 4, mix(F[0], F[1], 0.4)); P.rect(w - 2, y0 + 2, 1, hh - 4, F[2]); if(hh > 14) P.rect(3, y0 + 2, w - 6, 1, mix(F[0], F[1], 0.55));
  for(const [x, y] of [[1, y0 + 1], [w - 2, y0 + 1], [1, y0 + hh - 2], [w - 2, y0 + hh - 2]]) P.px(x, y, K);
  return P.canvas(); }); }
export function prick(){ return memo('prick', () => { const P = Pix(9, 9); P.ellips(4, 4, 4, 4, 0xfff8ec); P.ellips(4, 4, 3, 3, ROD[2]); P.ellips(4, 4, 2, 2, ROD[1]); P.px(3, 3, ROD[0]); P.px(3, 2, ROD[0]); return P.canvas(); }); }
export function bricka(w, h){ return memo('br' + w + 'x' + h, () => { const P = Pix(w, h); plankor(P, 0, 4, w, h - 4, 14, [TRA[2], mix(TRA[3], TRA[2], 0.25), TRA[3], TRA[4]], 3);
  P.rect(0, 0, w, 1, 0xf8d8a0); P.rect(0, 1, w, 1, TRA[0]); P.rect(0, 2, w, 1, TRA[1]); P.rect(0, 3, w, 1, TRA[4]); P.rect(0, 4, w, 2, TRA[4], 0.5); for(let x = 11; x < w; x += 24) spik(P, x, 1);
  return P.canvas(); }); }
// väggen bakom skylten och snabbraden: mörkt timmer med en ljus list nertill som hyllkant
export function takvagg(w, h){ return memo('tv' + w + 'x' + h, () => { const P = Pix(w, h), R = [0x7a4a34, 0x623a2a, 0x523022, 0x3c2420]; plankor(P, 0, 0, w, h - 4, 15, R, 11); P.rect(0, 0, w, 12, 0x2a1c1e, 0.25); P.rect(0, 0, w, 6, 0x2a1c1e, 0.25);
  P.rect(0, h - 4, w, 1, TRA[0]); P.rect(0, h - 3, w, 2, TRA[1]); P.rect(0, h - 1, w, 1, TRA[4]); P.rect(0, h - 5, w, 1, 0x3c2420); for(let x = 14; x < w; x += 28) spik(P, x, h - 3); return P.canvas(); }); }
export function skylt(w, h){ return memo('sk' + w + 'x' + h, () => { const P = Pix(w, h), kx = Math.max(6, Math.round(w * 0.14)), L = [TRA[0], TRA[1], mix(TRA[1], TRA[2], 0.6), TRA[2]];
  platta(P, 0, 3, w, h - 3, [TRA[0], TRA[1], TRA[2]], TRA[4]); plankor(P, 2, 5, w - 4, h - 8, 12, L, 21);
  P.rect(1, 4, w - 2, 1, 0xf8d8a0); P.rect(1, 5, 1, h - 7, TRA[0]); P.rect(w - 2, 5, 1, h - 7, TRA[3]); P.rect(2, h - 3, w - 4, 1, TRA[2]); P.rect(1, h - 2, w - 2, 1, TRA[3]);
  for(const x of [kx, w - kx - 3]){ P.rect(x, 0, 3, 1, STAL[1]); P.rect(x, 1, 1, 4, STAL[2]); P.rect(x + 2, 1, 1, 4, STAL[3]); P.rect(x, 5, 3, 2, STAL[3]); P.px(x + 1, 5, STAL[0]); P.px(x, 0, STAL[0]); }
  for(const [x, y] of [[3, 7], [w - 4, 7], [3, h - 6], [w - 4, h - 6]]) spik(P, x, y);
  return P.canvas(); }); }
export function bubbla(namn){ return memo('bub' + namn, () => { const P = Pix(18, 18);
  platta(P, 1, 1, 16, 13, [0xffffff, 0xfff8ec, VITT[1]]); P.rect(2, 13, 14, 1, VITT[2]); P.rect(7, 14, 4, 1, 0xfff8ec); P.px(10, 14, VITT[2]); P.rect(8, 15, 2, 1, 0xfff8ec); P.px(8, 16, VITT[1]);
  (GLYF[namn] || GLYF.utrop)(P); return ut(P); }); }
