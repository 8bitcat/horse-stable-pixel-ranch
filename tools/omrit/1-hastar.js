// @efter kap
// Flera rundade delar som smälter ihop till en kropp (mjuk union), så att hals, bog, bål och länd får en gemensam kontur
// och ett gemensamt ljus. delar = [{ a, b, r0, r1, id }]; ref = [a, b, r0, r1] ger tf/of/tl/ol till mönstren (annars delens egna).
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
// @efter DEL
// runda fläckar i ett skakat rutnät: 0 mitt i en fläck, 1 vid kanten, större utanför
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
const RAS = {
  ponny:    { gap: 3, bl: 4.5, rh: 4.4, rc: 4.2, lu: 4.8, ll: 4.2, w: 2, lw: 1.0, nl: 6.5, nr0: 3.4, nr1: 2.4, na: 38, hl: 6.3, hr0: 2.6, hr1: 1.7, ha: 54, sv: 0.86, man: 'lang', ora: 0.85, stor: 0 },
  fjord:    { gap: 3, bl: 4.6, rh: 4.6, rc: 4.5, lu: 4.8, ll: 4.1, w: 2, lw: 1.1, nl: 6.4, nr0: 3.9, nr1: 2.8, na: 38, hl: 6.4, hr0: 2.7, hr1: 1.8, ha: 54, sv: 0.86, man: 'sta', ora: 0.8, stor: 0 },
  arab:     { gap: 3, bl: 5.4, rh: 4.1, rc: 4.0, lu: 6.5, ll: 5.3, w: 2, lw: 0.92, nl: 8.6, nr0: 3.0, nr1: 1.9, na: 30, hl: 6.3, hr0: 2.4, hr1: 1.35, ha: 52, sv: 1, man: 'lang', svans: 'hog', ora: 0.95, stor: 1 },
  kallblod: { gap: 4, bl: 5.6, rh: 5.4, rc: 5.3, lu: 6.1, ll: 4.9, w: 3, lw: 1.4, nl: 7.6, nr0: 4.4, nr1: 3.0, na: 40, hl: 7.4, hr0: 3.0, hr1: 2.1, ha: 58, sv: 0.98, man: 'lang', ora: 0.95, hovskagg: 1, stor: 1 },
  varmblod: { gap: 3, bl: 5.9, rh: 4.5, rc: 4.3, lu: 7.1, ll: 5.9, w: 2, lw: 0.98, nl: 9.0, nr0: 3.3, nr1: 2.1, na: 33, hl: 7.1, hr0: 2.5, hr1: 1.5, ha: 56, sv: 1.05, man: 'lang', ora: 0.95, stor: 1 },
  fol:      { gap: 2, bl: 3.2, rh: 3.2, rc: 3.0, lu: 4.6, ll: 4.4, w: 1, lw: 0.7, nl: 4.6, nr0: 2.1, nr1: 1.7, na: 26, hl: 4.9, hr0: 2.4, hr1: 1.45, ha: 48, sv: 0.5, man: 'kort', ora: 1, stor: -1 },
};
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
