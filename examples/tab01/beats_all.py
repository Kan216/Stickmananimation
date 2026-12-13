# Creative-lead rewrite of tab01, groups 5-88 (the first paragraph's beats are in shots_spec.py).
# One beat is one scene of about 2.5 s. Each beat has an action that carries its sentence, a setting,
# a camera move and only props that are on the ground or clearly in the air. Keys are the first
# sentence index of each group (python3 build_storyboard.py --plan prints them).
#
# Cast: P = the viewer (yellow hoodie); F = a second person (green, cap) where the sentence needs two people.
# Movers (passcar, passbike, passpigeon, passwalker) cross the frame; `tx` is where they end.


def c(who, x, pose, facing=1, y=None, walk_to=None):
    d = {"who": who, "x": x, "pose": pose, "facing": facing}
    if y is not None:
        d["y"] = y
    if walk_to is not None:
        d["walk_to"] = walk_to
    return d


def p(kind, x, y=0.66, scale=1.0, tx=None):
    d = {"kind": kind, "x": x, "y": y, "scale": scale}
    if tx is not None:
        d["tx"] = tx
    return d


def B(bg, cast, props, cam):
    return {"bg": bg, "characters": cast, "props": props, "camera": cam}


BEATS = {
    # paragraph 2: the lifetime of sleep
    6: [  # Let us work out how much of a human life is spent on sleep.
        B("room", [c("P", 0.40, "stand", 1, 0.74)], [p("hourglass", 0.66, 0.46, 1.2), p("bed", 0.18, 0.66)], "push-in"),
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("bed", 0.18, 0.66), p("calendar", 0.70, 0.34)], "pan-right"),
    ],
    7: [  # If a person lives to seventy-five years... / Nearly twenty-five years of it pass in bed.
        B("room", [c("P", 0.40, "stand", 1, 0.74)], [p("calendar", 0.66, 0.34, 1.0), p("plant", 0.88, 0.66, 0.9)], "static"),
        B("room", [c("P", 0.40, "sleep", 1, 0.74)], [p("bed", 0.40, 0.66), p("zzz", 0.62, 0.30, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "lie", 1, 0.74)], [p("bed", 0.40, 0.66), p("hourglass", 0.74, 0.46, 1.1)], "pull-out"),
    ],
    9: [  # The eight hours that were always lost are now back in your hands.
        B("room", [c("P", 0.40, "happy", 1, 0.74)], [p("clock", 0.70, 0.40, 1.1), p("sun", 0.86, 0.22, 0.8)], "push-in"),
        B("room", [c("P", 0.40, "wave", 1, 0.74)], [p("clock", 0.70, 0.40, 1.1), p("plant", 0.20, 0.66, 0.9)], "pan-left"),
    ],
    10: [  # One day most of us grumbled that the clock should hold more hours.
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("clock", 0.72, 0.40, 1.1), p("table", 0.72, 0.66, 0.9)], "static"),
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("clock", 0.72, 0.40, 1.1), p("lamp", 0.14, 0.66, 0.8)], "push-in"),
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("hourglass", 0.66, 0.46, 1.0), p("calendar", 0.20, 0.34)], "pan-right"),
    ],
    11: [  # But think a little longer about the wish behind that complaint.
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("bulb", 0.72, 0.26, 1.2), p("table", 0.72, 0.66, 0.9)], "push-in"),
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("lamp", 0.14, 0.66, 0.8), p("chart", 0.74, 0.34, 0.9)], "pan-right"),
    ],
    12: [  # Would the extra eight hours carry us toward a freer life? / doubling productivity...
        B("street", [c("P", 0.40, "type", 1)], [p("laptop", 0.44, 0.60, 0.9), p("chartup", 0.80, 0.36, 0.9)], "pan-right"),
        B("street", [c("P", 0.40, "walk", 1, None, 0.56)], [p("passcar", 0.02, 0.86, 1.0, 0.70), p("tree", 0.90, 0.66, 0.9)], "push-in"),
        B("street", [c("P", 0.56, "happy", 1)], [p("chartup", 0.80, 0.36, 0.9), p("coin", 0.36, 0.40, 0.9)], "pan-left"),
    ],
    13: [  # Or would they push us into an exhaustion we have never known?
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("briefcase", 0.70, 0.66, 1.1), p("sofa", 0.26, 0.66, 1.0)], "static"),
        B("room", [c("P", 0.40, "sit", 1, 0.74)], [p("briefcase", 0.72, 0.66, 1.1), p("table", 0.20, 0.66, 0.9)], "push-in"),
    ],
    14: [  # Let us walk together into this new world where sleep has disappeared.
        B("street", [c("P", 0.20, "walk", 1, None, 0.36)], [p("passwalker", 0.88, 0.82, 1.0, 0.12), p("tree", 0.90, 0.66, 0.9)], "pan-right"),
        B("street", [c("P", 0.36, "walk", 1, None, 0.52)], [p("passcar", 0.98, 0.86, 1.0, 0.60), p("house", 0.14, 0.66, 0.9)], "push-in"),
        B("street", [c("P", 0.52, "walk", 1, None, 0.66)], [p("passbike", 0.02, 0.84, 1.0, 0.56), p("factory", 0.86, 0.66, 0.9)], "pan-right"),
    ],
    15: [  # Whether we need sleep is a question about what we measure human life by.
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("scales", 0.72, 0.46, 1.0), p("hourglass", 0.22, 0.44, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("clock", 0.72, 0.40, 1.0), p("calendar", 0.22, 0.34)], "pan-left"),
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("scales", 0.72, 0.46, 1.0), p("plant", 0.20, 0.66, 0.9)], "static"),
    ],
    16: [  # First we must understand why sleep exists in nature at all.
        B("sky", [c("P", 0.40, "think", 1)], [p("tree", 0.14, 0.66, 1.0), p("tree", 0.88, 0.66, 1.0), p("leaf", 0.62, 0.30, 0.8)], "pan-right"),
        B("sky", [c("P", 0.40, "point", 1)], [p("passpigeon", 0.92, 0.36, 1.0, 0.10), p("tree", 0.14, 0.66, 1.0)], "push-in"),
    ],
    17: [  # Eight hours lying helpless every night was very dangerous for early humans and animals.
        B("night", [c("P", 0.36, "sleep", 1)], [p("mat", 0.36, 0.80, 1.0), p("tiger", 0.84, 0.66, 1.0)], "static"),
        B("night", [c("P", 0.36, "wide", 1)], [p("mat", 0.36, 0.80, 1.0), p("tiger", 0.70, 0.66, 1.1)], "push-in"),
        B("night", [c("P", 0.36, "sad", 1)], [p("tiger", 0.56, 0.66, 1.2), p("moon", 0.80, 0.22, 1.0)], "pull-out"),
    ],
    18: [  # Even when a predator attacked, they could not defend themselves.
        B("night", [c("P", 0.40, "stand", 1)], [p("tiger", 0.74, 0.66, 1.2), p("tree", 0.14, 0.66, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "sad", 1)], [p("tiger", 0.66, 0.66, 1.2), p("moon", 0.82, 0.22, 1.0)], "pan-left"),
    ],
    19: [  # Nature usually removes useless weaknesses...
        B("sky", [c("P", 0.40, "think", 1)], [p("leaf", 0.20, 0.34, 0.9), p("tree", 0.84, 0.66, 1.0)], "pan-right"),
        B("sky", [c("P", 0.40, "point", 1)], [p("leaf", 0.66, 0.34, 0.9), p("plant", 0.20, 0.66, 0.9)], "static"),
    ],
    20: [  # Nearly all creatures on Earth still sleep, so sleep cannot be avoided.
        B("sky", [c("P", 0.40, "point", 1)], [p("dog", 0.72, 0.66, 1.0), p("cat", 0.16, 0.66, 1.0)], "pan-left"),
        B("sky", [c("P", 0.40, "stand", 1)], [p("bird", 0.84, 0.30, 1.0), p("passwalker", 0.04, 0.82, 1.0, 0.94)], "push-in"),
        B("sky", [c("P", 0.40, "think", 1)], [p("dog", 0.72, 0.66, 1.0), p("tree", 0.90, 0.66, 1.0)], "pan-right"),
    ],
    21: [  # Modern neuroscience has revealed this secret.
        B("room", [c("P", 0.40, "point", 1)], [p("brain", 0.74, 0.34, 1.3), p("bulb", 0.20, 0.30, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "think", 1)], [p("brain", 0.70, 0.36, 1.1), p("chart", 0.22, 0.36, 0.9)], "pan-right"),
    ],
    22: [  # While we sleep soundly, the brain's cleaning system switches on...
        B("nightroom", [c("P", 0.36, "sleep", 1, 0.765)], [p("bed", 0.36, 0.66), p("moon", 0.82, 0.26, 1.0)], "static"),
        B("nightroom", [c("P", 0.36, "think", 1, 0.765)], [p("bed", 0.36, 0.66), p("brain", 0.74, 0.30, 1.1)], "push-in"),
    ],
    23: [  # It washes away the waste of a day's work and the protein fragments linked to disease.
        B("kitchen", [c("P", 0.40, "stand", 1)], [p("soap", 0.70, 0.46, 1.1), p("brain", 0.24, 0.34, 1.0)], "push-in"),
        B("kitchen", [c("P", 0.40, "happy", 1)], [p("soap", 0.66, 0.46, 1.0), p("virus", 0.20, 0.40, 0.9)], "pan-right"),
        B("room", [c("P", 0.40, "think", 1)], [p("brain", 0.70, 0.34, 1.1), p("plant", 0.18, 0.66, 0.9)], "pan-left"),
    ],
    24: [  # At the same time it files memories in order, repairs cells, and heals emotional wounds.
        B("hall", [c("P", 0.40, "read", 1)], [p("bookshelf", 0.76, 0.46, 1.0), p("book", 0.56, 0.60, 0.8)], "push-in"),
        B("room", [c("P", 0.40, "happy", 1)], [p("heart", 0.74, 0.30, 1.0), p("plant", 0.18, 0.66, 0.9)], "pan-right"),
        B("kitchen", [c("P", 0.40, "think", 1)], [p("brain", 0.72, 0.34, 1.1), p("heart", 0.20, 0.30, 0.9)], "static"),
    ],
    25: [  # According to current biology, humans cannot survive without sleep.
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("briefcase", 0.74, 0.66, 1.1)], "push-in"),
        B("nightroom", [c("P", 0.36, "sad", 1, 0.765)], [p("bed", 0.36, 0.66), p("moon", 0.82, 0.26, 1.0)], "pan-left"),
    ],
    26: [  # Rare genetic disease: a person who cannot sleep, and the brain is destroyed within months.
        B("hall", [c("P", 0.40, "sad", 1)], [p("hospital", 0.74, 0.66, 1.0), p("calendar", 0.22, 0.34, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "wide", 1)], [p("brain", 0.74, 0.34, 1.1), p("virus", 0.22, 0.40, 1.0)], "pan-right"),
        B("kitchen", [c("P", 0.40, "sad", 1)], [p("hourglass", 0.72, 0.44, 1.1), p("bed", 0.20, 0.66, 1.0)], "static"),
    ],
    27: [  # Dolphins sleep one half of the brain at a time.
        B("sky", [c("P", 0.40, "point", 1)], [p("dolphin", 0.76, 0.56, 1.1), p("tree", 0.12, 0.66, 1.0)], "push-in"),
        B("sky", [c("P", 0.40, "think", 1)], [p("dolphin", 0.66, 0.60, 1.1), p("moon", 0.82, 0.22, 1.0)], "pan-right"),
    ],
    28: [  # Biotechnology repairs the brain and body while we stay awake.
        B("kitchen", [c("P", 0.40, "stand", 1)], [p("robot", 0.76, 0.66, 1.1), p("brain", 0.22, 0.34, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "happy", 1)], [p("heart", 0.74, 0.34, 1.0), p("robot", 0.20, 0.66, 1.0)], "pan-right"),
        B("hall", [c("P", 0.40, "wave", 1)], [p("pill", 0.70, 0.46, 1.1), p("brain", 0.22, 0.34, 1.0)], "static"),
    ],
    29: [  # Let us assume we can go without sleep and keep our health.
        B("sky", [c("P", 0.40, "happy", 1)], [p("heart", 0.74, 0.34, 1.0), p("plant", 0.18, 0.66, 0.9)], "push-in"),
        B("sky", [c("P", 0.40, "walk", 1, None, 0.52)], [p("tree", 0.84, 0.66, 1.0), p("passbike", 0.02, 0.84, 1.0, 0.60)], "pan-right"),
    ],
    30: [  # Once the limits of biology are passed, the challenge moves to the economy and justice.
        B("street", [c("P", 0.40, "think", 1)], [p("scales", 0.74, 0.46, 1.1), p("chartdown", 0.20, 0.36, 0.9)], "push-in"),
        B("street", [c("P", 0.40, "point", 1)], [p("factory", 0.74, 0.66, 1.0), p("coin", 0.20, 0.36, 0.9)], "pan-left"),
        B("street", [c("P", 0.40, "sad", 1)], [p("scales", 0.72, 0.46, 1.0), p("bag", 0.18, 0.66, 0.9)], "static"),
    ],
    31: [  # The first thing to consider is productivity and education.
        B("room", [c("P", 0.40, "read", 1, 0.74)], [p("book", 0.66, 0.50, 1.0), p("desk", 0.66, 0.66, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("chart", 0.74, 0.34, 1.0), p("bookshelf", 0.18, 0.46, 1.0)], "pan-right"),
    ],
    32: [  # Eight more hours each day: fifty-six more hours each week.
        B("room", [c("P", 0.40, "happy", 1, 0.74)], [p("calendar", 0.70, 0.34, 1.1), p("clock", 0.22, 0.40, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "wave", 1, 0.74)], [p("chartup", 0.72, 0.34, 1.0), p("clock", 0.20, 0.40, 1.0)], "static"),
    ],
    33: [  # Over a year, nearly two thousand nine hundred hours more.
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("hourglass", 0.70, 0.44, 1.2), p("calendar", 0.22, 0.34, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("calendar", 0.70, 0.34, 1.0), p("plant", 0.18, 0.66, 0.9)], "pan-left"),
    ],
    34: [  # That is the same as gaining one hundred and twenty-one days.
        B("sunset", [c("P", 0.40, "stand", 1)], [p("calendar", 0.74, 0.34, 1.1), p("sun", 0.20, 0.26, 1.0)], "static"),
        B("sunset", [c("P", 0.40, "happy", 1)], [p("calendar", 0.70, 0.34, 1.0), p("pagoda", 0.18, 0.66, 1.0)], "push-in"),
    ],
    35: [  # Like extending a person's waking life by nearly half.
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("gauge", 0.72, 0.40, 1.1), p("clock", 0.20, 0.40, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "wave", 1, 0.74)], [p("gauge", 0.72, 0.40, 1.1), p("plant", 0.18, 0.66, 0.9)], "pan-right"),
    ],
    36: [  # How far civilisation could advance with those extra hours.
        B("sky", [c("P", 0.40, "point", 1)], [p("globe", 0.74, 0.30, 1.1), p("satellite", 0.20, 0.36, 1.0)], "push-in"),
        B("sky", [c("P", 0.40, "think", 1)], [p("globe", 0.70, 0.30, 1.1), p("tower", 0.18, 0.80, 1.0)], "pan-right"),
    ],
    37: [  # Medical scientists, engineers and researchers could spend many more hours on uncured diseases.
        B("studio", [c("P", 0.36, "type", 1), c("F", 0.70, "point", -1)], [p("laptop", 0.44, 0.60, 0.9), p("virus", 0.84, 0.40, 1.0)], "push-in"),
        B("studio", [c("F", 0.70, "type", -1), c("P", 0.36, "happy", 1)], [p("pill", 0.20, 0.46, 1.0), p("chart", 0.84, 0.36, 0.9)], "pan-left"),
        B("studio", [c("P", 0.40, "point", 1)], [p("mic", 0.72, 0.46, 1.0), p("robot", 0.18, 0.66, 1.0)], "pan-right"),
    ],
    38: [  # Students could study new languages, music, art and crafts at ease.
        B("room", [c("F", 0.40, "read", 1), c("P", 0.66, "happy", -1)], [p("book", 0.56, 0.52, 0.8), p("bookshelf", 0.18, 0.46, 1.0)], "push-in"),
        B("kitchen", [c("P", 0.40, "happy", 1)], [p("mic", 0.72, 0.46, 1.0), p("mirror", 0.20, 0.40, 1.0)], "pan-right"),
        B("hall", [c("F", 0.40, "point", 1)], [p("book", 0.66, 0.52, 0.8), p("plant", 0.20, 0.66, 0.9)], "static"),
        B("room", [c("P", 0.40, "wave", 1), c("F", 0.72, "happy", -1)], [p("heart", 0.56, 0.30, 0.9), p("bookshelf", 0.18, 0.46, 1.0)], "pull-out"),
    ],
    39: [  # But we must not forget one lesson from history.
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("hourglass", 0.66, 0.44, 1.1), p("map", 0.20, 0.36, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("map", 0.22, 0.36, 1.0), p("calendar", 0.70, 0.34, 1.0)], "pan-right"),
    ],
    40: [  # When electric light bulbs were invented, factories began running at night.
        B("night", [c("P", 0.40, "stand", 1)], [p("bulb", 0.72, 0.28, 1.4), p("factory", 0.74, 0.66, 1.1)], "push-in"),
        B("night", [c("P", 0.40, "point", 1)], [p("factory", 0.78, 0.66, 1.1), p("moon", 0.20, 0.22, 1.0)], "pan-right"),
        B("night", [c("P", 0.40, "think", 1)], [p("bulb", 0.20, 0.30, 1.3), p("factory", 0.74, 0.66, 1.1)], "pull-out"),
    ],
    41: [  # Smartphones: we answered work messages until midnight.
        B("night", [c("P", 0.40, "phone", 1)], [p("phone", 0.48, 0.52, 1.0), p("clock", 0.80, 0.40, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "type", 1)], [p("laptop", 0.44, 0.60, 0.9), p("moon", 0.82, 0.22, 1.0)], "pan-left"),
        B("night", [c("P", 0.40, "phone", 1)], [p("phone", 0.48, 0.52, 1.0), p("clock", 0.80, 0.40, 1.0)], "static"),
    ],
    42: [  # If workers no longer needed sleep, would employers make them work sixteen hours a day?
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("desk", 0.66, 0.66, 1.1), p("laptop", 0.66, 0.48, 0.9)], "push-in"),
        B("room", [c("F", 0.72, "point", -1, 0.74), c("P", 0.40, "sad", 1, 0.74)], [p("desk", 0.30, 0.66, 1.0), p("clock", 0.86, 0.40, 1.0)], "pan-left"),
        B("room", [c("P", 0.40, "type", 1, 0.74)], [p("desk", 0.66, 0.66, 1.0), p("briefcase", 0.20, 0.66, 1.0)], "pull-out"),
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("desk", 0.66, 0.66, 1.0), p("hourglass", 0.22, 0.44, 1.0)], "push-in"),
    ],
    43: [  # Rent and prices might rise until everyone holds two jobs.
        B("street", [c("P", 0.40, "think", 1)], [p("house", 0.74, 0.66, 1.0), p("coin", 0.20, 0.36, 0.9)], "push-in"),
        B("street", [c("P", 0.40, "walk", 1, None, 0.54)], [p("briefcase", 0.20, 0.64, 0.9), p("house", 0.82, 0.66, 1.0)], "pan-right"),
    ],
    44: [  # A sharp question appears: will doubling our productivity give a freer life?
        B("studio", [c("P", 0.40, "think", 1)], [p("scales", 0.72, 0.46, 1.1), p("chartup", 0.22, 0.36, 0.9)], "push-in"),
        B("studio", [c("P", 0.40, "point", 1)], [p("scales", 0.70, 0.46, 1.0), p("coin", 0.20, 0.36, 0.9)], "pan-right"),
    ],
    46: [  # Or push us toward a modern slavery, working twenty-four hours without rest?
        B("night", [c("P", 0.40, "sad", 1)], [p("factory", 0.74, 0.66, 1.1), p("chain", 0.20, 0.44, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "walk", 1, None, 0.56)], [p("factory", 0.80, 0.66, 1.1), p("moon", 0.18, 0.22, 1.0)], "pan-right"),
    ],
    47: [  # The second area to examine is health and rest.
        B("sky", [c("P", 0.40, "sit", 1)], [p("mat", 0.40, 0.80, 1.0), p("plant", 0.80, 0.66, 0.9)], "static"),
        B("sky", [c("P", 0.40, "happy", 1)], [p("heart", 0.74, 0.34, 1.0), p("mat", 0.40, 0.80, 1.0)], "push-in"),
    ],
    48: [  # Even if the brain can be cleansed and muscles repaired while we are awake...
        B("kitchen", [c("P", 0.40, "think", 1)], [p("brain", 0.72, 0.34, 1.1), p("soap", 0.20, 0.46, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "point", 1)], [p("soap", 0.72, 0.46, 1.0), p("robot", 0.20, 0.66, 1.0)], "pan-left"),
        B("room", [c("P", 0.40, "wave", 1)], [p("brain", 0.72, 0.34, 1.1), p("plant", 0.20, 0.66, 0.9)], "static"),
    ],
    49: [  # Sleep carries a responsibility deeper than biology: one of the mind.
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("brain", 0.74, 0.30, 1.0)], "push-in"),
        B("nightroom", [c("P", 0.36, "think", 1, 0.765)], [p("bed", 0.36, 0.66), p("heart", 0.76, 0.34, 1.0)], "pan-left"),
    ],
    50: [  # It is a curtain that separates yesterday from today, with a mercy of its own.
        B("nightroom", [c("P", 0.40, "sit", 1, 0.765)], [p("curtain", 0.78, 0.46, 1.1), p("moon", 0.20, 0.24, 1.0)], "push-in"),
        B("sunset", [c("P", 0.40, "stand", 1)], [p("curtain", 0.22, 0.46, 1.1), p("sun", 0.74, 0.26, 1.0)], "pan-right"),
    ],
    51: [  # Think back to a day in your life that hurt you deeply...
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("calendar", 0.70, 0.34, 1.0), p("bed", 0.18, 0.66, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("calendar", 0.70, 0.34, 1.0), p("heart", 0.20, 0.30, 0.9)], "static"),
    ],
    52: [  # A fierce quarrel, a parting from someone you loved, a shameful mistake.
        B("room", [c("P", 0.36, "sad", 1, 0.74), c("F", 0.66, "point", -1, 0.74)], [p("heart", 0.52, 0.30, 0.9), p("table", 0.80, 0.66, 0.9)], "push-in"),
        B("room", [c("P", 0.36, "sad", 1, 0.74), c("F", 0.66, "sad", -1, 0.74)], [p("heart", 0.52, 0.30, 0.9), p("table", 0.52, 0.66, 0.9)], "pull-out"),
        B("room", [c("P", 0.40, "wide", 1, 0.74)], [p("mirror", 0.74, 0.40, 1.0), p("plant", 0.18, 0.66, 0.9)], "pan-right"),
    ],
    53: [  # On such days, sleep cools the brain's heat, settles wounds through dreams, and gives strength to start again at dawn.
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("dream", 0.60, 0.30, 1.1)], "push-in"),
        B("nightroom", [c("P", 0.36, "think", 1, 0.765)], [p("bed", 0.36, 0.66), p("brain", 0.76, 0.32, 1.0)], "static"),
        B("sunset", [c("P", 0.40, "happy", 1)], [p("sun", 0.74, 0.26, 1.1), p("tree", 0.14, 0.66, 1.0)], "pan-right"),
        B("sunset", [c("P", 0.40, "stretch", 1)], [p("sun", 0.66, 0.24, 1.1), p("plant", 0.20, 0.66, 0.9)], "push-in"),
    ],
    54: [  # Without sleep, days run on like a train with no brake, and the chance to begin again is lost.
        B("street", [c("P", 0.40, "stand", 1)], [p("train", 0.74, 0.66, 1.1), p("passcar", 0.02, 0.86, 1.0, 0.40)], "push-in"),
        B("street", [c("P", 0.40, "sad", 1)], [p("train", 0.76, 0.66, 1.1), p("clock", 0.20, 0.40, 1.0)], "pan-right"),
    ],
    55: [  # This point leads to another question.
        B("sky", [c("P", 0.40, "think", 1)], [p("moon", 0.82, 0.24, 1.0), p("tree", 0.16, 0.66, 1.0)], "push-in"),
        B("sky", [c("P", 0.40, "point", 1)], [p("sun", 0.82, 0.24, 1.0), p("tree", 0.16, 0.66, 1.0)], "static"),
    ],
    56: [  # Is rest really nothing but being asleep? / Would we sit on a veranda watching the sky?
        B("sunset", [c("P", 0.40, "sit", 1)], [p("tree", 0.80, 0.66, 1.0), p("sun", 0.20, 0.26, 1.0)], "push-in"),
        B("sunset", [c("P", 0.40, "stretch", 1)], [p("tree", 0.82, 0.66, 1.0), p("bird", 0.60, 0.30, 1.0)], "pan-right"),
        B("sunset", [c("P", 0.40, "think", 1)], [p("sun", 0.20, 0.26, 1.0), p("lotus", 0.76, 0.80, 0.9)], "static"),
        B("sunset", [c("P", 0.40, "happy", 1)], [p("tree", 0.82, 0.66, 1.0), p("lotus", 0.20, 0.80, 0.9)], "pull-out"),
    ],
    58: [  # Or would we shame ourselves for sitting awake, calling it wasted time?
        B("room", [c("P", 0.40, "sad", 1, 0.74), c("F", 0.70, "point", -1, 0.74)], [p("clock", 0.84, 0.40, 1.0), p("bed", 0.18, 0.66, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "sad", 1, 0.74), c("F", 0.70, "point", -1, 0.74)], [p("clock", 0.84, 0.40, 1.0), p("sofa", 0.20, 0.66, 1.0)], "static"),
    ],
    59: [  # The third important area: the gap between social classes.
        B("street", [c("P", 0.30, "stand", 1), c("F", 0.72, "stand", -1)], [p("scales", 0.52, 0.46, 1.1), p("chartup", 0.84, 0.36, 0.9)], "push-in"),
        B("street", [c("P", 0.30, "sad", 1), c("F", 0.72, "happy", -1)], [p("scales", 0.52, 0.46, 1.1), p("car", 0.86, 0.80, 1.0)], "pan-right"),
    ],
    60: [  # Who would be first to buy and use a sleep-free medicine?
        B("kitchen", [c("F", 0.72, "happy", -1), c("P", 0.30, "sad", 1)], [p("pill", 0.52, 0.46, 1.1), p("virus", 0.20, 0.40, 0.9)], "push-in"),
        B("hall", [c("F", 0.72, "point", -1), c("P", 0.30, "stand", 1)], [p("coin", 0.52, 0.36, 1.0), p("pill", 0.52, 0.56, 1.0)], "pan-left"),
        B("room", [c("F", 0.72, "stand", -1), c("P", 0.30, "sad", 1)], [p("briefcase", 0.56, 0.64, 1.0), p("coin", 0.84, 0.36, 0.9)], "static"),
    ],
    61: [  # The wealthy and the powerful would get it first.
        B("street", [c("F", 0.70, "happy", -1)], [p("house", 0.82, 0.66, 1.0), p("car", 0.52, 0.82, 1.0)], "push-in"),
        B("street", [c("P", 0.30, "sad", 1)], [p("house", 0.82, 0.66, 1.0), p("bag", 0.20, 0.64, 0.9)], "pan-right"),
    ],
    63: [  # Human society would split into two.
        B("kitchen", [c("P", 0.30, "stand", 1), c("F", 0.72, "stand", -1)], [p("wall", 0.52, 0.56, 1.2), p("plant", 0.20, 0.66, 0.9)], "push-in"),
        B("hall", [c("P", 0.30, "sad", 1), c("F", 0.72, "happy", -1)], [p("wall", 0.52, 0.56, 1.2), p("lamp", 0.84, 0.40, 0.9)], "pan-left"),
    ],
    64: [  # A class that gains a thousand extra hours a year, studying and earning by night...
        B("night", [c("F", 0.70, "type", -1)], [p("laptop", 0.62, 0.60, 0.9), p("moon", 0.82, 0.22, 1.0)], "push-in"),
        B("night", [c("F", 0.70, "happy", -1)], [p("bulb", 0.80, 0.30, 1.2), p("chartup", 0.22, 0.36, 0.9)], "pan-left"),
        B("night", [c("F", 0.70, "walk", -1, None, 0.56)], [p("car", 0.86, 0.82, 1.0), p("factory", 0.22, 0.66, 1.0)], "pan-right"),
    ],
    65: [  # And a class that spends a third of each day stuck in bed.
        B("nightroom", [c("P", 0.36, "lie", 1, 0.765)], [p("bed", 0.36, 0.66), p("zzz", 0.60, 0.30, 1.0)], "push-in"),
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("clock", 0.80, 0.40, 1.0)], "pan-left"),
    ],
    66: [  # Every technology first reached the rich; only when it became cheap did it spread.
        B("street", [c("F", 0.70, "point", -1)], [p("phone", 0.62, 0.48, 1.0), p("coin", 0.20, 0.36, 0.9)], "push-in"),
        B("street", [c("P", 0.30, "happy", 1)], [p("phone", 0.66, 0.48, 1.0), p("passcar", 0.02, 0.86, 1.0, 0.52)], "pan-right"),
    ],
    67: [  # In the decades between, the gap between rich and poor could grow too large to close.
        B("room", [c("P", 0.30, "sad", 1), c("F", 0.74, "stand", -1)], [p("chartdown", 0.52, 0.36, 1.1), p("coin", 0.84, 0.36, 0.9)], "push-in"),
        B("kitchen", [c("P", 0.30, "stand", 1), c("F", 0.74, "happy", -1)], [p("chartup", 0.52, 0.36, 1.1), p("wall", 0.52, 0.66, 1.1)], "pull-out"),
    ],
    68: [  # Workers afraid of losing their jobs could be pressed to give up sleep they did not want to give up.
        B("night", [c("F", 0.70, "sad", -1)], [p("desk", 0.66, 0.66, 1.0), p("briefcase", 0.36, 0.66, 1.0)], "push-in"),
        B("night", [c("F", 0.70, "type", -1)], [p("desk", 0.66, 0.66, 1.0), p("clock", 0.84, 0.40, 1.0)], "pan-left"),
        B("night", [c("P", 0.36, "sad", 1)], [p("desk", 0.66, 0.66, 1.0), p("moon", 0.82, 0.22, 1.0)], "static"),
    ],
    69: [  # Will technology that removes the need for sleep give everyone an equal gift of time?
        B("room", [c("P", 0.30, "stand", 1, 0.74), c("F", 0.70, "stand", -1, 0.74)], [p("hourglass", 0.52, 0.44, 1.2), p("bed", 0.18, 0.66, 1.0)], "push-in"),
        B("room", [c("P", 0.30, "happy", 1, 0.74), c("F", 0.70, "happy", -1, 0.74)], [p("hourglass", 0.52, 0.44, 1.2), p("plant", 0.86, 0.66, 0.9)], "pull-out"),
    ],
    70: [  # Or will human biology itself become a tool for dividing people by class?
        B("hall", [c("P", 0.30, "think", 1), c("F", 0.72, "point", -1)], [p("scales", 0.52, 0.46, 1.1), p("brain", 0.52, 0.22, 1.0)], "push-in"),
        B("room", [c("P", 0.30, "sad", 1), c("F", 0.72, "happy", -1)], [p("scales", 0.52, 0.46, 1.1), p("wall", 0.52, 0.66, 1.1)], "pan-right"),
    ],
    71: [  # Look beyond individual lives to the planet and society.
        B("sky", [c("P", 0.40, "point", 1)], [p("globe", 0.76, 0.30, 1.2), p("leaf", 0.20, 0.34, 0.9)], "push-in"),
        B("sky", [c("P", 0.40, "think", 1)], [p("globe", 0.72, 0.30, 1.2), p("tree", 0.14, 0.66, 1.0)], "pull-out"),
        B("sky", [c("P", 0.40, "stand", 1)], [p("globe", 0.20, 0.30, 1.2), p("plant", 0.80, 0.66, 0.9)], "pan-right"),
    ],
    72: [  # If eight billion people left their lights on, air conditioners and factories ran all day...
        B("night", [c("P", 0.40, "stand", 1)], [p("bulb", 0.20, 0.28, 1.2), p("bulb", 0.60, 0.26, 1.2), p("factory", 0.82, 0.66, 1.1)], "push-in"),
        B("night", [c("P", 0.40, "point", 1)], [p("bulb", 0.36, 0.30, 1.2), p("house", 0.82, 0.66, 1.0)], "pan-right"),
        B("night", [c("P", 0.40, "sad", 1)], [p("bulb", 0.20, 0.28, 1.2), p("bulb", 0.70, 0.26, 1.2), p("car", 0.84, 0.82, 1.0)], "pull-out"),
    ],
    73: [  # Energy use and emissions rise, and light pollution hides the stars.
        B("night", [c("P", 0.40, "sad", 1)], [p("chartup", 0.72, 0.36, 1.0), p("lamp", 0.20, 0.56, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "point", 1)], [p("chartup", 0.74, 0.36, 1.1), p("factory", 0.20, 0.66, 1.0)], "pan-left"),
        B("night", [c("P", 0.40, "wide", 1)], [p("moon", 0.82, 0.22, 1.0), p("lamp", 0.20, 0.56, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "sad", 1)], [p("tree", 0.80, 0.66, 1.0), p("chartup", 0.22, 0.36, 1.0)], "pan-right"),
    ],
    74: [  # The night holds a special kind of peace for home and social life.
        B("sunset", [c("P", 0.40, "sit", 1)], [p("moon", 0.80, 0.22, 1.0), p("lamp", 0.20, 0.60, 1.0)], "static"),
        B("sunset", [c("F", 0.72, "sit", -1)], [p("moon", 0.80, 0.22, 1.0), p("tree", 0.14, 0.66, 1.0)], "push-in"),
    ],
    75: [  # Traffic falls silent, phones stop ringing, the whole town rests together.
        B("night", [c("P", 0.40, "sleep", 1)], [p("car", 0.84, 0.82, 1.0), p("phone", 0.20, 0.52, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "sleep", 1)], [p("passcar", 0.98, 0.86, 1.0, 0.94), p("moon", 0.82, 0.22, 1.0)], "pan-left"),
        B("night", [c("P", 0.40, "lie", 1)], [p("house", 0.20, 0.66, 1.0), p("moon", 0.80, 0.22, 1.0)], "static"),
    ],
    76: [  # Without a calm night, our lives become one endless roaring noise.
        B("street", [c("P", 0.40, "wide", 1)], [p("passcar", 0.98, 0.86, 1.0, 0.02), p("passbike", 0.02, 0.84, 1.0, 0.92)], "push-in"),
        B("street", [c("P", 0.40, "sad", 1)], [p("passcar", 0.02, 0.86, 1.0, 0.98), p("factory", 0.84, 0.66, 1.0)], "pan-right"),
        B("street", [c("P", 0.40, "stretch", 1)], [p("passbike", 0.92, 0.84, 1.0, 0.04), p("bulb", 0.20, 0.28, 1.1)], "pan-left"),
    ],
    77: [  # Looking at the two sides: on one side, sleep-free life brings astonishing benefits.
        B("kitchen", [c("P", 0.30, "stand", 1), c("F", 0.72, "happy", -1)], [p("scales", 0.52, 0.46, 1.1), p("brain", 0.20, 0.34, 1.0)], "push-in"),
        B("kitchen", [c("P", 0.30, "point", 1), c("F", 0.72, "stand", -1)], [p("sun", 0.18, 0.26, 1.0), p("virus", 0.84, 0.40, 1.0)], "pan-right"),
    ],
    78: [  # Science and medicine would speed up, and creative ability would grow.
        B("room", [c("P", 0.40, "happy", 1)], [p("chartup", 0.74, 0.36, 1.1), p("robot", 0.20, 0.66, 1.0)], "push-in"),
        B("hall", [c("P", 0.40, "point", 1)], [p("brain", 0.74, 0.34, 1.1), p("bulb", 0.20, 0.30, 1.1)], "pan-left"),
        B("kitchen", [c("P", 0.40, "wave", 1)], [p("chartup", 0.74, 0.36, 1.1), p("plant", 0.20, 0.66, 0.9)], "static"),
    ],
    79: [  # The dangers: the loss of healing for mind and body, the art of rest, a deeper gap.
        B("night", [c("P", 0.40, "sad", 1)], [p("chartdown", 0.74, 0.36, 1.1), p("virus", 0.20, 0.40, 1.0)], "push-in"),
        B("night", [c("P", 0.40, "wide", 1)], [p("brain", 0.74, 0.34, 1.1), p("virus", 0.20, 0.40, 1.0)], "pan-right"),
        B("night", [c("P", 0.40, "sad", 1)], [p("scales", 0.74, 0.46, 1.0), p("bed", 0.20, 0.66, 1.0)], "pull-out"),
        B("night", [c("P", 0.40, "lie", 1, 0.80)], [p("bed", 0.40, 0.66, 1.0), p("moon", 0.82, 0.22, 1.0)], "push-in"),
    ],
    80: [  # So the answer is both. This thought experiment does not say sleep is bad.
        B("room", [c("P", 0.40, "think", 1)], [p("scales", 0.72, 0.46, 1.1), p("lamp", 0.20, 0.56, 1.0)], "static"),
        B("room", [c("P", 0.40, "point", 1)], [p("scales", 0.72, 0.46, 1.1), p("chartup", 0.20, 0.36, 1.0)], "push-in"),
    ],
    82: [  # Is lying helpless for eight hours every night a weakness?
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("chain", 0.78, 0.46, 1.0)], "push-in"),
        B("nightroom", [c("P", 0.36, "glance", 1, 0.765)], [p("bed", 0.36, 0.66), p("moon", 0.80, 0.26, 1.0)], "pan-left"),
        B("nightroom", [c("P", 0.36, "wide", 1, 0.765)], [p("bed", 0.36, 0.66), p("zzz", 0.62, 0.30, 1.0)], "static"),
    ],
    83: [  # Or a human quality that keeps us from becoming machines.
        B("studio", [c("P", 0.40, "stand", 1), c("F", 0.72, "stand", -1)], [p("robot", 0.82, 0.66, 1.1), p("heart", 0.22, 0.34, 1.0)], "push-in"),
        B("studio", [c("P", 0.40, "happy", 1), c("F", 0.72, "stand", -1)], [p("robot", 0.82, 0.66, 1.1), p("plant", 0.20, 0.66, 0.9)], "pan-right"),
    ],
    84: [  # Sleep is the time when we are unprotected and at our weakest.
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("lamp", 0.82, 0.60, 0.9)], "static"),
        B("nightroom", [c("P", 0.36, "sleep", 1, 0.765)], [p("bed", 0.36, 0.66), p("moon", 0.82, 0.24, 1.0)], "pull-out"),
    ],
    85: [  # But that is also when our bodies heal, when we dream, and set down the day's exhaustion.
        B("nightroom", [c("P", 0.36, "think", 1, 0.765)], [p("bed", 0.36, 0.66), p("dream", 0.60, 0.30, 1.1)], "push-in"),
        B("nightroom", [c("P", 0.36, "happy", 1, 0.765)], [p("bed", 0.36, 0.66), p("heart", 0.76, 0.32, 1.0)], "pan-left"),
        B("nightroom", [c("P", 0.36, "think", 1, 0.765)], [p("bed", 0.36, 0.66), p("brain", 0.76, 0.30, 1.0)], "static"),
    ],
    86: [  # What we should worry about is not the eight hours lost to sleep...
        B("room", [c("P", 0.40, "point", 1, 0.74)], [p("clock", 0.70, 0.40, 1.0), p("bed", 0.18, 0.66, 1.0)], "push-in"),
        B("room", [c("P", 0.40, "sad", 1, 0.74)], [p("clock", 0.70, 0.40, 1.0), p("sofa", 0.18, 0.66, 1.0)], "pan-right"),
    ],
    87: [  # But how valuably we spend the sixteen waking hours.
        B("sunset", [c("P", 0.40, "happy", 1)], [p("sun", 0.74, 0.26, 1.0), p("tree", 0.16, 0.66, 1.0)], "push-in"),
        B("sunset", [c("P", 0.40, "stretch", 1)], [p("sun", 0.20, 0.26, 1.0), p("house", 0.80, 0.66, 1.0)], "pan-left"),
    ],
    88: [  # Now let us go back to the small bedroom where you sat at eleven at night.
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("clock", 0.76, 0.40, 1.0)], "push-in"),
        B("nightroom", [c("P", 0.36, "glance", 1, 0.765)], [p("bed", 0.36, 0.66), p("lamp", 0.92, 0.60, 0.8)], "static"),
        B("nightroom", [c("P", 0.36, "walk", 1, 0.765, 0.52)], [p("bed", 0.36, 0.66), p("moon", 0.82, 0.24, 1.0)], "pan-right"),
    ],

    90: [  # Outside, the whole town is still, and under the dim light you are about to go to bed.
        B("nightroom", [c("P", 0.40, "stand", 1, 0.765)], [p("moon", 0.82, 0.22, 1.0), p("bed", 0.36, 0.66)], "pan-left"),
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("lamp", 0.92, 0.60, 0.8)], "push-in"),
    ],
    91: [  # Picture the start of a night when no one asks anything from you.
        B("nightroom", [c("P", 0.36, "sit", 1, 0.765)], [p("bed", 0.36, 0.66), p("zzz", 0.60, 0.30, 1.0)], "static"),
        B("nightroom", [c("P", 0.36, "sleep", 1, 0.765)], [p("bed", 0.36, 0.66), p("moon", 0.82, 0.24, 1.0)], "pull-out"),
    ],
    92: [  # Before the lights go out tonight, I want to leave you one question to answer yourself.
        B("nightroom", [c("P", 0.40, "think", 1, 0.765)], [p("lamp", 0.84, 0.60, 0.9), p("bed", 0.20, 0.66, 1.0)], "push-in"),
        B("nightroom", [c("P", 0.40, "point", 1, 0.765)], [p("lamp", 0.84, 0.60, 0.9), p("calendar", 0.62, 0.30, 1.0)], "pan-right"),
    ],
    93: [  # If from tomorrow you no longer needed sleep, and every day gave eight full extra hours...
        B("street", [c("P", 0.40, "happy", 1)], [p("clock", 0.20, 0.40, 1.0), p("passcar", 0.02, 0.86, 1.0, 0.56)], "push-in"),
        B("street", [c("P", 0.40, "stretch", 1)], [p("passbike", 0.98, 0.84, 1.0, 0.56), p("sun", 0.76, 0.26, 1.0)], "pan-left"),
    ],
    94: [  # What would you actually spend those eight hours on?
        B("room", [c("P", 0.40, "think", 1, 0.74)], [p("book", 0.66, 0.50, 0.9), p("laptop", 0.22, 0.60, 0.9)], "push-in"),
    ],
    95: [  # And isn't the answer you give a sign of what you truly value in your life today?
        B("sunset", [c("P", 0.40, "stand", 1)], [p("heart", 0.72, 0.34, 1.0), p("tree", 0.16, 0.66, 1.0)], "push-in"),
        B("sunset", [c("P", 0.40, "happy", 1)], [p("sun", 0.74, 0.26, 1.0), p("plant", 0.20, 0.66, 0.9)], "pull-out"),
    ],
}
