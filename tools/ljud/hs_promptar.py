"""Horse Stable: Pixel Ranch: promptarna till effekterna (Stable Audio Open). Används av gen_hs_sfx.py och hs_valj.py."""
NEG_SFX = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled, noise hiss, reverb tail"
NEG_MUS = "low quality, speech, voice, talking, singing, vocals, choir, distorted, muffled, out of tune"
NEG_FOLEY = "low quality, music, melody, speech, voice, talking, singing, distorted, muffled"
# vrålet och «ooh» ÄR röster: inget speech/voice i negativlistan
NEG_DJUR = "low quality, music, melody, singing, words, distorted, muffled, noise hiss, scary, horror"
NEG_ROST = "low quality, music, melody, singing, distorted, muffled, noise hiss, scream, crying, crowd"
NEG_MAGI = "low quality, speech, voice, talking, singing, vocals, distorted, muffled, scary, horror, dark"

# namn: (prompt, sekunder att generera, negativ)
LJUD = {
    # ---- tryck och menyer ----
    "klick": ("A single soft short wooden tap, a fingertip clicking a small wooden button, crisp tiny click, "
              "close up, isolated", 1, NEG_SFX),
    "oppna": ("A light wooden stable half door being opened, a short soft creak and latch click, close up foley, "
              "isolated", 1, NEG_FOLEY),
    "stang": ("A small wooden latch closing softly, short gentle wooden tap, close up foley, isolated", 1, NEG_FOLEY),
    "nej": ("A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy "
            "video game, isolated", 1, NEG_MUS),
    "pling": ("A short bright sparkle chime, a single happy bell ding with a light twinkle, perfect timing, cozy "
              "video game, isolated", 1, NEG_MAGI),
    "hjarta": ("A short happy sparkle, two soft rising bell tones with a warm twinkle, a pony is happy, cozy video "
               "game, isolated", 1, NEG_MAGI),
    # ---- hästen ----
    "gnagg": ("A friendly pony whinny, a happy short horse neigh, close up, farm animal, isolated", 2, NEG_DJUR),
    "frust": ("A horse snorting softly through its nose, a short relaxed horse snort and blow, close up, isolated",
              1, NEG_DJUR),
    "hovar": ("A pony walking on a wooden stable floor, a few slow hoof clops, close up foley, isolated", 2,
              NEG_FOLEY),
    "galopp": ("A horse galloping on soft sand, rhythmic three beat hoof thuds, one bar of galloping, close up "
               "foley, isolated", 2, NEG_FOLEY),
    "hopp": ("A horse jumping, a quick whoosh of air and leather saddle creak as it takes off, close up foley, "
             "isolated", 1, NEG_FOLEY),
    "landa": ("A horse landing after a jump on soft sand, a single heavy hoof thud with a little sand scatter, "
              "close up foley, isolated", 1, NEG_FOLEY),
    "riv": ("A wooden show jumping pole knocked down, a hollow wooden clatter and a bounce on the ground, close up "
            "foley, isolated", 1, NEG_FOLEY),
    # ---- skötseln ----
    "ho": ("A handful of dry hay being dropped into a wooden manger, crisp straw rustle, close up foley, isolated",
           1, NEG_FOLEY),
    "mums": ("A pony crunching a fresh carrot, crisp crunchy chewing, close up, isolated", 1, NEG_DJUR),
    "borste": ("A stiff brush swept along a horse coat, two quick soft bristle strokes, close up foley, isolated",
               1, NEG_FOLEY),
    "grep": ("A pitchfork scooping straw and dropping it into a wheelbarrow, short scrape and soft thump, close up "
             "foley, isolated", 1, NEG_FOLEY),
    "vatten": ("Water poured from a jug into a metal bucket, short bright splash and fill, close up foley, isolated",
               2, NEG_FOLEY),
    # ---- bygge, pengar och vinster ----
    "bygg": ("A few quick hammer taps on wood and a saw stroke, a small wooden stable being finished, cheerful "
             "carpentry, short, close up foley", 2, NEG_FOLEY),
    "mynt": ("A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, "
             "close up foley", 1, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    "niva": ("Short cheerful fanfare jingle, bright acoustic guitar strum and fiddle playing a quick rising happy "
             "melody ending on a major chord, the farm grows, video game", 3, NEG_MUS),
    "fanfar": ("A short triumphant brass fanfare for a winner at a horse show, bright trumpets, quick rising "
               "melody ending on a major chord, video game", 3, NEG_MUS),
    "applad": ("A small friendly crowd clapping and cheering at an outdoor horse show, short warm applause, "
               "isolated", 3, NEG_ROST),
}
