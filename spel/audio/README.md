# Ljud i Horse Stable: Pixel Ranch

Effekterna och musiken är gjorda med vår lokala AI på grafikkortet: **Stable Audio Open 1.0** för effekterna och **ACE-Step v1 3.5B** för musiken. Inget är köpt, stock eller från molnet.

Varje effekt genererades i tre varianter och varje låt i två. Den bästa valdes på mått (ingen tystnad, rätt längd, inga klipp, sömmen i slingan). Effekterna är trimmade, jämnade till ungefär samma ljudstyrka och kodade som mono AAC 96 kbit/s; musiken är stereo AAC 128 kbit/s, klippt där ackorden och takten liknar början och korsövertonad, så att den går att loopa. Inga toppar över -1 dBFS.

`manifest.json` listar filerna (relativa sökvägar).

## Musik (music/)

| Fil | Längd | Prompt |
|---|---|---|
| music/stall.m4a | 83.2 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art horse stable game, warm and friendly, high quality, gentle fingerpicked acoustic guitar melody, warm solo fiddle, soft upright bass, light shaker, sunny green valley morning on a small horse farm, calm and cosy folk, seamless loop, G major, 84 bpm |
| music/bana.m4a | 88.3 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art horse stable game, warm and friendly, high quality, upbeat bluegrass acoustic guitar strumming, playful fiddle melody, banjo, brushed snare playing a galloping rhythm, training a pony on a sunny jumping course, cheerful and bouncy, seamless loop, D major, 120 bpm |
| music/tavling.m4a | 65.5 s (slinga) | instrumental, original melody, no vocals, video game soundtrack for a cozy pixel art horse stable game, warm and friendly, high quality, bright festive horse show music, fiddle and acoustic guitar lead, light brass accents, steady snare and kick galloping rhythm, a weekend show jumping competition with a happy crowd, exciting but friendly, seamless loop, A major, 128 bpm |

## Effekter (sfx/)

| Fil | Längd | Prompt |
|---|---|---|
| sfx/klick.m4a | 0.06 s | A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, close up, isolated |
| sfx/oppna.m4a | 0.50 s | A light wooden stable half door being opened, a short soft creak and latch click, close up foley, isolated |
| sfx/stang.m4a | 0.10 s | A small wooden latch closing softly, short gentle wooden tap, close up foley, isolated |
| sfx/nej.m4a | 0.25 s | A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy video game, isolated |
| sfx/pling.m4a | 0.92 s | A short bright sparkle chime, a single happy bell ding with a light twinkle, perfect timing, cozy video game, isolated |
| sfx/hjarta.m4a | 0.58 s | A short happy sparkle, two soft rising bell tones with a warm twinkle, a pony is happy, cozy video game, isolated |
| sfx/gnagg.m4a | 1.12 s | A friendly pony whinny, a happy short horse neigh, close up, farm animal, isolated |
| sfx/frust.m4a | 0.45 s | A horse snorting softly through its nose, a short relaxed horse snort and blow, close up, isolated |
| sfx/hovar.m4a | 1.20 s | A pony walking on a wooden stable floor, a few slow hoof clops, close up foley, isolated |
| sfx/galopp.m4a | 1.60 s | A horse galloping on soft sand, rhythmic three beat hoof thuds, one bar of galloping, close up foley, isolated |
| sfx/hopp.m4a | 0.21 s | A horse jumping, a quick whoosh of air and leather saddle creak as it takes off, close up foley, isolated |
| sfx/landa.m4a | 0.20 s | A horse landing after a jump on soft sand, a single heavy hoof thud with a little sand scatter, close up foley, isolated |
| sfx/riv.m4a | 0.16 s | A wooden show jumping pole knocked down, a hollow wooden clatter and a bounce on the ground, close up foley, isolated |
| sfx/ho.m4a | 0.31 s | A handful of dry hay being dropped into a wooden manger, crisp straw rustle, close up foley, isolated |
| sfx/mums.m4a | 0.45 s | A pony crunching a fresh carrot, crisp crunchy chewing, close up, isolated |
| sfx/borste.m4a | 0.90 s | A stiff brush swept along a horse coat, two quick soft bristle strokes, close up foley, isolated |
| sfx/grep.m4a | 0.33 s | A pitchfork scooping straw and dropping it into a wheelbarrow, short scrape and soft thump, close up foley, isolated |
| sfx/vatten.m4a | 1.11 s | Water poured from a jug into a metal bucket, short bright splash and fill, close up foley, isolated |
| sfx/bygg.m4a | 1.16 s | A few quick hammer taps on wood and a saw stroke, a small wooden stable being finished, cheerful carpentry, short, close up foley |
| sfx/mynt.m4a | 0.58 s | A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, close up foley |
| sfx/kop.m4a | 0.90 s | Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, video game, isolated |
| sfx/gava.m4a | 1.13 s | A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, present unwrapped, video game, isolated |
| sfx/niva.m4a | 2.59 s | Short cheerful fanfare jingle, bright acoustic guitar strum and fiddle playing a quick rising happy melody ending on a major chord, the farm grows, video game |
| sfx/fanfar.m4a | 2.67 s | A short triumphant brass fanfare for a winner at a horse show, bright trumpets, quick rising melody ending on a major chord, video game |
| sfx/applad.m4a | 2.60 s | A small friendly crowd clapping and cheering at an outdoor horse show, short warm applause, isolated |

Skripten ligger i `tools/ljud/` (se `tools/ljud/README.md`).
