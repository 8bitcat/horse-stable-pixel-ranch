// Horse Stable: Pixel Ranch – allt innehåll: raser, pälsfärger, byggnader, gårdsnivåer, tävlingsklasser, hinder,
// utrustning, gåvor och köp. Texter är par [engelska, svenska]; övriga språk slås upp i js/i18n/<id>.js.
// Grafiken (js/grafik.js) ritar efter id:na här, se spel/GRAFIK.md.

// ---------- pälsfärger (pälsboken) ----------
// Fölens färger kan aldrig köpas (KONCEPT.md). «saga» är den köpta fjordhästens egen färg och står inte i pälsboken.
export const PALS = {
  fux:       { namn: ['Chestnut', 'Fux'],            sall: 0 },
  brun:      { namn: ['Bay', 'Brun'],                sall: 0 },
  svart:     { namn: ['Black', 'Svart'],             sall: 0 },
  skimmel:   { namn: ['Grey', 'Skimmel'],            sall: 1 },
  palomino:  { namn: ['Palomino', 'Palomino'],       sall: 1 },
  black:     { namn: ['Dun', 'Black'],               sall: 1 },
  isabell:   { namn: ['Cream', 'Isabell'],           sall: 2 },
  skack:     { namn: ['Pinto', 'Skäck'],             sall: 2 },
  tigrerad:  { namn: ['Appaloosa', 'Tigrerad'],      sall: 2 },
  rodskimmel:{ namn: ['Strawberry roan', 'Rödskimmel'], sall: 3 },
  saga:      { namn: ['Silver dun', 'Silverblack'],  sall: 9, kop: true },
};
export const PALSBOK = ['fux', 'brun', 'svart', 'skimmel', 'palomino', 'black', 'isabell', 'skack', 'tigrerad', 'rodskimmel'];
// m16/s6: tre sällsynta färger går inte att köpa, bara att få med föl, och då bara från rätt föräldrar.
// Varje färg har ett föräldrapar som pälsboken tipsar om; en förälder med färgen räcker också.
export const BARA_FOL = { isabell: ['palomino', 'black'], rodskimmel: ['fux', 'skimmel'], tigrerad: ['skack', 'skimmel'] };

// ---------- raser ----------
// niva = gårdsnivån (0–9) där rasen går att köpa. bas = startvärden för fart, hopp och lydnad (0–100).
// storlek: 0 ponny (mindre), 1 häst. pals = färger rasen kan födas med eller köpas i.
export const RASER = {
  ponny:    { namn: ['Pony', 'Ponny'],             niva: 0, pris: 600,   bas: [22, 26, 30], storlek: 0, pals: ['fux', 'brun', 'svart', 'skimmel', 'palomino', 'skack'] },
  fjord:    { namn: ['Fjord horse', 'Fjordhäst'],  niva: 1, pris: 1500,  bas: [26, 28, 40], storlek: 0, pals: ['black', 'isabell'] },
  arab:     { namn: ['Arabian', 'Arab'],           niva: 2, pris: 3200,  bas: [40, 30, 28], storlek: 1, pals: ['skimmel', 'brun', 'fux', 'svart'] },
  kallblod: { namn: ['Draft horse', 'Kallblod'],   niva: 5, pris: 6000,  bas: [30, 34, 46], storlek: 1, pals: ['fux', 'brun', 'svart', 'rodskimmel', 'skimmel'] },
  varmblod: { namn: ['Warmblood', 'Varmblod'],     niva: 7, pris: 12000, bas: [44, 46, 36], storlek: 1, pals: ['brun', 'fux', 'svart', 'skimmel', 'tigrerad', 'palomino'] },
};
export const RASORDNING = ['ponny', 'fjord', 'arab', 'kallblod', 'varmblod'];
// Saga (köpet) är en fjordhäst med egen färg och en snabbare hoppstart (lite större fönster för perfekt hopp)
export const SAGA = { ras: 'fjord', pals: 'saga', namn: 'Saga', stats: [40, 44, 52], hoppstart: 1.15 };

export const HASTNAMN = ['Sol', 'Bris', 'Ronja', 'Majros', 'Pärla', 'Blixten', 'Stjärna', 'Molly', 'Tindra', 'Kompis', 'Smilla', 'Ludde', 'Vilja', 'Hjalte', 'Fröja',
  'Juni', 'Doris', 'Malte', 'Ylva', 'Prins', 'Kola', 'Nova', 'Dimma', 'Tusse', 'Lykke', 'Pippi', 'Ebbe', 'Sigge', 'Bella', 'Freja', 'Tiger', 'Mira', 'Lotus', 'Vinga'];

// ---------- skötseln ----------
// Behoven går 0–100 och sjunker medan tiden går (även när appen är stängd). Gödsel kommer var 6:e timme (högst 3).
export const BEHOV_TIM = { mat: 14, ren: 26, glad: 20 };   // timmar från 100 till 0
export const GODSEL_TIM = 6;
export const SKOTSEL = {
  ho:     { namn: ['Hay', 'Hö'],         ikon: 'ho',     mat: 45, glad: 4,  mynt: 3 },
  morot:  { namn: ['Carrot', 'Morot'],   ikon: 'morot',  mat: 10, glad: 26, mynt: 3, perDag: 3 },
  vatten: { namn: ['Water', 'Vatten'],   ikon: 'vatten', mat: 15, glad: 4,  mynt: 2 },
  borste: { namn: ['Brush', 'Borste'],   ikon: 'borste', ren: 100, glad: 14, mynt: 6 },
  grep:   { namn: ['Muck out', 'Mocka'], ikon: 'grep',   glad: 10, mynt: 4 },
  // s9: mer hästvård, en gång per häst och dag. Lika lite mynt som den vanliga skötseln, så ekonomin rubbas inte
  hovar:  { namn: ['Hooves', 'Hovar'],   ikon: 'hovkrats', verk: 'hovkrats', glad: 8,  mynt: 4, dur: 2.8 },
  flata:  { namn: ['Braid', 'Fläta'],    ikon: 'flata',    verk: 'kam',      glad: 12, mynt: 4, dur: 2.4, band: '#c23e3a' },
  bad:    { namn: ['Bath', 'Bad'],       ikon: 'bad',      verk: 'svamp',    glad: 16, mynt: 6, dur: 3.6, ren: 100 },
};
export const VARDORDNING = ['hovar', 'flata', 'bad'];
export const SKOTSELORDNING = ['ho', 'morot', 'vatten', 'borste', 'grep'];

// ---------- träning och tävling ----------
// Hinder i hinderbanan. b = bredd i bildpunkter, h = höjd, lang = långt hopp (vattengrav/oxer, tidigare avsprång).
export const HINDER = {
  kryss:  { b: 18, h: 14, lang: 0 },   // korsade bommar
  stang:  { b: 18, h: 18, lang: 0 },   // rak bom
  oxer:   { b: 30, h: 20, lang: 1 },   // dubbelt hinder
  mur:    { b: 20, h: 22, lang: 0 },   // tegelmur
  vatten: { b: 36, h: 8,  lang: 1 },   // vattengrav
  blom:   { b: 22, h: 16, lang: 0 },   // bom med blomlådor
};
// Tävlingsklasserna. niva = gårdsnivån där klassen öppnar. hinder = antal. avgift och pris i mynt (1:a, 2:a, 3:a).
// mot = hur bra motståndarna är (0–1). fart = banans tempo.
export const KLASSER = [
  { id: 'c',  namn: ['Class C · 40 cm', 'Klass C · 40 cm'],       niva: 0, hinder: 6,  avgift: 0,    pris: [120, 70, 40],      mot: 0.15, fart: 1.0, hojd: 0 },
  { id: 'b',  namn: ['Class B · 60 cm', 'Klass B · 60 cm'],       niva: 2, hinder: 7,  avgift: 60,   pris: [320, 180, 100],    mot: 0.32, fart: 1.08, hojd: 1 },
  { id: 'a',  namn: ['Class A · 80 cm', 'Klass A · 80 cm'],       niva: 4, hinder: 8,  avgift: 150,  pris: [800, 450, 250],    mot: 0.48, fart: 1.16, hojd: 2 },
  { id: 'm',  namn: ['Medium · 100 cm', 'Medelsvår · 100 cm'],    niva: 6, hinder: 9,  avgift: 350,  pris: [1800, 1000, 600],  mot: 0.62, fart: 1.24, hojd: 3 },
  { id: 's',  namn: ['Advanced · 120 cm', 'Svår · 120 cm'],        niva: 7, hinder: 10, avgift: 700,  pris: [3800, 2100, 1200], mot: 0.74, fart: 1.32, hojd: 4 },
  { id: 'gp', namn: ['Grand Prix · 140 cm', 'Grand Prix · 140 cm'], niva: 8, hinder: 12, avgift: 1500, pris: [9000, 5000, 3000], mot: 0.85, fart: 1.4,  hojd: 5 },
];
// Helgcupen: lördag och söndag, en gång per dag, egen bana och en unik rosett (regnbågsrosetten)
export const HELGCUP = { namn: ['Weekend Cup', 'Helgcupen'], pris: 2.5, hinder: 8, rosett: 'regnbage' };
// s2: säsongerna. Var och en gäller från och med `fran` till och med `till` ([månad, dag], telefonens lokala datum, får gå
// över nyår) och slår av sig själv efteråt. sno = snö på gården och snöfall, gran = julgran i hagen, tacke = hästarna i
// hagen bär vintertäcke i sin schabrakfärg, cup = en egen tävling med en egen rosett som bara går att vinna då.
export const SASONGER = [
  { id: 'vinter', fran: [12, 27], till: [1, 6], sno: true, gran: true, tacke: true,
    cup: { id: 'nyar', namn: ['New Year Cup', 'Nyårscupen'], kort: ['New Year', 'Nyår'], rosett: 'snoflinga', pris: 3, hinder: 8, tema: 'vinter', ikon: 'snoflinga',
      text: ['Only from {0} to {1}: a snowy course and a snowflake rosette for the top three. Once a day.', 'Bara {0}–{1}: en snöig bana och en snöflingerosett till de tre bästa. En gång per dag.'],
      rid: ['Ride the New Year Cup', 'Rid Nyårscupen'] } },
];
// s3: bandet till hästen. Hjärtana (0–100, sköta +1, morot +3, lopp +2) blir fem nivåer: grans = hjärtan som behövs för
// nivå 1–5. Nivå 2 hälsar, 3 stegrar, 4 bugar och 5 ger hoppa-fönstret gånger `hopp`. Inget blir svårare.
export const BAND = { grans: [0, 10, 30, 55, 85], hopp: 1.08 };
export const ROSETTER = { 1: 'bla', 2: 'rod', 3: 'gul', helg: 'regnbage' };
export const MOTSTANDARE = ['Maja', 'Elsa', 'Theo', 'Noor', 'Leo', 'Ines', 'Wilma', 'Sam', 'Alva', 'Juno', 'Ella', 'Omar', 'Liv', 'Nils', 'Aisha', 'Hugo'];
// s5: utritten: lugnt tempo, ingen rivning. Hästskorna ger mynt (ca 8 st → 24, som en träning med två stjärnor), äpplena
// glädje och lite mat. Den tröttar mindre än en träning (ork) men höjer inga stjärnor.
export const UTRITT = { fart: 0.82, langd: 4600, ork: 10, appleGlad: 2, appleMat: 1, skoMynt: 3 };
// s7: spökritten. bonus = mynt för att slå en kompis spöke (en gång per kompis och dag), vanta = minsta tid mellan två
// försök att skicka ett eget rekord som inte gick fram, lista = hur gammal kompislistan får vara innan den hämtas igen.
export const SPOKE = { bonus: 25, vanta: 10 * 60e3, lista: 10 * 60e3 };
// s8: dressyr i takt. Slagen i tävlingsmusiken (audio/music/tavling.m4a, 86.98 slag/min, slinga 65.52 s) är uppmätta med
// tools/takt.py (spektralt flöde + dynamisk slagföljning). Tidsfönstren är generösa: Perfekt ±0,10 s, Bra ±0,20 s. Placeringen
// (procent av högsta poäng) ger samma rosetter och pengar som hoppklassen med samma bokstav; under 3:e plats 15 % av 3:e pris.
export const DRESSYR = { musik: 'tavling', langd: 65.52, perfekt: 0.10, bra: 0.20, framfor: 1.8, poang: { perfekt: 10, bra: 7 }, grans: [80, 68, 55],
  slag: [0.29, 0.987, 1.672, 2.368, 3.065, 3.762, 4.447, 5.143, 5.828, 6.513, 7.198, 7.895, 8.58, 9.276, 9.95, 10.646, 11.343, 12.028, 12.713, 13.41, 14.095, 14.78, 15.464, 16.161, 16.846, 17.531, 18.216, 18.913, 19.598, 20.283, 20.968, 21.664, 22.349, 23.046, 23.731, 24.416, 25.112, 25.797, 26.482, 27.179, 27.876, 28.561, 29.246, 29.942, 30.627, 31.324, 32.009, 32.705, 33.39, 34.087, 34.772, 35.468, 36.153, 36.85, 37.535, 38.22, 38.917, 39.602, 40.298, 40.983, 41.668, 42.365, 43.05, 43.746, 44.431, 45.128, 45.813, 46.51, 47.195, 47.891, 48.565, 49.261, 49.958, 50.643, 51.328, 52.024, 52.709, 53.394, 54.091, 54.776, 55.472, 56.157, 56.854, 57.539, 58.224, 58.921, 59.606, 60.302, 60.987, 61.672, 62.369, 63.054, 63.75, 64.435, 65.132] };
export const TRANING = { hinder: 6, mynt: [12, 20, 30, 40], ork: 18 };   // mynt efter antal stjärnor 0–3; ork = hur mycket mat/glädje ett pass kostar

// ---------- byggnader ----------
// Platserna på gården (plats = index i GARD.platser i spel.js). niva = gårdsnivån där den går att bygga.
// tid = byggtid i sekunder. Effekterna används i spel.js.
export const BYGG = {
  sadel:   { namn: ['Tack room', 'Sadelkammare'],     niva: 1, pris: 900,   tid: 20,   text: ['Saddles and blankets for your horses. +10 % obedience in training.', 'Sadlar och schabrak till hästarna. +10 % lydnad på träningen.'] },
  bete:    { namn: ['Pasture', 'Betesmark'],          niva: 2, pris: 2200,  tid: 120,  text: ['Happy horses graze here and stay glad longer.', 'Glada hästar betar här och håller humöret längre.'] },
  ridhus:  { namn: ['Riding hall', 'Ridhus'],         niva: 3, pris: 4800,  tid: 300,  text: ['Train in any weather. +10 % speed in training.', 'Träna i alla väder. +10 % fart på träningen.'] },
  folstall:{ namn: ['Foaling barn', 'Fölstall'],      niva: 4, pris: 7000,  tid: 600,  text: ['Two of your horses can have a foal here.', 'Två av dina hästar kan få ett föl här.'] },
  bassang: { namn: ['Horse pool', 'Hästbassäng'],     niva: 6, pris: 14000, tid: 1200, text: ['A swim after training: training tires the horses half as much.', 'Ett bad efter träningen: hästarna blir bara hälften så trötta.'] },
  arena:   { namn: ['Show arena', 'Tävlingsarena'],   niva: 7, pris: 26000, tid: 2400, text: ['Your own arena: +25 % prize money in every class.', 'Egen arena: +25 % prispengar i alla klasser.'] },
};
export const BYGGORDNING = ['sadel', 'bete', 'ridhus', 'folstall', 'bassang', 'arena'];
export const BOXAR_MAX = 8;
export const boxPris = (n) => [0, 0, 400, 900, 1800, 3200, 5200, 8000][n] ?? 9999;   // n = antal boxar man har nu
export const boxTid = (n) => [0, 0, 10, 60, 180, 420, 900, 1800][n] ?? 1800;
export const FOL = { pris: 800, tider: [2, 6, 24] };   // första fölet växer upp på 2 timmar, det andra på 6, sedan ett dygn
export const folTim = (fodda) => FOL.tider[Math.min(fodda | 0, FOL.tider.length - 1)];
export const LEKTION = { perTim: 8, maxTim: 8, niva: 2, larare: 1 };   // ridskolan: varje glad häst tjänar 8 mynt i timmen, kassan rymmer 8 h; s4: lärarhästen tjänar en gång till

// ---------- gårdsnivåerna (TIO, från Två boxar till Mästargården) ----------
// mal: typ rosetter (totalt antal vunna), bygg (en byggnad), boxar (antal), hastar (antal), trana (pass på nivån),
// klass (vunnit en rosett i klassen), fol (fött ett föl), pals (färger i pälsboken).
export const NIVAER = [
  { namn: ['Two Stalls', 'Två boxar'],             mal: [{ typ: 'trana', n: 2 }, { typ: 'rosetter', n: 1 }, { typ: 'boxar', n: 3 }] },
  { namn: ['Little Stable', 'Lilla stallet'],      mal: [{ typ: 'rosetter', n: 3 }, { typ: 'bygg', id: 'sadel' }, { typ: 'hastar', n: 2 }] },
  { namn: ['Riding School', 'Ridskolan'],          mal: [{ typ: 'rosetter', n: 6 }, { typ: 'klass', id: 'b' }, { typ: 'bygg', id: 'bete' }] },
  { namn: ['Meadow Farm', 'Ängsgården'],           mal: [{ typ: 'rosetter', n: 10 }, { typ: 'bygg', id: 'ridhus' }, { typ: 'hastar', n: 3 }] },
  { namn: ['Riding Hall Farm', 'Ridhusgården'],    mal: [{ typ: 'rosetter', n: 15 }, { typ: 'klass', id: 'a' }, { typ: 'bygg', id: 'folstall' }] },
  { namn: ['Stud Farm', 'Hingstgården'],           mal: [{ typ: 'rosetter', n: 21 }, { typ: 'fol', n: 1 }, { typ: 'boxar', n: 5 }] },
  { namn: ['Valley Ranch', 'Dalgården'],           mal: [{ typ: 'rosetter', n: 28 }, { typ: 'klass', id: 'm' }, { typ: 'bygg', id: 'bassang' }] },
  { namn: ['Show Farm', 'Tävlingsgården'],         mal: [{ typ: 'rosetter', n: 36 }, { typ: 'bygg', id: 'arena' }, { typ: 'pals', n: 6 }] },
  { namn: ['Champion Farm', 'Mästarstallet'],      mal: [{ typ: 'rosetter', n: 46 }, { typ: 'klass', id: 's' }, { typ: 'boxar', n: 7 }] },
  { namn: ['Master Ranch', 'Mästargården'],        mal: [{ typ: 'rosetter', n: 60 }, { typ: 'klass', id: 'gp' }, { typ: 'pals', n: 10 }] },
];
// ---------- balansen (mäts med C:/GamesProjects/balansagenten, node agent.mjs horsestablepixelranch) ----------
// Två regler: 1 = målen ovan, för den som hade vunnit en rosett före 1.1.1 (ingen påbörjad nivå blir längre). 2 = nya spelare:
// fler rosetter per nivå och ett fjärde mål, förbättringar, så att gården räcker i tre veckor med 20 minuter om dagen.
export const REGLER2 = { rosetter: [1, 22, 50, 85, 125, 165, 230, 315, 400, 480], forb: [0, 6, 14, 26, 38, 50, 70, 92, 120, 160], farger: { gron: 12, gul: 70, lila: 200, rosa: 272 }, arena: 68000, pals: 5 };
export function anvandRegler2(){
  NIVAER.forEach((n, i) => { for(const m of n.mal) if(m.typ === 'rosetter') m.n = REGLER2.rosetter[i]; if(REGLER2.forb[i]) n.mal.push({ typ: 'forb', n: REGLER2.forb[i] }); });
  for(const [f, n] of Object.entries(REGLER2.farger)) FARGER[f].n = n;
  BYGG.arena.pris = REGLER2.arena; NIVAER[7].mal.find((m) => m.typ === 'pals').n = REGLER2.pals;
}
// Förbättringar: det man har på gården förbättras i steg för mynt. steg[i] = så många nya steg per sak som gårdsnivån i öppnar,
// pris[i] = vad ett sådant steg kostar (ungefär tre tävlingar i nivåns bästa klass), bonus = mer mynt per steg från tävlingar, träning och lektioner.
export const FORB = { steg: [2, 2, 2, 2, 2, 2, 3, 3, 4, 5], pris: [150, 330, 700, 900, 2000, 2400, 5200, 13000, 42000, 60000], bonus: 0.01,
  saker: { bana: { namn: ['Training course', 'Träningsbana'], niva: 0, ikon: 'trana' }, stall: { namn: ['The stable', 'Stallet'], niva: 0, ikon: 'box' }, skola: { namn: ['Riding school', 'Ridskolan'], niva: 2, ikon: 'lektion' } } };   // och de sex byggnaderna i BYGG
export const forbTak = (oppnar, niva) => FORB.steg.slice(oppnar, niva + 1).reduce((a, b) => a + b, 0);
export function forbPris(oppnar, steg, nr){ let i = oppnar, kvar = steg; while(i < 9 && kvar >= FORB.steg[i]) kvar -= FORB.steg[i++]; return Math.round(FORB.pris[i] * (1 + (nr % 3) * 0.1) / 10) * 10; }
export const ERBJ_PASS = 1;   // högst så många erbjudanden som visar sig själva per spelpass, alla sorter ihopräknade
export const GARDNAMN = ['Cinnamon Valley', 'Kaneldalen'];

// ---------- utrustning (garderoben) ----------
// 12 färger. «gratis» finns från start, «rosett» låses upp av vunna rosetter, «kop» kommer med Tävlingsgarderoben.
// m14/p4: «paket» (Rosettguld) finns bara i Ryttarpaketet och syns i garderoben först när man har den.
export const FARGER = {
  rod:    { namn: ['Red', 'Röd'],         hex: '#c23e3a', las: 'gratis' },
  bla:    { namn: ['Blue', 'Blå'],        hex: '#3d6cb8', las: 'gratis' },
  gron:   { namn: ['Green', 'Grön'],      hex: '#4c8a36', las: 'rosett', n: 2 },
  gul:    { namn: ['Yellow', 'Gul'],      hex: '#d8a030', las: 'rosett', n: 5 },
  lila:   { namn: ['Purple', 'Lila'],     hex: '#7a4ca8', las: 'rosett', n: 9 },
  rosa:   { namn: ['Pink', 'Rosa'],       hex: '#e87aa0', las: 'rosett', n: 14 },
  turkos: { namn: ['Teal', 'Turkos'],     hex: '#2a9a9a', las: 'kop' },
  orange: { namn: ['Orange', 'Orange'],   hex: '#e07a30', las: 'kop' },
  vit:    { namn: ['White', 'Vit'],       hex: '#f0e4cc', las: 'kop' },
  svart:  { namn: ['Black', 'Svart'],     hex: '#3a2a2c', las: 'kop' },
  guld:   { namn: ['Gold', 'Guld'],       hex: '#f6d050', las: 'kop' },
  marin:  { namn: ['Navy', 'Marinblå'],   hex: '#284a88', las: 'kop' },
  rosettguld: { namn: ['Rosette Gold', 'Rosettguld'], hex: '#eab22a', las: 'paket' },
};
export const FARGORDNING = ['rod', 'bla', 'gron', 'gul', 'lila', 'rosa', 'turkos', 'orange', 'vit', 'svart', 'guld', 'marin', 'rosettguld'];
// Delarna man kan färga: schabrak (under sadeln), hjälmen (ryttarens), flätor (manen) och benlindor
export const DELAR = { schabrak: ['Saddle pad', 'Schabrak'], hjalm: ['Helmet', 'Hjälm'], flator: ['Braids', 'Flätor'], lindor: ['Leg wraps', 'Benlindor'] };
export const DELORDNING = ['schabrak', 'hjalm', 'flator', 'lindor'];
export const FIN_BONUS = 0.06;   // en häst med full utrustning är «fin» till tävlingen: +6 % hoppfönster

// ---------- dagens gåva (förlåtande svit: missar man en dag går man tillbaka ett steg, inte till noll) ----------
export const GAVOR = [{ mynt: 120 }, { mynt: 200 }, { mynt: 300, morot: 1 }, { mynt: 450 }, { mynt: 600 }, { mynt: 800 }, { mynt: 1500, farg: true }];

// ---------- köpen ----------
// usd = reservpris innan App Store svarat. kr = ungefärligt pris för statistiken. once = engångsköp.
// Prisstegen (G3): Morotspåsen $0.99 … Mästargården $19.99.
export const KOP = {
  mastargard: { usd: '$19.99', kr: 199, once: true, mynt: 30000, namn: ['Master Ranch Pack', 'Mästargården'], text: ['30,000 coins, Saga the fjord horse, the Show Wardrobe and two extra stalls.', '30 000 mynt, fjordhästen Saga, Tävlingsgarderoben och två extra boxar.'], marke: ['Best value', 'Bäst värde'] },
  saga:       { usd: '$3.99',  kr: 39,  once: true, namn: ['Saga the Fjord Horse', 'Fjordhästen Saga'], text: ['A unique silver dun fjord horse with a quicker take-off, and her own stall.', 'En unik fjordhäst i silverblack med snabbare hoppstart, och en egen box.'], marke: ['Unique', 'Unik'] },   // p5: «Populärast» stämde inte; Saga är den enda i sitt slag
  garderob:   { usd: '$4.99',  kr: 49,  once: true, namn: ['Show Wardrobe', 'Tävlingsgarderob'], text: ['All 12 colours for saddle pads, helmets, braids and leg wraps.', 'Alla 12 färger till schabrak, hjälmar, flätor och benlindor.'] },
  ryttarpaket:{ usd: '$1.99',  kr: 19,  once: true, namn: ['Rider Pack', 'Ryttarpaket'], text: ['3,000 coins, a gold saddle pad and an extra stall.', '3 000 mynt, ett guldschabrak och en extra box.'], marke: ['Starter', 'Start'] },
  hoskulle:   { usd: '$2.99',  kr: 29,  mynt: 5000, namn: ['Hay Loft', 'Höskulle'], text: ['5,000 coins: a full day of care and shows.', '5 000 mynt: ett helt dygns skötsel och tävlingar.'] },
  morotspase: { usd: '$0.99',  kr: 10,  mynt: 1500, namn: ['Bag of Carrots', 'Morotspåse'], text: ['1,500 coins and 10 extra carrots.', '1 500 mynt och 10 extra morötter.'] },
};
export const KOPORDNING = ['mastargard', 'saga', 'garderob', 'ryttarpaket', 'hoskulle', 'morotspase'];
