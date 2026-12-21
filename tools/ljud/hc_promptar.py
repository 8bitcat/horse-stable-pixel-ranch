"""Horse Stable: Pixel Ranch: promptarna till effekterna (Stable Audio Open). Används av gen_hc_sfx.py och hc_valj.py."""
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
    "oppna": ("A sheet of paper on a clipboard being flipped up quickly, short crisp paper flick, close up foley, "
              "isolated", 1, NEG_FOLEY),
    "stang": ("A clipboard being set down softly on a wooden desk, short gentle tap and paper settle, close up "
              "foley, isolated", 1, NEG_FOLEY),
    "nej": ("A short soft wooden bonk and a gentle low descending two note marimba boop, not possible, cute cozy "
            "video game, isolated", 1, NEG_MUS),
    # ---- patienterna ----
    "pling": ("A soft friendly two tone hospital call chime, gentle marimba ding dong, a patient is called in, "
              "cozy video game, isolated", 2, NEG_MUS),
    "hjarta": ("A short happy sparkle, two soft rising bell tones with a warm twinkle, a patient is cured and "
               "happy, cozy video game, isolated", 1, NEG_MAGI),
    "nys": ("A single small cute cartoon sneeze, a short comic achoo, light and funny, cozy video game, isolated",
            1, NEG_ROST),
    "ambulans": ("A tiny toy ambulance siren, short cheerful two tone wee woo played twice, soft and cute, not "
                 "loud, cozy video game, isolated", 3, NEG_FOLEY),
    "torka": ("A wet mop swished across a tiled floor with a little squeak, short, close up foley, isolated",
              1, NEG_FOLEY),
    # ---- bygge och pengar ----
    "bygg": ("A few quick hammer taps and a screwdriver whirr, a small room being finished, cheerful carpentry, "
             "short, close up foley", 2, NEG_FOLEY),
    "mynt": ("A single gold coin dropped onto a small pile of coins, bright metallic clink and short jingle, "
             "close up foley", 1, NEG_FOLEY),
    "kop": ("Short happy purchase chime, two bright rising vibraphone notes with a light coin sparkle, cheerful, "
            "video game, isolated", 2, NEG_MUS),
    "gava": ("A small gift box being opened: paper rustle and a bright magical glockenspiel sparkle rising, "
             "present unwrapped, video game, isolated", 2, NEG_MAGI),
    # ---- nivåerna ----
    "niva": ("Short cheerful fanfare jingle, bright marimba, vibraphone and soft trumpets playing a quick rising "
             "happy melody ending on a major chord, the hospital grows, video game", 3, NEG_MUS),
}
