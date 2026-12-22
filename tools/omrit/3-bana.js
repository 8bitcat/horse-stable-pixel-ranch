// @efter HUDAR
function person(P, x, y, i, upp){ const c = FOLK[(hash(i, 3, 1) * 8) | 0], hd = HUDAR[(hash(i, 5, 2) * 5) | 0], har = HARF[(hash(i, 7, 3) * 4) | 0], hatt = hash(i, 9, 4) < 0.18;
  P.rect(x, y + 3, 4, 3, c); P.px(x, y + 3, mix(c, 0xfff8ec, 0.4)); P.rect(x + 3, y + 3, 1, 3, mix(mul(c, 0.78), 0x4a2a40, 0.12)); P.px(x + 1, y + 4, mix(c, 0xfff8ec, 0.25));
  P.rect(x, y, 3, 3, hd); P.px(x, y + 2, mul(hd, 0.86)); P.rect(x, y, 3, 1, hatt ? c : har); P.px(x, y + 1, har); if(hatt) P.px(x + 3, y, c); P.px(x + 2, y + 1, 0x4a2c30);
  if(upp){ P.px(x - 1, y + 1, hd); P.px(x + 4, y + 1, hd); P.px(x - 1, y + 2, c); P.px(x + 4, y + 2, c); } }
function jordYta(M, w, h, v){ const cx = (w - 1) / 2, cy = (h - 1) / 2 + 2; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const d = ((x - cx) / (w / 2 - 1)) ** 2 + ((y - cy) / (h / 2 - 3)) ** 2 + (hash(x >> 1, y >> 1, v) - 0.5) * 0.14; if(d > 1) continue; M.px(x, y, d > 0.86 ? (y < cy ? JORD[3] : JORD[2]) : d > 0.6 && hash(x >> 2, y >> 1, v + 2) < 0.4 ? mix(JORD[1], JORD[2], 0.45) : JORD[1]); }
  for(let i = 0; i < w * h / 90; i++){ const x = 4 + ((hash(i, 1, v + 5) * (w - 10)) | 0), y = 6 + ((hash(i, 2, v + 5) * (h - 10)) | 0); if(M.get(x, y) < 0 || M.get(x + 2, y) < 0) continue; const t = hash(i, 3, v); if(t < 0.5){ M.rect(x, y, 3, 1, JORD[0]); M.rect(x, y + 1, 3, 1, JORD[2]); } else if(t < 0.8){ M.rect(x, y, 2, 1, STEN[0]); M.rect(x, y + 1, 2, 1, STEN[2]); } else M.px(x, y, JORD[3]); } }
const HIMMEL = { tran: [0x8cd0f0, 0xb0e2f6, 0xcef0f6, 0xeaf8ee], tav: [0x74c0ee, 0x9ad6f4, 0xc2ebf8, 0xe8f7f0], helg: [0xf4b27c, 0xfac894, 0xfee0ac, 0xfff2cc], vinter: [0xa8c0e2, 0xc2d2ea, 0xdae2ee, 0xf0eae8] };
export function himmel(tema){ return memo('him' + tema, () => { const P = Pix(1, 160), H = HIMMEL[tema] || HIMMEL.tran; for(let y = 0; y < 160; y++){ const b = Math.min(9, Math.floor(y / 14)) / 9 * 3, i = Math.min(2, b | 0); P.px(0, y, mix(H[i], H[i + 1], b - i)); } return P.canvas(); }); }
// molnen: bulliga med platt undersida, tre toner. v 0–3, färgade efter temat
export function moln(v, tema){ const k = (v | 0) & 3; return memo('moln' + k + tema, () => { const w = [46, 30, 58, 22][k], h = [18, 13, 20, 9][k], P = Pix(w, h), F = tema === 'helg' ? [0xfffaec, 0xffecc8, 0xf6cfa0] : tema === 'vinter' ? [0xfaf8f8, 0xe8ecf4, 0xccd6e6] : [0xffffff, 0xeef8fa, 0xc8e6f2], n = 4 + k % 3;
  const B = []; for(let i = 0; i < n; i++){ const t = (i + 0.5) / n; B.push([4 + t * (w - 8), h - 3 - Math.sin(t * Math.PI) * h * (0.3 + hash(i, k, 71) * 0.16), h * (0.2 + 0.24 * Math.sin(t * Math.PI))]); }
  for(let y = 0; y < h - 1; y++) for(let x = 0; x < w; x++){ let b = -9; for(const [cx, cy, r] of B){ const dx = x + 0.5 - cx, dy = y + 0.5 - cy, q = Math.hypot(dx, dy) / r; if(q <= 1 || (y > cy && Math.abs(dx) < r)) b = Math.max(b, q > 1 ? -0.9 : (dx * -0.4 - dy) / r); } if(b > -9 && y < h - 1 - (x < 3 || x > w - 4 ? 1 : 0)) P.px(x, y, y > h - 4 ? F[2] : b > 0.1 ? F[0] : b > -0.55 ? F[1] : F[2]); }
  return P.canvas(); }); }
export function bakgrund(lager, tema){ if(tema === 'skog' || tema === 'strand') return memo('bak' + lager + tema, () => utrittBak(lager, tema)); const vinter = tema === 'vinter', helg = tema === 'helg' || vinter, tav = tema === 'tav' || helg; return memo('bak' + lager + tema, () => { const W = 256;
  if(lager === 0){ const P = Pix(W, 64), F = vinter ? [[0xf4f2f4, 0xe0e2ec, 0xced2e2], [0xfffaf0, 0xeeeae6, 0xd8d6de], [0xffffff, 0xf4f0ea, 0xdedae0]] : helg ? [[0xf0d4a0, 0xe0be8c, 0xcfa878], [0xe4cc80, 0xccae66, 0xb49454], [0xd2c070, 0xb4a254, 0x988844]] : [[0xd0ecdc, 0xb8dcd0, 0xa2ccc2], [0xc8e8b0, 0xaad894, 0x90c480], [0xb0dc88, 0x92c870, 0x7ab45e]];
    const y0 = (x, i) => { const a = x / W * Math.PI * 2; return Math.round([15 + 8 * Math.sin(a + 0.6) + 5 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 7), 30 + 7 * Math.sin(a * 2 + 2) + 3 * Math.sin(a * 3), 45 + 4 * Math.sin(a * 2 + 5) + 2 * Math.sin(a * 5)][i]); };
    for(let i = 0; i < 3; i++){ for(let x = 0; x < W; x++){ const t = y0(x, i), br = i ? 5 : 8; for(let y = t; y < 64; y++) P.px(x, y, y === t ? F[i][0] : y < t + br + ((hash(x >> 2, i, 72) * 3) | 0) && y0((x + 4) % W, i) <= t ? mix(F[i][0], F[i][1], 0.5) : F[i][1]); }
      // åkerlappar och häckar på de närmare kullarna, dungar längs krönen
      if(i) for(let j = 0; j < 4; j++){ const x = (hash(j, i, 73) * W) | 0, w = 18 + ((hash(j, i, 74) * 16) | 0); for(let k = 0; k < w; k++) for(let d = 0; d < 6; d++){ const xx = (x + k) % W, y = y0(xx, i) + 5 + d; if(d % 3 === 0 && k > d && k < w - 6 + d) P.px(xx, y, F[i][2]); } }
      if(i) for(let j = 0; j < 11; j++){ const x = (hash(j, i, 75) * W) | 0, r = 2 + ((hash(j, i, 76) * 3) | 0); for(let k = -r; k <= r; k++) for(let d = -r; d <= 1; d++) if(k * k + d * d <= r * r + 1){ const xx = (x + k + W) % W; P.px(xx, y0(x, i) + d + 1, k + d < -r * 0.6 ? mix(F[i][1], F[i][2], 0.5) : F[i][2]); } } }
    return P.canvas(); }
  if(lager === 1){ const P = Pix(W, 56), G = vinter ? [SNO[0], GRAN[1], GRAN[2], GRAN[3]] : helg ? [0xe0cc60, 0xb8a848, 0x8c8a3a, 0x646c32] : [GRAS[1], GRAS[2], GRAS[3], GRAS[4]];
    if(vinter) for(let i = 0; i < 12; i++){ const cx = Math.round(i * W / 12 + hash(i, 1, 51) * 10), hh = 24 + ((hash(i, 2, 51) * 16) | 0), ty = 50 - hh;   // s2: snöiga granar
      for(let dx = -W; dx <= W; dx += W){ P.rect(cx + dx - 1, 44, 3, 8, TRA[3]); P.px(cx + dx - 1, 44, TRA[2]);
        for(let j = 0; j < hh - 6; j++){ const st = Math.floor(j / 6), a = 1 + Math.round(st * 1.7 + (j % 6) * 0.9); for(let x = -a; x <= a; x++){ const r = x / (a + 0.1), jj = j % 6; P.px(cx + dx + x, ty + j, jj < 2 && r < 0.6 ? (r < 0 ? SNO[0] : SNO[1]) : jj === 5 ? (x % 2 ? GRAN[3] : SNO[3]) : r < -0.35 ? GRAN[1] : r > 0.4 ? GRAN[3] : GRAN[2]); } } } }
    else for(let i = 0; i < 10; i++){ const cx = Math.round(i * W / 10 + hash(i, 1, 51) * 12), hog = i % 4 === 2, rx = hog ? 7 : 10 + ((hash(i, 2, 51) * 5) | 0), ry = hog ? 14 : 9 + ((hash(i, 4, 51) * 3) | 0), cy = (hog ? 24 : 29) - ((hash(i, 3, 51) * 6) | 0);
      for(let y = cy + (ry >> 1); y < 54; y++) for(let k = -1; k <= 1; k++) P.px((cx + k + W) % W, y, k < 0 ? TRA[2] : k ? TRA[4] : TRA[3]); lovverk(P, cx, cy, rx, ry, G, 40 + i, W); }
    for(let x = 0; x < W; x++){ const a = x / W * Math.PI * 2, y0 = Math.round(45 + 3 * Math.sin(a * 6) + 2 * Math.sin(a * 11 + 1)) - (x % 5 < 3 ? 1 : 0); for(let y = y0; y < 56; y++) P.px(x, y, vinter ? (y === y0 ? SNO[0] : y < y0 + 3 && hash(x >> 1, y, 52) < 0.3 ? SNO[2] : SNO[1]) : y === y0 ? G[0] : y < y0 + 4 && hash(x >> 1, y, 52) < 0.4 ? G[1] : y < y0 + 5 ? G[2] : G[3]); }
    return P.canvas(); }
  const P = Pix(W, 40);
  if(tav){ P.rect(0, 5, W, 25, 0x5a4048); for(let r = 0; r < 3; r++){ const y = 5 + r * 8; P.rect(0, y, W, 6, [0x4c343e, 0x5a4048, 0x664a50][r]); P.rect(0, y + 6, W, 1, STEN[r ? 1 : 0]); P.rect(0, y + 7, W, 1, STEN[2]); for(let i = 0; i < 51; i++) if(hash(i, r, 57) < 0.94) person(P, 1 + i * 5 + (r & 1) * 2, y + (hash(i, r, 58) < 0.3 ? 1 : 0), i + r * 60 + (helg ? 7 : 0), false); P.rect(0, y + 6, W, 1, STEN[r ? 1 : 0]); }
    for(let x = 0; x < W; x++){ const v = (x >> 3) & 1, c = vinter ? BLA : helg ? GUL : ROD, m = x & 7; P.rect(x, 0, 1, 4, v ? 0xfff8ec : c[1]); P.px(x, 0, v ? 0xffffff : c[0]); P.px(x, 3, v ? VITT[1] : c[2]); if(m > 0 && m < 7) P.px(x, 4, v ? VITT[1] : c[1]); if(m > 1 && m < 6) P.px(x, 5, v ? VITT[2] : c[2]); }
    for(let x = 0; x < W; x += 32){ P.rect(x + 15, 0, 2, 30, VITT[0]); P.rect(x + 16, 0, 1, 30, VITT[2]); P.rect(x + 14, 28, 4, 1, VITT[1]); }
    P.rect(0, 29, W, 9, 0xfff8ec); P.rect(0, 29, W, 1, 0xffffff); P.rect(0, 30, W, 1, VITT[1]); P.rect(0, 36, W, 1, VITT[1]); P.rect(0, 37, W, 1, VITT[2]); P.rect(0, 38, W, 2, vinter ? SNO[2] : GRAS[2]); if(!vinter) for(let x = 0; x < W; x++) if(hash(x, 4, 59) < 0.35) P.px(x, 37, GRAS[x & 1 ? 1 : 2]);
    for(let x = 0; x < W; x += 16){ P.rect(x, 30, 1, 7, VITT[2]); const c = [BLA, ROD, GUL, GRON][(x >> 4) & 3]; if((x >> 4) % 2 === 0){ P.ellips(x + 8, 33, 2, 2, c[1]); P.px(x + 7, 32, c[0]); P.px(x + 8, 33, 0xfff8ec); P.px(x + 7, 36, c[2]); P.px(x + 9, 36, c[1]); } else { P.rect(x + 4, 32, 9, 3, c[1]); P.rect(x + 4, 32, 9, 1, c[0]); P.rect(x + 6, 33, 5, 1, 0xfff8ec); } } }
  else { P.rect(0, 30, W, 10, GRAS[2]); for(let x = 0; x < W; x++){ if(hash(x, 1, 53) < 0.4) P.px(x, 29, GRAS[2]); if(hash(x, 5, 53) < 0.2) P.px(x, 28, GRAS[1]); P.px(x, 30, GRAS[1]); if(hash(x, 2, 53) < 0.2){ const y = 32 + ((hash(x, 3, 53) * 6) | 0); P.px(x, y, GRAS[1]); P.px(x, y + 1, GRAS[3]); } }
    for(let i = 0; i < 6; i++){ const x = 24 + i * 43; for(let j = 0; j < 5; j++) P.px(x + j, 29 - (j % 3), GRAS[3]); }
    for(const y of [19, 25]){ P.rect(0, y, W, 1, 0xffffff); P.rect(0, y + 1, W, 1, 0xfff8ec); P.rect(0, y + 2, W, 1, VITT[2]); }
    for(let x = 6; x < W; x += 16){ P.rect(x, 16, 3, 16, 0xfff8ec); P.rect(x, 16, 1, 16, 0xffffff); P.rect(x + 2, 16, 1, 16, VITT[2]); P.rect(x, 15, 3, 1, 0xffffff); P.px(x + 1, 20, STAL[2]); P.px(x + 1, 26, STAL[2]); P.rect(x - 1, 31, 5, 1, GRAS[3]); }
    for(let i = 0; i < 6; i++){ const x = 14 + i * 43; lovverk(P, x, 31, 6, 4, [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], 90 + i); const c = [ROSA, 0xfff8ec, GUL[1]][i % 3]; for(const [dx, dy] of [[-3, -1], [1, -2], [3, 1]]){ P.px(x + dx, 30 + dy, c); P.px(x + dx + 1, 30 + dy, c); } } }
  return P.canvas(); }); }
export function banmark(x, yta){ const v = (x | 0) & 3, sno = yta === true || yta === 'sno', skog = yta === 'skog', strand = yta === 'strand';
  return memo('banm' + v + (sno ? 's' : skog ? 'k' : strand ? 'b' : ''), () => { const P = Pix(16, 28), K = sno ? SNO : strand ? [SAND[0], SAND[1], SAND[2], SAND[3]] : GRAS, J = skog ? JORD : strand ? VATSAND : SAND;
  if(strand) sandYta(P, 0, 0, 16, 7, v + 20); else (sno ? snoYta : grasYta)(P, 0, 0, 16, 7, v + 20);
  if(skog) stigYta(P, 0, 7, 16, 21, v + 30); else sandYta(P, 0, 7, 16, 21, v + 30, strand ? VATSAND : undefined);
  // gräskanten bortom banan hänger över sanden och skuggar den
  for(let i = 0; i < 16; i++){ const d = 5 + ((hash(i >> 1, v, 61) * 3) | 0); for(let y = 5; y < d; y++) P.px(i, y, K[1]); P.px(i, d, K[3] ?? K[2]); P.px(i, d + 1, J[2]); if(hash(i, v, 62) < 0.4) P.px(i, d - 1, K[2]); }
  // krattade fåror i sanden, ljus kant och skugga, och banans framkant
  if(!skog && !strand) for(const y of [12, 17, 22]){ P.rect(0, y, 16, 1, SAND[1]); for(let i = 0; i < 16; i++) if(hash(i >> 1, y + v, 63) < 0.35) P.px(i, y, SAND[0]); P.rect((v * 5 + y) % 9, y + 1, 5, 1, 0xfff0c4); }
  if(v === 1) hovspar(P, 4, 14, J); if(v === 2) hovspar(P, 10, 19, J); if(strand && v === 3){ P.px(10, 18, 0xfff8ec); P.px(11, 18, ROSA); P.px(10, 19, 0xd0648e); }
  P.rect(0, 26, 16, 1, J[1]); P.rect(0, 27, 16, 1, J[2]); return P.canvas(); }); }
function stigYta(P, x0, y0, w, h, v){ P.rect(x0, y0, w, h, JORD[1]); const n = Math.round(w * h / 34);
  for(let i = 0; i < n; i++){ const px = x0 + ((hash(i, v, 71) * (w - 3)) | 0), py = y0 + ((hash(i, v, 72) * (h - 1)) | 0), t = hash(i, v, 73);
    if(t < 0.35) P.rect(px, py, 3, 1, JORD[0]); else if(t < 0.68) P.rect(px, py, 3, 1, JORD[2]); else if(t < 0.86){ const c = [GUL[2], 0xe07a30, ROD[2]][i % 3]; P.px(px, py, c); P.px(px + 1, py, mix(c, 0xfff0a0, 0.35)); } else { P.rect(px, py, 2, 1, STEN[1]); P.rect(px, py + 1, 2, 1, JORD[3]); } } }
function granRit(P, cx, base, hh, F){ P.rect(cx - 1, base - 4, 3, 5, TRA[3]); P.px(cx - 1, base - 4, TRA[2]);
  for(let j = 0; j < hh - 4; j++){ const st = Math.floor(j / 6), jj = j % 6, a = 1 + Math.round(st * 1.6 + jj * 0.9), y = base - hh + j; for(let x = -a; x <= a; x++){ const r = x / (a + 0.1); if(jj === 5 && (x + 40) % 3 === 0) continue; P.px(cx + x, y, jj === 0 && st ? F[2] : jj === 5 ? F[2] : r < -0.3 && jj < 4 ? mix(F[0], 0xa8d65a, 0.3) : r < 0.15 ? F[0] : r > 0.55 ? F[2] : F[1]); } } }
// @efter kamRit
const STRA = [0xffeca0, 0xf4cc64, 0xe6b84c, 0xc8943a, 0xa07030];
export function boxInne(b, h){ return memo('boxinne' + b + 'x' + h, () => { const P = Pix(b, h), V = [0xe0b078, 0xc48e54, 0xaa7844, 0x885c34, 0x5e3c24], gy = Math.round(h * 0.6), by = Math.round(gy * 0.55);
  // väggen: breda plankor med ljus vänsterkant, lugna ådror och kvistar
  for(let x = 0; x < b; x++){ const br = Math.floor(x / 15), m = x % 15, t = hash(br, 1, 3), bas = t < 0.3 ? mix(V[1], V[2], 0.4) : t > 0.75 ? mix(V[1], V[0], 0.2) : V[1]; for(let y = 0; y < gy; y++) P.px(x, y, m === 14 ? V[4] : m === 13 ? V[3] : m === 0 ? V[0] : bas); }
  for(let br = 0; br * 15 < b; br++){ for(let i = 0; i < 4; i++){ const x = br * 15 + 2 + ((hash(br, i, 4) * 10) | 0), y = 12 + ((hash(br, i, 5) * (gy - 34)) | 0), l = 8 + ((hash(br, i, 6) * 14) | 0); P.rect(x, y, 1, l, V[2]); if(hash(br, i, 7) < 0.3){ P.rect(x - 1, y + (l >> 1), 3, 2, V[3]); P.px(x, y + (l >> 1), V[4]); } } }
  // takbjälken och den vågräta slån med järnbeslag
  P.rect(0, 0, b, 8, V[3]); P.rect(0, 0, b, 1, V[4]); P.rect(0, 6, b, 1, V[2]); P.rect(0, 7, b, 1, V[4]); P.rect(0, 8, b, 2, V[2]);
  P.rect(0, by, b, 5, V[2]); P.rect(0, by, b, 1, V[0]); P.rect(0, by + 4, b, 1, V[4]); P.rect(0, by + 5, b, 1, V[3]); for(let x = 7; x < b; x += 30){ P.rect(x - 1, by + 1, 3, 3, STAL[3]); P.px(x, by + 2, STAL[1]); }
  // fönstret: spröjs, blå himmel, kulle och ett träd utanför, och en blomlåda på brädan
  const fx = Math.round(b * 0.12), fy = 14, fw = 30, fh = 24; P.rect(fx - 3, fy - 3, fw + 6, fh + 6, VITT[1]); P.rect(fx - 3, fy - 3, fw + 6, 1, 0xffffff); P.rect(fx - 3, fy - 3, 1, fh + 6, VITT[0]); P.rect(fx + fw + 2, fy - 2, 1, fh + 5, VITT[2]); P.ram(fx - 4, fy - 4, fw + 8, fh + 8, V[4]);
  for(let y = 0; y < fh; y++) for(let x = 0; x < fw; x++){ const k = 14 + Math.round(2 * Math.sin(x * 0.2)); P.px(fx + x, fy + y, y < k ? (y < 6 ? 0x9cdcf4 : 0xc4ecf6) : y === k ? GRAS[0] : y > k + 5 ? GRAS[2] : GRAS[1]); }
  P.rect(fx + 3, fy + 4, 8, 2, 0xffffff); P.rect(fx + 5, fy + 3, 4, 1, 0xffffff); lovverk(P, fx + 23, fy + 10, 5, 5, [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], 12); P.rect(fx + 23, fy + 14, 1, 3, TRA[3]);
  P.rect(fx + 14, fy, 2, fh, VITT[0]); P.rect(fx + 15, fy, 1, fh, VITT[2]); P.rect(fx, fy + 11, fw, 2, VITT[0]); P.rect(fx, fy + 12, fw, 1, VITT[2]); P.rect(fx, fy, fw, 1, 0x6aa8c4); P.rect(fx, fy, 1, fh, 0x8cc4dc);
  P.rect(fx - 5, fy + fh + 3, fw + 10, 3, V[0]); P.rect(fx - 5, fy + fh + 5, fw + 10, 1, V[4]);
  // på väggen: grimma och rep, hästsko och en lykta
  { const x = Math.round(b * 0.42); P.rect(x, 16, 2, 2, STAL[1]); P.px(x + 1, 17, STAL[3]); for(const [w, h2, c] of [[5, 13, ROD[1]], [4, 12, ROD[2]]]){ for(let i = 0; i <= 24; i++){ const a = i / 24 * Math.PI * 2; P.px(Math.round(x + 0.5 + Math.sin(a) * w), Math.round(18 + h2 / 2 - Math.cos(a) * h2 / 2), c); } } P.rect(x - 4, 26, 10, 1, ROD[1]); P.rect(x - 3, 29, 2, 2, GUL[1]);
    for(let r = 0; r < 3; r++) for(let i = 0; i <= 20; i++){ const a = i / 20 * Math.PI * 2; P.px(Math.round(x + 15 + Math.sin(a) * (4 - r * 0.4)), Math.round(26 + r - Math.cos(a) * 7), [HO[0], HO[2], HO[3]][r]); } P.rect(x + 15, 17, 1, 2, STAL[2]); }
  { const x = Math.round(b * 0.66); hastskoRit(P, x, 17, R3(STAL)); P.px(x, 19, STAL[4]); P.px(x + 5, 19, STAL[4]); }
  { const x = Math.round(b * 0.82); P.rect(x + 3, 10, 1, 5, STAL[4]); P.rect(x + 1, 15, 5, 1, STAL[3]); P.rect(x, 16, 7, 2, STAL[4]); P.rect(x + 1, 18, 5, 7, GUL[1]); P.rect(x + 2, 19, 3, 5, GUL[0]); P.px(x + 3, 20, 0xffffff); P.px(x + 3, 21, 0xffffff); P.rect(x, 25, 7, 2, STAL[4]); for(const [r, a] of [[14, 0.1], [9, 0.12]]) P.ellips(x + 3, 21, r, r, 0xfff0a0, a); }
  // halmgolvet: lugn yta med strån i buntar åt samma håll, ljusare bitar i solen
  P.rect(0, gy, b, h - gy, STRA[2]);
  for(let i = 0; i < b * (h - gy) / 46; i++){ const x = (hash(i, 1, 22) * b) | 0, y = gy + 2 + ((hash(i, 2, 22) * (h - gy - 3)) | 0), t = hash(i, 3, 22), l = 4 + ((hash(i, 4, 22) * 5) | 0), d = t < 0.5 ? 0.34 : -0.3, n = 2 + ((hash(i, 5, 22) * 2) | 0);
    for(let k = 0; k < n; k++) for(let j = 0; j < l; j++) P.px(x + j + k, Math.max(gy, Math.round(y + j * d) + k), k === 0 ? STRA[t < 0.7 ? 1 : 0] : k === n - 1 ? STRA[3] : STRA[2]); }
  for(let i = 0; i < b / 9; i++){ const x = (hash(i, 6, 22) * b) | 0, y = gy + 5 + ((hash(i, 7, 22) * (h - gy - 8)) | 0); P.linje(x, y, x + 5, y + (i & 1 ? 2 : -2), STRA[4]); P.linje(x, y - 1, x + 5, y + (i & 1 ? 1 : -3), STRA[0]); }
  // kanten mot väggen: en vall av halm med skugga under slån
  P.rect(0, gy - 6, b, 2, V[3]); for(let x = 0; x < b; x++){ const n = 3 + Math.round(1.6 * Math.sin(x * 0.17) + hash(x >> 1, 5, 23) * 2.4); for(let k = 0; k < n; k++) P.px(x, gy - 1 - k, k === n - 1 ? STRA[0] : k === n - 2 ? STRA[1] : hash(x, k, 24) < 0.25 ? STRA[3] : STRA[2]); P.px(x, gy - 1 - n, V[4]); }
  // solstrimman från fönstret, i ett rutmönster så att halmen syns igenom
  for(let y = gy + 4; y < Math.min(h, gy + 34); y++) for(let x = fx + 8 + ((y - gy) >> 1); x < fx + 42 + ((y - gy) >> 1); x++) if(x < b && Math.abs(x - fx - 25 - ((y - gy) >> 1)) > 1) P.px(x, y, 0xfff8c8, 0.3);
  for(let k = 0; k < 3; k++){ const d = 10 - k * 3; P.rect(0, 8, d, h - 8, 0x2a1c1e, 0.09); P.rect(b - d, 8, d, h - 8, 0x2a1c1e, 0.09); P.rect(0, h - 3 + k, b, 3 - k, 0x2a1c1e, 0.1); }
  return P.canvas(); }); }
