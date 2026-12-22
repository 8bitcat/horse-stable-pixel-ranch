// Horse Stable: Pixel Ranch – all grafik, ritad i kod i Drömgården-stilen: 1 bildpunkt = 2×2 CSS-px, ljus uppifrån
// vänster, ramper med 3–5 toner, sel-out-kontur (aldrig svart, aldrig på marken), markskugga och varma färger.
// Kontraktet står i spel/GRAFIK.md. Varje bild är en canvas i bildpunkter (1:1) som cachas på sina argument.
// Hästarna ritas ur ett skelett (kropp, hals, huvud, ben, man och svans som rundade former med ljus och skugga),
// så att samma häst kan stå, gå, galoppera, hoppa och visas i närbild med samma päls, ras och utrustning.
import { HINDER } from './data.js';
const A = window.ARK, Pix = A.Pix, PAL = A.PAL, mix = A.mix, mul = A.mul, hash = A.hash;

// ---------- färger ----------
const GRAS = PAL.gras, JORD = PAL.jord, SAND = PAL.sand, TRA = PAL.tra, STEN = PAL.sten, VATTEN = PAL.vatten, VITT = PAL.vitt;
const GUL = PAL.gul, ROD = PAL.rod, BLA = PAL.bla, LILA = PAL.lila, PAPPER = PAL.papper;
const STALLR = [0xf08e6c, 0xd9684a, 0xb44c3a, 0x8a3630];       // stallets röda brädor
const TEGEL = [0xc0604c, 0x9c463a, 0x7a3230, 0x582428];        // taket: mörkare rödbrunt tegel
const LADER = [0xc88c54, 0x9a6a3e, 0x74482c, 0x52301e];        // sadel och träns
const HO = [0xfff0a0, 0xf2cc5c, 0xd4a23a, 0xa87828];           // hö och halm
const STAL = [0xeef0ec, 0xc4c8cc, 0x949ca6, 0x687080, 0x484c5c];
const MORK = 0x3a2a2c, INNE = 0x3a262a, INNE2 = 0x2c1c20, ROSA = 0xf592b8;
const SNO = [0xfff8ec, 0xf2ece2, 0xe0dcdc, 0xc8c4cc, 0xa8a4b4];      // s2: snö, gräddvit i ljuset och gråviolett i skuggan
const ISBLA = [0xe4f0ff, 0xb8d8ff, 0x7ea8e0, 0x4a6aa4];               // s2: snöflingerosetten
const GRAN = [0x8cc070, 0x4e8c4a, 0x356a3c, 0x244a30];                // s2: julgranen
// en ramp ur en basfärg: ljus (varmt), bas, skugga och mörk (drar åt brunlila)
const ramp = c => [mix(c, 0xfff6dc, 0.42), c, mix(mul(c, 0.8), 0x4a2a40, 0.14), mix(mul(c, 0.6), 0x3a2036, 0.24)];
const hex = h => typeof h === 'number' ? h : parseInt(String(h).replace('#', ''), 16);
const kl = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = d => d * Math.PI / 180;

// ---------- cache och hjälpare ----------
const CACHE = new Map();
const memo = (k, f) => { let c = CACHE.get(k); if(!c){ c = f(); CACHE.set(k, c); } return c; };
// pixelbufferten till en canvas: sel-out-kontur och en markskugga under (sk = [cx, cy, rx, ry] eller en funktion som ritar i S)
function ut(P, sk, utanKontur){
  if(!utanKontur) P.kontur();
  const c = P.canvas(); if(!sk) return c;
  const S = Pix(P.w, P.h); if(typeof sk === 'function') sk(S); else S.skugga(sk[0], sk[1], sk[2], sk[3], 0.26);
  const u = S.canvas(); u.getContext('2d').drawImage(c, 0, 0); return u;
}
const bx = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); P.rect(x, y, 1, h, r[0]); P.rect(x, y + h - 1, w, 1, r[2]); P.rect(x + w - 1, y, 1, h, r[2]); };
const rnd = (P, cx, cy, rx, ry, r) => { P.ellips(cx, cy, rx, ry, r[2]); if(rx > 1 && ry > 1) P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, r[1]); else P.ellips(cx, cy, rx, ry, r[1]); P.px(cx - (rx >> 1), cy - (ry >> 1), r[0]); };
// rundad platta (hörnen avskurna)
function platta(P, x, y, w, h, R, kant){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ if((i === 0 || i === w - 1) && (j === 0 || j === h - 1)) continue;
  const k = i === 0 || j === 0 || i === w - 1 || j === h - 1; P.px(x + i, y + j, k && kant !== undefined ? kant : j === (kant !== undefined ? 1 : 0) ? R[0] : j === h - (kant !== undefined ? 2 : 1) ? R[2] : R[1]); } }
// bild ur en teckenkarta
const KARTFARG = { W: 0xfff8ec, w: 0xf0e4cc, v: 0xd8c8ac, R: 0xe8604c, r: 0xc23e3a, P: 0xff9a84, q: 0x8c2636, G: 0xf6d050, g: 0xd8a030, Y: 0xfff0a0, y: 0xa87020,
  B: 0x5a90dc, b: 0x3d6cb8, C: 0xb8d8ff, c: 0x284a88, T: 0xc98e52, t: 0xa46a3a, U: 0xe8b878, u: 0x7c4a2a, k: 0x56321e,
  S: 0xc4c8cc, s: 0x949ca6, Z: 0xeef0ec, z: 0x687080, K: 0x3a2a2c, L: 0xa874d0, l: 0x7a4ca8, E: 0x86c04a, e: 0x4c8a36, F: 0xa8d65a, f: 0x386c2e,
  H: 0xf4c098, h: 0xd8986e, O: 0xf6a04a, o: 0xd07428, D: 0xf592b8, d: 0xd0648e, A: 0xa8e4f0, a: 0x6cc4e4, N: 0xfff4dc, n: 0xe0c890, M: 0xc8a468, m: 0x9c7a48 };
function karta(P, x, y, rader, extra){ rader.forEach((r, j) => { for(let i = 0; i < r.length; i++){ const c = extra && extra[r[i]] !== undefined ? extra[r[i]] : KARTFARG[r[i]]; if(c !== undefined) P.px(x + i, y + j, c); } }); }

export function rit(g, c, x, y){ g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x / 2) * 2, Math.round(y / 2) * 2, c.width * 2, c.height * 2); }
export function ritFot(g, c, cx, by){ rit(g, c, cx - c.width, by - c.height * 2); }

// =====================================================================================================================
// HÄSTARNA
// =====================================================================================================================
// En rundad form mellan två punkter (kapsel) med ljus uppifrån vänster. fn(ton, tf, of, tl, ol, px, py) ger färgen:
// ton 0 ljus … 3 mörk, tf = andel längs formen, of = −1…1 tvärs (plus = utsidan: rygg, manke, nosrygg, benets framsida),
// tl och ol = samma i bildpunkter (för prickar och fläckar som ska sitta fast på hästen när den rör sig).
function kap(P, a, r0, b, r1, fn, sk = 0){
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1e-6, L = Math.sqrt(L2), nx = dy / L, ny = -dx / L, R = Math.max(r0, r1) + 1;
  const x0 = Math.floor(Math.min(a[0], b[0]) - R), x1 = Math.ceil(Math.max(a[0], b[0]) + R), y0 = Math.floor(Math.min(a[1], b[1]) - R), y1 = Math.ceil(Math.max(a[1], b[1]) + R);
  for(let py = y0; py <= y1; py++) for(let px = x0; px <= x1; px++){
    const cx = px + 0.5 - a[0], cy = py + 0.5 - a[1], t = kl((cx * dx + cy * dy) / L2, 0, 1), r = r0 + (r1 - r0) * t, ex = cx - dx * t, ey = cy - dy * t;
    if(ex * ex + ey * ey > r * r) continue;
    const s = (ex * -0.5 + ey * -0.86) / Math.max(r, 0.8);
    let ton = r < 1.25 ? (s > -0.2 ? 1 : 2) : s > 0.5 ? 0 : s > -0.3 ? 1 : s > -0.76 ? 2 : 3; ton = Math.min(3, ton + sk);
    const ol = L > 0.01 ? ex * nx + ey * ny : -ey, c = fn(ton, t, ol / r, t * L, ol, px, py); if(c != null && c >= 0) P.px(px, py, c);
  }
}
function form(P, delar, fn, k = 1, ref = null){
  const bygg = (a, b, r0, r1, id) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1e-6, L = Math.sqrt(L2); return { a, b, r0, r1, id, dx, dy, L2, L, nx: dy / L, ny: -dx / L }; };
  const D = delar.map((d) => bygg(d.a, d.b || d.a, d.r0, d.r1 ?? d.r0, d.id)), R = ref ? bygg(...ref) : null;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for(const d of D){ const r = Math.max(d.r0, d.r1) + k * 0.5 + 1; x0 = Math.min(x0, d.a[0] - r, d.b[0] - r); x1 = Math.max(x1, d.a[0] + r, d.b[0] + r); y0 = Math.min(y0, d.a[1] - r, d.b[1] - r); y1 = Math.max(y1, d.a[1] + r, d.b[1] + r); }
  let nar = null, nr = 1;
  const till = (x, y) => { let s = 1e9, b = 1e9; for(const d of D){ const t = kl(((x - d.a[0]) * d.dx + (y - d.a[1]) * d.dy) / d.L2, 0, 1), r = d.r0 + (d.r1 - d.r0) * t, v = Math.hypot(x - d.a[0] - d.dx * t, y - d.a[1] - d.dy * t) - r;
    if(v < b){ b = v; nar = d; nr = r; } const h = Math.max(k - Math.abs(s - v), 0) / k; s = Math.min(s, v) - h * h * k * 0.25; } return s; };
  for(let py = Math.floor(y0); py <= y1; py++) for(let px = Math.floor(x0); px <= x1; px++){
    const X = px + 0.5, Y = py + 0.5, d = till(X, Y); if(d > 0) continue; const N = nar, r = nr;
    let gx = till(X + 0.7, Y) - till(X - 0.7, Y), gy = till(X, Y + 0.7) - till(X, Y - 0.7); const gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl;
    const m = 1 - kl(-d / (r * 0.95), 0, 1), lum = (gx * -0.42 + gy * -0.82) * m + 0.5 * Math.sqrt(1 - m * m);
    const ton = lum > 0.84 ? 0 : lum > 0.12 ? 1 : lum > -0.4 ? 2 : 3;
    const Q = R || N, qx = X - Q.a[0], qy = Y - Q.a[1], tf = kl((qx * Q.dx + qy * Q.dy) / Q.L2, 0, 1), ex = qx - Q.dx * tf, ey = qy - Q.dy * tf, ol = Q.L > 0.01 ? ex * Q.nx + ey * Q.ny : -ey, qr = Q.r0 + (Q.r1 - Q.r0) * tf;
    const c = fn(ton, tf, ol / qr, tf * Q.L, ol, px, py, N.id); if(c != null && c >= 0) P.px(px, py, c);
  } }
// ett smalt ben, w bildpunkter brett (för hästarna i liten skala, där en kapsel blir ojämn)
function ben(P, a, b, w, fn, sk = 0){ const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.max(1, Math.round(Math.max(Math.abs(dx), Math.abs(dy)))), vert = Math.abs(dy) >= Math.abs(dx);
  for(let i = 0; i < n; i++){ const t = (i + 0.5) / n, x = a[0] + dx * t, y = a[1] + dy * t;
    for(let k = 0; k < w; k++){ const px = vert ? Math.floor(x - w / 2 + 0.5) + k : Math.floor(x), py = vert ? Math.floor(y) : Math.floor(y - w / 2 + 0.5) + k;
      const c = fn(Math.min(3, (k === w - 1 && w > 1 ? 2 : 1) + sk), t, 0, t * L, k, px, py); if(c != null && c >= 0) P.px(px, py, c); } } }

// ---------- pälsfärgerna ----------
// R = kroppens ramp, M = man och svans, B = benen nertill (om de har egen färg), mule = mulens ramp, m = mönster,
// tecken = bläs eller stjärna, al = ålen längs ryggen, rand = mörk mittrand i manen, oga = irisens färg.
const SVART = [0x5c4a52, 0x3e3036, 0x2c2228, 0x1e161c];
const ljusMule = R => R.map(c => mix(c, 0xffd8c4, 0.36));
const PALS = {
  fux:        { R: [0xf2ac68, 0xcf7438, 0xa8522c, 0x7a3826], M: [0xffd08c, 0xeca458, 0xc87a3c, 0x985430], tecken: 'blas' },
  brun:       { R: [0xc0804c, 0x96542e, 0x703a24, 0x4c2620], M: SVART, B: SVART, mule: [0x7a5a52, 0x54393a, 0x3a292c, 0x281c20], tecken: 'stjarna' },
  svart:      { R: [0x786680, 0x483a48, 0x322834, 0x221a24], M: [0x5e5068, 0x382c3a, 0x271e2a, 0x1a141e], mule: [0x8a7a84, 0x62545e, 0x463a44, 0x2e262e], tecken: 'stjarna' },
  skimmel:    { R: [0xfdf8f0, 0xdad6d8, 0xb2aebc, 0x8a869a], M: [0xfffaf2, 0xeeeaea, 0xc8c4ce, 0xa19db0], mule: [0xa29ca8, 0x7a7482, 0x5e5868, 0x46404e], m: 'apel' },
  palomino:   { R: [0xffe08c, 0xf4ba50, 0xd08e36, 0xa0662c], M: [0xfffcf2, 0xfff0d6, 0xe8d0a8, 0xc4a680] },
  black:      { R: [0xf6e0b0, 0xdfbc84, 0xb89460, 0x8e6e48], M: [0xfffaf0, 0xf8eacc, 0xdcc6a0, 0xb49a78], B: [0x947460, 0x6e5446, 0x503c34, 0x3a2a28], al: 0x7a5c46, rand: 0x5a4238 },
  isabell:    { R: [0xfffcf2, 0xfaebd0, 0xe4cfae, 0xc0a68a], M: [0xffffff, 0xfff8ea, 0xeedec2, 0xcfba9a], mule: [0xffd8cc, 0xf4b8ae, 0xdc968e, 0xb87474], oga: 0x6a8eb0 },
  skack:      { R: [0xfffbf4, 0xf4ebdc, 0xd6c8b8, 0xaf9f92], R2: [0xcc8650, 0xa25c32, 0x7c4028, 0x582c20], M: [0xbc7440, 0x90502c, 0x6c3a22, 0x4c281e], mule: [0xffd8cc, 0xf4b8ae, 0xdc968e, 0xb87474], m: 'skack' },
  tigrerad:   { R: [0xfffbf4, 0xf2eae0, 0xd2cac6, 0xaca2a8], M: [0x948a94, 0x70666e, 0x524a54, 0x3a343e], mule: [0xb8acb0, 0x90848a, 0x6e646c, 0x504852], m: 'prick' },
  rodskimmel: { R: [0xe8a084, 0xcc7c60, 0xa65c48, 0x7a4038], M: [0xc87048, 0xa04e30, 0x7a3626, 0x58281f], m: 'stickel' },
  saga:       { R: [0xf4eee4, 0xd8cec0, 0xb0a49c, 0x887c7c], M: [0xffffff, 0xf4f2f6, 0xd2d0e0, 0xa6a4bc], B: [0x807478, 0x5e545a, 0x453d45, 0x322c34], al: 0x6a5e62, rand: 0x4e444c, glitter: 1 },
};
for(const k in PALS){ const K = PALS[k]; if(!K.mule) K.mule = ljusMule(K.R); }
const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const skackBrun = (del, tf, of) => del === 'kropp' ? ell(tf, of, 0.1, 0.3, 0.27, 1.0) || ell(tf, of, 0.68, -0.25, 0.17, 0.8) || ell(tf, of, 0.45, 1.0, 0.1, 0.5)
  : del === 'hals' ? tf > 0.32 && tf < 0.95 && of > -0.6 : del === 'huvud' ? tf < 0.42 : del === 'lar' ? false : false;
const DEL = { kropp: 1, hals: 2, huvud: 3, lar: 4, ben: 5 };
function flack(x, y, cell, r, andel, fro){ const cx = Math.floor(x / cell), cy = Math.floor(y / cell); let b = 9;
  for(let j = -1; j <= 1; j++) for(let i = -1; i <= 1; i++){ const X = cx + i, Y = cy + j; if(hash(X, Y, fro) > andel) continue;
    const dx = x + 0.5 - (X + 0.25 + hash(X, Y, fro + 1) * 0.5) * cell, dy = y + 0.5 - (Y + 0.25 + hash(X, Y, fro + 2) * 0.5) * cell; b = Math.min(b, Math.hypot(dx, dy * 1.15) / (r * (0.75 + hash(X, Y, fro + 3) * 0.5))); }
  return b; }
function palsFn(K, del, q, ank){ const id = DEL[del], ax = ank ? Math.floor(ank[0]) : 0, ay = ank ? Math.floor(ank[1]) : 0, stor = q > 1;
  return (ton, tf, of, tl, ol, px, py) => { let R = K.R; if(K.m === 'skack' && skackBrun(del, tf, of)) R = K.R2;
    let c = R[ton]; const u = px - ax, v = py - ay;
    if(K.m === 'apel'){ if(id !== 3 && id !== 5 && ton > 0 && ton < 3){ const f = flack(u, v, stor ? 5 : 4, stor ? 1.7 : 1.05, 0.72, id * 7); if(f < 1) c = K.R[ton - 1]; else if(stor && f < 1.5) c = mix(K.R[ton], K.R[ton + 1], 0.55); } }
    else if(K.m === 'prick'){ const f = flack(u, v, stor ? 5 : 3.4, stor ? 1.45 : 0.85, id === 1 ? (tf < 0.55 ? 0.85 : 0.4) : id === 3 ? 0.12 : id === 2 ? 0.3 : 0.5, id * 7); if(f < 1) c = ton > 1 ? 0x4a3c46 : 0x6a5a62; }
    else if(K.m === 'stickel'){ if(id !== 3 && id !== 5 && ton < 3 && hash(u, v, id) < (stor ? 0.3 : 0.24)) c = mix(c, 0xffeee2, ton > 1 ? 0.3 : 0.5); }
    return c; }; }

// ---------- raserna (mått i bildpunkter i skala 1) ----------
// bl = halva avståndet mellan bakdelens och bogens mitt, rh/rc = deras radier, lu/ll = benets övre och nedre del,
// w = benets bredd i skala 1, lw = benets radie i närbild, nl/nr = halsens längd och radier, na = halsens vinkel från lodrätt,
// hl/hr = huvudets längd och radier, ha = huvudets vinkel under vågrätt, sv = svansens längd, man = manens sort.
const RAS = {
  ponny:    { gap: 3, bl: 4.5, rh: 4.4, rc: 4.2, lu: 4.8, ll: 4.2, w: 2, lw: 1.0, nl: 6.5, nr0: 3.4, nr1: 2.4, na: 38, hl: 6.3, hr0: 2.6, hr1: 1.7, ha: 54, sv: 0.86, man: 'lang', ora: 0.85, stor: 0 },
  fjord:    { gap: 3, bl: 4.6, rh: 4.6, rc: 4.5, lu: 4.8, ll: 4.1, w: 2, lw: 1.1, nl: 6.4, nr0: 3.9, nr1: 2.8, na: 38, hl: 6.4, hr0: 2.7, hr1: 1.8, ha: 54, sv: 0.86, man: 'sta', ora: 0.8, stor: 0 },
  arab:     { gap: 3, bl: 5.4, rh: 4.1, rc: 4.0, lu: 6.5, ll: 5.3, w: 2, lw: 0.92, nl: 8.6, nr0: 3.0, nr1: 1.9, na: 30, hl: 6.3, hr0: 2.4, hr1: 1.35, ha: 52, sv: 1, man: 'lang', svans: 'hog', ora: 0.95, stor: 1 },
  kallblod: { gap: 4, bl: 5.6, rh: 5.4, rc: 5.3, lu: 6.1, ll: 4.9, w: 3, lw: 1.4, nl: 7.6, nr0: 4.4, nr1: 3.0, na: 40, hl: 7.4, hr0: 3.0, hr1: 2.1, ha: 58, sv: 0.98, man: 'lang', ora: 0.95, hovskagg: 1, stor: 1 },
  varmblod: { gap: 3, bl: 5.9, rh: 4.5, rc: 4.3, lu: 7.1, ll: 5.9, w: 2, lw: 0.98, nl: 9.0, nr0: 3.3, nr1: 2.1, na: 33, hl: 7.1, hr0: 2.5, hr1: 1.5, ha: 56, sv: 1.05, man: 'lang', ora: 0.95, stor: 1 },
  fol:      { gap: 2, bl: 3.2, rh: 3.2, rc: 3.0, lu: 4.6, ll: 4.4, w: 1, lw: 0.7, nl: 4.6, nr0: 2.1, nr1: 1.7, na: 26, hl: 4.9, hr0: 2.4, hr1: 1.45, ha: 48, sv: 0.5, man: 'kort', ora: 1, stor: -1 },
};
const VILA = [[-17, 9], [3, 0], [-13, 7], [5, -1]];   // närmaste bak, närmaste fram, bortre bak, bortre fram: [övre, nedre] vinkel från lodrätt (plus = framåt)
function steg(ph, amp, fram){ ph = ((ph % 1) + 1) % 1; const o1 = fram ? 2 : -12, o2 = fram ? 0 : 7;
  if(ph < 0.5){ const a = amp * (1 - 4 * ph); return [a + o1, a * 0.5 + o2]; }
  const t = (ph - 0.5) * 2, a = amp * (-1 + 2 * t), v = Math.sin(Math.PI * t); return [a + o1 + v * (fram ? 16 : 10), a + o2 - v * (fram ? 62 : 46)]; }
const GALOPP = [   // [bak, fram, bortre bak, bortre fram], lutning, gupp, luft
  { l: [[30, 6], [14, -82], [40, 14], [30, -70]], tilt: -2, hop: 1, luft: 1 },     // samlad, alla ben under kroppen
  { l: [[26, 20], [44, -46], [12, 8], [58, -22]], tilt: -5 },                      // bakbenen tar mark, frambenen lyfts framåt
  { l: [[-4, 2], [58, 36], [-22, -10], [66, 52]], tilt: -3 },                      // bakbenen skjuter på, frambenen sträcks fram
  { l: [[-40, -30], [34, 24], [-52, -44], [50, 40]], tilt: 4 },                    // utsträckt: frambenen tar mark, bakbenen ut bakåt
  { l: [[-50, -84], [-4, -2], [-38, -70], [18, 10]], tilt: 5 },                    // frambenen under kroppen, bakbenen viks upp
  { l: [[-10, -66], [-32, -26], [8, -56], [-16, -8]], tilt: 1 },                   // frambenen skjuter ifrån, bakbenen svingar fram
];
const HOPP = [
  { l: [[16, 24], [50, -78], [26, 30], [62, -64]], tilt: -24, nk: 1.05 },          // avsprång: frambenen upp och vikta
  { l: [[-30, -84], [44, -98], [-18, -74], [56, -86]], tilt: -3, luft: 1, na: 12 },// i luften: alla ben indragna
  { l: [[-44, -66], [26, 12], [-30, -58], [40, 28]], tilt: 20, na: -14 },          // landning: frambenen ner
];
// p = { legs, tilt (plus = nosen ner), hop, luft, by, na, nk, ha, sw, svans, fl, ora, blink, sover, mun, rb, lean, hand }
function pose(anim, fi, R){ const p = { legs: VILA.map(v => v.slice()), sw: 0 }; fi = fi | 0;
  switch(anim){
    case 'walk': case 'skritt': { const f = fi & 3, ph = (f + 0.5) / 4; p.legs = [steg(ph, 13, 0), steg(ph + 0.25, 13, 1), steg(ph + 0.5, 13, 0), steg(ph + 0.75, 13, 1)];
      p.na = R.na + [2, -1, 2, -1][f]; p.sw = [1, 0, -1, 0][f]; p.rb = f & 1; break; }
    case 'trot': { const f = fi & 3, ph = (f + 0.5) / 4; p.legs = [steg(ph, 20, 0), steg(ph + 0.5, 20, 1), steg(ph + 0.5, 20, 0), steg(ph, 20, 1)];
      p.hop = [1, 0, 1, 0][f]; p.luft = p.hop > 0; p.svans = 'upp'; p.sw = f & 1 ? 1 : -1; p.ora = 'fram'; p.na = R.na - 4; break; }
    case 'graze': { const f = fi & 1; p.na = 134; p.nk = 1.25; p.ha = 70 + f * 6; p.legs[1] = [13, 0]; p.legs[3] = [-8, 0]; p.mun = f; p.sw = f ? 1 : 0; break; }
    case 'happy': { const f = fi & 3; p.hop = [0, 2, 3, 1][f]; p.luft = f > 0 && f < 3; p.tilt = [0, -13, 10, 0][f]; p.svans = 'upp'; p.sw = f & 1 ? 1 : -1; p.ora = 'fram';
      if(f === 1){ p.legs[1] = [40, -56]; p.legs[3] = [54, -40]; p.legs[0] = [4, 14]; p.legs[2] = [10, 16]; }
      if(f === 2){ p.legs[0] = [-46, -28]; p.legs[2] = [-34, -14]; p.legs[1] = [10, 4]; p.legs[3] = [16, 8]; } break; }
    case 'galopp': { const g = GALOPP[((fi % 6) + 6) % 6]; p.legs = g.l; p.tilt = g.tilt; p.hop = g.hop || 0; p.luft = g.luft; p.svans = 'flyg'; p.fl = [0, 1, 0, -1, 0, 1][fi % 6]; p.na = R.na + 16 + g.tilt; p.ha = 44;
      p.rb = [0, 0, 1, 1, 0, 0][fi % 6]; p.lean = 1.6; p.ora = 'bak'; break; }
    case 'hopp': { const g = HOPP[kl(fi, 0, 2)]; p.legs = g.l; p.tilt = g.tilt; p.luft = g.luft; p.svans = 'flyg'; p.fl = fi - 1; p.na = R.na + 22 + (g.na || 0); p.nk = g.nk || 1; p.ha = 40; p.lean = [3.2, 2.6, 0.6][kl(fi, 0, 2)]; p.ora = 'fram'; break; }
    // a1: snubblar efter ett missat hinder. fi 0 nosen ner och frambenen viker sig, 1 reser sig, 2–3 ryttaren vinglar bak och fram
    case 'snubbla': { const f = fi & 3; p.tilt = [22, 12, 2, -3][f]; p.svans = 'flyg'; p.fl = f & 1 ? 1 : -1; p.ora = 'bak';
      p.legs = [[[-36, -20], [-22, -4], [2, 10], [10, 14]][f], [[-8, -96], [16, -56], [8, -6], [30, 20]][f], [[-46, -30], [-30, -12], [-8, 4], [-2, 8]][f], [[4, -84], [26, -40], [20, 6], [40, 30]][f]];
      p.na = R.na + [34, 22, 12, 16][f]; p.ha = [72, 62, 52, 50][f]; p.lean = [3.8, 2.6, -1.4, 2.2][f]; p.rb = [1, 0, 0, 1][f]; p.mun = f < 2 ? 1 : 0; break; }
    case 'glad': { const f = fi & 3; p.tilt = [-6, -16, -20, -12][f]; p.legs = [[4, 12], [[40, -50], [58, -70], [64, -40], [46, -30]][f], [12, 16], [[52, -30], [68, -44], [50, -72], [60, -50]][f]];
      p.svans = 'upp'; p.sw = f & 1 ? 1 : -1; p.hand = 1; p.lean = 1.2; p.ora = 'fram'; p.na = R.na + 4; p.mun = f === 2 ? 1 : 0; break; }
    // a8: dricker ur hinken på golvet: huvudet långt ner, två klunkar (fi 1 och 3 munnen öppen, huvudet lyfts en aning)
    case 'drick': { const f = fi & 3; p.na = 126 - (f & 1) * 4; p.nk = 1.2; p.ha = 80 - (f & 1) * 4; p.legs[1] = [12, 0]; p.legs[3] = [-6, 0]; p.mun = f & 1; p.sw = [0, 1, 0, -1][f]; p.ora = f === 2 ? 'bak' : 0; break; }
    // s3: tricket buga: fi 0–3 sänker bröstet, sträcker ena frambenet framåt längs marken och viker det andra, nosen mot marken
    case 'buga': { const f = fi & 3; p.tilt = [3, 7, 11, 13][f]; p.ora = 'fram'; p.svans = 'upp'; p.sw = f & 1 ? 1 : -1;
      p.legs = [[-4, 2], [[10, 14], [30, 50], [52, 76], [62, 86]][f], [-8, 4], [[4, 6], [2, -40], [4, -78], [6, -92]][f]];
      p.na = R.na + [8, 16, 24, 28][f]; p.ha = (R.ha || 54) + [4, 8, 12, 14][f]; break; }
    // s8: dressyrens rörelser med ryttare. Samlad: halsen högre och nosen nästan lodrät. piaff = trav på stället (diagonala
    // benpar växelvis högt), sid = sidförflyttning (benen korsar), halt = stå still på fyra ben, fi 1 = ryttaren hälsar
    case 'piaff': { const f = fi & 1; p.legs = f ? [[22, -46], [4, 6], [4, 10], [30, -70]] : [[4, 10], [30, -70], [22, -46], [4, 6]];
      p.tilt = -4; p.na = R.na - 2; p.ha = (R.ha || 54) + 18; p.svans = 'upp'; p.sw = f ? 1 : -1; p.ora = 'fram'; p.lean = 0.6; p.rb = f; break; }
    case 'sid': { const f = fi & 1; p.legs = f ? [[12, 4], [-10, 0], [-8, 0], [16, 6]] : [[-10, 0], [16, 6], [12, 4], [-8, 0]];
      p.tilt = -2; p.na = R.na; p.ha = (R.ha || 54) + 16; p.sw = f ? 1 : -1; p.ora = 'fram'; p.lean = 0.5; break; }
    case 'halt': { const f = fi & 1; p.na = R.na - 2; p.ha = (R.ha || 54) + 18; p.ora = 'fram'; p.hand = f; p.lean = f ? 0.2 : 0.5; p.legs[1] = [2, 0]; p.legs[3] = [-2, 0]; break; }
    // s9: hovvård: fi 0–1 lyfter närmaste frambenet (hoven bakåt och uppåt), fi 2–3 närmaste bakbenet. Huvudet sänkt och
    // öronen bakåt mot den som rensar
    case 'hov': { const f = fi & 3; p.ora = 'bak'; p.sw = f & 1 ? 1 : 0; p.na = R.na + 6;
      if(f < 2) p.legs[1] = [2 + (f & 1) * 2, -112]; else { p.legs[0] = [34 + (f & 1) * 2, -96]; p.tilt = -2; } break; }
    // s9: skakar av sig vattnet efter badet: huvudet och kroppen åt varsitt håll, ögonen stängda
    case 'skak': { const f = fi & 3; p.tilt = [-3, 3, -3, 3][f]; p.na = R.na + [-8, 8, -8, 8][f]; p.sw = [1, -1, 1, -1][f]; p.svans = 'upp'; p.ora = 'bak'; p.blink = 1; break; }
    case 'ater': { const f = fi & 3; p.na = 80; p.nk = 1.15; p.ha = 46 + [0, 4, 0, 4][f]; p.mun = f & 1; p.sw = [0, 1, 0, -1][f]; break; }
    case 'tugg': { const f = fi & 3; p.mun = f & 1; p.na = R.na - 2 + (f & 1); p.ora = f === 2 ? 'bak' : 0; p.morot = f < 2; p.sw = [0, 0, 1, 0][f]; break; }
    case 'nick': { const f = fi & 3; p.na = R.na + [0, 10, 18, 8][f]; p.ha = (R.ha || 54) + [0, 6, 10, 4][f]; p.ora = 'fram'; p.sw = f & 1 ? 1 : -1; p.glad = 1; break; }
    default: { const f = fi & 3; p.sw = [0, 1, 0, -1][f]; p.blink = f === 3; p.ora = f === 1 ? 'bak' : 0; p.na = R.na + (f === 2 ? 2 : 0); }
  }
  return p; }

// skelettet: punkter i bildpunkter i skala 1, origo på marken under kroppens mitt, y uppåt negativt
function geo(R, p){
  const by = p.by || 0, hipY = -(R.lu + R.ll + 1.1), cy = hipY - R.rh * 0.4 + by - (p.hop || 0), th = rad(p.tilt || 0), co = Math.cos(th), si = Math.sin(th);
  const rot = (x, y) => [x * co - y * si, cy + x * si + y * co], L = p.legs || VILA;
  const G = { hind: rot(-R.bl, 0), chest: rot(R.bl, 0), up: [si, -co], fram: [co, si] };
  G.ben = [[-R.bl - R.rh + 1.9, R.rh * 0.4], [R.bl + R.rc - 1.6 - R.gap - R.w, R.rc * 0.4], [-R.bl - R.rh + 1.9 + R.gap, R.rh * 0.4], [R.bl + R.rc - 1.6 - R.w, R.rc * 0.35]].map((f, i) => { const h = rot(f[0], f[1]), a1 = rad(L[i][0]), a2 = rad(L[i][1]);
    const k = [h[0] + R.lu * Math.sin(a1), h[1] + R.lu * Math.cos(a1)], e = [k[0] + (R.ll + 1.1 - by) * Math.sin(a2), k[1] + (R.ll + 1.1 - by) * Math.cos(a2)]; return { h, k, e }; });
  G.nb = rot(R.bl + R.rc * 0.3, -R.rc * 0.45);
  const na = rad(p.na ?? R.na) + th * 0.7, nl = R.nl * (p.nk || 1), ha = rad(p.ha ?? R.ha) + th * 0.5;
  G.poll = [G.nb[0] + nl * Math.sin(na), G.nb[1] - nl * Math.cos(na)]; G.muz = [G.poll[0] + R.hl * Math.cos(ha), G.poll[1] + R.hl * Math.sin(ha)];
  G.tail = rot(-R.bl - R.rh * 0.8, -R.rh * 0.5);
  const lagst = Math.max(...G.ben.map(b => b.e[1])); G.dy = p.luft ? Math.min(0, -lagst) : -lagst;
  return G; }

// ögat: stort och mörkt med en vit glimt
function oga(P, x, y, s, p, K, liten){ x = Math.floor(x); y = Math.floor(y); const D = 0x24161e, I = K.oga || 0x6a4030, L = K.R[0], S = K.R[3];
  if(s > 3){ const r = Math.round(s * 0.62); if(p.sover || p.blink){ P.rect(x - r, y + 1, r * 2 + 1, 2, D); return; }
    P.ellips(x, y, r + 1, r + 2, S); P.ellips(x, y, r, r + 1, D); P.ellips(x, y + 1, r - 1, r - 1, I); P.ellips(x, y, r - 2, r - 1, D); P.rect(x - r + 1, y - r + 1, 2, 2, 0xffffff); P.px(x + 1, y + r - 1, 0xfff8ec);
    P.linje(x - r - 1, y - r, x + r, y - r - 1, D); P.rect(x - r, y - r - 2, r * 2, 1, L); return; }
  if(s > 1.5){ if(p.sover){ P.rect(x - 1, y + 1, 3, 1, D); P.px(x - 2, y, D); P.px(x + 2, y, D); return; } if(p.blink){ P.rect(x - 1, y, 4, 1, D); return; }
    if(p.glad){ P.rect(x - 1, y - 1, 3, 1, D); P.px(x - 2, y, D); P.px(x + 2, y, D); return; }
    P.rect(x - 1, y - 1, 3, 3, D); P.px(x - 2, y - 1, D); P.px(x - 1, y - 1, 0xffffff); P.px(x + 1, y + 1, I); P.px(x, y + 1, I); P.rect(x - 1, y - 2, 3, 1, L); P.px(x, y + 2, S); return; }
  if(liten){ if(!(p.sover || p.blink)) P.px(x, y, D); return; }
  if(p.sover || p.blink){ P.rect(x, y + 1, 2, 1, D); return; }
  P.rect(x, y, 2, 2, D); P.px(x, y, 0xfff8ec); }

// hals, huvud, öron, man och pannlugg. g = { nb, poll, muz } i bildpunkter på duken; tre = snett framifrån (båda öronen, bortre ögat)
function huvudDel(P, K, R, o, p, s, g, tre, utanHals){
  const q = s > 1.5 ? 2 : 1, big = s > 1.5, fol = R === RAS.fol, nb = g.nb, poll = g.poll, muz = g.muz, HL = Math.hypot(muz[0] - poll[0], muz[1] - poll[1]) || 1, NL = Math.hypot(poll[0] - nb[0], poll[1] - nb[1]) || 1;
  const ha = [(muz[0] - poll[0]) / HL, (muz[1] - poll[1]) / HL], hn = [ha[1], -ha[0]], nA = [(poll[0] - nb[0]) / NL, (poll[1] - nb[1]) / NL], nn = [nA[1], -nA[0]];
  const hr0 = R.hr0 * s, hr1 = R.hr1 * s, nr0 = R.nr0 * s, nr1 = R.nr1 * s, M = K.M, flat = !fol && o.flator ? ramp(hex(o.flator)) : null;
  const hp = (tf, of) => [poll[0] + ha[0] * HL * tf + hn[0] * of, poll[1] + ha[1] * HL * tf + hn[1] * of];
  // öronen: spetsiga blad med mörkare insida
  const ora = (bas, lutn, sk) => { const d = p.ora === 'bak' ? -0.75 : p.ora === 'fram' ? 0.5 : 0.12, v = [d + lutn, -1], l = Math.hypot(v[0], v[1]), tip = [bas[0] + v[0] / l * 3.1 * s * R.ora, bas[1] + v[1] / l * 3.1 * s * R.ora];
    kap(P, bas, 1.05 * s, tip, 0.25 * s, (ton, tf, of) => big && !sk && of > -0.35 && of < 0.45 && tf > 0.12 && tf < 0.8 ? mix(K.R[3], 0xc87878, 0.4) : K.R[Math.min(3, ton)], sk); };
  const obas = hp(0.02, hr0 * 0.62);
  if(tre) ora([obas[0] + hr0 * 0.75, obas[1] + hr0 * 0.1], 0.3, 0); else ora([obas[0] + 1.5 * s, obas[1] + 0.2 * s], 0.1, 1);
  // halsen (när den inte redan hör till kroppens form) och huvudet: panna, ganasch, smal nosrygg och rund mule
  if(!utanHals) form(P, [{ a: nb, b: poll, r0: nr0, r1: nr1 }], palsFn(K, 'hals', q, nb), 1);
  const huvudFn = palsFn(K, 'huvud', q, poll), mt = fol ? 0.68 : 0.72, gan = hp(0.24, -hr0 * 0.32), smal = hp(0.52, 0);
  form(P, [{ a: poll, r0: hr0 }, { a: gan, r0: hr0 * 0.9 }, { a: hp(0.1, 0), b: smal, r0: hr0 * 0.92, r1: hr1 * 1.02 }, { a: smal, b: hp(1, 0), r0: hr1 * 0.96, r1: hr1 * 1.04 }], (ton, tf, of, tl, ol, px, py) => {
    if(tf > mt - (of < -0.2 ? 0.05 : 0)) return K.mule[ton];
    if(K.tecken === 'blas' && (tre ? of > 0.05 && of < 0.78 : of > 0.38) && tf > 0.1) return ton > 1 ? 0xe4d8c4 : 0xfff8ec;
    if(K.tecken === 'stjarna' && tf > 0.1 && tf < 0.36 && (tre ? of > 0.2 && of < 0.75 : of > 0.42)) return 0xfff8ec;
    return huvudFn(ton, tf, of, tl, ol, px, py); }, 0.9 * s, [poll, muz, hr0, hr1]);
  if(big){ for(let i = 0; i <= 10; i++){ const a = (-0.95 + i * 0.13) * Math.PI / 1.6 + Math.atan2(ha[1], ha[0]) + 1.35, x = Math.floor(gan[0] + Math.cos(a) * hr0 * 0.86), y = Math.floor(gan[1] + Math.sin(a) * hr0 * 0.86); const c = P.get(x, y); if(c === K.R[1]) P.px(x, y, K.R[2]); } }   // kindbågen
  // träns när hästen rids
  if(o.ryttare && !fol){ const rem = (t0, o0, t1, o1) => { const a0 = hp(t0, hr0 * o0), a1 = hp(t1, hr0 * o1), n = Math.ceil(HL); for(let i = 0; i <= n; i++){ const x = Math.floor(a0[0] + (a1[0] - a0[0]) * i / n), y = Math.floor(a0[1] + (a1[1] - a0[1]) * i / n); if(P.get(x, y) >= 0) P.px(x, y, LADER[2]); } };
    rem(0.6, 0.9, 0.6, -0.9); if(big){ rem(0.06, -0.55, 0.62, -0.42); rem(0.0, 0.95, 0.1, -0.9); const b = hp(0.68, -hr1 * 0.55); P.rect(Math.floor(b[0]), Math.floor(b[1]), 2, 2, STAL[1]); P.px(Math.floor(b[0]) + 1, Math.floor(b[1]) + 1, STAL[3]); } }
  // munnen, näsborren och ögat
  const nos = hp(0.94, hr1 * 0.3);
  if(p.mun){ const m1 = hp(0.88, -hr1 * 0.85), m2 = hp(0.84, -hr1 * 0.85 - 1 * q); P.rect(Math.floor(m1[0]), Math.floor(m1[1]), q, 1, 0x6a2a34); P.rect(Math.floor(m2[0]), Math.floor(m2[1]), q, q > 1 ? 2 : 1, K.mule[2]); if(q > 1) P.px(Math.floor(m2[0]) - 1, Math.floor(m2[1]), K.mule[2]); }
  else if(big){ const m1 = hp(0.78, -hr1 * 0.5), m2 = hp(1.02, -hr1 * 0.5); P.linje(Math.floor(m1[0]), Math.floor(m1[1]), Math.floor(m2[0]), Math.floor(m2[1]), K.mule[3]); }
  if(p.morot && big){ const m = hp(1.0, -hr1 * 0.5); P.rect(Math.floor(m[0]), Math.floor(m[1]), 4, 2, 0xf6a04a); P.px(Math.floor(m[0]) + 1, Math.floor(m[1]), 0xffc070); P.px(Math.floor(m[0]) + 3, Math.floor(m[1]) + 1, 0xd07428); }
  const nk = mix(K.mule[3], 0x2a1a20, 0.55); P.rect(Math.floor(nos[0]), Math.floor(nos[1]), big ? 2 : 1, 1, nk); if(big) P.px(Math.floor(nos[0]) + 1, Math.floor(nos[1]) + 1, nk);
  if(tre){ const n2 = hp(0.92, hr1 * 0.95); if(P.get(Math.floor(n2[0]) - 1, Math.floor(n2[1])) >= 0) P.rect(Math.floor(n2[0]) - 1, Math.floor(n2[1]), 1, 1, nk); }
  const E = hp(fol ? 0.3 : 0.27, hr0 * (tre ? -0.06 : 0.16)); oga(P, E[0] - (big ? 0 : 0.5), E[1] - (big ? 0 : 0.5), s, p, K);
  if(tre){ const E2 = hp(0.3, hr0 * 0.92); if(!(p.sover || p.blink)){ P.rect(Math.floor(E2[0]) - 1, Math.floor(E2[1]) - 1, s > 3 ? 2 : 1, s > 3 ? 4 : big ? 2 : 1, 0x24161e); } }
  if(p.sover && big){ const k = hp(0.5, -hr0 * 0.2); P.px(Math.floor(k[0]), Math.floor(k[1]), mix(K.R[1], ROSA, 0.4)); }
  if(!tre) ora(obas, 0, 0);
  // manen: en kam längs halsen och lockar som faller ner över den, var och en med ljus rygg och mörk spets
  const manF = ton => M[Math.min(M.length - 1, ton)], nr = tf => nr0 + (nr1 - nr0) * tf, kam = (tf, ut) => [nb[0] + (poll[0] - nb[0]) * tf + nn[0] * (nr(tf) * 0.9 + ut), nb[1] + (poll[1] - nb[1]) * tf + nn[1] * (nr(tf) * 0.9 + ut)];
  const fl = p.svans === 'flyg' ? 1 : 0;
  if(R.man === 'kort'){ kap(P, kam(0.2, 0.1 * s), 0.75 * s, kam(0.98, 0.2 * s), 0.8 * s, manF); if(big) for(let i = 0; i < 6; i++){ const c = kam(0.22 + i * 0.14, 0.8 * s); P.px(Math.floor(c[0]), Math.floor(c[1]), M[i & 1]); } }
  else if(R.man === 'sta'){ kap(P, kam(0.02, 0.4 * s), 1.4 * s, kam(1.0, 0.7 * s), 1.65 * s, manF);
    const mitt = K.rand || M[2]; kap(P, kam(0.05, 0.75 * s), 0.55 * s, kam(1.0, 1.0 * s), 0.6 * s, () => mitt);
    if(big) for(let i = 0; i < 9; i++){ const c = kam(0.06 + i * 0.115, 2.1 * s); P.px(Math.floor(c[0]), Math.floor(c[1]), M[0]); P.px(Math.floor(c[0]) + 1, Math.floor(c[1]) + 1, M[i & 1 ? 1 : 2]); }
    if(flat) for(let i = 0; i < 5; i++){ const c = kam(0.14 + i * 0.2, 1.4 * s); P.rect(Math.floor(c[0]), Math.floor(c[1]), q, q, flat[i & 1 ? 1 : 0]); } }
  else if(flat){ const n = Math.max(4, Math.round(NL / (2 * q))); for(let i = 0; i <= n; i++){ const c = kam(0.06 + 0.92 * i / n, 0.2 * s), x = Math.floor(c[0]), y = Math.floor(c[1]);
      P.rect(x, y, q, q, i & 1 ? M[1] : flat[1]); if(q > 1){ P.px(x, y, i & 1 ? M[0] : flat[0]); P.px(x + 1, y + 1, i & 1 ? M[2] : flat[2]); } else if(!(i & 1)) P.px(x, y + 1, flat[2]); } }
  else { const tj = R.stor === 0 || R.hovskagg ? 1.15 : 0.95, n = big ? 8 : 5; kap(P, kam(0.02, 0), tj * 0.8 * s, kam(1.0, 0.1 * s), tj * 0.9 * s, manF);
    let v = fl ? [-1, 0.22 + (p.fl || 0) * 0.14] : [-nn[0] * 0.55 - 0.2, -nn[1] * 0.3 + 0.95]; const vl = Math.hypot(v[0], v[1]); v = [v[0] / vl, v[1] / vl];
    for(let i = 0; i < n; i++){ const tf = 0.04 + 0.94 * i / (n - 1), c = kam(tf, fl ? 0.2 * s : -0.1 * s), len = (2.5 + 1.3 * hash(i, 3, 1) + (R.stor === 0 ? 0.6 : 0)) * s * (fl ? 1.15 : 1), bj = fl ? (i & 1 ? 0.5 : -0.3) * s : 0.35 * s * (i & 1 ? 1 : -0.4);
      const m1 = [c[0] + v[0] * len * 0.55, c[1] + v[1] * len * 0.55], m2 = [c[0] + v[0] * len + bj * (fl ? 0.2 : 1), c[1] + v[1] * len + (fl ? bj : 0)];
      const lock = (ton, tf2, of, tl, ol) => { const kant = fl ? of < -0.2 : of > 0.25; return M[Math.min(M.length - 1, kant ? 2 : (ton === 0 || of < (fl ? -9 : -0.45)) ? 0 : 1)]; };
      kap(P, c, tj * 0.95 * s, m1, tj * 0.8 * s, lock); kap(P, m1, tj * 0.8 * s, m2, 0.3 * s, (ton, tf2, of) => M[Math.min(M.length - 1, tf2 > 0.55 || of > 0.3 ? 2 : 1)]); } }
  if(K.glitter && R.man !== 'kort'){ const c = kam(0.55, 0.6 * s); P.px(Math.floor(c[0]), Math.floor(c[1]), 0xffffff); if(big){ P.px(Math.floor(c[0]) - 1, Math.floor(c[1]), 0xb8d8ff); P.px(Math.floor(c[0]) + 1, Math.floor(c[1]), 0xb8d8ff); P.px(Math.floor(c[0]), Math.floor(c[1]) - 1, 0xb8d8ff); P.px(Math.floor(c[0]), Math.floor(c[1]) + 1, 0xb8d8ff); } }
  // pannluggen
  if(R.man !== 'kort'){ const l0 = hp(-0.06, hr0 * 0.8), l1 = hp(tre ? 0.24 : 0.2, hr0 * (tre ? 0.45 : 0.72)); kap(P, l0, (R.stor === 0 ? 1.2 : 0.95) * s, l1, 0.45 * s, (ton, tf, of) => M[Math.min(M.length - 1, of < -0.3 ? 2 : ton > 1 ? 1 : ton)]); if(K.rand && R.man === 'sta') P.px(Math.floor(l0[0]), Math.floor(l0[1]), K.rand); }
  else { const l0 = hp(0, hr0 * 0.85); P.rect(Math.floor(l0[0]), Math.floor(l0[1]), q, q, M[1]); if(big) P.px(Math.floor(l0[0]), Math.floor(l0[1]), M[0]); }
  if(tre) ora([obas[0] - hr0 * 0.95, obas[1] + hr0 * 0.35], -0.35, 0);
}

const HOV = [0x9a7864, 0x64483e, 0x42302e];
// hela hästen från sidan. (ox, oy) = marken under kroppens mitt på duken, s = skalan (1 på gården, ca 1,9 i närbilden)
function hastRit(P, ox, oy, o, p, s){
  const fol = !!o.fol, R = fol ? RAS.fol : RAS[o.ras] || RAS.ponny, K = PALS[o.pals] || PALS.fux, G = geo(R, p), big = s > 1.5, q = big ? 2 : 1;
  const W = a => [ox + a[0] * s, oy + (a[1] + G.dy) * s];
  const schab = !fol && o.schabrak ? ramp(hex(o.schabrak)) : null, lind = !fol && o.lindor ? ramp(hex(o.lindor)) : null, sadel = !fol && (o.sadel || o.ryttare), M = K.M;
  const tacke = !fol && o.tacke ? ramp(hex(o.tacke)) : null, tkant = tacke ? mix(tacke[0], 0xfff8ec, 0.55) : 0;   // s2: vintertäcket
  const manF = ton => M[Math.min(M.length - 1, ton)];
  const hd = W(G.hind), ch = W(G.chest), up = G.up, fr = G.fram;
  const B = (tf, upp) => [hd[0] + (ch[0] - hd[0]) * tf + up[0] * upp * s, hd[1] + (ch[1] - hd[1]) * tf + up[1] * upp * s], rB = tf => R.rh + (R.rc - R.rh) * tf;
  // benen: lår eller bog som smalnar av mot has och framknä, smalt skenben, kota och hov
  const ritaBen = i => { const b = G.ben[i], h = W(b.h), k = W(b.k), e = W(b.e), bak = i === 0 || i === 2, sk = i >= 2 ? 1 : 0, Ll = Math.hypot(e[0] - k[0], e[1] - k[1]) || 1, d = [(e[0] - k[0]) / Ll, (e[1] - k[1]) / Ll];
    const ovre = palsFn(K, 'lar', q, h), nedreP = palsFn(K, 'ben', q, k), hovL = (big ? 1.7 : 1.2) * s, r = R.lw * s;
    const nedre = (ton, tf, of, tl, ol, px, py) => { if(tl > Ll - hovL) return HOV[Math.min(2, ton > 1 ? ton - 1 : 0)];
      if(lind && tl > 0.9 * s && tl < Ll - hovL - 0.9 * s) return tl < 1.9 * s && big ? lind[0] : lind[Math.min(3, ton)];
      return K.B ? K.B[ton] : nedreP(ton, tf, of, tl, ol, px, py); };
    const rl = fol ? (bak ? 1.7 : 1.15) : bak ? R.rh * 0.6 : R.rc * 0.42, h0 = bak ? [h[0] + (R.rh * 0.12) * s * fr[0], h[1] - 0.6 * s] : h, r1 = big ? r * 1.0 : fol ? 0.7 : R.w / 2 + 0.08;
    form(P, [{ a: h0, b: k, r0: rl * s, r1 }], (ton, tf, of, tl, ol, px, py) => { if(!sk && tf < (bak ? 0.22 : 0.3)) return -1; if(!sk && tf < 0.5 && ton === 0) ton = 1; if(K.B && tf > 0.86) return K.B[Math.min(3, ton + sk)]; return ovre(Math.min(3, ton + sk), tf, of, tl, ol, px, py); }, 1);
    if(!big){ ben(P, k, e, R.w, nedre, sk); if(R.hovskagg){ const fx = Math.floor(e[0] - d[0] * 2 - R.w / 2 + 0.5), fy = Math.floor(e[1] - d[1] * 2 - 0.5), F = mix(K.R[sk ? 1 : 0], 0xfff8ec, 0.62);
        P.rect(fx - 1, fy, R.w + 2, 1, F); P.rect(fx, fy - 1, R.w + 1, 1, F); P.px(fx + R.w, fy, mix(K.R[2], 0xf0e4cc, 0.5)); } }
    else { const kota = [e[0] - d[0] * hovL * 1.25, e[1] - d[1] * hovL * 1.25], e2 = [e[0] - d[0] * r * 1.05, e[1] - d[1] * r * 1.05];
      kap(P, k, r * 0.98, kota, r * 0.74, nedre, sk); kap(P, kota, r * 0.92, kota, r * 0.92, (ton, tf, of, tl, ol, px, py) => K.B ? K.B[Math.min(3, ton)] : lind ? K.R[Math.min(3, ton)] : nedreP(ton, 1, of, tl, ol, px, py), sk); kap(P, kota, r * 0.78, e2, r * 0.9, (ton) => K.B ? K.B[Math.min(3, ton)] : K.R[Math.min(3, ton)], sk);
      if(R.hovskagg){ const F = [mix(K.R[0], 0xfff8ec, 0.7), mix(K.R[1], 0xfff8ec, 0.6), mix(K.R[2], 0xf0e4cc, 0.5), mix(K.R[3], 0xd8c8ac, 0.4)];
        kap(P, [e[0] - d[0] * 3.8 * s, e[1] - d[1] * 3.8 * s], r * 0.85, [e[0] - d[0] * 1.5 * s, e[1] - d[1] * 1.5 * s], r * 1.35, (ton, tf, of, tl, ol) => F[Math.min(3, (Math.round(ol) % 3 === 0 && tf > 0.3 ? Math.max(ton, 2) : ton) + sk)]); }
      const hv = [e[0] - d[0] * hovL, e[1] - d[1] * hovL];
      if(Math.abs(d[0]) < 0.45){ const n = Math.round(hovL); for(let j = 0; j < n; j++){ const hw = r * (0.85 + 0.4 * j / n), x0 = Math.floor(e[0] - d[0] * (n - j) - hw + 0.3 * s), x1 = Math.floor(e[0] - d[0] * (n - j) + hw + 0.5 * s), y = Math.floor(e[1]) - n + j; for(let x = x0; x <= x1; x++) P.px(x, y, HOV[Math.min(2, (x === x0 && j < n - 1 ? 0 : x >= x1 - 1 || j === n - 1 ? 2 : 1) + sk)]); } }
      else kap(P, [hv[0], hv[1] + r * 0.2], r * 0.95, [e2[0] + 0.25 * s, e2[1]], r * 1.05, ton => HOV[Math.min(2, (ton > 1 ? ton - 1 : 0) + sk)]);
      if(!sk){ const kx = Math.floor(k[0] - r * 0.5), ky = Math.floor(k[1]); for(let j = 0; j < 2; j++) for(let i2 = 0; i2 < 2; i2++){ const c = P.get(kx + i2, ky + j); if(c === K.R[1] || c === K.R[0]) P.px(kx + i2, ky + j, j ? K.R[2] : K.R[0]); } } } };
  // bortre benen och svansen
  ritaBen(2); ritaBen(3);
  { const tr = W(G.tail), u = s * R.sv, sw = (p.sw || 0) * 0.9, f = p.fl || 0; let T;
    if(fol) T = [[-1.6, 0.6], [-1.2 + sw * 0.4, 3.4], [0 + sw * 0.5, 3.2]];
    else if(p.svans === 'flyg') T = [[-3.2, -1.0 + f * 0.5], [-3.8, 0.6 - f * 0.9], [-3.2, 1.8 + f * 1.1]];
    else if(p.svans === 'upp') T = [[-1.8, -2.4], [-2.6, -0.2], [-1.4 + sw, 3.2]];
    else if(R.svans === 'hog') T = [[-2.6, -1.6], [-1.9 + sw * 0.5, 3.0], [0.2 + sw, 5.0]];
    else T = [[-2.0, 0.8], [-0.9 + sw * 0.5, 4.6], [0.4 + sw, 5.2]];
    const rr = fol ? [0.8, 1.1, 1.2, 0.5] : [1.0, 1.7, 1.95, 0.5]; let a = tr; const pts = [a];
    T.forEach((t) => { const b = [a[0] + t[0] * u, a[1] + t[1] * u]; pts.push(b); a = b; });
    form(P, [0, 1, 2].map((i) => ({ a: pts[i], b: pts[i + 1], r0: rr[i] * s, r1: rr[i + 1] * s, id: i })), (ton) => manF(ton), s);
    if(!fol) for(const [o2, t2] of big ? [[-0.55, 0], [0.1, 2], [0.65, 2]] : [[0.35, 2]]) for(let i = 0; i < 3; i++){ const A = pts[i], C = pts[i + 1], L = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1, nx = -(C[1] - A[1]) / L, ny = (C[0] - A[0]) / L, w0 = rr[i] * s * o2, w1 = rr[i + 1] * s * o2 * (i === 2 ? 0.6 : 1);
      const n = Math.ceil(L); for(let j = 0; j <= n; j++){ const t = j / n, x = Math.floor(A[0] + (C[0] - A[0]) * t - nx * (w0 + (w1 - w0) * t)), y = Math.floor(A[1] + (C[1] - A[1]) * t - ny * (w0 + (w1 - w0) * t)); if(P.get(x, y) >= 0 && (i < 2 || t < 0.85)) P.px(x, y, M[Math.min(M.length - 1, t2)]); } }
    if(K.rand && !fol) for(let i = 0; i < 3; i++) kap(P, pts[i], 0.5 * s, pts[i + 1], 0.5 * s, () => K.rand); }
  // kroppen: länd, bål, buk, manke, bringa och hals i en enda form
  const nb = W(G.nb), poll = W(G.poll), lag = (p.na ?? R.na) > 70, kroppFn = palsFn(K, 'kropp', q, hd), halsFn = palsFn(K, 'hals', q, nb), kref = [hd, ch, R.rh * s, R.rc * s];
  const delar = [{ a: hd, b: ch, r0: R.rh * s * 0.98, r1: R.rc * s * 0.98, id: 1 }, { a: B(0.05, R.rh * 0.12), r0: R.rh * s * 0.98, id: 1 }, { a: B(0.62, -rB(0.6) * 0.12), r0: rB(0.6) * s, id: 1 }, { a: B(0.86, R.rc * 0.42), r0: R.rc * 0.72 * s, id: 1 }];
  if(!lag) delar.push({ a: B(1.02, R.rc * 0.05), b: nb, r0: R.rc * 0.82 * s, r1: R.nr0 * s, id: 1 }, { a: nb, b: poll, r0: R.nr0 * s, r1: R.nr1 * s, id: 2 });
  const NL = Math.hypot(poll[0] - nb[0], poll[1] - nb[1]) || 1, nA = [(poll[0] - nb[0]) / NL, (poll[1] - nb[1]) / NL];
  form(P, delar, (ton, tf, of, tl, ol, px, py, id) => {
    if(id === 2 || (!lag && (px + 0.5 - nb[0]) * nA[0] + (py + 0.5 - nb[1]) * nA[1] > 0)){ const hx = px + 0.5 - nb[0], hy = py + 0.5 - nb[1], t = kl((hx * nA[0] + hy * nA[1]) / NL, 0, 1), n = hx * nA[1] - hy * nA[0]; return halsFn(ton, t, n / ((R.nr0 + (R.nr1 - R.nr0) * t) * s), t * NL, n, px, py); }
    if(tacke && tf > 0.02 && tf < 0.86 && of > -0.62){ if(of < -0.48 || tf > 0.81) return tkant; const rut = Math.round(px) % 6 === 0 || Math.round(py) % 5 === 0; return tacke[Math.min(3, ton + (rut ? 1 : 0))]; }
    if(schab && tf > 0.3 && tf < 0.76 && of > -0.34) return of < -0.1 || tf < 0.34 || tf > 0.72 ? mix(schab[1], 0xfff8ec, 0.55) : schab[Math.min(3, ton)];
    if(K.al && of > 0.74 && !fol) return K.al;
    return kroppFn(ton, tf, of, tl, ol, px, py); }, 2.2 * s, kref);
  // bogens och flankens linje, så att benen hör till kroppen
  if(big && !tacke){ const linje = (t0, u0, t1, u1, bj) => { const a = B(t0, u0), b = B(t1, u1); for(let i = 0; i <= 12; i++){ const t = i / 12, x = Math.floor(a[0] + (b[0] - a[0]) * t + Math.sin(t * Math.PI) * bj * s), y = Math.floor(a[1] + (b[1] - a[1]) * t), c = P.get(x, y), R1 = c === K.R[1] ? K.R[2] : K.R2 && c === K.R2[1] ? K.R2[2] : c === K.R[2] ? K.R[3] : -1; if(R1 >= 0) P.px(x, y, R1); } };
    linje(0.8, R.rc * 0.45, 0.78, -R.rc * 0.6, -0.9); linje(0.2, -R.rh * 0.05, 0.24, -R.rh * 0.8, 0.7); }
  if(schab){ kap(P, B(0.32, rB(0.32) + 0.1), 0.7 * s, B(0.74, rB(0.74) + 0.1), 0.7 * s, ton => schab[ton > 1 ? 1 : 0]); }
  if(sadel){ const L = LADER, r5 = rB(0.5);
    kap(P, B(0.57, r5 * 0.45), 1.7 * s, B(0.55, -r5 * 0.12), 2.0 * s, (ton, tf, of) => L[Math.min(3, of > 0.62 ? 0 : ton + 1)]);   // kåpan
    kap(P, B(0.4, r5 + 0.5), 1.1 * s, B(0.66, r5 + 0.4), 1.0 * s, ton => L[Math.min(3, ton)]);                         // sitsen
    kap(P, B(0.37, r5 + 1.3), 0.8 * s, B(0.4, r5 + 0.9), 0.8 * s, ton => L[Math.min(3, ton)]);                         // bakvalvet
    kap(P, B(0.68, r5 + 1.0), 0.7 * s, B(0.68, r5 + 0.6), 0.7 * s, ton => L[Math.min(3, ton)]);                        // framvalvet
    const g0 = B(0.6, -r5 * 0.45), g1 = B(0.6, -r5 * 1.02); P.linje(Math.floor(g0[0]), Math.floor(g0[1]), Math.floor(g1[0]), Math.floor(g1[1]), L[3]); if(big) P.linje(Math.floor(g0[0]) + 1, Math.floor(g0[1]), Math.floor(g1[0]) + 1, Math.floor(g1[1]), L[2]);   // sadelgjorden
    if(!o.ryttare){ const s0 = B(0.55, -r5 * 0.1), s1 = B(0.55, -r5 * 0.75); P.linje(Math.floor(s0[0]), Math.floor(s0[1]), Math.floor(s1[0]), Math.floor(s1[1]), L[3]); P.rect(Math.floor(s1[0]) - (q > 1 ? 1 : 0), Math.floor(s1[1]), q + 1, q, STAL[1]); P.px(Math.floor(s1[0]) + q, Math.floor(s1[1]) + q - 1, STAL[3]); } }
  // närmaste benen
  ritaBen(0); ritaBen(1);
  // huvudet, och halsen när den är sänkt framför benen
  const g = { nb, poll, muz: W(G.muz) };
  huvudDel(P, K, R, o, p, s, g, false, !lag);
  // ryttaren: ridbyxor, blanka stövlar, blå kavaj med vit krage och hjälm med skärm
  if(o.ryttare && !fol){ const r5 = rB(0.5), rb = (p.rb || 0) * s, lean = (p.lean || 0.4) * s, S0 = B(0.5, r5 + 1.6), S = [S0[0], S0[1] + rb], F = Math.floor;
    const BYX = [0xfff4dc, 0xeadab4, 0xc6ae84, 0x9c8462], STV = [0xb07c50, 0x7c4e30, 0x563420, 0x3a2218], JACKA = [0x7a9ade, 0x40609e, 0x2c437a, 0x1e2d56], HUD = [0xffe4c8, 0xf6c49c, 0xda9a70, 0xb87850], HAR = [0xc88650, 0x965c34, 0x6c4024];
    const HJ = o.hjalm ? ramp(hex(o.hjalm)) : [0x7a6a74, 0x4c404a, 0x342a32, 0x241c24];
    const kn = B(0.72, r5 * 0.3), ft = B(0.6, -r5 * 0.85), Sh = [S[0] + lean, S[1] - 5.9 * s], Hd = [Sh[0] + 0.6 * s + lean * 0.2, Sh[1] - 3.3 * s];
    const tyg = W(G.nb), hand = p.hand ? [Sh[0] + 2.2 * s, Sh[1] - 5.2 * s] : [tyg[0] - 1.6 * s + up[0] * 2, tyg[1] - 2.6 * s + rb], mun = [g.muz[0] - 1.2 * s, g.muz[1] - 0.4 * s];
    const h2 = p.hand ? [tyg[0] - 1.2 * s, tyg[1] - 2.8 * s] : hand; P.linje(F(h2[0]), F(h2[1]), F(mun[0]), F(mun[1]), LADER[3]);      // tyglarna
    kap(P, [S[0], S[1] + 0.6 * s], 1.5 * s, kn, 1.15 * s, ton => BYX[Math.min(3, ton)]);                                  // låret
    kap(P, kn, 1.05 * s, ft, 0.9 * s, (ton, tf, of) => STV[big && of > 0.1 && of < 0.5 && tf > 0.15 && tf < 0.7 ? 0 : Math.min(3, ton + (tf < 0.12 ? 1 : 0))]);   // stöveln
    if(big){ P.rect(F(ft[0]) - 1, F(ft[1]) - 1, 5, 3, STV[1]); P.rect(F(ft[0]), F(ft[1]) - 1, 4, 1, STV[0]); P.rect(F(ft[0]) - 1, F(ft[1]) + 2, 6, 1, STV[3]); P.rect(F(ft[0]), F(ft[1]) + 3, 4, 1, STAL[2]); P.px(F(ft[0]) + 4, F(ft[1]) + 1, STV[2]); }
    else { P.rect(F(ft[0]), F(ft[1]), 2, 1, STV[2]); P.rect(F(ft[0]) - 1, F(ft[1]) + 1, 3, 1, STAL[2]); }
    form(P, [{ a: [S[0] - 0.1 * s, S[1] - 0.2 * s], b: Sh, r0: 1.6 * s, r1: 1.75 * s }, { a: [S[0] - 1.0 * s, S[1] + 0.3 * s], r0: 1.15 * s }, { a: [Sh[0] + 0.35 * s, Sh[1] + 1.2 * s], r0: 1.8 * s }], ton => JACKA[Math.min(3, ton)], 1.2 * s);   // kavajen med skört
    if(big){ P.linje(F(S[0] + 1.3 * s), F(S[1] - 0.6 * s), F(Sh[0] + 1.7 * s), F(Sh[1] + 1.4 * s), JACKA[3]); for(const t of [0.35, 0.65]) P.px(F(S[0] + (Sh[0] - S[0]) * t + 0.9 * s), F(S[1] + (Sh[1] - S[1]) * t), GUL[1]); }
    kap(P, [Hd[0] - 0.2 * s, Hd[1] + 2.0 * s], 0.9 * s, Sh, 1.0 * s, ton => HUD[Math.min(3, ton + 1)]);
    P.rect(F(Sh[0] - 0.3 * s), F(Sh[1] - 1.3 * s), Math.round(1.8 * s), q, 0xfff8ec); if(big) P.px(F(Sh[0] + 1.2 * s), F(Sh[1] - 1.3 * s) + 2, 0xfff8ec);   // den vita kragen
    const hf = p.svans === 'flyg' ? 1 : 0, sv0 = [Hd[0] - 2.1 * s, Hd[1] + 1.0 * s], sv1 = [Hd[0] - (3.3 + hf * 1.4) * s, Hd[1] + (2.8 - hf * 1.6) * s]; kap(P, sv0, 0.95 * s, sv1, 0.45 * s, ton => HAR[Math.min(2, ton)]);   // hästsvansen
    kap(P, Hd, 2.45 * s, Hd, 2.45 * s, ton => HUD[Math.min(3, ton)]);                                                     // ansiktet
    if(big) P.px(F(Hd[0] + 2.4 * s), F(Hd[1] + 0.7 * s), HUD[1]);                                                         // näsan
    kap(P, [Hd[0] - 1.7 * s, Hd[1] + 0.5 * s], 0.8 * s, [Hd[0] - 1.6 * s, Hd[1] + 1.4 * s], 0.6 * s, ton => HAR[Math.min(2, ton)]);   // håret bakom örat
    kap(P, [Hd[0] - 0.2 * s, Hd[1] - 0.5 * s], 2.8 * s, [Hd[0] - 0.2 * s, Hd[1] - 0.5 * s], 2.8 * s, (ton, tf, of, tl, ol, px, py) => py + 0.5 < Hd[1] - 0.1 * s ? HJ[Math.min(3, ton)] : -1);   // hjälmen
    { const y = F(Hd[1] - 0.1 * s) - 1; P.rect(F(Hd[0] - 2.8 * s), y, Math.round(5 * s), 1, HJ[2]); P.rect(F(Hd[0] + 1.6 * s), y, Math.round(2.1 * s), 1, HJ[1]); if(big){ P.rect(F(Hd[0] + 1.6 * s), y + 1, Math.round(1.9 * s), 1, HJ[3]); P.rect(F(Hd[0] - 1.6 * s), F(Hd[1] - 2.6 * s), 3, 1, 0xffffff); P.linje(F(Hd[0] - 0.7 * s), y + 1, F(Hd[0] + 0.5 * s), F(Hd[1] + 2.2 * s), HJ[3]); } }
    P.rect(F(Hd[0] + 1.0 * s), F(Hd[1] + 0.3 * s), 1, q > 1 ? 2 : 1, 0x2a1a20); if(big) P.px(F(Hd[0] + 1.0 * s) + 1, F(Hd[1] + 0.3 * s) + 1, 0x2a1a20);   // ögat
    P.px(F(Hd[0] + 0.3 * s), F(Hd[1] + 1.2 * s), mix(HUD[1], ROSA, 0.55)); if(big){ P.px(F(Hd[0] + 0.3 * s) + 1, F(Hd[1] + 1.2 * s), mix(HUD[1], ROSA, 0.55)); P.px(F(Hd[0] + 1.5 * s), F(Hd[1] + 1.7 * s), 0xb85a4a); }   // kinden och munnen
    const arm = [Sh[0] - 0.1 * s, Sh[1] + 1.2 * s], arb = p.hand ? [(arm[0] + hand[0]) / 2, (arm[1] + hand[1]) / 2] : [(arm[0] + hand[0]) / 2 - 0.5 * s, (arm[1] + hand[1]) / 2 + 1.0 * s];
    kap(P, arm, 1.15 * s, arb, 1.0 * s, (ton, tf, of) => JACKA[Math.min(3, of < -0.5 ? 3 : ton)]); kap(P, arb, 1.0 * s, hand, 0.8 * s, (ton, tf, of) => JACKA[Math.min(3, of < -0.5 ? 3 : ton)]); P.rect(F(hand[0]), F(hand[1]) - (big ? 1 : 0), q, q, 0xfff8ec); if(big) P.px(F(hand[0]) + 1, F(hand[1]), VITT[2]); }
  // lera och glans i närbilden
  if(o.smuts) o.smuts.forEach((pa, i) => { if(!pa) return; const c = STOR.smuts[i], F = [0x9a7048, 0x745032, 0x563826];
    for(const [dx, dy, t] of [[0, 0, 1], [1, 0, 1], [-1, 0, 0], [0, 1, 2], [1, 1, 2], [2, 0, 1], [-1, 1, 1], [0, -1, 0], [1, -1, 0], [2, 1, 2], [-2, 0, 1], [3, 2, 1], [-2, -2, 1], [0, 2, 2]]){ const x = c[0] + dx, y = c[1] + dy + (o.smutsDy | 0); if(P.get(x, y) >= 0) P.px(x, y, F[t]); } });
  if(o.glans > 0){ const n = Math.round(kl(o.glans, 0, 1) * 9), L = [[0.16, 0.6], [0.8, 0.55], [0.5, 0.72], [0.3, 0.3], [0.68, 0.2], [0.1, 0.1], [0.9, 0.05], [0.42, 0.45], [0.6, 0.6]];
    for(let i = 0; i < n; i++){ const c = B(L[i][0], rB(L[i][0]) * L[i][1]), x = Math.floor(c[0]), y = Math.floor(c[1]); if(P.get(x, y) < 0) continue; P.rect(x, y, 2, 1, 0xffffff); if(i < 3 && o.glans > 0.6){ P.px(x, y - 1, 0xffffff); P.px(x + 2, y, mix(K.R[0], 0xffffff, 0.6)); } } }
  return G;
}

const MATT_HAST = [[38, 32, 17], [44, 38, 20], [28, 28, 13]];   // [b, h, ox] för ponny/fjord, häst och föl
const mattFor = o => o.fol ? MATT_HAST[2] : (RAS[o.ras] || RAS.ponny).stor ? MATT_HAST[1] : MATT_HAST[0];
const rasFor = o => o.fol ? RAS.fol : RAS[o.ras] || RAS.ponny;
const nyckel = (t, o) => t + JSON.stringify([o.ras, o.pals, !!o.fol, o.anim, o.fi | 0, o.schabrak || 0, o.tacke || 0, o.flator || 0, o.lindor || 0, o.hjalm || 0, !!o.ryttare, !!o.sadel, o.smuts ? o.smuts.map(v => v ? 1 : 0).join('') : 0, o.glans ? Math.round(o.glans * 9) : 0, !!o.okand]);
export const MATT = { ponny: [38, 32], hast: [44, 38], fol: [28, 28], ryttare: [48, 44], stor: [88, 64], huvud: [22, 22] };

export function hast(o){ return memo(nyckel('h', o), () => { const [w, h, ox] = mattFor(o), P = Pix(w, h), R = rasFor(o);
  hastRit(P, ox, h - 1, Object.assign({}, o, { ryttare: false, smuts: null, glans: 0 }), pose(o.anim === 'glad' ? 'happy' : o.anim || 'idle', o.fi, R), 1);
  return ut(P, [ox, h - 2, Math.round(R.bl + R.rh + 2), 1]); }); }

export function ryttareHast(o){ return memo(nyckel('r', o), () => { const P = Pix(48, 44), R = rasFor(o);
  hastRit(P, 25, 43, Object.assign({}, o, { ryttare: o.ryttare !== false, smuts: null, glans: 0, fol: false }), pose(o.anim || 'galopp', o.fi, R), 1); return ut(P); }); }
// u2: hästen med ryttare i hinderbanan, dubbelt så stor. Ritad på nytt i skala 2 ur samma skelett (som närbilden i boxen),
// inte förstorad, så att en bildpunkt är 2×2 skärmpunkter som allt annat. Marken under kroppens mitt ligger i (51, 90).
export const STOR_RYTTARE = { b: 102, h: 92, ox: 51, oy: 90 };
export function ryttareHastStor(o){ return memo(nyckel('R', o), () => { const M = STOR_RYTTARE, P = Pix(M.b, M.h), R = rasFor(o);
  hastRit(P, M.ox, M.oy, Object.assign({}, o, { ryttare: o.ryttare !== false, smuts: null, glans: 0, fol: false }), pose(o.anim || 'galopp', o.fi, R), 2); return ut(P); }); }
export function skuggaHast(b){ return memo('sh' + b, () => { const P = Pix(b, 4); P.skugga((b - 1) / 2, 1.5, b / 2 - 0.5, 1.6, 0.26); return P.canvas(); }); }

const STOR_S = 1.9, STOR_OX = 38, STOR_OY = 62;
export const STOR = (() => { const R = RAS.arab, G = geo(R, pose('idle', 0, R));
  const A = geo(R, pose('ater', 0, R));   // u6/m2: munnen när hästen äter, där höhäcken står
  const Dr = geo(R, pose('drick', 0, R));   // a8: munnen när hästen dricker ur hinken
  return { mun: [Math.round(STOR_OX + (G.muz[0] - 0.6) * STOR_S), Math.round(STOR_OY + (G.muz[1] + G.dy + 0.8) * STOR_S)],
    munDrick: [Math.round(STOR_OX + Dr.muz[0] * STOR_S), Math.round(STOR_OY + (Dr.muz[1] + Dr.dy) * STOR_S)],
    munAter: [Math.round(STOR_OX + A.muz[0] * STOR_S), Math.round(STOR_OY + (A.muz[1] + A.dy) * STOR_S)],
    smuts: [[27, 35], [33, 40], [38, 34], [44, 39], [49, 35], [30, 30], [42, 30], [47, 41]], kropp: [22, 28, 55, 44] }; })();
// a8: var mulen är i närbilden för en viss ras och pose (bp i hastStor-canvasen)
export function munStor(ras, anim){ return memo('munS' + ras + anim, () => { const R = RAS[ras] || RAS.ponny, G = geo(R, pose(anim, 0, R)); return [Math.round(STOR_OX + G.muz[0] * STOR_S), Math.round(STOR_OY + (G.muz[1] + G.dy) * STOR_S)]; }); }
// s9: var hoven är (ben i: 0 närmaste bak, 1 närmaste fram) och var manen är (tf 0 manken … 1 nacken) i närbilden
export function hovStor(ras, anim, fi, i){ return memo('hovS' + ras + anim + fi + i, () => { const R = RAS[ras] || RAS.ponny, G = geo(R, pose(anim, fi, R)), e = G.ben[i].e;
  return [Math.round(STOR_OX + e[0] * STOR_S), Math.round(STOR_OY + (e[1] + G.dy) * STOR_S)]; }); }
export function manStor(ras, tf){ return memo('manS' + ras + tf, () => { const R = RAS[ras] || RAS.ponny, G = geo(R, pose('idle', 0, R)), s = STOR_S;
  const W = (a) => [STOR_OX + a[0] * s, STOR_OY + (a[1] + G.dy) * s], nb = W(G.nb), poll = W(G.poll), NL = Math.hypot(poll[0] - nb[0], poll[1] - nb[1]) || 1;
  const nA = [(poll[0] - nb[0]) / NL, (poll[1] - nb[1]) / NL], nn = [nA[1], -nA[0]], nr = (R.nr0 + (R.nr1 - R.nr0) * tf) * s * 0.9;
  return [Math.round(nb[0] + (poll[0] - nb[0]) * tf + nn[0] * nr), Math.round(nb[1] + (poll[1] - nb[1]) * tf + nn[1] * nr)]; }); }
// s8: dressyren: ringen där hästskorna ska träffas (lys = tänd), det vita staketet, bokstavsskyltarna, domarbåset och sanden
export function taktRing(lys){ const l = lys ? 1 : 0; return memo('ring' + l, () => { const P = Pix(24, 24), F = l ? [0xfff8c8, 0xfff0a0, GUL[0]] : [GUL[0], GUL[1], GUL[2]];
  for(let y = 0; y < 24; y++) for(let x = 0; x < 24; x++){ const dx = x - 11.5, dy = y - 11.5, r = Math.hypot(dx, dy); if(r > 10.2 || r < 6.6) continue;
    const ytt = r > 8.4, lj = dx + dy < 0; P.px(x, y, ytt ? (lj ? F[0] : F[1]) : (lj ? F[2] : F[1])); }
  return ut(P); }); }
export function dressyrStaket(){ return memo('drStak', () => { const P = Pix(32, 10);
  for(const x of [3, 19]){ P.rect(x, 2, 2, 8, 0xfff8ec); P.px(x + 1, 3, VITT[2]); P.rect(x, 9, 2, 1, VITT[2]); }
  P.rect(0, 3, 32, 3, 0xfff8ec); P.rect(0, 3, 32, 1, 0xffffff); P.rect(0, 5, 32, 1, VITT[1]); P.rect(0, 6, 32, 1, VITT[2]); return ut(P); }); }
export function bokstavSkylt(){ return memo('drSkylt', () => { const P = Pix(14, 18); P.rect(6, 12, 2, 6, VITT[1]); P.px(7, 13, VITT[2]); P.rect(0, 0, 14, 12, 0xfff8ec); P.rect(0, 0, 14, 1, 0xffffff); P.rect(0, 11, 14, 1, VITT[2]); P.rect(13, 1, 1, 10, VITT[1]); return ut(P); }); }
export function domarbas(fi){ const f = (fi | 0) & 1; return memo('drDom' + f, () => { const P = Pix(30, 34);
  for(let j = 0; j < 6; j++) P.rect(2 + j, 6 - j, 26 - 2 * j, 1, j === 5 ? ROD[0] : ROD[1]); P.rect(1, 6, 28, 2, ROD[2]);
  P.rect(3, 8, 24, 24, 0xfff8ec); P.rect(3, 8, 1, 24, 0xffffff); P.rect(26, 8, 1, 24, VITT[2]); P.rect(3, 31, 24, 1, VITT[2]);
  P.rect(7, 12, 16, 9, INNE); P.rect(7, 12, 16, 1, INNE2); person(P, 10, 13, 71, 0); person(P, 16, 13, 72, f);
  P.rect(6, 21, 18, 2, TRA[1]); P.rect(6, 21, 18, 1, TRA[0]); P.rect(7, 23, 16, 6, ROD[1]); for(let x = 8; x < 23; x += 3) P.rect(x, 23, 1, 6, ROD[2]);
  P.rect(14, 0, 1, 2, TRA[3]); P.rect(15, 0, 4, 2, f ? BLA[1] : BLA[0]); return ut(P, S => S.skugga(15, 33, 13, 1.5, 0.22)); }); }
export function arenaYta(x, y){ const v = (hash(x, y, 11) * 4) | 0; return memo('arY' + v, () => { const P = Pix(16, 16); sandYta(P, 0, 0, 16, 16, v + 60);
  if(v === 1) hovspar(P, 4, 6); if(v === 3){ hovspar(P, 9, 3); hovspar(P, 3, 11); } return P.canvas(); }); }
// s9: en liten grön bock på knappen när vården är gjord i dag
export function bock(){ return memo('bock', () => { const P = Pix(9, 8); karta(P, 1, 1, ['......e', '.....Ee', 'E...Ee.', 'Ee.Ee..', '.EEe...', '..e....']); return ut(P); }); }
// s9: skumbubblor vid badet (n 0–2 = liten … stor), mjuka utan kontur
export function skumBubbla(n){ const k = kl(n | 0, 0, 2); return memo('skumB' + k, () => { const r = [1, 2, 3][k], c = r + 1, P = Pix(c * 2 + 1, c * 2 + 1);
  P.ellips(c, c, r, r, 0xc8e4f0); if(r > 1) P.ellips(c - 0.5, c - 0.5, r - 1, r - 1, 0xfff8ec); else P.px(c, c, 0xfff8ec); P.px(c - (r > 1 ? 1 : 0), c - (r > 1 ? 1 : 0), 0xfff8ec); return P.canvas(); }); }
// s3: tricken (stegra och buga) ritas på en högre och bredare duk, så att huvudet och frambenen får plats. Fotlinjen och
// vänsterkanten är desamma, så hästen står kvar på samma ställe.
export function hastStor(o){ return memo(nyckel('s', o), () => { const trick = o.anim === 'stegra' || o.anim === 'buga', dy = trick ? 24 : 0, P = Pix(trick ? 104 : 88, 64 + dy), R = rasFor(o);
  const a = o.anim === 'glad' ? 'nick' : o.anim === 'stegra' ? 'glad' : o.anim || 'idle';
  hastRit(P, STOR_OX + (o.fol ? 4 : 0), STOR_OY + dy, Object.assign({}, o, { ryttare: false, smutsDy: dy }), pose(a, o.fi, R), o.fol ? 1.7 : STOR_S);
  return ut(P, S => S.skugga(STOR_OX, STOR_OY + dy, 24, 2, 0.16)); }); }

// huvud och hals snett framifrån. s = skalan, (ox, oy) = halsens fot
function huvud34(P, ox, oy, o, p, s){ const fol = !!o.fol, R = rasFor(o), K = PALS[o.pals] || PALS.fux, k = s / 1.5;
  const upp = p.gnagg ? -3 - (p.fi & 1) : p.sover ? 2 : 0, fram = p.gnagg ? 3 : 0;
  const nb = [ox - 3 * k, oy + 4 * k], poll = [ox + (0.5 + fram * 0.3) * k, oy - (12.5 - (fol ? 2 : 0) + (R.stor === 1 ? 1 : 0)) * k + (p.sover ? 2 : 0) * k];
  const hl = R.hl * s * 1.08, ha = rad(p.gnagg ? 22 - (p.fi & 1) * 8 : p.sover ? 72 : 60), muz = [poll[0] + hl * Math.cos(ha), poll[1] + hl * Math.sin(ha)];
  huvudDel(P, K, Object.assign({}, R, { nr0: R.nr0 * 1.12, nr1: R.nr1 * 1.25, hr0: R.hr0 * 1.12, hr1: R.hr1 * 1.18 }), Object.assign({}, o, { ryttare: false }), p, s, { nb, poll, muz }, true); }
export function hastHuvud(o){ return memo(nyckel('hv', o), () => { const P = Pix(22, 22), a = o.anim || 'idle', f = o.fi | 0;
  const p = a === 'gnagg' ? { gnagg: 1, fi: f, mun: 1, ora: 'fram' } : a === 'sover' ? { sover: 1, ora: 'bak' } : { blink: (f & 3) === 3, ora: (f & 3) === 1 ? 'bak' : (f & 3) === 2 ? 'fram' : 0 };
  huvud34(P, 8, 18, o, p, 1.5); return ut(P); }); }
export function portratt(o){ return memo(nyckel('po', o), () => { const P = Pix(24, 24), H = Pix(24, 24), K = PAPPER;
  P.ellips(11.5, 11.5, 11, 11, K[4]); P.ellips(11.5, 11.5, 10, 10, o.okand ? K[2] : K[1]); P.ellips(11, 11, 9, 9, o.okand ? K[2] : K[0]); for(let x = 5; x < 19; x++) P.px(x, 21, K[2]);
  huvud34(H, 9, 20, o, {}, 1.5); H.kontur();
  for(let y = 0; y < 24; y++) for(let x = 0; x < 24; x++){ const c = H.get(x, y); if(c < 0 || (x - 11.5) ** 2 + (y - 11.5) ** 2 > 10.6 ** 2) continue; P.px(x, y, o.okand ? ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255) < 150 ? K[4] : K[3] : c); }
  if(o.okand){ P.rect(11, 8, 3, 1, K[1]); P.px(14, 9, K[1]); P.px(13, 10, K[1]); P.px(12, 11, K[1]); P.px(12, 13, K[1]); }
  return P.canvas(); }); }

// =====================================================================================================================
// GÅRDEN
// =====================================================================================================================
const GRON = [0xb4ec84, 0x62b44a, 0x3a7a34, 0x285a2c], VR = [VITT[0], VITT[0], VITT[2]], TR = [TRA[0], TRA[1], TRA[3]], R3 = r => [r[0], r[1], r[2]];
const lagg = (under, over) => { const c = Object.assign(document.createElement('canvas'), { width: under.width, height: under.height }), g = c.getContext('2d'); g.drawImage(under, 0, 0); g.drawImage(over, 0, 0); return c; };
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
// s2: snötäckt mark: gräddvit snö med mjuka gropar i skuggan, glitter och ett och annat grässtrå som sticker upp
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
const hovspar = (P, x, y, F = SAND) => { P.px(x, y, F[2]); P.px(x + 2, y, F[2]); P.px(x, y + 1, F[2]); P.px(x + 2, y + 1, F[2]); P.px(x + 1, y + 2, F[2]); P.px(x + 1, y + 1, F[1]); };
// s5: den våta sanden vid vattnet och skogsstigens jord med löv och rötter
const VATSAND = [0xd8bc8c, 0xc8a676, 0xa88a5e, 0xe6cfa2];
function stigYta(P, x0, y0, w, h, v){ P.rect(x0, y0, w, h, JORD[1]); const n = Math.round(w * h / 34);
  for(let i = 0; i < n; i++){ const px = x0 + ((hash(i, v, 71) * (w - 3)) | 0), py = y0 + ((hash(i, v, 72) * (h - 1)) | 0), t = hash(i, v, 73);
    if(t < 0.35) P.rect(px, py, 3, 1, JORD[0]); else if(t < 0.68) P.rect(px, py, 3, 1, JORD[2]); else if(t < 0.86){ const c = [GUL[2], 0xe07a30, ROD[2]][i % 3]; P.px(px, py, c); P.px(px + 1, py, mix(c, 0xfff0a0, 0.35)); } else { P.rect(px, py, 2, 1, STEN[1]); P.rect(px, py + 1, 2, 1, JORD[3]); } } }
export function sand(x, y){ const v = (hash(x, y, 5) * 4) | 0; return memo('sand' + v, () => { const P = Pix(16, 16); sandYta(P, 0, 0, 16, 16, v); if(v === 1) hovspar(P, 3, 4); if(v === 3){ hovspar(P, 9, 2); hovspar(P, 4, 10); } return P.canvas(); }); }

// ---------- byggdelar ----------
function tegeltak(P, x, y, w, h, T, off = 0){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const r = j >> 2, yy = j & 3, sk = (i + (r & 1) * 3 + off) % 6, id = Math.floor((i + (r & 1) * 3 + off) / 6), lj = hash(id, r, 17);
  let c = yy === 0 ? T[0] : yy === 3 ? T[2] : lj < 0.16 ? mix(T[1], T[0], 0.45) : lj > 0.86 ? mix(T[1], T[2], 0.6) : T[1]; if(sk === 0 && yy > 0) c = T[3]; else if(sk === 5 && yy === 3) c = T[3]; if(j === h - 1) c = T[3]; P.px(x + i, y + j, c); } }
function bradvagg(P, x, y, w, h, R, n = 5){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const m = i % n, b = Math.floor(i / n), t = hash(b, x, 9); let c = m === n - 1 ? R[2] : m === 0 ? mix(R[1], R[0], 0.55) : t < 0.25 ? mix(R[1], R[2], 0.3) : R[1];
  if(m > 0 && m < n - 1 && hash(b * 7 + m, (y + j) >> 2, 9) < 0.06) c = R[2]; if(j < 3) c = m === n - 1 ? R[3] : j < 2 ? R[2] : mix(R[1], R[2], 0.5); P.px(x + i, y + j, c); } }
function sockel(P, x, y, w, h){ for(let j = 0; j < h; j++) for(let i = 0; i < w; i++){ const s = (i + (j >> 1) * 4) % 8, b = hash(Math.floor((i + (j >> 1) * 4) / 8), j >> 1, 19); P.px(x + i, y + j, j === 0 ? STEN[0] : j === h - 1 ? STEN[3] : s === 7 ? STEN[2] : b < 0.35 ? STEN[0] : STEN[1]); } }
function fonster(P, x, y, w, h, ljus){ bx(P, x, y, w, h, VR); const A = ljus ? [0xfff8c8, GUL[0], GUL[1]] : [0xe4f8fc, VATTEN[0], VATTEN[1]]; for(let j = 0; j < h - 2; j++) for(let i = 0; i < w - 2; i++){ const d = (i + j) % 9; P.px(x + 1 + i, y + 1 + j, d < 2 ? A[0] : j < (h - 2) / 2 ? A[1] : A[2]); }
  P.rect(x + (w >> 1), y + 1, 1, h - 2, VITT[0]); P.rect(x + 1, y + (h >> 1), w - 2, 1, VITT[0]); P.rect(x - 1, y + h, w + 2, 1, VITT[2]); }
function hastskoRit(P, x, y, R){ karta(P, x, y, ['.aaaa.', 'ab..bc', 'ab..bc', 'ab..bc', 'ab..bc', '.b..c.'], { a: R[0], b: R[1], c: R[2] }); }
function hjartaRit(P, x, y, R = ROD){ karta(P, x, y, ['.a.b.', 'abbbb', 'abbbc', '.bbc.', '..c..'], { a: R[0], b: R[1], c: R[2] }); }
function lyktaRit(P, x, y){ P.px(x + 1, y - 2, MORK); P.rect(x, y - 1, 3, 1, STAL[4]); P.rect(x, y, 3, 4, GUL[1]); P.rect(x + 1, y, 1, 3, 0xfff8c8); P.px(x, y, GUL[0]); P.px(x + 2, y + 3, GUL[2]); P.rect(x, y + 4, 3, 1, STAL[4]); }
function blomladaRit(P, x, y, w){ P.rect(x, y + 2, w, 3, TRA[2]); P.rect(x, y + 2, w, 1, TRA[0]); P.rect(x, y + 4, w, 1, TRA[3]); for(let i = 0; i < w; i++){ P.px(x + i, y + 1, GRAS[2 + (i & 1)]); if(hash(i, x, 5) < 0.5) P.px(x + i, y + 2, GRAS[2]); if(i % 3 !== 2) P.px(x + i, y - (i % 3 === 1 ? 1 : 0), [ROD[1], GUL[1], 0xfff8ec, ROSA, LILA[1]][(i * 7 + x) % 5]); if(i % 3 === 1) P.px(x + i, y, GRAS[1]); } }
function dorrblad(P, x, y, w, h, R, V){ for(let i = 0; i < w; i++) for(let j = 0; j < h; j++){ const m = i % 5; P.px(x + i, y + j, m === 4 ? R[2] : m === 0 ? mix(R[1], R[0], 0.5) : R[1]); }
  P.linje(x + 2, y + 3, x + w - 3, y + h - 2, R[2]); P.linje(x + w - 3, y + 3, x + 2, y + h - 2, R[2]); P.linje(x + 2, y + 2, x + w - 3, y + h - 3, V[0]); P.linje(x + w - 3, y + 2, x + 2, y + h - 3, V[0]);
  P.ram(x, y, w, h, R[3]); P.ram(x + 1, y + 1, w - 2, h - 2, V[0]); P.rect(x + 2, y + h - 2, w - 3, 1, V[1]); P.rect(x + w - 2, y + 2, 1, h - 3, V[1]); P.rect(x + 2, y + 2, w - 4, 1, R[2]);
  for(const [a, b] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) P.px(x + a, y + b, STAL[2]); }
// hus med taket sett ovanifrån och fasaden under: (x, y) = takets övre vänstra hörn (fasaden börjar 2 bp in)
function sidohus(P, x, y, w, takH, vaggH, V, T){ tegeltak(P, x, y, w, takH, T); P.rect(x, y, w, 1, mix(T[0], 0xfff8ec, 0.35)); P.rect(x, y + 1, w, 1, T[0]); P.px(x, y, -1); P.rect(x, y + 1, 1, takH - 1, T[0]); P.rect(x + w - 1, y + 1, 1, takH - 1, T[3]);
  P.rect(x, y + takH, w, 1, VITT[0]); P.rect(x, y + takH + 1, w, 1, VITT[2]);
  bradvagg(P, x + 2, y + takH + 2, w - 4, vaggH, V); bx(P, x + 2, y + takH + 2, 3, vaggH, VR); bx(P, x + w - 5, y + takH + 2, 3, vaggH, VR);
  sockel(P, x + 1, y + takH + 2 + vaggH, w - 2, 3); return y + takH + 2; }
// en gavel (triangel) med vindskivor: spets i (cx, y), h bp hög och hw bp halv bredd nertill
function gavel(P, cx, y, h, hw, V, T){ for(let j = 0; j < h; j++){ const a = Math.round((j + 1) * hw / h); for(let i = -a; i < a; i++){ const k = Math.min(i + a, a - 1 - i), v = i < 0; const m = ((i + 400) % 5);
    P.px(cx + i, y + j, k < 2 ? (k === 0 ? (v ? T[0] : T[2]) : v ? mix(T[0], 0xfff8ec, 0.3) : T[1]) : k === 2 ? VITT[0] : k === 3 ? (v ? VITT[1] : VITT[2]) : k < 6 ? (m === 4 ? V[3] : V[2]) : m === 4 ? V[2] : m === 0 ? mix(V[1], V[0], 0.5) : V[1]); } } }

// ---------- stallet ----------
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
export function boxDorr(lage){ return memo('bd' + lage, () => { const hel = lage === 'stangd' || lage === 'las', P = Pix(30, hel ? 30 : 14), las = lage === 'las';
  const R = las ? [STEN[1], STEN[2], STEN[3], STEN[4]] : [TRA[0], TRA[1], TRA[2], TRA[4]], V = las ? [STEN[0], STEN[2]] : [VITT[0], VITT[2]];
  if(hel){ dorrblad(P, 0, 0, 30, 16, R, V); dorrblad(P, 0, 16, 30, 14, R, V);
    if(las){ P.rect(12, 4, 6, 1, STAL[1]); P.rect(11, 5, 2, 3, STAL[1]); P.rect(17, 5, 2, 3, STAL[3]); bx(P, 10, 8, 10, 7, R3(GUL)); P.rect(14, 10, 2, 3, MORK); P.ram(9, 7, 12, 9, GUL[3]); }
    else { P.rect(10, 3, 10, 10, R[1]); P.ram(10, 3, 10, 10, R[3]); hastskoRit(P, 12, 5, R3(STAL)); P.px(13, 7, STAL[4]); P.px(16, 7, STAL[4]); } }
  else { dorrblad(P, 0, 0, 30, 14, R, V); P.rect(0, 0, 30, 1, TRA[0]);
    if(lage === 'tom') for(let x = 2; x < 28; x++){ const t = hash(x, 7, 71); if(t < 0.8) P.px(x, 0, t < 0.35 ? HO[0] : HO[1]); if(t < 0.5) P.px(x, 1, HO[2]); if(t < 0.2){ P.px(x, 2, HO[1]); P.px(x, 3, HO[2]); } if(t > 0.9) P.px(x, 2, HO[3]); } }
  return P.canvas(); }); }
export function namnskylt(farg){ return memo('ns' + farg, () => { const P = Pix(40, 9), R = farg ? ramp(hex(farg)) : [TRA[0], TRA[1], TRA[2], TRA[4]]; platta(P, 0, 0, 40, 9, [TRA[1], TRA[3], TRA[4]], 0x3a2218);
  P.rect(1, 1, 38, 1, TRA[1]); return P.canvas(); }); }
function plankor(P, x0, y0, w, h, ph, R, fro, skarv = true){ for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const r = Math.floor(y / ph), m = y % ph, t = hash(r, fro, 5), sk = Math.round(40 + t * 50); let c = m === ph - 1 ? R[3] : m === 0 ? R[0] : t < 0.35 ? mix(R[1], R[2], 0.35) : R[1]; if(skarv && m < ph - 1 && (x + Math.round(t * 60)) % 96 === sk) c = R[3]; P.px(x0 + x, y0 + y, c); }
  for(let i = 0; i < w * h / 130; i++){ const l = 5 + ((hash(i, fro, 7) * 12) | 0), x = (hash(i, fro, 8) * (w - l)) | 0, r = (hash(i, fro, 9) * Math.ceil(h / ph)) | 0, y = r * ph + 2 + ((hash(i, fro, 10) * Math.max(1, ph - 4)) | 0); if(y < h - 1) P.rect(x0 + x, y0 + y, l, 1, R[2]); } }
const spik = (P, x, y) => { P.px(x, y, STAL[1]); P.px(x, y + 1, TRA[4]); };
const DYNGA = [0x9a7248, 0x74522e, 0x543a24];
function dynga(P, cx, by, n, stor){ const L = stor ? [[0, 0, 3, 2], [-3, 1, 2, 1], [3, 1, 2, 1], [1, -2, 2, 1]] : [[0, 0, 2, 1], [-2, 1, 1, 1], [2, 1, 1, 1], [0, -1, 1, 1]];
  for(let i = 0; i < Math.min(L.length, n + 2); i++){ const [dx, dy, rx, ry] = L[i]; rnd(P, cx + dx, by - 2 + dy, rx, ry, DYNGA); } P.px(cx - 1, by - 1, HO[1]); P.px(cx + 2, by - 2, HO[2]); }
export function godselHog(v){ const k = kl(v | 0, 0, 2); return memo('gh' + k, () => { const P = Pix(8, 5); dynga(P, 3, 4, k, false); return ut(P); }); }
export function godsel(v){ const k = kl(v | 0, 0, 2); return memo('gd' + k, () => { const P = Pix(12, 8); dynga(P, 5, 7, k, true); return ut(P, [5, 6, 5, 1]); }); }

// ---------- hagen ----------
const stolpe = (P, x, y, hh) => { P.rect(x, y, 3, hh, TRA[1]); P.rect(x, y, 1, hh, TRA[0]); P.rect(x + 2, y, 1, hh, TRA[3]); P.rect(x, y, 3, 1, 0xf8d8a0); P.px(x + 2, y, TRA[1]); if(hh > 6){ P.px(x + 1, y + 5, TRA[2]); P.px(x + 1, y + 6, TRA[3]); P.rect(x, y + hh - 1, 3, 1, TRA[3]); } };
const slana = (P, x, y, w) => { for(let i = 0; i < w; i++){ const t = hash(x + i >> 2, y, 77); P.px(x + i, y, TRA[0]); P.px(x + i, y + 1, t < 0.2 ? TRA[3] : TRA[2]); } };
export function hage(b, h){ return memo('hage' + b + 'x' + h, () => { const P = Pix(b, h), n = Math.max(1, Math.round((b - 3) / 16)), m = Math.max(1, Math.round((h - 12) / 16));
  slana(P, 1, 3, b - 2); slana(P, 1, 7, b - 2); P.rect(0, 9, 2, h - 20, TRA[1]); P.rect(0, 9, 1, h - 20, TRA[0]); P.rect(b - 2, 9, 2, h - 20, TRA[1]); P.rect(b - 1, 9, 1, h - 20, TRA[3]);
  for(let i = 0; i <= n; i++) stolpe(P, Math.round(i * (b - 3) / n), 0, 11);
  for(let j = 1; j < m; j++){ const y = Math.round(j * (h - 12) / m); stolpe(P, 0, y, 9); stolpe(P, b - 3, y, 9); }
  return ut(P); }); }
export function hageFram(b){ return memo('hagef' + b, () => { const P = Pix(b, 12), n = Math.max(1, Math.round((b - 3) / 16)), g0 = ((b - 24) >> 1), g1 = g0 + 24;
  slana(P, 1, 3, g0 - 1); slana(P, 1, 7, g0 - 1); slana(P, g1, 3, b - g1 - 1); slana(P, g1, 7, b - g1 - 1);
  for(let i = 0; i <= n; i++){ const x = Math.round(i * (b - 3) / n); if(x + 3 <= g0 - 3 || x >= g1 + 3) stolpe(P, x, 0, 11); }
  stolpe(P, g0 - 3, 0, 11); stolpe(P, g1, 0, 11); P.rect(g0 - 3, 0, 3, 1, VITT[0]); P.rect(g1, 0, 3, 1, VITT[0]);
  return ut(P); }); }
// a11: startfållan vid tävlingsbanan sedd från sidan: b bp bred, 16 bp hög, stolpar var 16:e bp och två slanor i trä
export function falla(b){ return memo('falla' + b, () => { const P = Pix(b, 16), n = Math.max(1, Math.round((b - 3) / 16));
  slana(P, 1, 5, b - 2); slana(P, 1, 10, b - 2);
  for(let i = 0; i <= n; i++) stolpe(P, Math.round(i * (b - 3) / n), 1, 15);
  return ut(P, [(b - 1) / 2, 15, b / 2, 1]); }); }
export function vattenkar(){ return memo('vkar', () => { const P = Pix(20, 12); for(let x = 1; x < 19; x++){ const m = (x - 1) % 4; for(let y = 4; y < 11; y++) P.px(x, y, m === 3 ? TRA[3] : m === 0 ? TRA[0] : TRA[1]); } P.ellips(9.5, 4, 9, 2, TRA[0]); P.ellips(9.5, 4, 8, 1.4, VATTEN[2]); P.rect(3, 4, 13, 1, VATTEN[1]); P.rect(5, 3, 5, 1, VATTEN[0]); P.px(12, 4, 0xffffff); P.px(5, 4, 0xffffff);
  P.rect(1, 6, 18, 1, STAL[2]); P.rect(1, 9, 18, 1, STAL[3]); P.px(3, 6, STAL[0]); P.px(1, 10, -1); P.px(18, 10, -1); return ut(P, [10, 10, 9, 1]); }); }
export function hobal(v){ const k = (v | 0) & 1; return memo('hobal' + k, () => { const P = Pix(16, 14);
  if(k === 0){ for(let y = 0; y < 14; y++) for(let x = 0; x < 16; x++){ const dx = x - 7.5, dy = y - 6.5, r = Math.hypot(dx, dy * 1.12); if(r > 6.9) continue; const a = Math.atan2(dy, dx), sp = (r * 1.0 - a / Math.PI * 1.5 + 9) % 3; P.px(x, y, r > 6 ? HO[dx + dy < 0 ? 1 : 3] : sp < 1 ? HO[3] : dx + dy < -2 ? HO[0] : sp < 2 ? HO[1] : dx + dy > 5 ? HO[2] : HO[1]); } P.px(0, 12, HO[1]); P.px(15, 12, HO[2]); }
  else { for(let y = 2; y < 13; y++) for(let x = 1; x < 15; x++){ const e = Math.min(x - 1, 14 - x); if(e === 0 && (y === 2 || y === 12)) continue; P.px(x, y, y < 4 ? HO[0] : y > 10 ? HO[3] : hash(x, y >> 1, 23) < 0.25 ? HO[2] : hash(x, y, 24) < 0.12 ? HO[0] : HO[1]); } for(const x of [4, 11]){ P.rect(x, 2, 1, 11, ROD[2]); P.px(x, 2, ROD[1]); } P.px(0, 8, HO[1]); P.px(15, 6, HO[1]); }
  return ut(P, [8, 12, 7, 1]); }); }
export function trad(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('trad' + k, () => { const P = Pix(28, 36), G = k === 1 ? [0xd4f084, 0xa6dc60, 0x78b84a, 0x528f3c] : [GRAS[0], GRAS[1], GRAS[2], GRAS[3]];
  const st = k === 1 ? [0xffffff, 0xf0ece0, 0xc4c0b8] : [TRA[1], TRA[2], TRA[4]]; for(let y = 18; y < 34; y++){ const w = y > 31 ? 3 : 2; P.rect(14 - w, y, w * 2, 1, st[1]); P.px(14 - w, y, st[0]); P.px(13 + w, y, st[2]); }
  if(k === 1) for(const y of [21, 25, 29]) P.rect(12 + (y & 1), y, 2, 1, 0x5a4a50); else { P.px(13, 26, TRA[4]); P.px(14, 29, TRA[3]); P.linje(14, 22, 18, 18, TRA[3]); }
  lovverk(P, 14, k === 1 ? 12 : 13, k === 1 ? 9 : 12, k === 1 ? 11 : 11, G, 31 + k);
  if(k === 2) for(const [x, y] of [[6, 10], [12, 5], [19, 9], [9, 16], [16, 17], [22, 14], [14, 11]]){ P.rect(x, y, 2, 2, ROD[1]); P.px(x, y, ROD[0]); P.px(x + 1, y + 1, ROD[2]); }
  return ut(P, [14, 33, 9, 2]); }); }
// s2: julgranen i hagen: fyra våningar gran med snö på grenarna, stjärna i toppen, kulor och ljus som blinkar (fi 0–1)
export function julgran(fi){ const f = (fi | 0) & 1; return memo('gran' + f, () => { const P = Pix(30, 46), cx = 15;
  P.rect(cx - 2, 38, 4, 6, TRA[2]); P.rect(cx - 2, 38, 1, 6, TRA[1]); P.rect(cx + 1, 38, 1, 6, TRA[4]);
  for(let i = 0; i < 4; i++){ const ty = 5 + i * 8, th = 12, hw = 5 + i * 3;
    for(let j = 0; j < th; j++){ const a = Math.max(1, Math.round((j + 1) * hw / th)), y = ty + j;
      for(let x = cx - a; x < cx + a; x++){ const r = (x - (cx - a)) / (2 * a); let c = r < 0.3 ? GRAN[1] : r > 0.72 ? GRAN[3] : GRAN[2];
        if(j === th - 1) c = (x + i) % 3 === 0 ? -1 : GRAN[3]; else if(j > 2 && (x * 7 + j * 3 + i) % 11 === 0) c = GRAN[r < 0.5 ? 0 : 2];
        if(c >= 0) P.px(x, y, c); }
      if(j >= th - 4 && j < th - 1){ P.px(cx - a, y, SNO[0]); P.px(cx + a - 1, y, SNO[2]); } }
    const sy = ty + th - 3, sa = Math.round((th - 2) * hw / th);
    for(let x = cx - sa + 1; x < cx + sa - 1; x++) if(hash(x, i, 91) < 0.55) P.px(x, sy, x < cx ? SNO[0] : SNO[1]); }
  karta(P, cx - 3, 0, ['...Y...', '..YGG..', 'YYYGGGg', '.YGGGg.', '..Gggg.', '.G...g.']);
  for(const [x, y, c] of [[11, 14, ROD], [18, 17, BLA], [9, 23, GUL], [17, 24, ROD], [21, 27, GUL], [7, 32, BLA], [14, 31, ROD], [20, 34, BLA], [12, 40 - 4, GUL]]){
    P.rect(x, y, 2, 2, c[1]); P.px(x, y, c[0]); P.px(x + 1, y + 1, c[2]); }
  const ljus = [[14, 10], [10, 18], [16, 20], [12, 27], [19, 29], [8, 35], [16, 36], [22, 38], [5, 38], [13, 15]];
  ljus.forEach(([x, y], i) => P.px(x, y, (i + f) & 1 ? 0xfff0a0 : GUL[2]));
  return ut(P, [cx, 44, 10, 2]); }); }
export function buske(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('buske' + k, () => { const P = Pix(16, 12); lovverk(P, 8, 6.5, 7, 4.6, [GRAS[0], GRAS[2], GRAS[3], GRAS[4]], 5 + k);
  if(k) for(const [x, y] of [[4, 5], [9, 3], [12, 6], [7, 8]]){ P.px(x, y, k === 1 ? ROD[1] : 0xfff8ec); P.px(x + 1, y, k === 1 ? ROD[1] : GUL[1]); P.px(x, y + 1, k === 1 ? ROD[2] : 0xfff8ec); if(k === 1) P.px(x, y, ROD[0]); }
  return ut(P, [8, 10, 7, 1]); }); }
export function blommor(v){ const k = ((v | 0) % 3 + 3) % 3; return memo('blom' + k, () => { const P = Pix(14, 10), C = [[ROD[0], ROD[1], GUL[1]], [0xffffff, 0xf0e4cc, GUL[1]], [LILA[0], LILA[1], 0xfff0a0]][k];
  for(const [x, y] of [[3, 3], [7, 2], [11, 4]]){ P.rect(x, y + 2, 1, 9 - y - 2, GRAS[3]); P.px(x - 1, y + 4, GRAS[2]); P.px(x + 1, y + 3, GRAS[2]); }
  for(const [x, y] of [[3, 3], [7, 2], [11, 4]]){ P.px(x - 1, y, C[0]); P.px(x + 1, y, C[1]); P.px(x, y - 1, C[0]); P.px(x, y + 1, C[1]); P.px(x, y, C[2]); }
  P.px(1, 8, GRAS[2]); P.px(5, 7, GRAS[1]); P.px(5, 8, GRAS[2]); P.px(9, 8, GRAS[2]); P.px(12, 8, GRAS[1]); return P.canvas(); }); }
export function smasak(id){ return memo('sma' + id, () => { const P = Pix(18, 18);
  if(id === 'mjolk'){ bx(P, 5, 6, 8, 11, [STAL[0], STAL[1], STAL[3]]); P.rect(6, 4, 6, 2, STAL[2]); P.rect(5, 2, 8, 2, STAL[1]); P.rect(5, 2, 8, 1, STAL[0]); P.rect(5, 10, 8, 1, STAL[2]); }
  else if(id === 'lador'){ bx(P, 1, 9, 9, 8, [TRA[0], TRA[1], TRA[3]]); P.rect(2, 12, 7, 1, TRA[3]); for(const [x, y] of [[2, 8], [4, 7], [6, 8]]){ P.rect(x, y, 2, 3, 0xf6a04a); P.px(x, y - 1, GRAS[1]); P.px(x + 1, y - 2, GRAS[2]); } bx(P, 10, 12, 7, 5, [TRA[0], TRA[2], TRA[4]]); P.px(12, 11, ROD[1]); P.px(14, 11, ROD[1]); P.px(13, 10, ROD[0]); }
  else if(id === 'stubbe'){ P.rect(4, 9, 10, 7, TRA[3]); P.rect(4, 9, 1, 7, TRA[2]); P.ellips(8.5, 9, 5, 2, TRA[1]); P.ellips(8.5, 9, 3, 1, TRA[0]); P.px(8, 9, TRA[2]); P.rect(3, 15, 12, 1, TRA[4]); P.px(13, 7, ROD[1]); P.px(12, 7, ROD[1]); P.px(12, 6, 0xfff8ec); }
  else { P.ellips(6, 13, 5, 3, STEN[1]); P.ellips(5, 12, 3, 2, STEN[0]); P.ellips(13, 14, 3, 2, STEN[2]); P.px(12, 13, STEN[1]); P.px(3, 15, GRAS[2]); P.px(16, 15, GRAS[2]); }
  return ut(P, [9, 16, 7, 1]); }); }

// ---------- hindren (delas av gårdens träningsbana och hinderbanan) ----------
// en bom: randig i färgen och vitt, 2 bp tjock, mellan två punkter
function bom(P, x0, y0, x1, y1, C){ const n = Math.max(1, Math.abs(x1 - x0)); for(let i = 0; i <= n; i++){ const x = x0 + i, y = Math.round(y0 + (y1 - y0) * i / n), v = (i >> 2) & 1; P.px(x, y, v ? 0xfff8ec : C[0]); P.px(x, y + 1, v ? VITT[2] : C[2]); if(!v && (i & 3) === 1) P.px(x, y, C[1]); } }
function stod(P, x, y0, y1, C){ P.rect(x, y0, 2, y1 - y0 + 1, VITT[0]); P.rect(x + 1, y0, 1, y1 - y0 + 1, VITT[2]); P.rect(x, y0, 2, 2, C[1]); P.px(x, y0, C[0]); P.rect(x - 1, y1, 4, 1, VITT[1]); P.px(x + 2, y1, VITT[2]); }
export function hinderMatt(id, hojd){ const D = HINDER[id] || HINDER.stang, k = kl(hojd | 0, 0, 5); return [D.b + 6, id === 'vatten' ? 14 : D.h + Math.round(k * 2.4) + 6]; }
function hinderRit(id, farg, hojd, riv){ const D = HINDER[id] || HINDER.stang, k = kl(hojd | 0, 0, 5), [w, h] = hinderMatt(id, hojd), P = Pix(w, h), C = ramp(hex(farg || '#c23e3a')), B = h - 2, topp = B - (D.h + Math.round(k * 2.4)) + 2, nb = 1 + ((k + 1) >> 1), bommar = (y0, y1, x0, x1) => { for(let i = 1; i <= nb; i++) bom(P, x0, Math.round(y0 + (y1 - y0) * i / (nb + 0.4)), x1, Math.round(y0 + (y1 - y0) * i / (nb + 0.4)), C); };
  // den rivna bommen: fi 0 börjar falla, 1 faller, 2 studsar, 3 ligger på marken
  const fall = (x0, x1, y) => { if(riv == null) return bom(P, x0, y, x1, y, C); const f = kl(riv | 0, 0, 3), ned = B - 2 - y;
    if(f === 0) bom(P, x0, y + 1, x1, y + 3, C); else if(f === 1) bom(P, x0, y + Math.round(ned * 0.45), x1, y + Math.round(ned * 0.8), C); else if(f === 2) bom(P, x0 + 1, B - 5, x1 + 1, B - 2, C); else bom(P, x0 + 2, B - 1, Math.min(w - 1, x1 + 2), B - 1, C); };
  if(id === 'kryss'){ const hh = 7 + k * 2; stod(P, 2, B - hh - 4, B, C); stod(P, w - 4, B - hh - 4, B, C);
    if(riv == null || riv < 1){ bom(P, 4, B - hh + (riv === 0 ? 2 : 0), w - 5, B - 3, C); bom(P, 4, B - 3, w - 5, B - hh, C); } else { bom(P, 4, B - 3, w - 5, B - hh, C); fall(4, w - 5, B - hh); } }
  else if(id === 'oxer'){ const d = 10; stod(P, 2 + d, topp - 3, B - 1, C); stod(P, w - 4, topp - 3, B - 1, C); bommar(topp - 1, B - 3, 4 + d, w - 5); bom(P, 4 + d, topp - 1, w - 5, topp - 1, C);
    stod(P, 2, topp, B, C); stod(P, w - 4 - d, topp, B, C); bommar(topp + 2, B - 2, 4, w - 5 - d); fall(4, w - 5 - d, topp + 2); }
  else if(id === 'mur'){ const M = [0xf09a78, 0xd87458, 0xb05642, 0x884034]; stod(P, 2, topp - 2, B, C); stod(P, w - 4, topp - 2, B, C);
    for(let y = topp + 3; y <= B; y++) for(let x = 4; x < w - 4; x++){ const r = (y - topp) >> 1, fog = ((y - topp) & 1) === 1 && false, lod = (x + (r & 1) * 3) % 6 === 0; P.px(x, y, lod ? M[2] : ((y - topp) & 3) === 3 ? M[2] : ((y - topp) & 3) === 0 ? M[0] : M[1]); }
    const block = (x, y, i) => { P.rect(x, y, 4, 2, i & 1 ? 0xfff8ec : C[0]); P.rect(x, y + 1, 4, 1, i & 1 ? VITT[2] : C[2]); };
    for(let i = 0, x = 4; x + 4 <= w - 4; x += 4, i++){ if(riv != null && (i === 1 || i === 2)){ const f = kl(riv | 0, 0, 3), yy = [topp + 2, topp + 2 + Math.round((B - topp) * 0.5), B - 4, B - 1][f]; block(x + (f > 1 ? i * 2 : 0) + (f === 3 ? 2 : 0), Math.min(B - 1, yy + (i === 2 && f < 3 ? 1 : 0)), i); } else block(x, topp + 1, i); } }
  else if(id === 'vatten'){ const y0 = B - 5; for(let y = y0; y <= B; y++) for(let x = 3 + (B - y > 3 ? 1 : 0); x < w - 2 - (y - y0 < 1 ? 1 : 0); x++) P.px(x, y, y === y0 ? VATTEN[0] : y === B ? VATTEN[3] : (x + y * 3) % 9 === 0 ? VATTEN[0] : y > B - 2 ? VATTEN[2] : VATTEN[1]);
    P.rect(2, y0 - 1, w - 4, 1, 0xfff8ec); P.rect(1, B - 6, 2, 7, 0xfff8ec); P.rect(2, B - 6, 1, 7, VITT[2]); P.rect(1, B - 8, 2, 2, C[1]); P.px(1, B - 8, C[0]); P.rect(w - 3, B - 6, 2, 7, 0xfff8ec); P.rect(w - 2, B - 6, 1, 7, VITT[2]); P.rect(w - 3, B - 8, 2, 2, C[1]);
    for(let x = 3; x < 9; x++){ P.px(x, y0 - 2, GRAS[x & 1 ? 2 : 3]); if(x & 1) P.px(x, y0 - 3, GRAS[1]); }
    if(riv != null){ const f = kl(riv | 0, 0, 3), hh = [3, 6, 4, 1][f], mx = w >> 1; for(const dx of [-5, -2, 0, 3, 6]){ const yy = y0 - hh + Math.abs(dx) / 2; P.px(mx + dx * (1 + f * 0.3), yy, 0xffffff); P.px(mx + dx * (1 + f * 0.3), yy + 1, VATTEN[0]); } P.rect(mx - 4 - f, y0 + 2, 9 + f * 2, 1, 0xffffff); } }
  else if(id === 'blom'){ stod(P, 2, topp - 2, B, C); stod(P, w - 4, topp - 2, B, C); if(k > 1) bom(P, 4, Math.round((topp + B - 5) / 2), w - 5, Math.round((topp + B - 5) / 2), C); fall(4, w - 5, topp);
    P.rect(4, B - 3, w - 8, 4, GRON[2]); P.rect(4, B - 3, w - 8, 1, GRON[1]); P.rect(4, B, w - 8, 1, GRON[3]); for(let x = 5; x < w - 5; x++){ P.px(x, B - 4, x & 1 ? GRAS[2] : GRAS[3]); if(x % 3 === 0){ P.px(x, B - 5, [ROSA, 0xfff8ec, C[0]][(x / 3 | 0) % 3]); P.px(x + 1, B - 5, GRAS[1]); } } }
  else { stod(P, 2, topp - 2, B, C); stod(P, w - 4, topp - 2, B, C); bommar(topp, B - 1, 4, w - 5); fall(4, w - 5, topp); }
  return ut(P, [(w - 1) / 2, B, w / 2 - 1, 1]); }
export function hinder(id, farg, hojd){ return memo('hi' + id + farg + (hojd | 0), () => hinderRit(id, farg, hojd, null)); }
export function hinderRiven(id, farg, hojd, fi){ return memo('hr' + id + farg + (hojd | 0) + ',' + (fi | 0), () => hinderRit(id, farg, hojd, kl(fi | 0, 0, 3))); }

// ---------- hindren i närbild (u2: kameran närmare i hinderbanan) ----------
// Ritade på nytt i större format, inte förstorade: dubbelt så höga och 1,5 gånger så breda, med 3 bp tjocka bommar
// (ljus, bas, skugga) och 3 bp breda stöd med ljus vänsterkant. Samma hinder, färger och rivning som i liten skala.
function bom3(P, x0, y0, x1, y1, C){ const n = Math.max(1, Math.abs(x1 - x0)); for(let i = 0; i <= n; i++){ const x = x0 + i, y = Math.round(y0 + (y1 - y0) * i / n), v = Math.floor(i / 6) & 1;
  P.px(x, y, v ? 0xffffff : C[0]); P.px(x, y + 1, v ? 0xfff8ec : C[1]); P.px(x, y + 2, v ? VITT[2] : C[2]); if(!v && i % 6 === 5) P.px(x, y + 1, C[2]); } }
function stod3(P, x, y0, y1, C){ const hh = y1 - y0 + 1; P.rect(x, y0, 3, hh, VITT[0]); P.rect(x, y0, 1, hh, 0xffffff); P.rect(x + 2, y0, 1, hh, VITT[2]);
  P.rect(x, y0, 3, 3, C[1]); P.rect(x, y0, 2, 1, C[0]); P.px(x, y0 + 1, C[0]); P.rect(x + 2, y0 + 1, 1, 2, C[2]);
  for(let y = y0 + 8; y < y1 - 3; y += 7) P.px(x + 1, y, VITT[2]);   // hålen för bomhållarna
  P.rect(x - 1, y1, 5, 1, VITT[1]); P.px(x + 3, y1, VITT[2]); P.px(x - 1, y1, 0xfff8ec); }
export function hinderMattStor(id, hojd){ const D = HINDER[id] || HINDER.stang, k = kl(hojd | 0, 0, 5); return [Math.round((D.b + 6) * 1.5), id === 'vatten' ? 26 : (D.h + Math.round(k * 2.4)) * 2 + 10]; }
function hinderStorRit(id, farg, hojd, riv){ const D = HINDER[id] || HINDER.stang, k = kl(hojd | 0, 0, 5), [w, h] = hinderMattStor(id, hojd), P = Pix(w, h), C = ramp(hex(farg || '#c23e3a'));
  const B = h - 2, topp = B - (D.h + Math.round(k * 2.4)) * 2 + 4, nb = 1 + ((k + 1) >> 1), L = 3, Rr = w - 6, b0 = L + 3, b1 = Rr - 1;
  const bommar = (y0, y1, x0, x1) => { for(let i = 1; i <= nb; i++){ const y = Math.round(y0 + (y1 - y0) * i / (nb + 0.4)); bom3(P, x0, y, x1, y, C); } };
  // den rivna bommen: fi 0 börjar falla, 1 faller, 2 studsar, 3 ligger på marken
  const fall = (x0, x1, y) => { if(riv == null) return bom3(P, x0, y, x1, y, C); if(riv === 4) return; const f = kl(riv | 0, 0, 3), ned = B - 3 - y;   // a1: 4 = bommen har flugit iväg (bomLos)
    if(f === 0) bom3(P, x0, y + 2, x1, y + 5, C); else if(f === 1) bom3(P, x0, y + Math.round(ned * 0.45), x1, y + Math.round(ned * 0.8), C); else if(f === 2) bom3(P, x0 + 2, B - 9, x1 + 2, B - 3, C); else bom3(P, x0 + 3, B - 2, Math.min(w - 1, x1 + 3), B - 2, C); };
  if(id === 'kryss'){ const hh = (7 + k * 2) * 2; stod3(P, L, B - hh - 8, B, C); stod3(P, Rr, B - hh - 8, B, C);
    if(riv == null || riv < 1){ bom3(P, b0, B - hh + (riv === 0 ? 4 : 0), b1, B - 6, C); bom3(P, b0, B - 6, b1, B - hh, C); } else { bom3(P, b0, B - 6, b1, B - hh, C); fall(b0, b1, B - hh); } }
  else if(id === 'oxer'){ const d = 15; stod3(P, L + d, topp - 6, B - 2, C); stod3(P, Rr, topp - 6, B - 2, C); bommar(topp - 2, B - 6, b0 + d, b1); bom3(P, b0 + d, topp - 2, b1, topp - 2, C);
    stod3(P, L, topp, B, C); stod3(P, Rr - d, topp, B, C); bommar(topp + 4, B - 4, b0, b1 - d); fall(b0, b1 - d, topp + 4); }
  else if(id === 'mur'){ const M = [0xf09a78, 0xd87458, 0xb05642, 0x884034]; stod3(P, L, topp - 4, B, C); stod3(P, Rr, topp - 4, B, C);
    for(let y = topp + 5; y <= B; y++) for(let x = b0; x < Rr; x++){ const r = Math.floor((y - topp - 5) / 6), yy = (y - topp - 5) % 6, lod = (x - b0 + (r & 1) * 5) % 10 === 0;
      P.px(x, y, lod ? M[2] : yy === 5 ? M[2] : yy === 0 ? M[0] : x === b0 ? M[0] : M[1]); }
    const block = (x, y, i) => { P.rect(x, y, 6, 3, i & 1 ? 0xfff8ec : C[1]); P.rect(x, y, 6, 1, i & 1 ? 0xffffff : C[0]); P.rect(x, y + 2, 6, 1, i & 1 ? VITT[2] : C[2]); };
    for(let i = 0, x = b0; x + 6 <= Rr; x += 6, i++){ if(riv === 4 && (i === 1 || i === 2)) continue; if(riv != null && (i === 1 || i === 2)){ const f = kl(riv | 0, 0, 3), yy = [topp + 3, topp + 3 + Math.round((B - topp) * 0.5), B - 7, B - 2][f]; block(x + (f > 1 ? i * 3 : 0) + (f === 3 ? 3 : 0), Math.min(B - 2, yy + (i === 2 && f < 3 ? 2 : 0)), i); } else block(x, topp + 2, i); } }
  else if(id === 'vatten'){ const y0 = B - 10; for(let y = y0; y <= B; y++) for(let x = 5 + (B - y > 6 ? 2 : 0); x < w - 4 - (y - y0 < 2 ? 2 : 0); x++) P.px(x, y, y <= y0 + 1 ? VATTEN[0] : y >= B - 1 ? VATTEN[3] : (x + y * 3) % 11 === 0 ? VATTEN[0] : y > B - 4 ? VATTEN[2] : VATTEN[1]);
    for(let x = 8; x < w - 8; x += 9){ P.rect(x, y0 + 4, 3, 1, 0xffffff); P.px(x + 1, y0 + 3, VATTEN[0]); }
    P.rect(3, y0 - 2, w - 6, 2, 0xfff8ec); P.rect(3, y0 - 1, w - 6, 1, VITT[2]);
    for(const x of [1, w - 4]){ P.rect(x, B - 12, 3, 13, 0xfff8ec); P.rect(x, B - 12, 1, 13, 0xffffff); P.rect(x + 2, B - 12, 1, 13, VITT[2]); P.rect(x, B - 16, 3, 4, C[1]); P.rect(x, B - 16, 2, 1, C[0]); P.rect(x + 2, B - 15, 1, 3, C[2]); }
    for(let x = 5; x < 17; x++){ P.px(x, y0 - 3, GRAS[x & 1 ? 2 : 3]); if(x & 1) P.px(x, y0 - 4, GRAS[1]); if(x % 4 === 1) P.px(x, y0 - 5, GRAS[0]); }
    if(riv != null){ const f = kl(riv | 0, 0, 3), hh = [6, 12, 8, 2][f], mx = w >> 1; for(const dx of [-8, -3, 0, 4, 9]){ const xx = Math.round(mx + dx * (1 + f * 0.3)), yy = Math.round(y0 - hh + Math.abs(dx) / 2); P.rect(xx, yy, 2, 2, 0xffffff); P.rect(xx, yy + 2, 2, 1, VATTEN[0]); } P.rect(mx - 6 - f * 2, y0 + 3, 13 + f * 4, 1, 0xffffff); } }
  else if(id === 'blom'){ stod3(P, L, topp - 4, B, C); stod3(P, Rr, topp - 4, B, C); if(k > 1){ const y = Math.round((topp + B - 10) / 2); bom3(P, b0, y, b1, y, C); } fall(b0, b1, topp);
    P.rect(b0, B - 6, b1 - b0 + 1, 7, GRON[2]); P.rect(b0, B - 6, b1 - b0 + 1, 1, GRON[1]); P.rect(b0, B - 5, 1, 6, GRON[1]); P.rect(b0, B, b1 - b0 + 1, 1, GRON[3]); for(let x = b0 + 4; x < b1; x += 6) P.rect(x, B - 3, 2, 1, GRON[3]);
    for(let x = b0 + 1; x < b1; x++){ P.px(x, B - 7, x & 1 ? GRAS[2] : GRAS[3]); if(x % 3 === 0) P.px(x, B - 8, GRAS[1]); }
    for(let x = b0 + 2, i = 0; x < b1 - 1; x += 4, i++){ const c = [ROSA, 0xfff8ec, C[0], GUL[1]][i % 4]; P.px(x, B - 10, c); P.px(x - 1, B - 9, c); P.px(x + 1, B - 9, c); P.px(x, B - 8, c); P.px(x, B - 9, GUL[0]); } }
  else { stod3(P, L, topp - 4, B, C); stod3(P, Rr, topp - 4, B, C); bommar(topp, B - 2, b0, b1); fall(b0, b1, topp); }
  return ut(P, [(w - 1) / 2, B, w / 2 - 1, 1.5]); }
export function hinderStor(id, farg, hojd){ return memo('HI' + id + farg + (hojd | 0), () => hinderStorRit(id, farg, hojd, null)); }
export function hinderRivenStor(id, farg, hojd, fi){ return memo('HR' + id + farg + (hojd | 0) + ',' + (fi | 0), () => hinderStorRit(id, farg, hojd, kl(fi | 0, 0, 4))); }
// a1: en lös bom som snurrar mot kameran efter en rivning. len bp lång, 3 bp tjock (ljus, bas, skugga, ljuset alltid uppåt),
// randig i färgen och vitt som bom3. fi 0–7 = vinkeln i steg om 22,5° (0 = vågrät, 4 = lodrät). Mitten i canvasens mitt.
export function bomLos(farg, len, fi){ const f = ((fi | 0) % 8 + 8) % 8; return memo('BL' + farg + len + ',' + f, () => { const S = len + 6, P = Pix(S, S), C = ramp(hex(farg || '#c23e3a')), a = f * Math.PI / 8;
  const dx = Math.cos(a), dy = Math.sin(a); let nx = -dy, ny = dx; if(ny < 0 || (ny === 0 && nx < 0)){ nx = -nx; ny = -ny; } const c = (S - 1) / 2;
  for(let y = 0; y < S; y++) for(let x = 0; x < S; x++){ const rx = x - c, ry = y - c, u = rx * dx + ry * dy, w = rx * nx + ry * ny; if(Math.abs(u) > len / 2 || Math.abs(w) > 1.5) continue;
    const k = w < -0.5 ? 0 : w < 0.5 ? 1 : 2, v = Math.floor((u + len / 2) / 6) & 1; P.px(x, y, v ? [0xffffff, 0xfff8ec, VITT[2]][k] : C[k]); }
  return ut(P); }); }

export function banaMini(){ return memo('banamini', () => { const M = Pix(112, 56), P = Pix(112, 56), cx = 55.5, cy = 29;
  for(let y = 0; y < 56; y++) for(let x = 0; x < 112; x++){ const d = ((x - cx) / 53) ** 2 + ((y - cy) / 24) ** 2; if(d > 1) continue; const t = hash(x, y, 81);
    M.px(x, y, d > 0.93 ? (y > cy ? SAND[2] : SAND[1]) : t < 0.06 ? SAND[1] : t > 0.97 ? 0xfff0c4 : SAND[0]); }
  hovspar(M, 30, 20); hovspar(M, 36, 17); hovspar(M, 70, 38); hovspar(M, 77, 36); hovspar(M, 48, 40);
  // det vita staketet runt, med ingången nederst mitt på
  const N = 28, pt = i => { const a = i / N * Math.PI * 2 + Math.PI / 2 + Math.PI / N; return [Math.round(cx + Math.cos(a) * 54), Math.round(cy + Math.sin(a) * 25)]; };
  for(let i = 0; i < N; i++){ const a = pt(i), b = pt(i + 1), oppen = i === N - 1; if(!oppen){ P.linje(a[0], a[1] - 3, b[0], b[1] - 3, 0xfff8ec); P.linje(a[0], a[1] - 1, b[0], b[1] - 1, VITT[1]); } }
  for(let i = 0; i < N; i++){ const a = pt(i); P.rect(a[0], a[1] - 4, 2, 5, 0xfff8ec); P.rect(a[0] + 1, a[1] - 3, 1, 4, VITT[2]); }
  const c = P.canvas(), g = c.getContext('2d'), u = M.canvas().getContext('2d');
  const H = Pix(112, 56); for(const [f, x, y, blom] of [[ROD, 28, 16, 0], [BLA, 72, 14, 0], [[ROSA, ROSA, 0xd0648e], 50, 30, 1]]){ H.rect(x, y, 2, 8, 0xfff8ec); H.rect(x + 1, y, 1, 8, VITT[2]); H.rect(x + 12, y, 2, 8, 0xfff8ec); H.rect(x + 13, y, 1, 8, VITT[2]); H.rect(x, y, 2, 2, f[1]); H.rect(x + 12, y, 2, 2, f[1]); bom(H, x + 2, y + 3, x + 11, y + 3, f); if(blom){ H.rect(x + 2, y + 6, 10, 2, GRON[2]); for(let i = 0; i < 5; i++) H.px(x + 3 + i * 2, y + 5, i & 1 ? 0xfff8ec : ROSA); } else bom(H, x + 2, y + 6, x + 11, y + 6, f); M.skugga(x + 7, y + 8, 7, 1, 0.22); }
  g.drawImage(H.canvas(), 0, 0);
  const K = Pix(112, 56), im = g.getImageData(0, 0, 112, 56).data; for(let i = 0; i < 112 * 56; i++) if(im[i * 4 + 3] > 250) K.px(i % 112, (i / 112) | 0, (im[i * 4] << 16) | (im[i * 4 + 1] << 8) | im[i * 4 + 2]);
  K.kontur(); u.drawImage(c, 0, 0); u.drawImage(K.canvas(), 0, 0); return u.canvas; }); }

// ---------- byggnaderna ----------
export const BYGGSTORLEK = { sadel: [64, 56], bete: [96, 48], ridhus: [96, 60], folstall: [64, 56], bassang: [80, 52], arena: [96, 64] };
const FOLK = [0xe8604c, 0x5a90dc, 0xf6d050, 0x86c04a, 0xa874d0, 0xf592b8, 0xfff8ec, 0xf6a04a], HUDAR = [0xf4c098, 0xf6d2c0, 0xd8945c, 0xa86a40, 0x6c4028], HARF = [0x8e5630, 0x3a2a2c, 0xf2c860, 0xb4541e];
function person(P, x, y, i, upp){ const c = FOLK[(hash(i, 3, 1) * 8) | 0], hd = HUDAR[(hash(i, 5, 2) * 5) | 0], har = HARF[(hash(i, 7, 3) * 4) | 0], hatt = hash(i, 9, 4) < 0.18;
  P.rect(x, y + 3, 4, 3, c); P.px(x, y + 3, mix(c, 0xfff8ec, 0.4)); P.rect(x + 3, y + 3, 1, 3, mix(mul(c, 0.78), 0x4a2a40, 0.12)); P.px(x + 1, y + 4, mix(c, 0xfff8ec, 0.25));
  P.rect(x, y, 3, 3, hd); P.px(x, y + 2, mul(hd, 0.86)); P.rect(x, y, 3, 1, hatt ? c : har); P.px(x, y + 1, har); if(hatt) P.px(x + 3, y, c); P.px(x + 2, y + 1, 0x4a2c30);
  if(upp){ P.px(x - 1, y + 1, hd); P.px(x + 4, y + 1, hd); P.px(x - 1, y + 2, c); P.px(x + 4, y + 2, c); } }
function flagga(P, x, y, c, fi, hh = 8){ const R = ramp(c), f = fi & 3; P.rect(x, y, 1, hh, STAL[3]); P.px(x, y - 1, GUL[1]);
  for(let i = 0; i < 6; i++){ const dy = [0, 1, 0, -1][(i + f) & 3] > 0 && i > 1 ? 1 : 0; P.px(x + 1 + i, y + dy, R[0]); P.px(x + 1 + i, y + 1 + dy, R[1]); if(i < 5) P.px(x + 1 + i, y + 2 + dy, R[1]); if(i < 4) P.px(x + 1 + i, y + 3 + dy, R[2]); } }
const BYGG = {
  sadel(P){ const V = [0xf0c890, 0xd8a868, 0xb4844c, 0x8c6236], vy = sidohus(P, 3, 3, 58, 19, 26, V, TEGEL);
    P.rect(46, 0, 6, 6, STEN[1]); P.rect(46, 0, 6, 1, STEN[0]); P.rect(51, 0, 1, 6, STEN[2]); P.rect(45, 0, 8, 1, STEN[2]);
    bx(P, 11, vy + 6, 14, 20, VR); dorrblad(P, 12, vy + 7, 12, 19, [TRA[0], TRA[2], TRA[3], TRA[4]], [TRA[1], TRA[3]]); P.px(21, vy + 17, GUL[1]); hastskoRit(P, 15, vy - 1 + 1, R3(STAL));
    bx(P, 32, vy + 5, 20, 15, VR); P.rect(33, vy + 6, 18, 13, INNE); P.rect(33, vy + 6, 18, 2, INNE2); P.rect(34, vy + 9, 16, 1, TRA[3]);
    for(const x of [35, 43]){ P.rect(x + 1, vy + 10, 5, 2, LADER[0]); P.rect(x, vy + 12, 7, 3, LADER[1]); P.rect(x + 1, vy + 15, 5, 2, LADER[2]); P.px(x + 1, vy + 10, 0xe8b878); P.px(x + 3, vy + 17, STAL[1]); }
    P.rect(42, vy + 6, 1, 13, VITT[0]); blomladaRit(P, 33, vy + 20 - 2, 18); lyktaRit(P, 27, vy + 8); },
  bete(P, fi, M){ for(let y = 6; y < 46; y++) for(let x = 2; x < 94; x++){ const t = hash(x, y, 91); M.px(x, y, t < 0.1 ? GRAS[1] : t > 0.95 ? 0xc8ec78 : GRAS[0]); }
    for(let i = 0; i < 26; i++){ const x = 5 + ((hash(i, 1, 92) * 84) | 0), y = 12 + ((hash(i, 2, 92) * 28) | 0); M.px(x, y, GRAS[2]); M.px(x + 1, y, GRAS[2]); M.px(x, y - 1, GRAS[2]); if(i % 3 === 0) M.px(x + 1, y - 1, i % 2 ? 0xfff8ec : ROSA); }
    slana(P, 1, 3, 94); slana(P, 1, 7, 94); for(let i = 0; i <= 6; i++) stolpe(P, Math.round(i * 93 / 6), 0, 11);
    P.rect(0, 9, 2, 28, TRA[1]); P.rect(0, 9, 1, 28, TRA[0]); P.rect(94, 9, 2, 28, TRA[1]); P.rect(95, 9, 1, 28, TRA[3]); stolpe(P, 0, 20, 9); stolpe(P, 93, 20, 9);
    slana(P, 1, 39, 94); slana(P, 1, 43, 94); for(let i = 0; i <= 6; i++) stolpe(P, Math.round(i * 93 / 6), 36, 11);
    // höhäcken
    P.rect(38, 16, 2, 16, TRA[2]); P.rect(56, 16, 2, 16, TRA[3]); P.rect(36, 14, 24, 2, TRA[1]); P.rect(36, 14, 24, 1, TRA[0]); P.rect(40, 16, 16, 9, HO[1]);
    for(let x = 40; x < 56; x++){ const t = hash(x, 4, 93); P.px(x, 16, HO[0]); if(t < 0.4) P.px(x, 15, HO[0]); if(t > 0.6) P.px(x, 25, HO[2]); if((x & 3) === 0) P.rect(x, 17, 1, 9, TRA[2]); P.px(x, 24, HO[2]); }
    P.rect(38, 26, 20, 2, TRA[1]); P.rect(38, 27, 20, 1, TRA[3]); P.px(42, 29, HO[1]); P.px(51, 30, HO[2]); P.px(47, 29, HO[1]); },
  ridhus(P){ const T = [0xfcf4e0, 0xeadfc4, 0xd0c2a2, 0xa89878], vy = sidohus(P, 2, 2, 92, 20, 30, STALLR, T);
    for(let x = 12; x < 92; x += 12) P.rect(x, 4, 1, 17, T[2]); P.rect(2, 2, 92, 1, 0xffffff);
    for(const x of [9, 21, 67, 79]){ bx(P, x, vy + 4, 9, 18, VR); P.rect(x + 1, vy + 5, 7, 16, VATTEN[1]); P.rect(x + 1, vy + 5, 7, 6, VATTEN[0]); P.rect(x + 4, vy + 5, 1, 16, VITT[0]); P.rect(x + 1, vy + 12, 7, 1, VITT[0]); P.px(x + 2, vy + 6, 0xffffff); P.px(x + 2, vy + 7, 0xffffff); }
    bx(P, 34, vy + 4, 28, 26, VR); dorrblad(P, 35, vy + 5, 13, 25, [TRA[0], TRA[1], TRA[2], TRA[4]], [VITT[0], VITT[2]]); dorrblad(P, 48, vy + 5, 13, 25, [TRA[0], TRA[1], TRA[2], TRA[4]], [VITT[0], VITT[2]]);
    hastskoRit(P, 45, vy - 2, R3(GUL)); lyktaRit(P, 31, vy + 8); lyktaRit(P, 63, vy + 8); },
  folstall(P){ const R = STALLR; bradvagg(P, 8, 26, 48, 24, R); bx(P, 8, 26, 3, 24, VR); bx(P, 53, 26, 3, 24, VR); sockel(P, 7, 50, 50, 3); gavel(P, 32, 2, 25, 29, R, TEGEL);
    bx(P, 27, 12, 10, 8, VR); P.rect(28, 13, 8, 6, INNE); P.rect(28, 16, 8, 3, HO[1]); P.px(29, 15, HO[0]); P.px(33, 15, HO[0]); P.px(31, 16, HO[0]);
    bx(P, 14, 30, 16, 20, VR); dorrblad(P, 15, 31, 14, 19, [TRA[0], TRA[1], TRA[2], TRA[4]], [VITT[0], VITT[2]]); P.rect(19, 35, 7, 7, TRA[1]); hjartaRit(P, 20, 36);
    bx(P, 36, 31, 14, 13, VR); P.rect(37, 32, 12, 11, INNE); P.rect(37, 32, 12, 2, INNE2);
    const H = Pix(14, 13); huvud34(H, 4, 12, { ras: 'ponny', pals: 'fux', fol: true }, {}, 1.05); H.kontur(); for(let y = 0; y < 11; y++) for(let x = 0; x < 12; x++){ const c = H.get(x, y + 1); if(c >= 0) P.px(37 + x, 32 + y, c); }
    blomladaRit(P, 36, 43, 14); lyktaRit(P, 32, 33); },
  bassang(P, fi){ const f = fi & 3; platta(P, 2, 8, 76, 40, [STEN[0], STEN[1], STEN[2]], STEN[3]); for(let x = 8; x < 76; x += 9){ P.px(x, 10, STEN[2]); P.px(x + 3, 45, STEN[2]); } for(let y = 14; y < 44; y += 8){ P.px(4, y, STEN[2]); P.px(75, y + 3, STEN[2]); }
    for(let y = 13; y < 43; y++) for(let x = 7; x < 73; x++){ if((x === 7 || x === 72) && (y === 13 || y === 42)) continue; const v = ((x + f * 2 + (y >> 2) * 5) % 13), rad = (y + f) % 6;
      P.px(x, y, y < 15 ? VATTEN[3] : rad === 0 && v < 5 ? VATTEN[0] : rad === 3 && v > 8 ? VATTEN[2] : VATTEN[1]); }
    P.rect(7, 13, 66, 1, VATTEN[4]); for(const [x, y] of [[20, 20], [52, 34], [40, 24], [62, 19]]){ const a = (f + x) & 3; if(a < 2){ P.px(x, y, 0xffffff); P.px(x - 1, y, VATTEN[0]); P.px(x + 1, y, VATTEN[0]); P.px(x, y - 1, VATTEN[0]); P.px(x, y + 1, VATTEN[0]); } }
    // rampen ner i vattnet
    for(let i = 0; i < 16; i++){ const y = 26 + (i >> 2); P.rect(3 + i, 24, 1, 12, i < 6 ? TRA[1] : mix(TRA[2], VATTEN[2], (i - 5) / 12)); if(i % 4 === 3) P.rect(3 + i, 24, 1, 12, i < 6 ? TRA[3] : mix(TRA[4], VATTEN[3], (i - 5) / 12)); }
    P.rect(3, 23, 9, 1, TRA[0]); P.rect(3, 36, 9, 1, TRA[4]);
    // stänk och en badring
    for(const [dx, dy] of [[-3, -2 - (f & 1)], [0, -4 + (f >> 1)], [3, -2 - ((f + 1) & 1)], [-5, 0], [5, 0]]) P.px(46 + dx, 30 + dy, 0xffffff); P.rect(43, 31, 7, 1, VATTEN[0]);
    bx(P, 60, 2, 14, 7, [BLA[0], BLA[1], BLA[2]]); P.rect(62, 4, 10, 1, 0xfff8ec); P.rect(62, 6, 10, 1, 0xfff8ec); P.rect(61, 9, 1, 3, STAL[3]); P.rect(72, 9, 1, 3, STAL[3]); },
  arena(P, fi){ const f = fi & 3; P.rect(3, 9, 90, 36, 0x4a3038);
    // läktaren i tre trappsteg med tak
    for(let r = 0; r < 3; r++){ const y = 16 + r * 9; P.rect(4, y + 6, 88, 3, [STEN[0], STEN[1], STEN[1]][r]); P.rect(4, y + 8, 88, 1, STEN[2]); for(let i = 0; i < 16; i++) person(P, 6 + i * 5 + (r & 1) * 2, y, i + r * 20, ((i + r + f) & 3) === 0); }
    P.rect(2, 12, 2, 34, VITT[0]); P.rect(3, 12, 1, 34, VITT[2]); P.rect(92, 12, 2, 34, VITT[0]); P.rect(93, 12, 1, 34, VITT[2]);
    for(let x = 0; x < 96; x++){ const v = (x >> 3) & 1; P.rect(x, 7, 1, 5, v ? 0xfff8ec : ROD[1]); P.px(x, 7, v ? 0xffffff : ROD[0]); P.px(x, 12, v ? VITT[2] : ROD[2]); if((x & 7) > 0 && (x & 7) < 7) P.px(x, 13, v ? VITT[1] : ROD[1]); }
    flagga(P, 10, 0, 0x5a90dc, f, 7); flagga(P, 46, 0, 0xf6d050, f + 1, 7); flagga(P, 80, 0, 0xe8604c, f + 2, 7);
    // sarg och skylt
    P.rect(1, 46, 94, 9, 0xfff8ec); P.rect(1, 46, 94, 1, 0xffffff); P.rect(1, 54, 94, 1, VITT[2]); for(let x = 12; x < 94; x += 14) P.rect(x, 47, 1, 7, VITT[1]);
    for(const [x, c] of [[6, BLA], [34, ROD], [62, GUL], [84, BLA]]){ P.ellips(x + 2, 50, 2, 2, c[1]); P.px(x + 2, 50, 0xfff8ec); P.px(x + 1, 53, c[2]); P.px(x + 3, 53, c[1]); }
    sockel(P, 0, 55, 96, 5); bx(P, 40, 44, 16, 12, [TRA[0], TRA[1], TRA[3]]); hastskoRit(P, 45, 47, R3(GUL)); },
};
export function byggnad(id, fi){ const f = (id === 'bassang' || id === 'arena') ? (fi | 0) & 3 : 0; return memo('bygg' + id + f, () => { const [w, h] = BYGGSTORLEK[id] || BYGGSTORLEK.sadel, P = Pix(w, h), M = Pix(w, h);
  (BYGG[id] || BYGG.sadel)(P, f, M); P.kontur();
  const S = Pix(w, h); if(id !== 'bete' && id !== 'bassang') S.rect(2, h - 4, w - 4, 3, 0x1e1a14, 0.26);
  const c = S.canvas(), g = c.getContext('2d'); g.drawImage(M.canvas(), 0, 0); g.drawImage(P.canvas(), 0, 0); return c; }); }
function jordYta(M, w, h, v){ const cx = (w - 1) / 2, cy = (h - 1) / 2 + 2; for(let y = 0; y < h; y++) for(let x = 0; x < w; x++){ const d = ((x - cx) / (w / 2 - 1)) ** 2 + ((y - cy) / (h / 2 - 3)) ** 2 + (hash(x >> 1, y >> 1, v) - 0.5) * 0.14; if(d > 1) continue; M.px(x, y, d > 0.86 ? (y < cy ? JORD[3] : JORD[2]) : d > 0.6 && hash(x >> 2, y >> 1, v + 2) < 0.4 ? mix(JORD[1], JORD[2], 0.45) : JORD[1]); }
  for(let i = 0; i < w * h / 90; i++){ const x = 4 + ((hash(i, 1, v + 5) * (w - 10)) | 0), y = 6 + ((hash(i, 2, v + 5) * (h - 10)) | 0); if(M.get(x, y) < 0 || M.get(x + 2, y) < 0) continue; const t = hash(i, 3, v); if(t < 0.5){ M.rect(x, y, 3, 1, JORD[0]); M.rect(x, y + 1, 3, 1, JORD[2]); } else if(t < 0.8){ M.rect(x, y, 2, 1, STEN[0]); M.rect(x, y + 1, 2, 1, STEN[2]); } else M.px(x, y, JORD[3]); } }
export function byggplats(b, h, fi){ const f = (fi | 0) & 3; return memo('bp' + b + 'x' + h + f, () => { const P = Pix(b, h), M = Pix(b, h), cx = b >> 1, B = h - 5; jordYta(M, b, h, 7);
  // ställningen och en halvfärdig vägg
  const sw = Math.min(b - 20, 44), sx = cx - (sw >> 1), sh = Math.min(h - 16, 34), sy = B - sh;
  bradvagg(P, sx + 3, B - Math.round(sh * 0.5), sw - 6, Math.round(sh * 0.5), STALLR); for(let x = sx + 3; x < sx + sw - 3; x += 5) if(hash(x, 1, 3) < 0.5) P.rect(x, B - Math.round(sh * 0.5) - 3, 4, 3, TRA[1]);
  for(const x of [sx, sx + (sw >> 1) - 1, sx + sw - 3]){ P.rect(x, sy, 3, sh, TRA[1]); P.rect(x, sy, 1, sh, TRA[0]); P.rect(x + 2, sy, 1, sh, TRA[3]); }
  for(const y of [sy + 3, sy + Math.round(sh * 0.5)]){ P.rect(sx - 2, y, sw + 4, 2, TRA[0]); P.rect(sx - 2, y + 1, sw + 4, 1, TRA[2]); }
  P.linje(sx + 2, sy + 5, sx + (sw >> 1) - 2, sy + Math.round(sh * 0.5) - 1, TRA[3]); P.linje(sx + sw - 4, sy + 5, sx + (sw >> 1) + 1, sy + Math.round(sh * 0.5) - 1, TRA[3]);
  // brädstapel och avspärrning
  for(let i = 0; i < 3; i++){ P.rect(4 + i, B - 2 - i * 2, 12 - i * 2, 2, TRA[i & 1 ? 1 : 0]); P.rect(4 + i, B - 1 - i * 2, 12 - i * 2, 1, TRA[2]); }
  const ax = b - 20; for(let i = 0; i < 16; i++){ const v = (i >> 2) & 1; P.px(ax + i, B - 6, v ? 0xfff8ec : ROD[1]); P.px(ax + i, B - 5, v ? VITT[2] : ROD[2]); } P.rect(ax + 1, B - 7, 2, 8, TRA[2]); P.rect(ax + 13, B - 7, 2, 8, TRA[3]);
  // dammoln
  const D = [0xfff8ec, VITT[1], VITT[2]]; for(const [dx, dy, r] of [[-sw * 0.3, -2, 2], [sw * 0.2, -sh * 0.55, 2], [sw * 0.42, -4, 3]]){ const k = (f + Math.round(dx)) & 3; if(k === 3) continue; rnd(P, Math.round(cx + dx + k), Math.round(B + dy - k * 2), r + (k > 1 ? 0 : 1), r, D); }
  P.kontur(); const c = M.canvas(); c.getContext('2d').drawImage(P.canvas(), 0, 0); return c; }); }
export function tomt(b, h, last){ return memo('tomt' + b + 'x' + h + (last ? 1 : 0), () => { const P = Pix(b, h), M = Pix(b, h), cx = b >> 1, cy = (h >> 1) + 2; jordYta(M, b, h, last ? 13 : 9);
  for(let i = 0; i < 6; i++){ const x = 6 + ((hash(i, 1, 17) * (b - 14)) | 0), y = 8 + ((hash(i, 2, 17) * (h - 16)) | 0); if(M.get(x, y) >= 0){ M.px(x, y, GRAS[2]); M.px(x + 1, y - 1, GRAS[1]); M.px(x + 2, y, GRAS[3]); } }
  const T = last ? [STEN[0], STEN[1], STEN[3]] : TR; P.rect(cx - 1, cy - 2, 2, 9, last ? STEN[3] : TRA[3]); P.rect(cx - 1, cy - 2, 1, 9, last ? STEN[2] : TRA[2]); bx(P, cx - 8, cy - 11, 16, 10, T); P.px(cx - 6, cy - 9, T[2]); P.px(cx + 5, cy - 9, T[2]);
  if(last){ P.rect(cx - 2, cy - 9, 4, 1, STAL[4]); P.px(cx - 2, cy - 8, STAL[4]); P.px(cx + 1, cy - 8, STAL[4]); P.rect(cx - 3, cy - 7, 6, 4, STAL[3]); P.rect(cx - 3, cy - 7, 6, 1, STAL[2]); P.px(cx, cy - 5, MORK); }
  else { P.rect(cx - 1, cy - 9, 2, 6, GRON[1]); P.rect(cx - 3, cy - 7, 6, 2, GRON[1]); P.px(cx - 1, cy - 9, GRON[0]); P.px(cx - 3, cy - 7, GRON[0]); }
  P.kontur(); const S = Pix(b, h); S.skugga(cx, cy + 6, 5, 1, 0.26); const c = M.canvas(), g = c.getContext('2d'); g.drawImage(S.canvas(), 0, 0); g.drawImage(P.canvas(), 0, 0); return c; }); }
export function hastskoSkylt(){ return memo('hsskylt', () => { const P = Pix(24, 18); P.rect(3, 2, 2, 15, TRA[2]); P.rect(3, 2, 1, 15, TRA[1]); P.rect(19, 2, 2, 15, TRA[3]); P.rect(19, 2, 1, 15, TRA[2]);
  platta(P, 0, 1, 24, 12, [TRA[0], TRA[1], TRA[2]], TRA[4]); for(let x = 3; x < 21; x += 4) P.px(x, 6 + (x & 4 ? 2 : 0), TRA[2]); P.px(2, 3, STAL[1]); P.px(21, 3, STAL[1]); P.px(2, 10, STAL[2]); P.px(21, 10, STAL[2]);
  karta(P, 8, 3, ['.GGGGGG.', 'GGggggGG', 'GG....Gg', 'GG....Gg', 'GG....Gg', 'GG....Gg', 'YG....Gg', '.g....g.']); P.px(9, 5, 0xfff8ec); P.px(14, 5, 0xfff8ec); P.px(9, 8, 0xfff8ec); P.px(14, 8, 0xfff8ec);
  return ut(P, [12, 16, 10, 1]); }); }

// =====================================================================================================================
// SKÖTSELN (boxen inifrån)
// =====================================================================================================================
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
// u6/m2: höhäcken på golvet framför hästens mule (28×18): en lådkrubba i trä med en hötuss ovanpå
export function hohack(fylld){ return memo('hohack' + (fylld ? 1 : 0), () => { const P = Pix(28, 18);
  if(fylld){ for(let x = 2; x < 26; x++){ const t = hash(x, 5, 17), kant = Math.min(x - 2, 25 - x), n = Math.min(7, 2 + kant + ((t * 2) | 0)); for(let k = 0; k < n; k++) P.px(x, 7 - k, k === n - 1 ? HO[0] : k < 2 ? HO[3] : x < 10 ? HO[1] : HO[2]); }
    for(let x = 4; x < 24; x++){ if(hash(x, 6, 17) < 0.35) P.rect(x, 3 + ((hash(x, 8, 17) * 2) | 0), 1, 2, HO[3]); if(hash(x, 7, 17) < 0.3) P.px(x, 2 + ((hash(x, 9, 17) * 2) | 0), HO[0]); } P.px(1, 6, HO[1]); P.px(26, 5, HO[2]); }
  else { P.rect(3, 5, 22, 2, INNE); P.px(9, 6, HO[2]); P.px(17, 5, HO[3]); }
  P.rect(1, 7, 26, 9, TRA[1]); P.rect(1, 7, 26, 1, TRA[0]); P.rect(1, 11, 26, 1, TRA[2]); P.rect(1, 15, 26, 1, TRA[3]);
  P.rect(1, 7, 1, 9, TRA[0]); P.rect(26, 7, 1, 9, TRA[3]); for(const x of [7, 14, 20]) P.rect(x, 8, 1, 7, TRA[2]);
  P.px(3, 9, STAL[1]); P.px(24, 9, STAL[2]); P.px(3, 13, STAL[1]); P.px(24, 13, STAL[2]);
  P.rect(2, 16, 3, 2, TRA[3]); P.rect(23, 16, 3, 2, TRA[4]); return ut(P, [14, 17, 13, 1]); }); }
export function krubba(fylld){ return memo('krubba' + (fylld ? 1 : 0), () => { const P = Pix(30, 22);
  if(fylld){ for(let x = 3; x < 27; x++){ const t = hash(x, 2, 31), n = 2 + ((t * 4) | 0); for(let k = 0; k < n; k++) P.px(x, 6 - k, k === n - 1 ? HO[0] : HO[1]); } P.rect(3, 6, 24, 7, HO[1]); for(let x = 3; x < 27; x++){ if(hash(x, 3, 31) < 0.35) P.rect(x, 7, 1, 5, HO[2]); if(hash(x, 4, 31) < 0.2) P.px(x, 8, HO[0]); } P.px(1, 9, HO[1]); P.px(28, 8, HO[1]); P.px(6, 19, HO[1]); P.px(22, 20, HO[2]); }
  else { P.rect(3, 5, 24, 8, INNE); P.rect(3, 5, 24, 2, INNE2); P.px(8, 12, HO[2]); P.px(15, 12, HO[3]); P.px(20, 11, HO[2]); }
  P.rect(1, 4, 28, 2, TRA[0]); P.rect(1, 5, 28, 1, TRA[2]); for(let x = 3; x < 28; x += 4){ P.rect(x, 6, 1, 8, TRA[1]); P.px(x, 13, TRA[3]); }
  for(let j = 0; j < 6; j++){ const a = Math.round(j * 0.8); P.rect(2 + a, 14 + j, 26 - a * 2, 1, j === 0 ? TRA[0] : j === 5 ? TRA[3] : TRA[1]); P.px(2 + a, 14 + j, TRA[0]); P.px(27 - a, 14 + j, TRA[3]); } P.rect(4, 16, 22, 1, TRA[2]);
  P.px(2, 2, STAL[2]); P.px(27, 2, STAL[2]); P.rect(2, 3, 1, 1, STAL[3]); P.rect(27, 3, 1, 1, STAL[3]); return ut(P); }); }
function hinkRit(P, x, y, w, h, fylld, R){ for(let j = 3; j < h; j++){ const a = Math.round((j - 3) * 1.6 / (h - 3)); for(let i = a; i < w - a; i++) P.px(x + i, y + j, i < a + 2 ? R[0] : i >= w - a - 2 ? R[3] : (j === 6 || j === h - 3) ? R[2] : R[1]); }
  P.ellips(x + (w - 1) / 2, y + 3, w / 2 - 0.5, 1.6, R[3]); P.ellips(x + (w - 1) / 2, y + 3, w / 2 - 1.5, 1, fylld ? VATTEN[1] : STAL[4]); if(fylld){ P.px(x + 3, y + 3, 0xffffff); P.px(x + 4, y + 3, VATTEN[0]); P.px(x + w - 4, y + 3, VATTEN[2]); }
  for(let i = 1; i < w - 1; i++){ const t = (i - (w - 1) / 2) / ((w - 1) / 2); P.px(x + i, y + Math.round(2.5 * t * t), STAL[4]); } }
export function hink(fylld){ return memo('hink' + (fylld ? 1 : 0), () => { const P = Pix(14, 14); hinkRit(P, 1, 1, 12, 12, fylld, [STAL[0], STAL[1], STAL[2], STAL[3]]); return ut(P, [7, 12, 5, 1]); }); }
export function skottkarra(n){ const k = kl(n | 0, 0, 3); return memo('skott' + k, () => { const P = Pix(26, 18), G = [0x9ad070, 0x62a84a, 0x3e7c38, 0x2c5c2e];
  for(let i = 0; i < k; i++) rnd(P, 8 + i * 4, 5 - (i === 1 ? 1 : 0), 3, 2, DYNGA); if(k) P.px(9, 3, HO[1]);
  for(let j = 0; j < 7; j++){ const a = j; P.rect(3 + a, 6 + j, 18 - a * 2 + (j < 3 ? 2 : 0), 1, j === 0 ? G[0] : j > 4 ? G[3] : G[1]); P.px(3 + a, 6 + j, G[0]); } P.rect(3, 6, 20, 1, G[0]); P.rect(5, 8, 3, 2, G[0]);
  P.linje(18, 10, 25, 7, TRA[1]); P.linje(18, 11, 25, 8, TRA[3]); P.rect(24, 6, 2, 2, MORK); P.rect(16, 12, 1, 5, STAL[3]); P.rect(15, 16, 3, 1, STAL[4]);
  P.ellips(6, 14, 3, 3, MORK); P.ellips(6, 14, 1, 1, STAL[1]); P.linje(7, 11, 12, 12, STAL[3]); return ut(P, [12, 16, 11, 1]); }); }
const VERKTYG = {
  ho(P){ for(let i = 0; i < 12; i++){ const a = -1.2 + i * 0.22, t = hash(i, 1, 41), l = 7 + t * 3; P.linje(10, 12, Math.round(10 + Math.sin(a) * l), Math.round(12 - Math.cos(a) * l), i & 1 ? HO[0] : HO[1]); } for(let i = 0; i < 8; i++){ const a = -1 + i * 0.3; P.linje(10, 12, Math.round(10 + Math.sin(a) * 5), Math.round(13 + Math.cos(a) * 4.5), i & 1 ? HO[2] : HO[1]); }
    P.rect(7, 11, 7, 3, ROD[1]); P.rect(7, 11, 7, 1, ROD[0]); P.rect(7, 13, 7, 1, ROD[2]); P.px(3, 5, HO[1]); P.px(16, 4, HO[2]); },
  morot(P){ for(let i = 0; i < 13; i++){ const w = i < 2 ? 2 : i < 9 ? 3 : i < 11 ? 2 : 1, x = 5 + i, y = 6 + i; for(let k = 0; k < w + 1; k++) P.px(x - (w >> 1) + k, y - k + (w >> 1), k === 0 ? 0xffc070 : k === w ? 0xd07428 : 0xf6a04a); } for(const [x, y] of [[8, 10], [10, 11], [12, 14]]) P.px(x, y, 0xd07428);
    for(const [x, y, c] of [[4, 5, GRAS[1]], [3, 4, GRAS[1]], [2, 2, GRAS[0]], [5, 3, GRAS[2]], [6, 2, GRAS[1]], [7, 1, GRAS[0]], [3, 6, GRAS[2]], [1, 6, GRAS[1]], [4, 2, GRAS[2]], [2, 4, GRAS[3]], [5, 5, GRAS[3]]]) P.px(x, y, c); },
  vatten(P){ hinkRit(P, 3, 3, 14, 15, true, [BLA[0], BLA[1], BLA[2], BLA[3]]); P.px(8, 1, VATTEN[0]); P.px(13, 2, VATTEN[1]); P.px(10, 0, 0xffffff); },
  borste(P){ for(let x = 3; x < 17; x++){ const e = Math.min(x - 3, 16 - x); for(let y = 5 - Math.min(2, e); y < 10; y++) P.px(x, y, y < 6 - Math.min(2, e) + 1 ? TRA[0] : y > 8 ? TRA[3] : TRA[1]); for(let y = 10; y < 15 - (e < 1 ? 1 : 0); y++) P.px(x, y, x & 1 ? 0xfff0d0 : HO[2]); P.px(x, 14 - (e < 1 ? 1 : 0), HO[3]); }
    P.rect(4, 3, 12, 2, ROD[1]); P.rect(4, 3, 12, 1, ROD[0]); P.rect(4, 4, 1, 2, ROD[2]); P.rect(15, 4, 1, 2, ROD[2]); P.rect(6, 6, 8, 1, TRA[0]); P.px(17, 12, 0xffffff); P.px(18, 10, GUL[0]); },
  hovkrats(P){ hovkratsRit(P, 4, 4); }, kam(P){ kamRit(P, 3, 6); }, svamp(P){ svampRit(P, 4, 5); },
  grep(P){ P.linje(17, 2, 8, 11, TRA[1]); P.linje(18, 3, 9, 12, TRA[3]); P.linje(18, 2, 9, 11, TRA[1]); P.rect(16, 1, 3, 2, TRA[0]); P.linje(4, 9, 10, 15, STAL[2]); P.linje(5, 9, 11, 15, STAL[3]);
    for(const [x, y] of [[4, 10], [6, 12], [8, 14], [10, 16]]){ P.linje(x, y, x - 3, y + 3, STAL[1]); P.px(x - 3, y + 3, STAL[3]); } },
};
export function verktyg(id){ return memo('vt' + id, () => { const P = Pix(20, 20); (VERKTYG[id] || VERKTYG.ho)(P); return ut(P); }); }
export function glans(fi){ const f = (fi | 0) & 3; return memo('glans' + f, () => { const P = Pix(7, 7), W = 0xffffff, Y = 0xfff0a0;
  if(f === 0) P.px(3, 3, W); else if(f === 1){ P.rect(2, 3, 3, 1, W); P.rect(3, 2, 1, 3, W); } else if(f === 2){ P.rect(0, 3, 7, 1, Y); P.rect(3, 0, 1, 7, Y); P.rect(1, 3, 5, 1, W); P.rect(3, 1, 1, 5, W); P.px(2, 2, Y); P.px(4, 4, Y); P.px(2, 4, Y); P.px(4, 2, Y); } else { P.rect(2, 3, 3, 1, Y); P.rect(3, 2, 1, 3, Y); P.px(3, 3, W); P.px(1, 1, Y); P.px(5, 5, Y); }
  return P.canvas(); }); }
export function smutsFlack(v){ const k = kl(v | 0, 0, 2); return memo('smuts' + k, () => { const P = Pix(8, 6), F = [0x8a6442, 0x6c4a30, 0x523624];
  const L = [[[3, 3, 3, 2], [5, 2, 2, 1]], [[2, 2, 2, 1], [5, 3, 2, 2]], [[4, 3, 3, 2], [1, 4, 1, 1], [6, 1, 1, 1]]][k]; for(const [x, y, rx, ry] of L){ P.ellips(x, y, rx, ry, F[1]); P.px(x - 1, y - 1, F[0]); P.px(x + 1, y + 1, F[2]); } P.px(7, 5, F[1]); P.px(0, 1, F[2]); return P.canvas(); }); }

// =====================================================================================================================
// HINDERBANAN
// =====================================================================================================================
const HIMMEL = { tran: [0x8cd0f0, 0xb0e2f6, 0xcef0f6, 0xeaf8ee], tav: [0x74c0ee, 0x9ad6f4, 0xc2ebf8, 0xe8f7f0], helg: [0xf4b27c, 0xfac894, 0xfee0ac, 0xfff2cc], vinter: [0xa8c0e2, 0xc2d2ea, 0xdae2ee, 0xf0eae8] };
export function himmel(tema){ return memo('him' + tema, () => { const P = Pix(1, 160), H = HIMMEL[tema] || HIMMEL.tran; for(let y = 0; y < 160; y++){ const b = Math.min(9, Math.floor(y / 14)) / 9 * 3, i = Math.min(2, b | 0); P.px(0, y, mix(H[i], H[i + 1], b - i)); } return P.canvas(); }); }
export function moln(v, tema){ const k = (v | 0) & 3; return memo('moln' + k + tema, () => { const w = [46, 30, 58, 22][k], h = [18, 13, 20, 9][k], P = Pix(w, h), F = tema === 'helg' ? [0xfffaec, 0xffecc8, 0xf6cfa0] : tema === 'vinter' ? [0xfaf8f8, 0xe8ecf4, 0xccd6e6] : [0xffffff, 0xeef8fa, 0xc8e6f2], n = 4 + k % 3;
  const B = []; for(let i = 0; i < n; i++){ const t = (i + 0.5) / n; B.push([4 + t * (w - 8), h - 3 - Math.sin(t * Math.PI) * h * (0.3 + hash(i, k, 71) * 0.16), h * (0.2 + 0.24 * Math.sin(t * Math.PI))]); }
  for(let y = 0; y < h - 1; y++) for(let x = 0; x < w; x++){ let b = -9; for(const [cx, cy, r] of B){ const dx = x + 0.5 - cx, dy = y + 0.5 - cy, q = Math.hypot(dx, dy) / r; if(q <= 1 || (y > cy && Math.abs(dx) < r)) b = Math.max(b, q > 1 ? -0.9 : (dx * -0.4 - dy) / r); } if(b > -9 && y < h - 1 - (x < 3 || x > w - 4 ? 1 : 0)) P.px(x, y, y > h - 4 ? F[2] : b > 0.1 ? F[0] : b > -0.55 ? F[1] : F[2]); }
  return P.canvas(); }); }
export function bakgrund(lager, tema){ if(tema === 'skog' || tema === 'strand') return memo('bak' + lager + tema, () => utrittBak(lager, tema)); const vinter = tema === 'vinter', helg = tema === 'helg' || vinter, tav = tema === 'tav' || helg; return memo('bak' + lager + tema, () => { const W = 256;
  if(lager === 0){ const P = Pix(W, 100), F = vinter ? [[0xf4f2f4, 0xe0e2ec, 0xced2e2], [0xfffaf0, 0xeeeae6, 0xd8d6de], [0xffffff, 0xf4f0ea, 0xdedae0]] : helg ? [[0xf0d4a0, 0xe0be8c, 0xcfa878], [0xe4cc80, 0xccae66, 0xb49454], [0xd2c070, 0xb4a254, 0x988844]] : [[0xd0ecdc, 0xb8dcd0, 0xa2ccc2], [0xc8e8b0, 0xaad894, 0x90c480], [0xb0dc88, 0x92c870, 0x7ab45e]];
    const y0 = (x, i) => { const a = x / W * Math.PI * 2; return Math.round([15 + 8 * Math.sin(a + 0.6) + 5 * Math.sin(a * 3 + 1) + 2 * Math.sin(a * 7), 30 + 7 * Math.sin(a * 2 + 2) + 3 * Math.sin(a * 3), 45 + 4 * Math.sin(a * 2 + 5) + 2 * Math.sin(a * 5)][i]); };
    for(let i = 0; i < 3; i++){ for(let x = 0; x < W; x++){ const t = y0(x, i), br = i ? 5 : 8; for(let y = t; y < 100; y++) P.px(x, y, y === t ? F[i][0] : y < t + br + ((hash(x >> 2, i, 72) * 3) | 0) && y0((x + 4) % W, i) <= t ? mix(F[i][0], F[i][1], 0.5) : F[i][1]); }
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
// yta: true eller 'sno' = Nyårscupen, 'skog' = stigen i skogen (jord, löv och rötter), 'strand' = fast våt sand vid vattnet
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
// s5: bakgrunderna till utritten i tre lager (0 längst bort). Skogen: blåa åsar med granspetsar, tät skog, och närmast
// stammar under lövtaket. Stranden: havet vid horisonten med en ö och en segelbåt, vågor, och strandkanten med skum och stenar.
function granRit(P, cx, base, hh, F){ P.rect(cx - 1, base - 4, 3, 5, TRA[3]); P.px(cx - 1, base - 4, TRA[2]);
  for(let j = 0; j < hh - 4; j++){ const st = Math.floor(j / 6), jj = j % 6, a = 1 + Math.round(st * 1.6 + jj * 0.9), y = base - hh + j; for(let x = -a; x <= a; x++){ const r = x / (a + 0.1); if(jj === 5 && (x + 40) % 3 === 0) continue; P.px(cx + x, y, jj === 0 && st ? F[2] : jj === 5 ? F[2] : r < -0.3 && jj < 4 ? mix(F[0], 0xa8d65a, 0.3) : r < 0.15 ? F[0] : r > 0.55 ? F[2] : F[1]); } } }
function utrittBak(lager, tema){ const W = 256, skog = tema === 'skog';
  if(lager === 0){ const P = Pix(W, 100);
    if(skog){ const F = [0xb8dcb0, 0xa2cc98, 0x8cb888, 0x78a478];
      for(let x = 0; x < W; x++){ const a = x / W * Math.PI * 2, y1 = Math.round(26 + 8 * Math.sin(a) + 4 * Math.sin(a * 3 + 1)), y2 = Math.round(40 + 6 * Math.sin(a * 2 + 2) + 3 * Math.sin(a * 5));
        for(let y = y1; y < 100; y++) P.px(x, y, y === y1 ? F[0] : F[1]); for(let y = Math.max(y1, y2); y < 100; y++) P.px(x, y, y === y2 ? F[2] : F[3]); }
      for(let i = 0; i < 40; i++){ const x = (i * 41 + ((hash(i, 1, 75) * 7) | 0)) % W, a = x / W * Math.PI * 2, y2 = Math.round(40 + 6 * Math.sin(a * 2 + 2) + 3 * Math.sin(a * 5)), h = 5 + ((hash(i, 2, 75) * 5) | 0);
        for(let j = 0; j < h; j++){ const r = Math.round(j * 0.4); P.rect(x - r, y2 - h + j, r * 2 + 1, 1, F[3]); } } }
    else { const H = [0xcdeef4, 0xa8dcec, 0x8ccbe2, 0x74b8d8];
      for(let y = 40; y < 100; y++) P.rect(0, y, W, 1, H[Math.min(3, (y - 40) >> 3)]);
      for(let x = 0; x < W; x++){ if(hash(x, 1, 76) < 0.18) P.px(x, 42 + ((hash(x, 2, 76) * 20) | 0), 0xeef8f8); }
      for(let x = 50; x < 112; x++){ const t = (x - 50) / 62, h = Math.round(Math.sin(t * Math.PI) * 9 + Math.sin(t * 9) * 1.5); for(let y = 40 - h; y < 40; y++) P.px(x, y, y === 40 - h ? 0x9cc4a8 : 0x88b498); }
      P.rect(184, 30, 1, 9, TRA[3]); for(let j = 0; j < 7; j++) P.rect(185, 31 + j, Math.round(j * 0.8) + 1, 1, 0xfff8ec); for(let j = 0; j < 5; j++) P.rect(183 - Math.round(j * 0.6), 33 + j, Math.round(j * 0.6) + 1, 1, VITT[1]);
      P.rect(180, 39, 11, 2, TRA[2]); P.rect(181, 41, 9, 1, TRA[3]); }
    return P.canvas(); }
  if(lager === 1){ const P = Pix(W, 56);
    if(skog){ const G1 = [GRAN[1], GRAN[2], GRAN[3]];
      for(let i = 0; i < 14; i++){ const cx = Math.round(i * W / 14 + hash(i, 1, 77) * 10), hh = 24 + ((hash(i, 2, 77) * 16) | 0);
        for(let dx = -W; dx <= W; dx += W){ if(i % 3 === 1){ const cy = 56 - hh + 8, r = 9 + ((hash(i, 3, 77) * 4) | 0); P.rect(cx + dx - 1, cy, 3, 56 - cy, TRA[3]); P.ellips(cx + dx, cy, r, r - 1, GRAS[3]); P.ellips(cx + dx - 1, cy - 1, r - 1, r - 2, GRAS[2]); P.ellips(cx + dx - 2, cy - 3, r >> 1, (r >> 1) - 1, GRAS[1]); }
          else granRit(P, cx + dx, 54, hh, G1); } }
      for(let x = 0; x < W; x++){ const y0 = Math.round(48 + 2 * Math.sin(x / W * Math.PI * 12)); for(let y = y0; y < 56; y++) P.px(x, y, y === y0 ? GRAS[2] : hash(x, y, 78) < 0.2 ? GRAS[2] : GRAS[3]); } }
    else { const V = [0x8ccbe2, 0x74b8d8, 0x5ea6cc, 0x4c92be];
      for(let y = 0; y < 56; y++) P.rect(0, y, W, 1, V[Math.min(3, y / 14 | 0)]);
      for(let r = 0; r < 9; r++){ const y = 4 + r * 6; for(let x = 0; x < W; x++){ const ph = Math.sin(x / W * Math.PI * (6 + r) + r * 1.7); if(ph > 0.82) P.px(x, y + (ph > 0.94 ? -1 : 0), 0xeef8f8); else if(ph > 0.6) P.px(x, y, V[0]); } } }
    return P.canvas(); }
  const P = Pix(W, 40);
  if(skog){ for(let i = 0; i < 9; i++){ const x = Math.round(i * W / 9 + hash(i, 1, 79) * 12), w = 4 + ((hash(i, 2, 79) * 3) | 0);
      for(let dx = -W; dx <= W; dx += W){ P.rect(x + dx, 0, w, 38, TRA[3]); P.rect(x + dx, 0, 1, 38, TRA[2]); P.rect(x + dx + w - 1, 0, 1, 38, TRA[4]); for(let y = 4; y < 36; y += 6) P.px(x + dx + 1 + (y % 3), y, TRA[4]); P.rect(x + dx - 1, 36, w + 2, 2, TRA[4]); } }
    for(let x = 0; x < W; x++){ const d = 3 + Math.round(2 * Math.sin(x * 0.21) + hash(x >> 2, 1, 80) * 3); for(let y = 0; y < d; y++) P.px(x, y, y === d - 1 ? GRAS[3] : y === d - 2 ? GRAS[2] : GRAN[2]); }
    for(let i = 0; i < 18; i++){ const x = (i * 29 + 7) % W, h = 3 + (i % 3); for(let j = 0; j < h; j++){ P.px(x - j, 39 - j, GRAS[2]); P.px(x + j, 39 - j, GRAS[3]); P.px(x, 39 - j, GRAS[1]); } if(i % 5 === 2){ P.rect(x + 4, 36, 3, 2, ROD[1]); P.px(x + 5, 36, 0xfff8ec); P.rect(x + 5, 38, 1, 2, VITT[1]); } } }
  else { const V = [0x74b8d8, 0x5ea6cc];
    for(let y = 0; y < 18; y++) P.rect(0, y, W, 1, V[y < 9 ? 0 : 1]);
    for(let x = 0; x < W; x++){ const yv = Math.round(17 + 2 * Math.sin(x * 0.12) + Math.sin(x * 0.37)); P.px(x, yv - 1, 0xeef8f8); P.px(x, yv, 0xfff8ec); P.px(x, yv + 1, 0xeef8f8); for(let y = yv + 2; y < 40; y++) P.px(x, y, y < yv + 4 ? VATSAND[1] : VATSAND[0]);
      if(hash(x, 3, 81) < 0.08) P.px(x, 6 + ((hash(x, 4, 81) * 10) | 0), 0xeef8f8); }
    for(const [x, y, r] of [[30, 32, 4], [36, 34, 2], [150, 31, 5], [214, 33, 3]]){ P.ellips(x, y, r, r - 1, STEN[2]); P.ellips(x - 1, y - 1, r - 1, r - 2, STEN[1]); P.px(x - 2, y - 2, STEN[0]); }
    for(const [x, y] of [[70, 30], [110, 35], [190, 29], [240, 36]]){ P.px(x, y, 0xfff8ec); P.px(x + 1, y, ROSA); P.px(x, y + 1, 0xd0648e); } }
  return P.canvas(); }
// s5: strandens förgrund (sand med strandråg och snäckor) och sakerna man plockar på utritten
export function strandYta(x, y){ const v = (hash(x, y, 9) * 4) | 0; return memo('strY' + v, () => { const P = Pix(16, 16); sandYta(P, 0, 0, 16, 16, v + 40);
  if(v === 1) for(let j = 0; j < 5; j++){ P.px(4 - (j >> 1), 12 - j, GRAS[2]); P.px(6, 12 - j, GRAS[3]); P.px(8 + (j >> 1), 12 - j, GRAS[1]); }
  if(v === 2){ P.px(10, 6, 0xfff8ec); P.px(11, 6, ROSA); P.px(10, 7, 0xd0648e); } if(v === 3) hovspar(P, 5, 9); return P.canvas(); }); }
export function apple(){ return memo('apple', () => { const P = Pix(10, 11); P.rect(5, 0, 1, 3, TRA[3]); P.rect(6, 1, 3, 2, GRAS[2]); P.px(6, 1, GRAS[0]);
  P.ellips(4.5, 6.5, 4, 4, ROD[1]); P.ellips(3.5, 5.5, 2, 2, ROD[0]); P.px(3, 4, 0xfff8ec); P.px(7, 9, ROD[2]); P.px(6, 10, ROD[2]); P.px(8, 8, ROD[2]); return ut(P); }); }
export function sko(){ return memo('skoU', () => { const P = Pix(10, 10); karta(P, 1, 1, ['.aaaaaa.', 'ab....bc', 'ab....bc', 'ab....bc', 'ab....bc', 'ab....bc', '.b....c.', '.b....c.'], { a: STAL[0], b: STAL[2], c: STAL[3] });
  P.px(2, 3, STAL[4]); P.px(7, 3, STAL[4]); P.px(2, 6, STAL[4]); P.px(7, 6, STAL[4]); return ut(P); }); }
export function avsprang(){ return memo('avsp', () => { const P = Pix(12, 4); karta(P, 0, 0, ['WW..WW..WW..', '.WW..WW..WW.', '.WW..WW..WW.', 'WW..WW..WW..']); for(let x = 0; x < 12; x++) if(P.get(x, 3) >= 0) P.px(x, 3, VITT[1]); return P.canvas(); }); }
// u2/a5: avsprångspilen, en grön pil som ligger på sanden och pekar framåt. lys 0 = vanlig (mörk sel-out-kontur),
// 1–2 = tänd när det är dags att trycka: ljusare grönt och en gul glöd runt om (2 = vitare glöd, för att blinka)
export const PIL_SPETS = 20;   // spetsens x i bildpunkter
export function avsprangPil(lys){ const l = kl(lys | 0, 0, 2); return memo('pil' + l, () => { const W = 23, H = 15, P = Pix(W, H);
  const [a, b, c] = l ? [0xfff8c8, 0xb4ec84, GRON[1]] : [GRON[0], GRON[1], GRON[2]];
  for(let y = 5; y <= 7; y++) for(let x = 0; x < 13; x++) P.px(1 + x, 1 + y, y === 5 || x === 0 ? a : y === 7 ? c : b);   // skaftet
  for(let y = 0; y <= 12; y++){ const dy = Math.abs(y - 6), slut = 13 + (6 - dy); for(let x = 13; x <= slut; x++) P.px(1 + x, 1 + y, x === 13 && y <= 6 ? a : y < 6 && x === slut ? a : y > 6 && (x === slut || y === 12) ? c : x === 13 ? b : b); }   // spetsen
  P.px(4, 7, l ? 0xffffff : a); P.px(8, 7, l ? 0xffffff : a);   // två glimtar på skaftet
  if(!l) return ut(P);
  const G2 = l === 2 ? 0xfff8ec : 0xfff0a0, kant = []; for(let y = 0; y < H; y++) for(let x = 0; x < W; x++) if(P.get(x, y) < 0 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => P.get(x + dx, y + dy) >= 0)) kant.push([x, y]);
  for(const [x, y] of kant) P.px(x, y, G2); return P.canvas(); }); }
// u2: målflaggorna i närbild, ritade på nytt i det större formatet (stolpar 3 bp breda, rutig banderoll)
export function malflaggaStor(fi){ const f = (fi | 0) & 3; return memo('MAL' + f, () => { const P = Pix(36, 80);
  for(const x of [2, 31]){ for(let y = 14; y < 79; y++){ const v = Math.floor((y - 14) / 6) & 1; P.px(x, y, v ? 0xffffff : ROD[0]); P.px(x + 1, y, v ? 0xfff8ec : ROD[1]); P.px(x + 2, y, v ? VITT[2] : ROD[2]); }
    P.rect(x - 1, 78, 5, 1, VITT[1]); P.rect(x, 12, 3, 2, GUL[1]); P.px(x, 12, GUL[0]); P.px(x + 2, 13, GUL[2]); }
  for(let y = 0; y < 14; y++) for(let x = 0; x < 26; x++){ const dy = [0, 1, 1, 0][((x >> 2) + f) & 3]; P.px(5 + x, 18 + y + dy, (((x / 3) | 0) + ((y / 3) | 0)) & 1 ? MORK : (y < 1 ? 0xffffff : 0xfff8ec)); }
  for(let x = 0; x < 26; x++) P.px(5 + x, 17 + [0, 1, 1, 0][((x >> 2) + f) & 3], 0xfff8ec);
  for(const [x, c, d] of [[5, ROD, 1], [33, BLA, 1]]) for(let i = 0; i < 8; i++){ const dy = [0, 0, 1, 1][(i + f) & 3]; for(let j = 0; j < 6 - Math.floor(i * 0.7); j++) P.px(x + i * d, 2 + j + dy + (i >> 1), j === 0 ? c[0] : j > 3 ? c[2] : c[1]); }
  return ut(P, S => { S.skugga(3, 77, 4, 1.5, 0.26); S.skugga(32, 77, 4, 1.5, 0.26); }); }); }
export function malflagga(fi){ const f = (fi | 0) & 3; return memo('mal' + f, () => { const P = Pix(24, 40);
  for(const x of [2, 20]){ for(let y = 8; y < 39; y++){ const v = ((y - 8) >> 2) & 1; P.px(x, y, v ? 0xfff8ec : ROD[1]); P.px(x + 1, y, v ? VITT[2] : ROD[2]); } P.rect(x - 1, 38, 4, 1, VITT[1]); P.px(x, 7, GUL[1]); P.px(x + 1, 7, GUL[2]); }
  for(let y = 0; y < 7; y++) for(let x = 0; x < 16; x++){ const dy = [0, 1, 0, 0][((x >> 2) + f) & 3]; P.px(4 + x, 10 + y + dy, ((x >> 1) + (y >> 1)) & 1 ? MORK : 0xfff8ec); } P.rect(4, 9, 16, 1, 0xfff8ec);
  for(const [x, c, d] of [[3, ROD, 1], [21, BLA, 1]]) for(let i = 0; i < 5; i++){ const dy = [0, 0, 1, 0][(i + f) & 3]; for(let j = 0; j < 4 - Math.floor(i * 0.8); j++) P.px(x + i * d, 1 + j + dy + (i >> 1), j === 0 ? c[0] : c[1]); }
  return ut(P, S => { S.skugga(3, 38, 3, 1, 0.26); S.skugga(21, 38, 3, 1, 0.26); }); }); }
export function publik(fi){ const f = (fi | 0) & 1; return memo('publik' + f, () => { const P = Pix(64, 20);
  for(let i = 0; i < 12; i++) person(P, 2 + i * 5, 3 - (f && i % 2 === 0 ? 1 : 0), i + 30, f); for(let i = 0; i < 12; i++) person(P, 4 + i * 5, 11 - (f && i % 2 ? 1 : 0), i + 50, f && i % 3 !== 1);
  P.rect(0, 17, 64, 3, 0xfff8ec); P.rect(0, 19, 64, 1, VITT[2]); for(let x = 4; x < 64; x += 12) P.rect(x, 17, 1, 3, VITT[1]); return ut(P); }); }
export function dammpuff(fi){ const f = (fi | 0) & 3; return memo('damm' + f, () => { const P = Pix(12, 8), R = [0xfff0c8, SAND[0], SAND[2]], s = [1, 2, 3, 4][f], r = [2, 2, 2, 1][f];
  for(const [dx, dy] of [[-1, 0.3], [1, 0.1], [0, -0.7]]) rnd(P, Math.round(6 + dx * s), Math.round(5 + dy * s), r, Math.max(1, r - (f > 1 ? 1 : 0)), R); if(f > 1){ P.px(1, 2, R[1]); P.px(10, 1, R[1]); } return ut(P); }); }

// =====================================================================================================================
// GRÄNSSNITTET (Drömgårdens pergament och trä)
// =====================================================================================================================
const FARG = { rod: ROD, gron: GRON, gul: GUL, bla: BLA, gra: [STAL[1], STAL[2], STAL[3], STAL[4]], vit: [0xffffff, 0xfff8ec, 0xd8c8ac, 0x9c7a48], brun: [TRA[0], TRA[1], TRA[3], TRA[4]] };
export function panel(w, h, typ){ return memo('pa' + typ + w + 'x' + h, () => { const P = Pix(w, h);
  if(typ === 'mork'){ platta(P, 0, 0, w, h, [0x7a5c50, 0x4a3432, 0x382626], 0x261a1c); return P.canvas(); }
  if(typ === 'gron'){ platta(P, 0, 0, w, h, [GRON[0], GRON[1], GRON[2]], GRON[3]); P.rect(2, h - 3, w - 4, 1, GRON[2]); P.rect(3, 2, w - 6, 1, mix(GRON[0], GRON[1], 0.5)); return P.canvas(); }
  if(typ === 'tra'){ platta(P, 0, 0, w, h, [TRA[0], TRA[1], TRA[2]], TRA[4]); plankor(P, 2, 2, w - 4, h - 4, Math.max(7, Math.round((h - 4) / Math.max(1, Math.round((h - 4) / 11)))), [TRA[0], TRA[1], mix(TRA[1], TRA[2], 0.6), TRA[2]], w, false);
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
export function flik(w, h, aktiv){ return memo('fl' + w + 'x' + h + (aktiv ? 1 : 0), () => { const P = Pix(w, h), K = PAPPER, y0 = aktiv ? 0 : 2, c = aktiv ? [0xfffaec, K[0], K[0]] : [K[1], K[2], K[3]];
  for(let y = y0; y < h; y++) for(let x = 0; x < w; x++){ if(y === y0 && (x === 0 || x === w - 1)) continue; const kant = x === 0 || x === w - 1 || y === y0 || (y === y0 + 1 && (x === 1 || x === w - 2)) || (!aktiv && y === h - 1);
    P.px(x, y, kant ? K[4] : y === y0 + 1 ? c[0] : c[1]); }
  if(aktiv) P.rect(2, y0 + 2, w - 4, 2, ROD[1]);
  return P.canvas(); }); }
export function prick(){ return memo('prick', () => { const P = Pix(9, 9); P.ellips(4, 4, 4, 4, 0xfff8ec); P.ellips(4, 4, 3, 3, ROD[2]); P.ellips(4, 4, 2, 2, ROD[1]); P.px(3, 3, ROD[0]); P.px(3, 2, ROD[0]); return P.canvas(); }); }
const css = c => '#' + c.toString(16).padStart(6, '0');
export function matare(g, x, y, w, h, andel, farg){ const F = FARG[farg] || FARG.gron, a = Math.max(0, Math.min(1, andel || 0));
  x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; w = Math.round(w / 2) * 2; h = Math.round(h / 2) * 2;
  g.fillStyle = css(TRA[4]); g.fillRect(x + 2, y, w - 4, h); g.fillRect(x, y + 2, w, h - 4);
  g.fillStyle = '#8a6a4c'; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = '#74563c'; g.fillRect(x + 2, y + 2, w - 4, 2);
  const fw = Math.round((w - 4) * a / 2) * 2; if(fw <= 0) return;
  g.fillStyle = css(F[1]); g.fillRect(x + 2, y + 2, fw, h - 4); g.fillStyle = css(F[0]); g.fillRect(x + 2, y + 2, fw, 2);
  if(h >= 10){ g.fillStyle = css(F[2]); g.fillRect(x + 2, y + h - 4, fw, 2); } }
export function bricka(w, h){ return memo('br' + w + 'x' + h, () => { const P = Pix(w, h); plankor(P, 0, 4, w, h - 4, 14, [TRA[2], mix(TRA[3], TRA[2], 0.25), TRA[3], TRA[4]], 3);
  P.rect(0, 0, w, 1, 0xf8d8a0); P.rect(0, 1, w, 1, TRA[0]); P.rect(0, 2, w, 1, TRA[1]); P.rect(0, 3, w, 1, TRA[4]); P.rect(0, 4, w, 2, TRA[4], 0.5); for(let x = 11; x < w; x += 24) spik(P, x, 1);
  return P.canvas(); }); }
export function takvagg(w, h){ return memo('tv' + w + 'x' + h, () => { const P = Pix(w, h), R = [0x7a4a34, 0x623a2a, 0x523022, 0x3c2420]; plankor(P, 0, 0, w, h - 4, 15, R, 11); P.rect(0, 0, w, 12, 0x2a1c1e, 0.25); P.rect(0, 0, w, 6, 0x2a1c1e, 0.25);
  P.rect(0, h - 4, w, 1, TRA[0]); P.rect(0, h - 3, w, 2, TRA[1]); P.rect(0, h - 1, w, 1, TRA[4]); P.rect(0, h - 5, w, 1, 0x3c2420); for(let x = 14; x < w; x += 28) spik(P, x, h - 3); return P.canvas(); }); }
export function skylt(w, h){ return memo('sk' + w + 'x' + h, () => { const P = Pix(w, h), kx = Math.max(6, Math.round(w * 0.14)), L = [TRA[0], TRA[1], mix(TRA[1], TRA[2], 0.6), TRA[2]];
  platta(P, 0, 3, w, h - 3, [TRA[0], TRA[1], TRA[2]], TRA[4]); plankor(P, 2, 5, w - 4, h - 8, 12, L, 21, false);
  P.rect(1, 4, w - 2, 1, 0xf8d8a0); P.rect(1, 5, 1, h - 7, TRA[0]); P.rect(w - 2, 5, 1, h - 7, TRA[3]); P.rect(2, h - 3, w - 4, 1, TRA[2]); P.rect(1, h - 2, w - 2, 1, TRA[3]);
  for(const x of [kx, w - kx - 3]){ P.rect(x, 0, 3, 1, STAL[1]); P.rect(x, 1, 1, 4, STAL[2]); P.rect(x + 2, 1, 1, 4, STAL[3]); P.rect(x, 5, 3, 2, STAL[3]); P.px(x + 1, 5, STAL[0]); P.px(x, 0, STAL[0]); }
  for(const [x, y] of [[3, 7], [w - 4, 7], [3, h - 6], [w - 4, h - 6]]) spik(P, x, y);
  return P.canvas(); }); }

// ---------- ikonerna 16×16 ----------
const HUDR = PAL.hud[0], BLAR = R3(BLA), RODR = R3(ROD), GULR = R3(GUL), BRUN = [TRA[1], TRA[2], TRA[4]];
function kors(P, x, y, s, R){ const a = Math.round(s * 0.3), b = s - 2 * a;
  P.rect(x + a, y, b, s, R[1]); P.rect(x, y + a, s, b, R[1]);
  P.rect(x + a, y, b, 1, R[0]); P.rect(x + a, y, 1, a, R[0]); P.rect(x, y + a, a, 1, R[0]); P.rect(x, y + a, 1, b, R[0]);
  P.rect(x + a, y + s - 1, b, 1, R[2]); P.rect(x + s - 1, y + a, 1, b, R[2]); P.rect(x + a + b - 1, y + a + b, 1, a, R[2]); P.rect(x + a + b, y + a + b - 1, a, 1, R[2]); }
const hastIkon = (P, o, ox = 6, oy = 13, s = 1.0) => huvud34(P, ox, oy, o, {}, s);
const morotRit = (P, x, y) => karta(P, x, y, ['.......E.E', '......EFE.', '.....OOE.E', '....OOOo..', '...OOOo...', '..OOOo....', '.OOOo.....', '.OOo......', 'OOo.......', 'o.........']);
const hoRit = (P, x, y) => karta(P, x, y, ['.Y.G.Y.G..', 'YGYGYGYGY.', '.GYGGYGYG.', '..GGYGGG..', '..RRRRRR..', '..GGYGGg..', '.GGYGGYGg.', 'GGYGGGYGGg', 'GYGGYGGYGg', '.g.g.gg.g.']);
const hinkLiten = (P, x, y) => karta(P, x, y, ['..zzzzzz..', '.z......z.', 'ZSSSSSSSSs', 'ZAaaaaaaas', '.ZSSSSSSs.', '.ZSSSSSSs.', '.ZSssssSs.', '..ZSSSSs..', '..ZSSSSs..', '...ssss...']);
const borsteRit = (P, x, y) => karta(P, x, y, ['...RRRR...', '..RrrrrR..', '.UUUUUUUU.', 'UTTTTTTTTt', 'UTTTTTTTTt', '.tttttttt.', '.NnNnNnNn.', '.NnNnNnNn.', '.NnNnNnNn.', '.n.n.n.n..']);
// s9: hovkratsen, flätan och tvättsvampen
const hovkratsRit = (P, x, y) => karta(P, x, y, ['........ZSS.', '.......S...S', '.......S...s', '......SS....', '.....Ss.....', '....Gg......', '...RRr......', '..RRr.......', '.RRr........', 'RRr.........', 'Rr..........', 'q...........']);
const flataRit = (P, x, y) => karta(P, x, y, ['....UU......', '...UTU......', '...tUT......', '....UTU.....', '....tUT.....', '.....UTU....', '.....tUT....', '......UTU...', '......tUu...', '.....RRrRR..', '....RR.r.RR.', '.....r...r..']);
const svampRit = (P, x, y) => karta(P, x, y, ['.C......C...', 'C.W....CWC..', '.C......C...', '..GGGGGGGG..', '.GYGGGGgGGg.', '.GGGgGGGGGg.', '.GGGGGGgGGg.', '.GgGGGGGGGg.', '.GGGGgGGGGg.', '..ggggggggg.']);
const kamRit = (P, x, y) => karta(P, x, y, ['.UUUUUUUUUUU.', 'UTTTTTTTTTTTt', 'UTTTTTTTTTTTt', '.tttttttttttt', '.T.T.T.T.T.T.', '.T.T.T.T.T.T.', '.T.T.T.T.T.T.', '.t.t.t.t.t.t.']);
const STRA = [0xffeca0, 0xf4cc64, 0xe6b84c, 0xc8943a, 0xa07030];
const grepRit = (P, x, y) => karta(P, x, y, ['........UT', '.......UT.', '......UT..', '.....UT...', '.S..UT....', '.S.ST.....', '.SSSS.....', 'S.S.SS....', 'S.S..S....', 's.s..s....']);
const IK = {
  mynt: P => { P.ellips(8, 8, 6, 6, GUL[2]); P.ellips(7.5, 7.5, 6, 6, GUL[1]); for(let i = 0; i < 28; i++){ const a = i / 28 * Math.PI * 2; P.px(Math.round(7.5 + Math.cos(a) * 6), Math.round(7.5 + Math.sin(a) * 6), Math.cos(a) + Math.sin(a) < 0 ? GUL[0] : GUL[2]); } hastskoRit(P, 5, 5, [GUL[3], GUL[3], GUL[2]]); P.px(4, 4, 0xffffff); P.px(5, 3, 0xffffff); P.px(11, 12, GUL[3]); P.px(12, 11, GUL[3]); },
  rosett: P => { for(let y = 9; y < 15; y++){ P.rect(3 + (y > 12 ? -1 : 0), y, 4, 1, y & 1 ? BLA[1] : BLA[2]); P.rect(9 + (y > 12 ? 1 : 0), y, 4, 1, BLA[2]); } P.px(4, 14, -1); P.px(3, 10, BLA[0]); for(let y = 0; y < 13; y++) for(let x = 1; x < 15; x++){ const dx = x - 7.5, dy = y - 6, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), v = Math.floor((a + Math.PI) / Math.PI * 7) & 1; if(r > 6.2 - v * 0.7) continue; P.px(x, y, r < 2.2 ? (dx + dy < 0 ? GUL[0] : GUL[1]) : r < 3.3 ? 0xfff8ec : v ? BLA[2] : dx + dy < 0 ? BLA[0] : BLA[1]); } },
  stjarna: P => karta(P, 0, 0, ['................', '.......YG.......', '.......YG.......', '......YYGG......', '......YYGG......', '.YYYYYYYGGGGGGg.', '..YYYYYYGGGGGg..', '...YYYYYGGGGg...', '....YYYGGGGg....', '....YYYGGGGg....', '...YYYGGGGGGg...', '...YYGGggGGGg...', '..YYGgg..ggGGg..', '..YGg......gGg..']),
  hjarta: P => karta(P, 0, 0, ['................', '................', '..RRRR...RRRR...', '.RPPRRR.RRRRRr..', '.RPWRRRRRRRRRr..', '.RPRRRRRRRRRRr..', '.RRRRRRRRRRRRr..', '..RRRRRRRRRRr...', '...RRRRRRRRr....', '....RRRRRRr.....', '.....RRRRr......', '......RRr.......', '.......r........']),
  meny: P => { for(const y of [2, 6, 10]){ P.rect(2, y, 12, 3, TRA[1]); P.rect(2, y, 12, 1, TRA[0]); P.rect(2, y + 2, 12, 1, TRA[2]); P.px(3, y + 1, STAL[4]); P.px(12, y + 1, STAL[4]); } },
  stang: P => { for(let i = 0; i < 9; i++){ P.rect(3 + i, 3 + i, 2, 2, ROD[1]); P.rect(11 - i, 3 + i, 2, 2, ROD[1]); } P.px(3, 3, ROD[0]); P.px(12, 3, ROD[0]); P.px(12, 12, ROD[2]); P.px(4, 12, ROD[2]); },
  ok: P => { for(let i = 0; i < 4; i++) P.rect(2 + i, 8 + i, 2, 3, GRON[1]); for(let i = 0; i < 8; i++) P.rect(6 + i, 11 - i, 2, 3, GRON[1]); P.px(2, 8, GRON[0]); P.px(13, 4, GRON[0]); P.px(6, 13, GRON[2]); P.px(7, 13, GRON[2]); },
  las: P => { P.rect(5, 1, 6, 2, STAL[1]); P.rect(4, 2, 2, 6, STAL[1]); P.rect(4, 3, 1, 5, STAL[0]); P.rect(10, 2, 2, 6, STAL[2]); P.px(5, 1, STAL[0]); bx(P, 2, 7, 12, 8, GULR); P.rect(3, 13, 10, 1, GUL[2]); P.rect(3, 8, 3, 1, 0xfff8c8); P.rect(7, 9, 2, 2, MORK); P.rect(7, 11, 2, 2, GUL[3]); P.px(7, 11, MORK); P.px(8, 11, MORK); },
  gava: P => { bx(P, 2, 7, 12, 8, RODR); bx(P, 1, 5, 14, 3, RODR); P.rect(2, 8, 12, 1, ROD[2]); P.rect(6, 5, 4, 10, GUL[1]); P.rect(6, 5, 1, 10, GUL[0]); P.rect(9, 5, 1, 10, GUL[2]); karta(P, 3, 1, ['.YY..YY.', 'YGGYYGGg', 'YG.GG.Gg', '.GGGGGg.']); },
  uppdrag: P => { bx(P, 2, 2, 12, 13, TR); P.rect(3, 3, 10, 11, 0xfff8ec); P.rect(3, 13, 10, 1, VITT[1]); bx(P, 5, 1, 6, 3, R3(STAL)); P.px(7, 1, STAL[4]); P.px(8, 1, STAL[4]); for(let k = 0; k < 3; k++){ const y = 6 + k * 3; P.rect(8, y, 4, 1, TRA[2]); P.px(4, y, k < 2 ? GRON[1] : VITT[2]); P.px(5, y + 1, k < 2 ? GRON[2] : VITT[2]); P.px(6, y - (k < 2 ? 1 : 0), k < 2 ? GRON[1] : VITT[2]); } },
  bok: P => { bx(P, 2, 1, 12, 13, RODR); P.rect(2, 1, 2, 13, ROD[3]); P.rect(3, 13, 11, 2, 0xfff8ec); P.rect(3, 14, 11, 1, VITT[2]); P.rect(5, 2, 8, 10, ROD[1]); P.ram(5, 2, 8, 10, GUL[2]); hastskoRit(P, 6, 4, GULR); },
  kompisar: P => { const huv = (x, H, HA, T) => { P.rect(x, 5, 6, 6, H[1]); P.rect(x, 5, 6, 1, HA[0]); P.rect(x, 4, 6, 1, HA[0]); P.rect(x + 1, 3, 4, 1, HA[1]); P.rect(x, 6, 1, 4, HA[1]); P.px(x + 2, 7, MORK); P.px(x + 4, 7, MORK); P.px(x + 3, 9, 0xb85a4a); P.px(x + 1, 8, ROSA); P.px(x + 5, 8, ROSA); P.rect(x - 1, 11, 7, 4, T[1]); P.rect(x - 1, 11, 7, 1, T[0]); P.rect(x + 2, 11, 2, 1, 0xfff8ec); }; huv(9, PAL.hud[3], [0x4a3438, 0x3a2a2c], BLA); huv(2, HUDR, [0xc88650, 0x965c34], ROD); hjartaRit(P, 6, 0); },
  butik: P => { bx(P, 2, 7, 12, 8, [TRA[0], TRA[1], TRA[3]]); P.rect(3, 9, 6, 4, INNE); P.rect(3, 9, 6, 1, VATTEN[0]); P.rect(3, 10, 6, 1, VATTEN[1]); P.rect(4, 11, 2, 2, GUL[1]); P.rect(7, 11, 1, 2, ROD[1]); P.rect(2, 13, 8, 1, 0xfff8ec); P.rect(10, 9, 3, 6, TRA[3]); P.px(12, 12, GUL[1]); for(let i = 0; i < 16; i++){ const v = (i >> 1) & 1, m = i & 1; P.rect(i, 2, 1, 5, v ? 0xfff8ec : ROD[1]); P.px(i, 2, v ? 0xffffff : ROD[0]); P.px(i, 6, v ? VITT[2] : ROD[2]); P.px(i, 7, m ? (v ? VITT[2] : ROD[2]) : -1); } P.rect(1, 1, 14, 1, TRA[2]); },
  bygg: P => karta(P, 0, 0, ['................', '.....ZZSSSSs....', '....ZSSSSSSSs...', '....ZSSSSSSSSs..', '....sssSSSssss..', '......TUUts.ss..', '......TUt....s..', '.....TUt........', '....TUt.........', '...TUt..........', '..TUt...........', '.TUt............', 'RUt.............', 'rR..............']),
  hastar: P => hastIkon(P, { ras: 'ponny', pals: 'fux' }),
  trana: P => { for(const x of [1, 12]){ P.rect(x, 2, 3, 13, 0xfff8ec); P.rect(x, 2, 1, 13, 0xffffff); P.rect(x + 2, 2, 1, 13, VITT[2]); P.rect(x, 1, 3, 2, GUL[1]); P.px(x, 1, GUL[0]); } bom3(P, 3, 4, 12, 4, ROD); bom3(P, 3, 9, 12, 9, ROD); P.rect(0, 14, 5, 1, VITT[1]); P.rect(11, 14, 5, 1, VITT[1]); },
  tavla: P => karta(P, 0, 0, ['................', '..GGGGGGGGGGGG..', '.GGYYGGGGGGGGGG.', 'G.GYYGGGGGGGg.G.', 'G.GYGGGGGGGGg.G.', '.GGYGGGGGGGGgG..', '...GYGGGGGGg....', '....GGGGGGg.....', '.....GGGGg......', '......GGg.......', '......GGg.......', '.....GGGGg......', '...TTTTTTTTt....', '...TUUUUUUTt....', '...tttttttt.....']),
  klocka: P => { P.ellips(8, 8, 6, 6, TRA[3]); P.ellips(7.5, 7.5, 6, 6, TRA[1]); P.ellips(7.5, 7.5, 4.6, 4.6, 0xfff8ec); P.ellips(7, 7, 3.6, 3.6, 0xffffff); P.rect(7, 4, 1, 5, MORK); P.rect(7, 8, 4, 1, ROD[1]); for(const [x, y] of [[7, 3], [12, 7], [3, 7], [7, 12]]) P.px(x, y, TRA[2]); P.px(4, 3, TRA[0]); P.px(3, 4, TRA[0]); },
  ljud: P => karta(P, 0, 0, ['................', '........S.......', '.......SS...B...', '......SSS....B..', '..SSSSSSS..B.B..', '..SZSSSSS...B.B.', '..SZSSSSS.B.B.B.', '..SSSSSSS.B.B.B.', '..SSSSSSS...B.B.', '..sssSSSS..B.B..', '......SSS....B..', '.......SS...B...', '........s.......']),
  musik: P => karta(P, 0, 0, ['................', '......LLLLLLLL..', '......LLLLLLLL..', '......L......L..', '......L......L..', '......L......L..', '......L......L..', '......L......L..', '...LLLL...LLLL..', '..LLLLL..LLLLL..', '..LLLLL..LLLLL..', '...lll....lll...']),
  notis: P => karta(P, 0, 0, ['................', '.......GG.......', '......GGGG......', '.....GYGGGG.....', '....GYGGGGGg....', '....GYGGGGGg....', '....GYGGGGGg....', '...GYGGGGGGGg...', '...GYGGGGGGGg...', '..GGGGGGGGGGGg..', '..gggggggggggg..', '.......GG.......', '.......gg.......']),
  sprak: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(4, 5, 4, 3, GRON[1]); P.rect(5, 8, 2, 2, GRON[1]); P.rect(10, 7, 3, 4, GRON[1]); P.px(9, 4, GRON[1]); P.px(10, 4, GRON[1]); P.px(4, 5, GRON[0]); P.px(11, 11, GRON[2]); },
  guide: P => { rnd(P, 8, 8, 6, 6, BLAR); karta(P, 5, 4, ['.WWWW.', 'WW..WW', '....WW', '...WW.', '..WW..', '......', '..WW..', '..WW..']); },
  fler: P => { bx(P, 2, 2, 5, 5, RODR); bx(P, 9, 2, 5, 5, GULR); bx(P, 2, 9, 5, 5, R3(GRON)); bx(P, 9, 9, 5, 5, BLAR); },
  dela: P => karta(P, 0, 0, ['................', '.......BB.......', '......BBBB......', '.....BBBBBB.....', '....BB.BB.BB....', '.......BB.......', '.......BB.......', '..BB...BB...BB..', '..BB...BB...BB..', '..BB........BB..', '..BB........BB..', '..BB........BB..', '..BBBBBBBBBBBB..', '..bbbbbbbbbbbb..']),
  betyg: P => { rnd(P, 8, 8, 6, 6, BLAR); P.rect(7, 4, 2, 9, GUL[1]); P.rect(4, 7, 8, 2, GUL[1]); P.rect(6, 6, 4, 4, GUL[0]); P.px(5, 11, GUL[1]); P.px(10, 11, GUL[2]); P.px(6, 10, GUL[1]); P.px(9, 10, GUL[1]); },
  aterstall: P => karta(P, 0, 0, ['................', '......BBBB......', '....BBBBBBBB.B..', '...BBB....BBBB..', '..BBB......BBB..', '..BB.....BBBBB..', '..BB............', '..BB............', '..BB........BB..', '..BBB......BBB..', '...BBB....BBB...', '....BBBBBBBB....', '......BBBB......']),
  // s1: pennan (döp om): gul kropp, rosa sudd, trä och grafit i spetsen, snett uppifrån höger
  penna: P => { for(let i = 0; i < 9; i++){ P.rect(4 + i, 10 - i, 2, 2, GUL[1]); P.px(4 + i, 10 - i, GUL[0]); P.px(5 + i, 12 - i, GUL[2]); }
    P.rect(13, 1, 2, 2, ROSA); P.px(14, 2, 0xd0648e); P.rect(12, 3, 2, 1, STAL[2]); P.rect(3, 11, 2, 2, TRA[0]); P.px(2, 13, MORK); P.px(3, 13, TRA[1]); P.px(2, 12, TRA[1]); },
  utritt: P => { P.rect(7, 10, 3, 5, TRA[2]); P.rect(7, 10, 1, 5, TRA[1]); P.px(9, 12, TRA[4]); lovverk(P, 8, 6, 7, 5.4, [GRAS[0], GRAS[1], GRAS[2], GRAS[3]], 3); for(const [x, y] of [[4, 6], [10, 3], [11, 8], [7, 9]]){ P.rect(x, y, 2, 2, ROD[1]); P.px(x, y, ROD[0]); } P.rect(2, 14, 12, 1, GRAS[3]); P.rect(3, 14, 9, 1, GRAS[2]); },
  snoflinga: P => { for(let k = 0; k < 6; k++){ const a = k * Math.PI / 3 + Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
      for(let r = 1; r <= 6; r++) P.px(Math.round(7.5 + ca * r), Math.round(7.5 - sa * r), r > 4 ? ISBLA[1] : SNO[0]);
      for(const d of [-1, 1]){ const b = a + d * 0.85; P.px(Math.round(7.5 + ca * 4 + Math.cos(b) * 1.8), Math.round(7.5 - sa * 4 - Math.sin(b) * 1.8), ISBLA[1]); } }
    P.rect(7, 7, 2, 2, ISBLA[2]); P.px(7, 7, ISBLA[1]); },
  info: P => { rnd(P, 8, 8, 6, 6, [PAPPER[0], PAPPER[1], PAPPER[3]]); P.rect(7, 4, 2, 2, TRA[3]); P.rect(7, 7, 2, 5, TRA[3]); P.px(6, 7, TRA[3]); P.rect(6, 12, 4, 1, TRA[3]); },
  plus: P => kors(P, 2, 2, 12, R3(GRON)),
  pil: P => { P.rect(1, 6, 8, 4, GUL[1]); P.rect(1, 6, 8, 1, GUL[0]); P.rect(1, 9, 8, 1, GUL[2]); for(let i = 0; i < 6; i++){ P.rect(9 + i, 2 + i, 1, 12 - 2 * i, GUL[1]); P.px(9 + i, 2 + i, GUL[0]); P.px(9 + i, 13 - i, GUL[2]); } P.rect(9, 3, 1, 3, GUL[0]); },
  morot: P => morotRit(P, 3, 3), ho: P => hoRit(P, 3, 3), vatten: P => hinkLiten(P, 3, 3), borste: P => borsteRit(P, 3, 3), grep: P => grepRit(P, 3, 3),
  hovkrats: P => hovkratsRit(P, 2, 2),
  dressyr: P => { karta(P, 0, 0, ['................', '.........GGGGg..', '.........GYYGg..', '.........G...g..', '.........G...g..', '.........G...g..', '.........G...g..', '......GGGG..Gg..', '.....GGGGG.GGg..', '.....gGGGg.GGg..', '......ggg...gg..']); karta(P, 1, 10, ['.SSSS..', 'SZ..sS.', 'S....s.', 'S....s.', '.s..s..']); }, flata: P => flataRit(P, 2, 2), bad: P => svampRit(P, 2, 3),
  // s7: spöket: ett blekt hästhuvud med vågig kant nertill
  spoke: P => { hastIkon(P, { ras: 'ponny', pals: 'skimmel' }); for(let i = 0; i < 256; i++){ const c = P.d[i]; if(c < 0) continue; const l = ((c >> 16) + ((c >> 8) & 255) + (c & 255)) / 765; P.d[i] = l < 0.3 ? BLA[3] : mix(BLA[1], 0xffffff, 0.35 + l * 0.6); } for(let x = 0; x < 16; x++) if(x % 4 === 1) for(let y = 12; y < 16; y++) P.d[y * 16 + x] = -1; },
  fol: P => { hastIkon(P, { ras: 'ponny', pals: 'palomino', fol: true }, 6, 14, 1.1); hjartaRit(P, 10, 1); },
  helg: P => { bx(P, 2, 3, 12, 11, VR); P.rect(2, 3, 12, 3, ROD[1]); P.rect(2, 3, 12, 1, ROD[0]); P.rect(4, 1, 2, 3, STAL[3]); P.rect(10, 1, 2, 3, STAL[3]); karta(P, 5, 7, ['..GG..', 'YGGGGg', '.YGGg.', '.GGGg.', '.G..g.']); },
  lektion: P => { karta(P, 0, 1, ['................', '.....BBBBB......', '...BBCCBBBBb....', '..BCCBBBBBBBb...', '..BCBBBBBBBBb...', '.BCBBBBBBBBBBb..', '.BBBBBBBBBBBBb..', '.BBBBBBBBBBBBbb.', '.ccccccccccccccc', '..k........cccc.', '..k.......k.....', '...k.....k......', '....kGGGk.......', '.....kkk........']); },
  pals: P => { for(const [x, y, K] of [[4, 4, PALS.fux.R], [11, 5, PALS.skimmel.R], [7, 11, PALS.svart.R]]){ P.ellips(x, y, 4, 4, K[2]); P.ellips(x - 0.5, y - 0.5, 3.4, 3.4, K[1]); P.px(x - 2, y - 2, K[0]); P.px(x - 1, y - 3, K[0]); P.px(x - 2, y - 1, K[0]); P.px(x + 1, y + 1, K[2]); P.px(x + 1, y - 1, K[0]); P.px(x, y + 2, K[2]); } P.rect(12, 11, 3, 3, PALS.palomino.R[1]); P.px(12, 11, PALS.palomino.R[0]); P.px(14, 13, PALS.palomino.R[2]); },
  fart: P => karta(P, 0, 0, ['................', '.........YY.....', '........YYG.....', '.......YYG......', '......YYG.......', '.....YYG........', '....YYYYYYG.....', '....YYYYYGG.....', '........YG......', '.......YG.......', '......YG........', '.....YG.........', '....YG..........', '....G...........']),
  hopp: P => { P.rect(3, 9, 2, 6, 0xfff8ec); P.rect(4, 9, 1, 6, VITT[2]); P.rect(11, 9, 2, 6, 0xfff8ec); P.rect(12, 9, 1, 6, VITT[2]); bom(P, 5, 11, 10, 11, RODR); for(let i = 0; i < 11; i++){ const t = i / 10, x = 2 + i, y = Math.round(8 - Math.sin(t * Math.PI) * 6); P.rect(x, y, 2, 2, GRON[1]); P.px(x, y, GRON[0]); } P.rect(11, 5, 4, 2, GRON[1]); P.rect(13, 3, 2, 4, GRON[1]); P.px(14, 7, GRON[2]); },
  lydnad: P => { for(const [cx, r1] of [[4, 1], [12, 0]]) for(let y = 5; y < 13; y++) for(let x = cx - 4; x <= cx + 3; x++){ const r = Math.hypot(x - cx + 0.5, y - 8.5); if(r < 3.9 && r > 2.1) P.px(x, y, x + y < cx + 7 ? STAL[0] : STAL[2]); } P.rect(6, 7, 4, 3, STAL[1]); P.rect(6, 7, 4, 1, STAL[0]); P.rect(6, 9, 4, 1, STAL[3]); hjartaRit(P, 6, 0); },
  hastsko: P => { karta(P, 2, 2, ['..SSSSSSSS..', '.SSZZSSSSSs.', 'SSZSssssSSSs', 'SSSs....sSSs', 'SSs......SSs', 'SSs......SSs', 'SSs......SSs', 'SSs......SSs', 'SSs......SSs', '.SSs....SSs.', '.SSs....SSs.', '.sss....sss.']); for(const [x, y] of [[3, 6], [3, 9], [12, 6], [12, 9]]) P.px(x, y, STAL[4]); },
  garderob: P => { P.rect(1, 5, 14, 9, BLA[1]); P.rect(1, 5, 14, 1, BLA[0]); P.rect(2, 13, 12, 1, BLA[2]); P.ram(2, 6, 12, 7, 0xfff8ec); P.px(1, 5, -1); P.px(1, 13, -1); P.px(14, 13, -1); P.rect(4, 3, 8, 3, LADER[1]); P.rect(4, 3, 8, 1, LADER[0]); P.rect(3, 1, 2, 4, LADER[1]); P.px(3, 1, LADER[0]); P.rect(11, 2, 2, 3, LADER[2]); P.rect(6, 6, 4, 4, LADER[2]); P.rect(6, 6, 1, 4, LADER[1]); P.px(12, 11, GUL[1]); P.px(4, 11, GUL[1]); },
  box: P => { bx(P, 1, 1, 14, 14, VR); P.rect(3, 3, 10, 6, INNE); P.rect(3, 3, 10, 1, INNE2); dorrblad(P, 3, 8, 10, 7, [TRA[0], TRA[1], TRA[2], TRA[4]], [VITT[0], VITT[2]]); P.px(5, 6, HO[1]); P.px(9, 7, HO[2]); },
  skjut: P => { for(const x0 of [2, 8]) for(let i = 0; i < 6; i++) P.rect(x0 + i, 3 + i, 1, 11 - 2 * i, i === 0 ? GRON[0] : i > 3 ? GRON[2] : GRON[1]); },
  kop_mastargard: P => { P.rect(3, 8, 10, 7, STALLR[1]); P.rect(3, 8, 1, 7, VITT[0]); P.rect(12, 8, 1, 7, VITT[2]); for(let j = 0; j < 5; j++) P.rect(7 - j - 1, 3 + j, 2 * j + 4, 1, j === 0 ? TEGEL[0] : TEGEL[1]); P.rect(1, 7, 14, 1, VITT[0]); P.rect(6, 10, 4, 5, INNE); P.rect(6, 10, 4, 1, VITT[0]);
    karta(P, 9, 0, ['..G..', 'YGGGg', '.GGg.', '.G.g.']); P.px(4, 10, STALLR[0]); P.px(11, 12, STALLR[2]); },
  kop_saga: P => { hastIkon(P, { ras: 'fjord', pals: 'saga' }); P.px(13, 2, 0xffffff); P.px(12, 2, BLA[0]); P.px(14, 2, BLA[0]); P.px(13, 1, BLA[0]); P.px(13, 3, BLA[0]); P.px(2, 5, 0xffffff); },
  kop_garderob: P => { for(const [y, c] of [[10, ROD], [6, GUL], [2, BLA]]){ P.rect(2, y, 12, 4, c[1]); P.rect(2, y, 12, 1, c[0]); P.rect(2, y + 3, 12, 1, c[2]); P.rect(2, y, 1, 4, 0xfff8ec); P.rect(13, y, 1, 4, 0xfff8ec); } P.px(11, 3, GUL[1]); P.px(11, 7, 0xfff8ec); P.px(11, 11, GUL[1]); },
  kop_ryttarpaket: P => { P.ellips(6, 7, 5, 5, ROD[2]); P.ellips(6, 6, 4, 4, ROD[1]); for(let x = 0; x < 13; x++) for(let y = 9; y < 14; y++) P.d[y * 16 + x] = -1; P.rect(1, 9, 12, 2, ROD[2]); P.rect(1, 9, 12, 1, ROD[1]); P.px(4, 4, ROD[0]); P.px(5, 3, ROD[0]); P.rect(10, 11, 3, 1, ROD[3]); rnd(P, 11, 11, 3, 3, GULR); P.rect(11, 9, 1, 5, GUL[0]); },
  kop_hoskulle: P => { for(let y = 3; y < 13; y++) for(let x = 1; x < 12; x++) P.px(x, y, y < 5 ? HO[0] : y > 10 ? HO[2] : (x + y) % 4 === 0 ? HO[2] : HO[1]); P.rect(4, 3, 1, 10, HO[3]); P.rect(8, 3, 1, 10, HO[3]); P.px(0, 6, HO[1]); P.px(12, 8, HO[1]); rnd(P, 11, 11, 3, 3, GULR); P.rect(11, 9, 1, 5, GUL[0]); rnd(P, 13, 6, 2, 2, GULR); },
  // m14/p4: guldschabraket i Ryttarpaketet: en brun sadel på ett guldschabrak med gräddvit kant, sett från sidan
  schabrak_guld: P => { P.rect(1, 7, 14, 5, GUL[1]); P.rect(1, 7, 14, 1, GUL[0]); P.rect(1, 8, 1, 4, GUL[0]); P.rect(14, 8, 1, 4, GUL[2]); P.rect(2, 12, 12, 1, GUL[2]); P.d[12 * 16 + 1] = -1; P.d[12 * 16 + 14] = -1;
    P.rect(2, 10, 12, 1, 0xfff8ec); P.rect(2, 11, 12, 1, GUL[2]);
    P.rect(4, 5, 8, 2, TRA[2]); P.rect(4, 5, 8, 1, TRA[1]); P.rect(3, 3, 2, 3, TRA[2]); P.px(3, 3, TRA[1]); P.rect(11, 4, 2, 2, TRA[2]); P.px(11, 4, TRA[1]); P.rect(6, 7, 4, 3, TRA[3]); P.rect(6, 7, 4, 1, TRA[2]);
    P.rect(8, 10, 1, 3, TRA[4]); P.rect(7, 13, 3, 1, STAL[2]); P.px(7, 12, STAL[2]); P.px(9, 12, STAL[2]); },
  kop_morotspase: P => { for(let j = 0; j < 9; j++) P.rect(3 - (j > 6 ? 0 : 0), 6 + j, 10, 1, j === 0 ? PAPPER[1] : j > 6 ? PAPPER[3] : PAPPER[2]); P.rect(3, 6, 1, 9, PAPPER[1]); P.rect(12, 6, 1, 9, PAPPER[4]); P.rect(5, 10, 6, 3, 0xfff8ec); P.px(7, 11, 0xf6a04a); P.px(8, 11, 0xf6a04a); P.px(9, 11, GRAS[2]);
    for(const [x, c] of [[4, 0], [7, 1], [10, 0]]){ P.rect(x, 3 - c, 2, 3 + c, 0xf6a04a); P.px(x + 1, 3 - c, 0xd07428); P.px(x, 2 - c, GRAS[1]); P.px(x + 1, 1 - c, GRAS[2]); P.px(x - 1, 1 - c + 1, GRAS[1]); } },
};
export function ikon(namn){ return memo('ik' + namn, () => { const P = Pix(16, 16); (IK[namn] || IK.info)(P); return ut(P); }); }
export const ikonNamn = () => Object.keys(IK);
// små ikoner (9×9 bildpunkter) där en 16-ikon inte får plats: ritas ×2 som allt annat, aldrig en 16-ikon i skala 1
const MINI = {
  stjarna: ['.........', '....Y....', '...YGg...', '.YYGGGgg.', '..YGGGg..', '...GGg...', '..Gg.gg..', '..g...g..', '.........'],
  fart: ['.........', '.....Yg..', '....Yg...', '...YGg...', '..YGGGg..', '....Gg...', '...Gg....', '..Gg.....', '.........'],
  hopp: ['.........', '...EEE...', '..E...E..', '.E.....E.', '.........', '.W.....W.', '.WRRrRRW.', '.W.....W.', '.........'],
  ok: ['.........', '.......F.', '......FE.', '.....FEe.', '.F..FEe..', '.EFFEe...', '..EEe....', '...e.....', '.........'],
  lydnad: ['.........', '.........', '.sss.sss.', '.s.sSs.s.', '.sss.sss.', '.........', '.........', '.........', '.........'],
};
export function mini(namn){ return memo('mini' + namn, () => { const P = Pix(9, 9); karta(P, 0, 0, MINI[namn] || MINI.stjarna); return ut(P); }); }
export function rosett(typ){ if(typ === 'snoflinga') return rosettSno(); return memo('ros' + typ, () => { const P = Pix(14, 22), regn = typ === 'regnbage', C = FARG[typ] || FARG.bla, RG = [ROD, [0xffc070, 0xf6a04a, 0xd07428], GUL, GRON, BLA, LILA];
  const band = (x, c, d) => { for(let y = 10; y < 21; y++){ const xx = x + Math.round((y - 10) * 0.12 * d); P.rect(xx, y, 3, 1, c[1]); P.px(xx, y, c[0]); P.px(xx + 2, y, c[2]); } P.d[20 * 14 + x + Math.round(10 * 0.12 * d) + 1] = -1; };
  band(3, regn ? ROD : C, -1); band(8, regn ? BLA : C, 1);
  for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2 - Math.PI / 2, c = regn ? RG[i >> 1] : C, x = Math.round(6.5 + Math.cos(a) * 5 - 1), y = Math.round(6.5 + Math.sin(a) * 5 - 1); P.rect(x, y, 3, 3, c[i & 1 ? 1 : 0]); P.px(x + 2, y + 2, c[2]); }
  P.ellips(6.5, 6.5, 4, 4, regn ? 0xfff8ec : C[1]); P.ellips(6.5, 6.5, 2.4, 2.4, regn ? GUL[1] : 0xfff8ec); P.px(6, 6, regn ? GUL[0] : 0xffffff); P.px(7, 7, regn ? GUL[2] : GUL[1]); if(!regn){ P.px(4, 4, C[0]); P.px(9, 9, C[2]); }
  return ut(P); }); }
// s2: Nyårscupens rosett: isblått och gräddvitt i ringen och en snöflinga i mitten
function rosettSno(){ return memo('rossno', () => { const P = Pix(14, 22), C = BLA;
  const band = (x, d) => { for(let y = 10; y < 21; y++){ const xx = x + Math.round((y - 10) * 0.12 * d), v = (y >> 1) & 1; P.rect(xx, y, 3, 1, v ? C[1] : SNO[1]); P.px(xx, y, v ? C[0] : SNO[0]); P.px(xx + 2, y, v ? C[2] : SNO[3]); } P.d[20 * 14 + x + Math.round(10 * 0.12 * d) + 1] = -1; };
  band(3, -1); band(8, 1);
  for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2 - Math.PI / 2, x = Math.round(6.5 + Math.cos(a) * 5 - 1), y = Math.round(6.5 + Math.sin(a) * 5 - 1); P.rect(x, y, 3, 3, i & 1 ? SNO[1] : C[1]); P.px(x + 2, y + 2, i & 1 ? SNO[3] : C[2]); P.px(x, y, i & 1 ? SNO[0] : C[0]); }
  P.ellips(6.5, 6.5, 4, 4, C[2]); P.ellips(6.5, 6.5, 3.4, 3.4, C[3]);
  for(const [dx, dy] of [[0, -3], [0, -2], [0, -1], [0, 1], [0, 2], [0, 3], [-2, -2], [-1, -1], [1, 1], [2, 2], [2, -2], [1, -1], [-1, 1], [-2, 2], [-3, 0], [3, 0]]) P.px(6 + dx + (dx > 0 ? 1 : 0), 6 + dy + (dy > 0 ? 1 : 0), Math.abs(dx) + Math.abs(dy) > 3 ? C[0] : SNO[0]);
  P.rect(6, 6, 2, 2, SNO[0]); P.px(7, 7, C[1]);
  return ut(P); }); }
const GLYF = {
  ho: P => hoRit(P, 4, 2), morot: P => morotRit(P, 4, 2), vatten: P => hinkLiten(P, 4, 2), borste: P => borsteRit(P, 4, 2), grep: P => grepRit(P, 4, 2),
  hjarta: P => karta(P, 4, 2, ['..........', '.RR...RR..', 'RPRR.RRRR.', 'RPRRRRRRR.', 'RRRRRRRRr.', '.RRRRRRr..', '..RRRRr...', '...RRr....', '....r.....']),
  zzz: P => karta(P, 4, 2, ['.....BBBB.', '.......B..', '......B...', '.....BBBB.', '.bbb......', '...b......', '..b.......', '.bbb......']),
  utrop: P => karta(P, 4, 2, ['....RR....', '....RR....', '....RR....', '....RR....', '....RR....', '....rr....', '..........', '....RR....', '....rr....']),
  las: P => karta(P, 4, 2, ['...SSSS...', '..S....S..', '..S....s..', '.GGGGGGGG.', '.GYGGGGGg.', '.GGGKKGGg.', '.GGGKKGGg.', '.GGGGGGGg.', '.gggggggg.']),
  not: P => karta(P, 4, 2, ['....LLLLL.', '....LLLLL.', '....L...L.', '....L...L.', '....L...L.', '..LLL.LLL.', '.LLLL.LLL.', '.LLL..ll..', '..ll......']),
};
export function bubbla(namn){ return memo('bub' + namn, () => { const P = Pix(18, 18);
  platta(P, 1, 1, 16, 13, [0xffffff, 0xfff8ec, VITT[1]]); P.rect(2, 13, 14, 1, VITT[2]); P.rect(7, 14, 4, 1, 0xfff8ec); P.px(10, 14, VITT[2]); P.rect(8, 15, 2, 1, 0xfff8ec); P.px(8, 16, VITT[1]);
  (GLYF[namn] || GLYF.utrop)(P); return ut(P); }); }
export function hand(fi){ const f = (fi | 0) & 1; return memo('hand' + f, () => { const P = Pix(16, 16);
  karta(P, f ? -1 : 0, f ? -1 : 0, ['................', '.....WW.........', '....WWWw........', '....WWWw........', '....WWWw........', '....WWWwWW......', '....WWWWWWWW....', '..WWWWWWWWWWw...', '.WWwWWWWWWWWw...', '.WWWWWWWWWWWw...', '..WWWWWWWWWWw...', '...WWWWWWWWw....', '....WWWWWWWw....', '....BBBBBBB.....', '....BCBBBBb.....']);
  if(f){ P.px(1, 1, GUL[1]); P.px(8, 1, GUL[1]); } return ut(P); }); }
export function konfetti(i){ const k = ((i | 0) % 6 + 6) % 6; return memo('konf' + k, () => { const P = Pix(3, 3), c = [ROD[1], GUL[1], GRON[1], BLA[1], LILA[1], ROSA][k];
  if(k % 3 === 0) P.rect(0, 0, 3, 2, c); else if(k % 3 === 1){ P.rect(0, 0, 2, 3, c); } else { P.px(0, 0, c); P.px(1, 1, c); P.px(2, 2, c); P.px(1, 0, c); } P.px(0, 0, mix(c, 0xffffff, 0.5)); return P.canvas(); }); }
export function smaMynt(fi){ const f = (fi | 0) & 3; return memo('sm' + f, () => { const P = Pix(7, 7), w = [3, 2, 1, 2][f]; P.ellips(3, 3, w, 3, GUL[3]); if(w > 1){ P.ellips(3, 3, w - 1, 2, GUL[1]); P.px(3 - w + 1, 2, GUL[0]); P.px(3, 4, GUL[2]); } else P.rect(3, 1, 1, 5, GUL[1]); return P.canvas(); }); }
export function hjartaLiten(tom){ return memo('hjl' + (tom ? 't' : ''), () => { const P = Pix(7, 7); karta(P, 0, 0, tom ? ['.uu.uu.', 'uTuuuuu', 'uuuuuuk', 'uuuuuuk', '.uuuuk.', '..uuk..', '...k...'] : ['.RR.RR.', 'RPRRRRR', 'RPRRRRr', 'RRRRRRr', '.RRRRr.', '..RRr..', '...r...']); return P.canvas(); }); }
export function puff(fi){ const f = (fi | 0) & 3; return memo('puff' + f, () => { const P = Pix(24, 16), R = [0xfff8ec, VITT[1], VITT[2]];
  const s = [2, 4, 6, 8][f], r = [3, 4, 3, 2][f];
  for(const [dx, dy] of [[-1, 0.3], [1, 0.2], [0, -0.6], [-0.5, -0.4], [0.6, -0.35]]) rnd(P, Math.round(12 + dx * s), Math.round(9 + dy * s * 0.7), Math.max(1, r - (dy < -0.3 ? 1 : 0)), Math.max(1, r - 1), R);
  if(f > 1){ P.px(3, 4, VITT[1]); P.px(20, 3, VITT[1]); P.px(12, 1, 0xfff8ec); }
  return ut(P); }); }
export function ryttarePortratt(hjalm){ return memo('rp' + hjalm, () => { const P = Pix(24, 24), HJ = hjalm ? ramp(hex(hjalm)) : [0x6a5a64, 0x463a44, 0x30262e, 0x221a22], H = PAL.hud[0], HAR = [0xc88c54, 0x9a6a3e, 0x74482c], J = [0x5c7cc0, 0x3a5494, 0x283c70];
  P.rect(4, 12, 3, 8, HAR[1]); P.rect(3, 15, 2, 5, HAR[1]); P.px(3, 20, HAR[2]); P.px(4, 13, HAR[0]); P.rect(5, 19, 2, 2, ROD[1]);                       // hästsvansen med rosett
  for(let j = 0; j < 5; j++) P.rect(4 + (j < 2 ? 2 - j : 0), 19 + j, 16 - (j < 2 ? 4 - j * 2 : 0), 1, j === 0 ? J[0] : J[1]); P.rect(17, 21, 3, 3, J[2]); P.rect(10, 19, 4, 2, 0xfff8ec); P.px(11, 21, 0xfff8ec); P.px(12, 21, VITT[1]); P.px(12, 22, GUL[1]);
  P.ellips(12, 12, 6, 6, H[1]); P.ellips(11.5, 11.5, 5, 5, H[0]); P.rect(8, 17, 8, 1, H[2]); P.px(6, 13, H[2]); P.rect(17, 11, 1, 4, H[2]);
  P.rect(8, 11, 2, 3, 0x2a1a20); P.px(8, 11, 0xffffff); P.rect(14, 11, 2, 3, 0x2a1a20); P.px(14, 11, 0xffffff); P.rect(7, 14, 2, 1, ROSA); P.rect(15, 14, 2, 1, ROSA); P.rect(11, 15, 3, 1, 0xb85a4a); P.px(10, 14, 0xb85a4a); P.px(14, 14, 0xb85a4a); P.px(12, 13, H[2]);
  P.rect(6, 8, 2, 3, HAR[1]); P.rect(16, 8, 2, 3, HAR[2]);
  for(let y = 1; y < 9; y++) for(let x = 4; x < 20; x++){ const d = ((x - 11.5) / 7.6) ** 2 + ((y - 8.5) / 7.6) ** 2; if(d <= 1) P.px(x, y, (x - 11.5) + (y - 8.5) * 1.4 < -7.5 ? HJ[0] : x > 16 ? HJ[2] : HJ[1]); }
  P.rect(4, 8, 16, 1, HJ[2]); P.rect(5, 9, 15, 1, HJ[3]); P.rect(3, 9, 4, 1, HJ[2]); P.rect(11, 1, 2, 1, HJ[0]); P.rect(8, 3, 2, 1, 0xffffff); P.px(7, 4, 0xffffff);
  return ut(P); }); }
const laggPa = (P, c, ox, oy) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for(let y = 0; y < c.height; y++) for(let x = 0; x < c.width; x++){ const i = (y * c.width + x) * 4; if(d[i + 3] > 200) P.px(ox + x, oy + y, (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); } };
export function appikon(){ return memo('appikon', () => { const P = Pix(64, 64), R = STALLR, T = TEGEL;
  // himlen i breda toner, moln, en kulle och en trädridå
  for(let y = 0; y < 40; y++) P.rect(0, y, 64, 1, [0x6cbcf0, 0x84ccf4, 0xa0dcf8, 0xbce8f8, 0xd4f2f8][Math.min(4, y >> 3)]);
  laggPa(P, moln(1, 'tran'), -6, 3); laggPa(P, moln(3, 'tran'), 44, 1);
  for(let x = 0; x < 64; x++){ const y = Math.round(31 + 3 * Math.sin(x / 11 + 1)); for(let yy = y; yy < 44; yy++) P.px(x, yy, yy === y ? 0xc8e8b0 : 0xaad894); }
  lovverk(P, 4, 33, 9, 8, [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], 7); lovverk(P, 17, 36, 7, 6, [GRAS[1], GRAS[2], GRAS[3], GRAS[4]], 8);
  P.rect(0, 40, 64, 24, GRAS[1]); for(let i = 0; i < 26; i++){ const x = (hash(i, 1, 99) * 62) | 0, y = 42 + ((hash(i, 2, 99) * 21) | 0), t = hash(i, 3, 99); P.px(x, y, t < 0.5 ? GRAS[0] : GRAS[2]); P.px(x + 1, y - 1, t < 0.5 ? GRAS[0] : GRAS[2]); }
  // det röda stallet bakom
  bradvagg(P, 28, 26, 36, 25, R, 5); P.rect(28, 26, 2, 25, 0xfff8ec); P.rect(30, 26, 1, 25, R[3]); sockel(P, 27, 51, 37, 3);
  for(let j = 0; j < 21; j++){ const a = Math.round((j + 1) * 1.2); for(let i = -a; i < a; i++){ const x = 48 + i; if(x > 63) continue; const k = Math.min(i + a, a - 1 - i); P.px(x, 5 + j, k < 3 ? (k === 0 ? T[3] : k === 1 ? T[1] : T[2]) : k < 5 ? (k === 3 ? 0xfff8ec : VITT[1]) : ((i + 400) % 5 === 4 ? R[2] : R[1])); } }
  P.rect(24, 25, 40, 1, 0xfff8ec); P.rect(24, 26, 40, 1, VITT[2]); bx(P, 43, 13, 10, 10, VR); P.rect(44, 14, 8, 8, INNE); P.rect(44, 18, 8, 4, HO[1]); P.px(45, 17, HO[0]); P.px(49, 17, HO[0]); P.px(47, 18, HO[0]); P.rect(44, 21, 8, 1, HO[2]);
  bx(P, 47, 31, 18, 20, VR); P.rect(48, 32, 16, 19, INNE); P.rect(48, 32, 16, 2, INNE2);
  // ponnyn stor framför, med blå rosett
  const H = Pix(64, 64); huvud34(H, 21, 65, { ras: 'ponny', pals: 'fux' }, {}, 3.7); H.kontur(); for(let i = 0; i < 64 * 64; i++) if(H.d[i] >= 0) P.d[i] = H.d[i];
  laggPa(P, rosett('bla'), 3, 40);
  return P.canvas(); }); }

