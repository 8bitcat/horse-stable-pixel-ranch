// @efter lagg
// lövverk: en krona av lövklumpar med ljus uppifrån vänster och flikig kant. G = ramp med 4–5 toner, ljus till mörk
function lovverk(P, cx, cy, rx, ry, G, fro, W = 0){ const n = Math.max(5, Math.round((rx + ry) * 0.9)), K = [];
  for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2 + hash(i, fro, 1) * 0.8, d = 0.45 + hash(i, fro, 2) * 0.32; K.push([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, Math.max(2, Math.min(rx, ry) * (0.36 + hash(i, fro, 3) * 0.16))]); }
  K.push([cx, cy, Math.min(rx, ry) * 0.62]); K.sort((a, b) => b[1] - a[1]);
  const px = (x, y, c) => P.px(W ? ((x % W) + W) % W : x, y, c);
  for(const [kx, ky, r] of K) for(let y = Math.floor(ky - r - 1); y <= ky + r + 1; y++) for(let x = Math.floor(kx - r - 1); x <= kx + r + 1; x++){ const dx = x + 0.5 - kx, dy = y + 0.5 - ky, q = Math.hypot(dx, dy) / (r * (0.9 + hash(x, y, fro + 9) * 0.16)); if(q > 1) continue;
    const l = (dx * -0.5 + dy * -0.85) / r, h = (cy - y) / ry * 0.3 + (cx - x) / rx * 0.12, s = l + h + (hash(x >> 1, y, fro + 5) - 0.5) * 0.28; px(x, y, G[s > 0.62 ? 0 : s > 0.12 ? 1 : s > -0.45 ? 2 : 3]); } }
function grasYta(P, x0, y0, w, h, v){ P.rect(x0, y0, w, h, GRAS[1]); const F = v % 8, inne = (x, y) => x >= x0 && y >= y0 && x < x0 + w && y < y0 + h, s = (x, y, c) => { if(inne(x0 + x, y0 + y)) P.px(x0 + x, y0 + y, c); };
  // mjuka fält i en ton mörkare och ljusare, sedan strån i små tuvor
  const M1 = 0x7cb844, L1 = 0x90c852, falt = (cx, cy, rx, ry, c) => { for(let y = -ry; y <= ry; y++) for(let x = -rx; x <= rx; x++) if((x / rx) ** 2 + (y / ry) ** 2 <= 0.75 + hash(cx + x, cy + y, v + 3) * 0.4) s(cx + x, cy + y, c); };
  if(F & 1) falt(5 + (F & 2), 6, 4, 3, M1); if(F & 2) falt(10, 11, 4, 3, L1); if(F === 4) falt(9, 5, 5, 3, M1); if(F === 5) falt(5, 11, 4, 3, L1);
  const tuva = (x, y, r) => { s(x, y, GRAS[r]); s(x + 1, y + 1, GRAS[r]); s(x + 2, y, GRAS[r]); if(r === 2) s(x + 1, y + 2, GRAS[3]); else s(x + 1, y + 2, GRAS[2]); };
  for(let i = 0; i < 3; i++){ const x = (hash(i, v, 1) * 13) | 0, y = (hash(i, v, 2) * 13) | 0; tuva(x, y, hash(i, v, 3) < 0.55 ? 2 : 0); }
  for(let i = 0; i < 4; i++){ const x = (hash(i, v, 4) * 15) | 0, y = (hash(i, v, 5) * 15) | 0; s(x, y, i & 1 ? GRAS[0] : GRAS[2]); if(i & 1) s(x, y + 1, GRAS[0]); }
  if(F === 3 || F === 6){ const c = F === 3 ? 0xfff8ec : 0xffb0a0, x = 4 + ((v * 3) % 7), y = 3 + ((v * 5) % 8); s(x, y - 1, c); s(x - 1, y, c); s(x + 1, y, c); s(x, y + 1, c); s(x, y, GUL[1]); s(x + 1, y + 2, GRAS[3]); }
  if(F === 7){ s(6, 9, 0xfff0a0); s(12, 4, 0xfff0a0); s(3, 13, 0xfff8ec); } }
export function gras(x, y, sno){ const t = hash(x, y, 7), v = t < 0.78 ? [0, 1, 2, 4, 5][(hash(x, y, 8) * 5) | 0] : t < 0.87 ? 3 : t < 0.94 ? 6 : 7; return memo('gras' + v + (sno ? 's' : ''), () => { const P = Pix(16, 16); (sno ? snoYta : grasYta)(P, 0, 0, 16, 16, v); return P.canvas(); }); }
function snoYta(P, x0, y0, w, h, v){ P.rect(x0, y0, w, h, SNO[1]); const n = Math.round(w * h / 44);
  for(let i = 0; i < n; i++){ const px = x0 + ((hash(i, v, 41) * (w - 5)) | 0), py = y0 + ((hash(i, v, 42) * (h - 3)) | 0), t = hash(i, v, 43);
    if(t < 0.45){ P.rect(px, py, 4, 1, SNO[0]); P.rect(px + 1, py + 1, 4, 1, SNO[2]); }
    else if(t < 0.8) P.px(px, py, SNO[0]);
    else if(t < 0.88){ P.px(px, py, GRAS[2]); P.px(px + 1, py + 1, GRAS[3]); P.px(px + 2, py, GRAS[2]); P.rect(px, py + 2, 3, 1, SNO[2]); }
    else P.px(px, py, 0xdce8f4); } }
const GRUS = [0xf6e0b4, 0xe4c690, 0xc8a46e, 0xa07c4c];
export function grus(x, y, k, sno){ const v = (hash(x, y, 3) * 4) | 0; return memo('grus' + v + ',' + k + (sno ? 's' : ''), () => { const P = Pix(16, 16), G = GRUS, K2 = sno ? SNO[1] : GRAS[1], K3 = sno ? SNO[3] : GRAS[2], K4 = sno ? SNO[4] : GRAS[3];
  P.rect(0, 0, 16, 16, G[1]);
  for(let i = 0; i < 9; i++){ const px = (hash(i, v, 44) * 15) | 0, py = (hash(i, v, 45) * 15) | 0, t = hash(i, v, 46); if(t < 0.4) P.px(px, py, G[2]); else if(t < 0.7) P.px(px, py, G[0]); else { P.rect(px, py, 2, 1, STEN[t > 0.85 ? 0 : 1]); P.rect(px, py + 1, 2, 1, G[2]); } }
  if(v === 2){ P.rect(3, 5, 6, 1, G[0]); P.rect(8, 11, 5, 1, G[2]); }
  // kanten mot gräset: flikig, med en skuggrad i gruset och strån som hänger ut
  const kant = (put) => { for(let i = 0; i < 16; i++){ const d = 1 + ((hash(i >> 1, v, 49) * 3) | 0); for(let j = 0; j < d; j++) put(i, j, K2); put(i, d, K4); put(i, d + 1, G[3]); if(hash(i, v, 50) < 0.35) put(i, d - 1, K3); } };
  if(!(k & 1)) kant((i, j, c) => P.px(i, j, c)); if(!(k & 4)) kant((i, j, c) => P.px(i, 15 - j, c === G[3] ? G[0] : c)); if(!(k & 8)) kant((i, j, c) => P.px(j, i, c)); if(!(k & 2)) kant((i, j, c) => P.px(15 - j, i, c === G[3] ? G[0] : c));
  if(sno) for(let i = 0; i < 6; i++){ const px = 2 + ((hash(i, v, 47) * 12) | 0), py = 4 + ((hash(i, v, 48) * 8) | 0); P.rect(px, py, 2, 1, SNO[1]); P.px(px + 1, py + 1, SNO[2]); }
  return P.canvas(); }); }
function sandYta(P, x0, y0, w, h, v, F = [SAND[0], SAND[1], SAND[2], 0xfff0c4]){ P.rect(x0, y0, w, h, F[0]); const n = Math.round(w * h / 40);
  for(let i = 0; i < n; i++){ const px = x0 + ((hash(i, v, 31) * (w - 3)) | 0), py = y0 + ((hash(i, v, 32) * (h - 1)) | 0), t = hash(i, v, 33);
    if(t < 0.45){ P.rect(px, py, 3, 1, F[1]); if(py > y0) P.px(px + 1, py - 1, F[3]); } else if(t < 0.75) P.px(px, py, F[3]); else if(t < 0.9) P.px(px, py, F[1]); else P.px(px, py, F[2]); } }
function tegeltak(P, x, y, w, h, T, off = 0){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const r = j >> 2, yy = j & 3, sk = (i + (r & 1) * 3 + off) % 6, id = Math.floor((i + (r & 1) * 3 + off) / 6), lj = hash(id, r, 17);
  let c = yy === 0 ? T[0] : yy === 3 ? T[2] : lj < 0.16 ? mix(T[1], T[0], 0.45) : lj > 0.86 ? mix(T[1], T[2], 0.6) : T[1]; if(sk === 0 && yy > 0) c = T[3]; else if(sk === 5 && yy === 3) c = T[3]; if(j === h - 1) c = T[3]; P.px(x + i, y + j, c); } }
function bradvagg(P, x, y, w, h, R, n = 5){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const m = i % n, b = Math.floor(i / n), t = hash(b, x, 9); let c = m === n - 1 ? R[2] : m === 0 ? mix(R[1], R[0], 0.55) : t < 0.25 ? mix(R[1], R[2], 0.3) : R[1];
  if(m > 0 && m < n - 1 && hash(b * 7 + m, (y + j) >> 2, 9) < 0.06) c = R[2]; if(j < 3) c = m === n - 1 ? R[3] : j < 2 ? R[2] : mix(R[1], R[2], 0.5); P.px(x + i, y + j, c); } }
function sockel(P, x, y, w, h){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const s = (i + (j >> 1) * 4) % 8, b = hash(Math.floor((i + (j >> 1) * 4) / 8), j >> 1, 19); P.px(x + i, y + j, j === 0 ? STEN[0] : j === h - 1 ? STEN[3] : s === 7 ? STEN[2] : b < 0.35 ? STEN[0] : STEN[1]); } }
function fonster(P, x, y, w, h, ljus){ bx(P, x, y, w, h, VR); const A = ljus ? [0xfff8c8, GUL[0], GUL[1]] : [0xe4f8fc, VATTEN[0], VATTEN[1]]; for(let j = 0; j < h - 2; j++) for(let i = 0; i < w - 2; i++){ const d = (i + j) % 9; P.px(x + 1 + i, y + 1 + j, d < 2 ? A[0] : j < (h - 2) / 2 ? A[1] : A[2]); }
  P.rect(x + (w >> 1), y + 1, 1, h - 2, VITT[0]); P.rect(x + 1, y + (h >> 1), w - 2, 1, VITT[0]); P.rect(x - 1, y + h, w + 2, 1, VITT[2]); }
function lyktaRit(P, x, y){ P.px(x + 1, y - 2, MORK); P.rect(x, y - 1, 3, 1, STAL[4]); P.rect(x, y, 3, 4, GUL[1]); P.rect(x + 1, y, 1, 3, 0xfff8c8); P.px(x, y, GUL[0]); P.px(x + 2, y + 3, GUL[2]); P.rect(x, y + 4, 3, 1, STAL[4]); }
function blomladaRit(P, x, y, w){ P.rect(x, y + 2, w, 3, TRA[2]); P.rect(x, y + 2, w, 1, TRA[0]); P.rect(x, y + 4, w, 1, TRA[3]); for(let i = 0; i < w; i++){ P.px(x + i, y + 1, GRAS[2 + (i & 1)]); if(hash(i, x, 5) < 0.5) P.px(x + i, y + 2, GRAS[2]); if(i % 3 !== 2) P.px(x + i, y - (i % 3 === 1 ? 1 : 0), [ROD[1], GUL[1], 0xfff8ec, ROSA, LILA[1]][(i * 7 + x) % 5]); if(i % 3 === 1) P.px(x + i, y, GRAS[1]); } }
function dorrblad(P, x, y, w, h, R, V){ for(let i = 0; i < w; i++) for(let j = 0; j < h; j++){ const m = i % 5; P.px(x + i, y + j, m === 4 ? R[2] : m === 0 ? mix(R[1], R[0], 0.5) : R[1]); }
  P.linje(x + 2, y + 3, x + w - 3, y + h - 2, R[2]); P.linje(x + w - 3, y + 3, x + 2, y + h - 2, R[2]); P.linje(x + 2, y + 2, x + w - 3, y + h - 3, V[0]); P.linje(x + w - 3, y + 2, x + 2, y + h - 3, V[0]);
  P.ram(x, y, w, h, R[3]); P.ram(x + 1, y + 1, w - 2, h - 2, V[0]); P.rect(x + 2, y + h - 2, w - 3, 1, V[1]); P.rect(x + w - 2, y + 2, 1, h - 3, V[1]); P.rect(x + 2, y + 2, w - 4, 1, R[2]);
  for(const [a, b] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) P.px(x + a, y + b, STAL[2]); }
function sidohus(P, x, y, w, takH, vaggH, V, T){ tegeltak(P, x, y, w, takH, T); P.rect(x, y, w, 1, mix(T[0], 0xfff8ec, 0.35)); P.rect(x, y + 1, w, 1, T[0]); P.px(x, y, -1); P.rect(x, y + 1, 1, takH - 1, T[0]); P.rect(x + w - 1, y + 1, 1, takH - 1, T[3]);
  P.rect(x, y + takH, w, 1, VITT[0]); P.rect(x, y + takH + 1, w, 1, VITT[2]);
  bradvagg(P, x + 2, y + takH + 2, w - 4, vaggH, V); bx(P, x + 2, y + takH + 2, 3, vaggH, VR); bx(P, x + w - 5, y + takH + 2, 3, vaggH, VR);
  sockel(P, x + 1, y + takH + 2 + vaggH, w - 2, 3); return y + takH + 2; }
function gavel(P, cx, y, h, hw, V, T){ for(let j = 0; j < h; j++){ const a = Math.round((j + 1) * hw / h); for(let i = -a; i < a; i++){ const k = Math.min(i + a, a - 1 - i), v = i < 0; const m = ((i + 400) % 5);
    P.px(cx + i, y + j, k < 2 ? (k === 0 ? (v ? T[0] : T[2]) : v ? mix(T[0], 0xfff8ec, 0.3) : T[1]) : k === 2 ? VITT[0] : k === 3 ? (v ? VITT[1] : VITT[2]) : k < 6 ? (m === 4 ? V[3] : V[2]) : m === 4 ? V[2] : m === 0 ? mix(V[1], V[0], 0.5) : V[1]); } } }
export function stall(kol, niva, sno){ kol = kl(kol | 0, 1, 12); const n = kl(niva | 0, 0, 9); return memo('stall' + kol + ',' + n + (sno ? 's' : ''), () => { const W = kol * 40 + 16, P = Pix(W, 84), R = STALLR, T = TEGEL, cx = W >> 1, slit = n < 4;
  bradvagg(P, 2, 28, W - 4, 46, R);
  // slitet: flagor där det röda har släppt, mindre för varje nivå
  if(slit) for(let i = 0; i < kol * (4 - n) * 3; i++){ const x = 6 + ((hash(i, n, 5) * (W - 14)) | 0), y = 34 + ((hash(i, n, 6) * 34) | 0), l = 2 + ((hash(i, n, 7) * 4) | 0); if((x - 2) % 5 === 4) continue; P.rect(x, y, 1, l, TRA[1]); P.px(x, y + l, TRA[3]); if((x - 1) % 5 !== 4) P.rect(x + 1, y + 1, 1, Math.max(1, l - 1), TRA[2]); }
  bx(P, 2, 28, 3, 46, VR); bx(P, W - 5, 28, 3, 46, VR); sockel(P, 1, 74, W - 2, 6);
  // boxarnas öppningar: vit karm, bakväggens brädor, en ljusspringa och halm på golvet
  for(let i = 0; i < kol; i++){ const x0 = 12 + i * 40; P.rect(x0 - 3, 41, 36, 33, VITT[1]); P.rect(x0 - 3, 41, 36, 1, 0xffffff); P.rect(x0 - 3, 41, 1, 33, VITT[0]); P.rect(x0 + 32, 42, 1, 32, VITT[2]); P.rect(x0 - 1, 43, 32, 1, VITT[2]);
    P.rect(x0, 44, 30, 30, INNE); for(let x = 0; x < 30; x++) for(let y = 0; y < 30; y++){ const m = x % 6; P.px(x0 + x, 44 + y, y < 3 || x < 2 ? INNE2 : m === 5 ? 0x2e1e24 : y > 6 && m === 0 ? 0x4c3438 : 0x40292e); } P.rect(x0 + 2, 52, 28, 2, 0x583c34); P.rect(x0 + 2, 54, 28, 1, INNE2);
    for(let x = 0; x < 30; x++){ const t = hash(x, i, 41); P.px(x0 + x, 73, t < 0.4 ? HO[3] : HO[2]); if(t < 0.6) P.px(x0 + x, 72, t < 0.3 ? HO[1] : HO[3]); if(t < 0.2) P.px(x0 + x, 71, HO[2]); }
    P.rect(x0 - 3, 74, 36, 6, STEN[1]); P.rect(x0 - 3, 74, 36, 1, STEN[0]); P.rect(x0 - 3, 76, 36, 1, STEN[2]); P.rect(x0 - 3, 79, 36, 1, STEN[3]); P.px(x0 + 8, 77, STEN[0]); P.px(x0 + 21, 78, STEN[2]);
    if(i < kol - 1){ const c = x0 + 35; if(n >= 5) lyktaRit(P, c - 1, 48); else { P.rect(c - 1, 50, 2, 1, STAL[2]); P.px(c, 51, STAL[3]); if(i & 1){ P.linje(c - 1, 51, c - 1, 59, LADER[1]); P.linje(c + 1, 51, c + 1, 57, LADER[2]); P.px(c, 59, LADER[2]); } } if(n >= 7) blomladaRit(P, c - 3, 62, 6); } }
  // taket sett ovanifrån, med takfot som skuggar väggen
  tegeltak(P, 0, 9, W, 17, T); P.rect(0, 8, W, 1, mix(T[0], 0xfff8ec, 0.35)); P.rect(0, 9, W, 1, T[0]); P.px(0, 8, -1); P.px(W - 1, 8, -1);
  if(n < 3) for(let i = 0; i < kol * 2; i++){ const x = 4 + ((hash(i, n, 51) * (W - 12)) | 0), y = 21 + ((hash(i, n, 52) * 3) | 0); if(Math.abs(x - cx) < 22) continue; P.rect(x, y, 4, 1, GRAS[2]); P.rect(x + 1, y - 1, 2, 1, GRAS[1]); P.rect(x + 1, y + 1, 4, 1, GRAS[3]); }
  P.rect(0, 26, W, 1, VITT[0]); P.rect(0, 27, W, 1, VITT[2]);
  // gaveln mitt på med höluckan och lyftkroken
  gavel(P, cx, 6, 20, 19, R, T); bx(P, cx - 6, 13, 12, 12, VR); P.rect(cx - 5, 14, 10, 10, INNE); P.rect(cx - 5, 14, 10, 2, INNE2);
  P.rect(cx - 5, 18, 10, 6, HO[1]); for(let i = 0; i < 10; i++){ const t = hash(i, 3, 61); P.px(cx - 5 + i, 17 + (t < 0.5 ? 0 : 1), HO[0]); if(t < 0.4) P.px(cx - 5 + i, 20, HO[0]); if(t > 0.5) P.px(cx - 5 + i, 22, HO[2]); if(t > 0.8) P.px(cx - 5 + i, 19, HO[2]); }
  P.rect(cx - 5, 23, 10, 1, HO[3]); P.px(cx - 3, 25, HO[1]); P.px(cx + 2, 25, HO[1]); P.px(cx + 2, 26, HO[2]); P.rect(cx - 1, 11, 2, 1, STAL[3]); P.px(cx, 12, STAL[1]);
  if(sno){ for(let x = 0; x < W; x++){ if(Math.abs(x - cx) < 19) continue; const d = 6 + Math.round(1.6 * Math.sin(x * 0.31) + hash(x >> 2, 1, 81) * 2);
      for(let y = 8; y < 9 + d; y++) P.px(x, y, y === 8 ? 0xffffff : y === 9 + d - 1 ? SNO[3] : y < 12 ? SNO[1] : SNO[2]);
      if(hash(x, 2, 82) < 0.5) P.px(x, 25, SNO[1]); if(hash(x >> 1, 3, 83) < 0.16){ P.px(x, 27, 0xe4f0ff); P.px(x, 28, 0xb8d8ff); } }
    P.px(0, 8, -1); P.px(W - 1, 8, -1);
    for(let j = 0; j < 20; j++){ const a = Math.round((j + 1) * 19 / 20); P.px(cx - a, 5 + j, SNO[0]); P.px(cx - a + 1, 5 + j, SNO[1]); P.px(cx + a - 1, 5 + j, SNO[1]); P.px(cx + a - 2, 5 + j, SNO[2]); }
    P.rect(cx - 6, 12, 12, 1, SNO[1]); P.px(cx - 6, 12, SNO[0]); }
  if(n >= 7){ P.rect(cx, 2, 1, 4, STAL[3]); P.rect(cx - 4, 3, 9, 1, GUL[2]); P.px(cx + 4, 2, GUL[2]); P.px(cx + 4, 4, GUL[2]); karta(P, cx - 3, 0, ['....GG', 'YGGGG.', '.G..G.']); }
  if(n >= 9){ for(let x = 4; x < W - 4; x += 8) if(Math.abs(x - cx) > 20){ P.rect(x, 27, 2, 1, GUL[1]); P.px(x, 27, 0xfff8c8); } }
  return ut(P, S => S.rect(1, 80, W - 2, 3, 0x1e1a14, 0.26)); }); }
export function namnskylt(farg){ return memo('ns' + farg, () => { const P = Pix(34, 9), R = farg ? ramp(hex(farg)) : [TRA[0], TRA[1], TRA[2], TRA[4]]; platta(P, 0, 0, 34, 9, [TRA[1], TRA[3], TRA[4]], 0x3a2218);
  P.rect(1, 1, 32, 1, TRA[1]); P.px(2, 4, R[0]); P.px(31, 4, R[0]); return P.canvas(); }); }
const stolpe = (P, x, y, hh) => { P.rect(x, y, 3, hh, TRA[1]); P.rect(x, y, 1, hh, TRA[0]); P.rect(x + 2, y, 1, hh, TRA[3]); P.rect(x, y, 3, 1, 0xf8d8a0); P.px(x + 2, y, TRA[1]); if(hh > 6){ P.px(x + 1, y + 5, TRA[2]); P.px(x + 1, y + 6, TRA[3]); P.rect(x, y + hh - 1, 3, 1, TRA[3]); } };
const slana = (P, x, y, w) => { for(let i = 0; i < w; i++){ const t = hash(x + i >> 2, y, 77); P.px(x + i, y, TRA[0]); P.px(x + i, y + 1, t < 0.2 ? TRA[3] : TRA[2]); } };
export function hobal(v){ const k = (v | 0) & 1; return memo('hobal' + k, () => { const P = Pix(16, 14);
  if(k === 0){ for(let y = 0; y < 14; y++) for(let x = 0; x < 16; x++){ const dx = x - 7.5, dy = y - 6.5, r = Math.hypot(dx, dy * 1.12); if(r > 6.9) continue; const a = Math.atan2(dy, dx), sp = (r * 1.0 - a / Math.PI * 1.5 + 9) % 3; P.px(x, y, r > 6 ? HO[dx + dy < 0 ? 1 : 3] : sp < 1 ? HO[3] : dx + dy < -2 ? HO[0] : sp < 2 ? HO[1] : dx + dy > 5 ? HO[2] : HO[1]); } P.px(0, 12, HO[1]); P.px(15, 12, HO[2]); }
  else { for(let y = 2; y < 13; y++) for(let x = 1; x < 15; x++){ const e = Math.min(x - 1, 14 - x); if(e === 0 && (y === 2 || y === 12)) continue; P.px(x, y, y < 4 ? HO[0] : y > 10 ? HO[3] : hash(x, y >> 1, 23) < 0.25 ? HO[2] : hash(x, y, 24) < 0.12 ? HO[0] : HO[1]); } for(const x of [4, 11]){ P.rect(x, 2, 1, 11, ROD[2]); P.px(x, 2, ROD[1]); } P.px(0, 8, HO[1]); P.px(15, 6, HO[1]); }
  return ut(P, [8, 12, 7, 1]); }); }
export function vattenkar(){ return memo('vkar', () => { const P = Pix(20, 12); for(let x = 1; x < 19; x++){ const m = (x - 1) % 4; for(let y = 4; y < 11; y++) P.px(x, y, m === 3 ? TRA[3] : m === 0 ? TRA[0] : TRA[1]); } P.ellips(9.5, 4, 9, 2, TRA[0]); P.ellips(9.5, 4, 8, 1.4, VATTEN[2]); P.rect(3, 4, 13, 1, VATTEN[1]); P.rect(5, 3, 5, 1, VATTEN[0]); P.px(12, 4, 0xffffff); P.px(5, 4, 0xffffff);
  P.rect(1, 6, 18, 1, STAL[2]); P.rect(1, 9, 18, 1, STAL[3]); P.px(3, 6, STAL[0]); P.px(1, 10, -1); P.px(18, 10, -1); return ut(P, [10, 10, 9, 1]); }); }
export function trad(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('trad' + k, () => { const P = Pix(28, 36), G = k === 1 ? [0xd4f084, 0xa6dc60, 0x78b84a, 0x528f3c] : [GRAS[0], GRAS[1], GRAS[2], GRAS[3]];
  const st = k === 1 ? [0xffffff, 0xf0ece0, 0xc4c0b8] : [TRA[1], TRA[2], TRA[4]]; for(let y = 18; y < 34; y++){ const w = y > 31 ? 3 : 2; P.rect(14 - w, y, w * 2, 1, st[1]); P.px(14 - w, y, st[0]); P.px(13 + w, y, st[2]); }
  if(k === 1) for(const y of [21, 25, 29]) P.rect(12 + (y & 1), y, 2, 1, 0x5a4a50); else { P.px(13, 26, TRA[4]); P.px(14, 29, TRA[3]); P.linje(14, 22, 18, 18, TRA[3]); }
  lovverk(P, 14, k === 1 ? 12 : 13, k === 1 ? 9 : 12, k === 1 ? 11 : 11, G, 31 + k);
  if(k === 2) for(const [x, y] of [[6, 10], [12, 5], [19, 9], [9, 16], [16, 17], [22, 14], [14, 11]]){ P.rect(x, y, 2, 2, ROD[1]); P.px(x, y, ROD[0]); P.px(x + 1, y + 1, ROD[2]); }
  return ut(P, [14, 33, 9, 2]); }); }
export function buske(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('buske' + k, () => { const P = Pix(16, 12); lovverk(P, 8, 6.5, 7, 4.6, [GRAS[0], GRAS[2], GRAS[3], GRAS[4]], 5 + k);
  if(k) for(const [x, y] of [[4, 5], [9, 3], [12, 6], [7, 8]]){ P.px(x, y, k === 1 ? ROD[1] : 0xfff8ec); P.px(x + 1, y, k === 1 ? ROD[1] : GUL[1]); P.px(x, y + 1, k === 1 ? ROD[2] : 0xfff8ec); if(k === 1) P.px(x, y, ROD[0]); }
  return ut(P, [8, 10, 7, 1]); }); }
export function blommor(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('blom' + k, () => { const P = Pix(14, 10), C = [[ROD[0], ROD[1], GUL[1]], [0xffffff, 0xf0e4cc, GUL[1]], [LILA[0], LILA[1], 0xfff0a0]][k];
  for(const [x, y] of [[3, 3], [7, 2], [11, 4]]){ P.rect(x, y + 2, 1, 9 - y - 2, GRAS[3]); P.px(x - 1, y + 4, GRAS[2]); P.px(x + 1, y + 3, GRAS[2]); }
  for(const [x, y] of [[3, 3], [7, 2], [11, 4]]){ P.px(x - 1, y, C[0]); P.px(x + 1, y, C[1]); P.px(x, y - 1, C[0]); P.px(x, y + 1, C[1]); P.px(x, y, C[2]); }
  P.px(1, 8, GRAS[2]); P.px(5, 7, GRAS[1]); P.px(5, 8, GRAS[2]); P.px(9, 8, GRAS[2]); P.px(12, 8, GRAS[1]); return P.canvas(); }); }
// lösa saker som gör gården bebodd, lagda där inget annat står
export function smasak(id){ return memo('sma' + id, () => { const P = Pix(18, 18);
  if(id === 'mjolk'){ bx(P, 5, 6, 8, 11, [STAL[0], STAL[1], STAL[3]]); P.rect(6, 4, 6, 2, STAL[2]); P.rect(5, 2, 8, 2, STAL[1]); P.rect(5, 2, 8, 1, STAL[0]); P.rect(5, 10, 8, 1, STAL[2]); }
  else if(id === 'lador'){ bx(P, 1, 9, 9, 8, [TRA[0], TRA[1], TRA[3]]); P.rect(2, 12, 7, 1, TRA[3]); for(const [x, y] of [[2, 8], [4, 7], [6, 8]]){ P.rect(x, y, 2, 3, 0xf6a04a); P.px(x, y - 1, GRAS[1]); P.px(x + 1, y - 2, GRAS[2]); } bx(P, 10, 12, 7, 5, [TRA[0], TRA[2], TRA[4]]); P.px(12, 11, ROD[1]); P.px(14, 11, ROD[1]); P.px(13, 10, ROD[0]); }
  else if(id === 'stubbe'){ P.rect(4, 9, 10, 7, TRA[3]); P.rect(4, 9, 1, 7, TRA[2]); P.ellips(8.5, 9, 5, 2, TRA[1]); P.ellips(8.5, 9, 3, 1, TRA[0]); P.px(8, 9, TRA[2]); P.rect(3, 15, 12, 1, TRA[4]); P.px(13, 7, ROD[1]); P.px(12, 7, ROD[1]); P.px(12, 6, 0xfff8ec); }
  else { P.ellips(6, 13, 5, 3, STEN[1]); P.ellips(5, 12, 3, 2, STEN[0]); P.ellips(13, 14, 3, 2, STEN[2]); P.px(12, 13, STEN[1]); P.px(3, 15, GRAS[2]); P.px(16, 15, GRAS[2]); }
  return ut(P, [9, 16, 7, 1]); }); }
