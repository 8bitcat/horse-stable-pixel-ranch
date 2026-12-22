// Ljud och musik: filerna i audio/ (gjorda med vår lokala AI, se tools/ljud/) spelas med WebAudio.
// Saknas en fil spelas ett litet syntljud i stället, så spelet låter alltid något.
// Capacitors filserver svarar på ljudfiler utan HTTP-status (status 0), så r.ok räcker inte som kontroll (APPLE-FEL.md).
const K = 'pixelranch.ljud';
const INST = (() => { try { return { musik: true, effekter: true, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch { return { musik: true, effekter: true }; } })();
const sparaInst = () => { try { localStorage.setItem(K, JSON.stringify(INST)); } catch { /* ok */ } };
let AC = null, MAN = null, musikGain = null, effektGain = null, spelar = null, onskad = null;
const BUF = new Map(), LADDAR = new Map();

async function hamta(url){
  const r = await fetch(url);
  if(!r.ok && r.status !== 0) throw new Error('ljud ' + r.status);
  const ab = await r.arrayBuffer(); if(!ab.byteLength) throw new Error('tom ljudfil');
  return await new Promise((ok, fel) => AC.decodeAudioData(ab, ok, fel));
}
function buffert(typ, namn){
  const k = typ + '/' + namn; if(BUF.has(k)) return BUF.get(k);
  if(!LADDAR.has(k) && MAN && MAN[typ]?.[namn]){
    LADDAR.set(k, hamta('audio/' + MAN[typ][namn]).then(b => { BUF.set(k, b); if(typ === 'music' && onskad === namn) musik(namn, true); }).catch(() => BUF.set(k, null)));
  }
  return null;
}
export function ljudStart(){
  if(AC) { if(AC.state === 'suspended') AC.resume().catch(() => {}); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { AC = false; return; }
  musikGain = AC.createGain(); musikGain.gain.value = INST.musik ? 0.42 : 0; musikGain.connect(AC.destination);
  effektGain = AC.createGain(); effektGain.gain.value = INST.effekter ? 0.8 : 0; effektGain.connect(AC.destination);
  fetch('audio/manifest.json').then(r => (r.ok || r.status === 0) ? r.json() : null).then(m => { MAN = m || {};
    for(const n of Object.keys(MAN.sfx || {})) buffert('sfx', n); if(onskad) musik(onskad, true); }).catch(() => { MAN = {}; });
}
const SYNT = { pling: [1568, 1568, 0.35, 'triangle'], mynt: [1200, 1800, 0.08, 'square'], kassa: [900, 1500, 0.14, 'square'], stad: [700, 300, 0.12, 'sine'],
  kop: [880, 1320, 0.12, 'triangle'], klick: [600, 600, 0.03, 'square'], fanfar: [660, 1320, 0.5, 'triangle'], buss: [110, 90, 0.35, 'sawtooth'], oj: [400, 200, 0.2, 'sine'],
  bygg: [220, 160, 0.08, 'square'], gava: [660, 1320, 0.25, 'triangle'], hjarta: [880, 1100, 0.12, 'sine'], dorr: [300, 260, 0.08, 'triangle'],
  oppna: [520, 780, 0.06, 'triangle'], stang: [700, 420, 0.06, 'triangle'], nej: [220, 150, 0.14, 'square'], gnagg: [520, 380, 0.4, 'sawtooth'], frust: [180, 90, 0.2, 'sawtooth'],
  hovar: [160, 120, 0.05, 'square'], galopp: [140, 110, 0.05, 'square'], hopp: [330, 660, 0.12, 'triangle'], landa: [140, 80, 0.1, 'square'], riv: [500, 180, 0.22, 'square'],
  ho: [260, 220, 0.08, 'triangle'], mums: [300, 240, 0.1, 'triangle'], borste: [900, 700, 0.06, 'sawtooth'], grep: [180, 140, 0.08, 'square'], vatten: [700, 500, 0.12, 'sine'],
  niva: [523, 1046, 0.45, 'triangle'], applad: [1000, 800, 0.3, 'sawtooth'] };
let sistLjud = {};
export function ljud(namn){
  if(!AC || !INST.effekter) return;
  const nu = AC.currentTime; if(sistLjud[namn] && nu - sistLjud[namn] < 0.04) return; sistLjud[namn] = nu;
  const b = buffert('sfx', namn);
  if(b){ const s = AC.createBufferSource(); s.buffer = b; s.playbackRate.value = 0.94 + Math.random() * 0.12; s.connect(effektGain); s.start(); return; }
  const S = SYNT[namn]; if(!S) return;
  const o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(effektGain);
  o.type = S[3]; o.frequency.setValueAtTime(S[0], nu); o.frequency.exponentialRampToValueAtTime(S[1], nu + S[2]);
  g.gain.setValueAtTime(0.06, nu); g.gain.exponentialRampToValueAtTime(0.001, nu + S[2]); o.start(nu); o.stop(nu + S[2] + 0.02);
}
// byter musikslinga mjukt (lounge)
export function musik(namn, tvinga = false){
  if(onskad === namn && !tvinga && spelar) return; onskad = namn;
  if(!AC) return; const b = buffert('music', namn); if(!b) return;
  if(spelar?.namn === namn) return;
  const nu = AC.currentTime;
  if(spelar){ const g0 = spelar.g; g0.gain.setValueAtTime(g0.gain.value, nu); g0.gain.linearRampToValueAtTime(0, nu + 0.8); const s0 = spelar.s; setTimeout(() => { try { s0.stop(); } catch { /* ok */ } }, 900); }
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true; s.connect(g); g.connect(musikGain);
  g.gain.setValueAtTime(0, nu); g.gain.linearRampToValueAtTime(1, nu + 1); s.start(nu); spelar = { namn, s, g, t0: nu };
}
export const installning = () => INST;
// s8: musikens klocka för dressyren: hur länge låten har spelat (sekunder, utan slingan inräknad), med ljudets fördröjning
// till högtalaren avdragen. null när ljudet inte går (ingen WebAudio, pausat, eller låten är inte laddad).
export function musikKlocka(){
  if(!AC || AC.state !== 'running' || !spelar?.s?.buffer) return null;
  const lat = (AC.outputLatency || 0) + (AC.baseLatency || 0);
  return { namn: spelar.namn, pos: AC.currentTime - spelar.t0 - lat, langd: spelar.s.buffer.duration };
}
// s8: pausen i dressyren stannar ljudets klocka (och musiken), så att takten står kvar där den var
export const ljudKor = () => !!AC && AC.state === 'running';
export function pausaLjud(pa){ if(!AC) return; if(pa) AC.suspend().catch(() => {}); else if(!document.hidden) AC.resume().catch(() => {}); }
export function satt(typ, pa){
  INST[typ] = !!pa; sparaInst();
  if(typ === 'musik' && musikGain) musikGain.gain.value = pa ? 0.42 : 0;
  if(typ === 'effekter' && effektGain) effektGain.gain.value = pa ? 0.8 : 0;
}
// tyst när appen ligger i bakgrunden
document.addEventListener('visibilitychange', () => { if(!AC) return; if(document.hidden) AC.suspend().catch(() => {}); else AC.resume().catch(() => {}); });
