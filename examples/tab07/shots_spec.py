# Shot plan for tab07 (only a thousand people left): one entry per script sentence (95, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab07.txt
# (narration out/tab07/narration.wav, 525.5 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# ruins (a dead city seen from a grassy hill at dusk, trees taking the streets back) and camp (a riverside
# clearing at night with tents and a campfire glow); props drawn for it: campfire, tent, dna, chest (a locked
# treasure chest), torch, solar (a solar panel), cans (canned food) and chimp.
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab07/shots_spec.py   (writes examples/tab05/shots.json)
import json

N_SENTENCES = 95
CAMS = ["push-in", "pan-right", "pull-out", "pan-left", "static"]


def C(who, x, pose, facing=1, y=None, walk_to=None):
    c = {"who": who, "x": x, "pose": pose, "facing": facing}
    if y is not None:
        c["y"] = y
    if walk_to is not None:
        c["walk_to"] = walk_to
    return c


def P(kind, x, y=0.5, scale=1.0, cue=None):
    p = {"kind": kind, "x": x, "y": y, "scale": scale}
    if cue is not None:
        p["cue"] = cue
    return p


def M(kind, x, tx, y=0.78, scale=0.65):
    """A mover that crosses the frame from x to tx (passcar, passbike, passwalker, passpigeon)."""
    return dict(P(kind, x, y, scale), tx=tx)




SHOTS = []


def G(meaning, bg, characters, props=()):
    SHOTS.append({"meaning": meaning, "bg": bg, "characters": list(characters),
                  "props": list(props), "flash": False})


# ---- P0 (0-3): the dark city ----
G("0 Imagine standing at dusk on a hill above a city.", "ruins",
  [C("P", 0.30, "stand", 1)], [P("sun", 0.80, 0.22, 0.9), P("tree", 0.12, 0.66, 0.8), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("1 The city that blazed with lights until yesterday is completely dark and silent today...", "night",
  [C("P", 0.40, "sad", 1)], [P("bulb", 0.62, 0.30, 0.8), P("closed", 0.82, 0.34, 0.7)])
G("2 The noise of eight billion is gone; across the wide earth you see only a few small fires flickering here and there.", "camp",
  [C("P", 0.30, "point", 1)], [P("campfire", 0.62, 0.66, 0.8), P("tent", 0.84, 0.66, 0.8), P("globe", 0.74, 0.24, 0.6)])
G("3 Because only one thousand people are left alive in the whole world.", "ruins",
  [C("P", 0.30, "sad", 1)], [P("crowd", 0.64, 0.66, 0.7), P("globe", 0.82, 0.26, 0.7, "တစ်ထောင်"), P("campfire", 0.90, 0.66, 0.5)])

# ---- P1 (4-8): how small that is ----
G("4 Stop for a moment and feel how small that number is...", "plain",
  [C("P", 0.40, "think", 1)], [P("hourglass", 0.64, 0.34, 0.9), P("heart", 0.82, 0.30, 0.6)])
G("5 Falling from eight billion to a thousand isn't like one country vanishing.", "classroom",
  [C("P", 0.40, "point", 1)], [P("chartdown", 0.66, 0.30, 1.0), P("map", 0.84, 0.34, 0.7)])
G("6 It's one person left out of every eight million.", "street",
  [C("P", 0.30, "stand", 1)], [P("crowd", 0.62, 0.66, 0.6), P("chartdown", 0.84, 0.30, 0.6), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("7 A country of fifty million would have fewer than ten people left...", "ruins",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("flag", 0.66, 0.66, 1.2), P("family", 0.84, 0.66, 0.6)])
G("8 and all humans on earth together would fit in one small hall.", "hall",
  [C("P", 0.40, "wave", 1)], [P("crowd", 0.62, 0.66, 0.7), P("globe", 0.86, 0.30, 0.6)])

# ---- P2 (9-12): disaster or new start ----
G("9 At first it sounds like the worst disaster in human history.", "night",
  [C("P", 0.40, "sad", 1)], [P("flame", 0.66, 0.66, 0.9), P("chartdown", 0.84, 0.30, 0.7)])
G("10 But think also of nature reviving from the ashes and humanity getting a fresh start...", "farm",
  [C("P", 0.30, "happy", 1)], [P("plant", 0.56, 0.66, 0.9), P("tree", 0.76, 0.66, 1.0), P("sun", 0.90, 0.20, 0.7)])
G("11 If we nearly went extinct with only a thousand left, could civilisation survive...", "camp",
  [C("P", 0.30, "think", 1)], [P("campfire", 0.60, 0.66, 0.8), P("book", 0.80, 0.36, 0.7)])
G("12 or would our knowledge, genes and cultures vanish forever?", "ruins",
  [C("P", 0.30, "sad", 1)], [P("book", 0.58, 0.40, 0.8), P("dna", 0.78, 0.36, 0.8)])

# ---- P3 (13-15): stepping in ----
G("13 Today let's step together into that dim last-light world of humanity.", "camp",
  [C("P", 0.24, "walk", 1, None, 0.42)], [P("torch", 0.60, 0.66, 1.0), P("tent", 0.82, 0.66, 0.8)])
G("14 Because imagining how easily the world could shrink to a village...", "sky",
  [C("P", 0.40, "think", 1)], [P("house", 0.66, 0.66, 0.9), P("globe", 0.84, 0.30, 0.7), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("15 shows what holds our civilisation up today.", "street",
  [C("P", 0.30, "point", 1)], [P("tower", 0.60, 0.66, 0.9), P("bulb", 0.80, 0.30, 0.7), M("passcar", 0.98, 0.04)])

# ---- P4 (16-18): a bottleneck in our past ----
G("16 Strangely, scientists think our species really did nearly go extinct in prehistoric times.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.48, 0.8), P("chartdown", 0.80, 0.30, 0.8)])
G("17 Researchers studying human DNA found...", "hospital",
  [C("P", 0.40, "point", 1)], [P("dna", 0.64, 0.36, 1.0), P("laptop", 0.84, 0.66, 0.6)])
G("18 any two people match 99.9 percent, less variation than between two chimpanzee groups.", "farm",
  [C("P", 0.30, "think", 1)], [P("dna", 0.52, 0.36, 0.8), P("chimp", 0.70, 0.66, 0.8, "ချင်ပန်ဇီ"), P("chimp", 0.88, 0.66, 0.7)])

# ---- P5 (19-23): stone-age skills ----
G("19 That low variation may come from many tens of thousands...", "plain",
  [C("P", 0.40, "think", 1)], [P("hourglass", 0.62, 0.34, 0.9), P("dna", 0.82, 0.36, 0.7)])
G("20 or hundreds of thousands of years ago, when climate disasters squeezed early humans through a bottleneck.", "snow",
  [C("P", 0.30, "sad", 1)], [P("snowpile", 0.60, 0.66, 0.9), P("chartdown", 0.82, 0.30, 0.7)])
G("21 But there is one big difference between our stone-age ancestors and us...", "camp",
  [C("P", 0.30, "point", 1)], [P("campfire", 0.62, 0.66, 0.8), P("torch", 0.84, 0.66, 0.8)])
G("22 Ancient people lit fire without matches, made stone tools, knew which plants were poison and which were food.", "farm",
  [C("P", 0.30, "carry", 1)], [P("campfire", 0.54, 0.66, 0.7), P("leaf", 0.72, 0.34, 0.8), P("shovel", 0.88, 0.66, 0.8)])
G("23 We modern people raised in city flats have forgotten those survival skills.", "room",
  [C("P", 0.40, "phone", 1)], [P("tv", 0.66, 0.66, 0.8), P("sofa", 0.86, 0.66, 0.8)])

# ---- P6 (24-28): the 50/500 rule ----
G("24 Biologically, a thousand people is like walking a dangerous tightrope.", "ruins",
  [C("P", 0.30, "stand", 1)], [P("cable", 0.62, 0.34, 1.0), P("chartdown", 0.84, 0.30, 0.6)])
G("25 Conservation biology has the fifty-five hundred rule...", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 1.0), P("book", 0.86, 0.46, 0.6)])
G("26 at least about fifty breeding adults are needed short-term to avoid damage from inbreeding...", "camp",
  [C("P", 0.30, "think", 1)], [P("family", 0.62, 0.66, 0.8), P("dna", 0.84, 0.34, 0.7)])
G("27 and five hundred to thousands long-term to keep the genes strong.", "hall",
  [C("P", 0.40, "point", 1)], [P("crowd", 0.62, 0.66, 0.7), P("chartup", 0.86, 0.30, 0.7)])
G("28 A thousand people mixed with the old and the young sits right on that danger line.", "camp",
  [C("P", 0.30, "sad", 1), C("F", 0.48, "stand", -1)], [P("family", 0.70, 0.66, 0.7), P("gauge", 0.88, 0.30, 0.6)])

# ---- P7 (29-30): the first week ----
G("29 Before looking centuries ahead...", "sunset",
  [C("P", 0.40, "think", 1)], [P("calendar", 0.66, 0.30, 0.8), P("hourglass", 0.84, 0.34, 0.7)])
G("30 let's first see the resources and survival the thousand face in the first week.", "ruins",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("calendar", 0.66, 0.30, 0.8), P("bag", 0.84, 0.66, 0.7)])

# ---- P8 (31-34): plenty of everything ----
G("31 The first thing to think about is rebuilding and resources.", "factory",
  [C("P", 0.40, "point", 1)], [P("shovel", 0.62, 0.66, 0.8), P("parcel", 0.82, 0.66, 0.7)])
G("32 On the surface, a thousand survivors would have more goods than they could ever use...", "street",
  [C("P", 0.30, "happy", 1)], [P("shop", 0.62, 0.66, 0.9), P("cart", 0.82, 0.66, 0.7)])
G("33 Canned food, bottled water, medicine, solar panels, tools and fine houses would all be left without owners.", "kitchen",
  [C("P", 0.40, "carry", 1)], [P("cans", 0.60, 0.66, 0.8), P("pill", 0.76, 0.40, 0.7), P("solar", 0.90, 0.66, 0.6)])
G("34 Forests, rivers and wild animals would come back within a few years.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.64, 0.66, 1.0), P("tiger", 0.84, 0.66, 0.7), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])

# ---- P9 (35-39): the hidden trouble ----
G("35 But behind that plenty hides a frightening problem.", "night",
  [C("P", 0.40, "sad", 1)], [P("closed", 0.66, 0.34, 0.8), P("moon", 0.84, 0.22, 0.7)])
G("36 Scattered across the world, the thousand might never even find each other...", "ruins",
  [C("P", 0.30, "phone", 1)], [P("map", 0.62, 0.30, 0.9), P("nosignal", 0.82, 0.32, 0.7)])
G("37 car fuel goes bad after about six months...", "street",
  [C("P", 0.30, "think", 1)], [P("car", 0.64, 0.66, 0.9), P("calendar", 0.84, 0.30, 0.6, "ခြောက်လ")])
G("38 and cities without electricity would go dark within days.", "night",
  [C("P", 0.40, "stand", 1)], [P("battery", 0.64, 0.34, 0.8), P("bulb", 0.82, 0.30, 0.7)])
G("39 Untended chemical plants, nuclear plants and dams could leak, turning cities from treasure houses into dangerous wrecks.", "factory",
  [C("P", 0.40, "sad", 1)], [P("factory", 0.66, 0.66, 0.8), P("flame", 0.86, 0.66, 0.6), P("cross", 0.80, 0.30, 0.6)])

# ---- P10 (40-43): too few hands ----
G("40 Even if a few hundred gathered in a riverside village...", "camp",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("tent", 0.66, 0.66, 0.9), P("house", 0.86, 0.66, 0.7)])
G("41 there would be nowhere near enough people to run factories, hospitals and power stations.", "hospital",
  [C("P", 0.40, "sad", 1)], [P("closed", 0.62, 0.34, 0.8), P("battery", 0.82, 0.34, 0.7)])
G("42 All thousand would be busy all day fetching water, growing food, chopping firewood and nursing the sick.", "farm",
  [C("P", 0.30, "carry", 1), C("F", 0.50, "hold", 1)], [P("plant", 0.66, 0.66, 0.8), P("cup", 0.82, 0.40, 0.6), P("shovel", 0.90, 0.66, 0.6)])
G("43 Rebuilding a modern society could take not one or two generations but centuries.", "ruins",
  [C("P", 0.30, "think", 1)], [P("hourglass", 0.62, 0.34, 0.9), P("tower", 0.84, 0.66, 0.7)])

# ---- P11 (44-46): plenty vs cooperation ----
G("44 Here a question appears.", "classroom",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.26, 0.9), P("board", 0.82, 0.32, 0.7)])
G("45 With nature plentiful but people far too few...", "sky",
  [C("P", 0.40, "point", 1)], [P("tree", 0.66, 0.66, 1.0), P("family", 0.86, 0.66, 0.5), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("46 does plenty guarantee survival, or is cooperation our scarcest resource?", "camp",
  [C("P", 0.30, "wave", 1), C("F", 0.50, "wave", -1)], [P("campfire", 0.70, 0.66, 0.8), P("heart", 0.86, 0.30, 0.6)])

# ---- P12 (47-51): who survives ----
G("47 The second thing to think about is lost knowledge.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.48, 0.8), P("brain", 0.80, 0.30, 0.8)])
G("48 Imagine a random thousand surviving out of eight billion...", "street",
  [C("P", 0.30, "point", 1)], [P("crowd", 0.62, 0.66, 0.7), P("globe", 0.84, 0.30, 0.6), M("passwalker", 0.98, 0.70, 0.82, 0.6)])
G("49 By the numbers, most would be office workers, children, vendors and drivers...", "office",
  [C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.7), P("briefcase", 0.80, 0.66, 0.7)])
G("50 and maybe one ordinary doctor.", "hospital",
  [C("P", 0.40, "hold", 1)], [P("mask", 0.62, 0.36, 0.8), P("pill", 0.82, 0.40, 0.6)])
G("51 Perhaps no brain surgeon, no chemist who can make antibiotics, no industrial engineer.", "factory",
  [C("P", 0.40, "sad", 1)], [P("brain", 0.62, 0.30, 0.8), P("robot", 0.84, 0.66, 0.7)])

# ---- P13 (52-58): books without readers ----
G("52 But you might think knowledge survives in books and computers.", "bedroom",
  [C("P", 0.40, "read", 1)], [P("bookshelf", 0.66, 0.66, 0.9), P("laptop", 0.86, 0.66, 0.6)])
G("53 Think carefully...", "plain",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.26, 0.9), P("book", 0.82, 0.40, 0.6)])
G("54 Once the power is cut, internet servers and computers are useless.", "office",
  [C("P", 0.40, "sad", 1)], [P("nosignal", 0.62, 0.30, 0.9), P("battery", 0.82, 0.34, 0.7)])
G("55 Even paper books face mould, fire and decay from the weather.", "ruins",
  [C("P", 0.30, "stand", 1)], [P("book", 0.58, 0.44, 0.8), P("flame", 0.78, 0.66, 0.7)])
G("56 Worse...", "night",
  [C("P", 0.40, "sad", 1)], [P("book", 0.62, 0.40, 0.8), P("moon", 0.84, 0.22, 0.7)])
G("57 you may hold an advanced surgery book or a metallurgy text, but if no one understands basic chemistry...", "camp",
  [C("P", 0.30, "read", 1)], [P("book", 0.50, 0.44, 0.8), P("campfire", 0.70, 0.66, 0.7), P("brain", 0.86, 0.30, 0.6)])
G("58 or no one can read its language, that knowledge becomes a treasure chest with a lost key.", "ruins",
  [C("P", 0.30, "think", 1)], [P("chest", 0.62, 0.66, 1.0, "ရတနာသေတ္တာ"), P("book", 0.84, 0.40, 0.6), P("cross", 0.70, 0.26, 0.6)])

# ---- P14 (59-61): skills in the hands ----
G("59 Sadder still is hands-on knowledge that can't be written down.", "farm",
  [C("P", 0.30, "sad", 1)], [P("book", 0.56, 0.40, 0.7), P("plant", 0.78, 0.66, 0.8)])
G("60 A midwife's touch, a farmer's reading of weather and soil, a blacksmith judging steel by its colour...", "farm",
  [C("P", 0.30, "point", 1), C("F", 0.50, "carry", 1)], [P("sun", 0.84, 0.20, 0.7), P("shovel", 0.70, 0.66, 0.8), P("flame", 0.90, 0.66, 0.6)])
G("61 skills passed from master to apprentice over years could vanish in one generation.", "factory",
  [C("P", 0.40, "hold", 1), C("F", 0.58, "stand", -1)], [P("hourglass", 0.84, 0.34, 0.7), P("chain", 0.74, 0.30, 0.6)])

# ---- P15 (62-64): living brains ----
G("62 Here a question appears.", "classroom",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.26, 0.9), P("book", 0.82, 0.46, 0.6)])
G("63 Do books and computers truly preserve human knowledge...", "office",
  [C("P", 0.40, "point", 1)], [P("bookshelf", 0.64, 0.66, 0.9), P("laptop", 0.86, 0.66, 0.6)])
G("64 or does a whole civilisation vanish once no living brains can understand and use it?", "night",
  [C("P", 0.40, "sad", 1)], [P("brain", 0.62, 0.30, 0.9), P("closed", 0.84, 0.34, 0.6)])

# ---- P16 (65-69): shrinking gene pool ----
G("65 The third thing to examine is genetic decline and lost culture.", "hospital",
  [C("P", 0.40, "point", 1)], [P("dna", 0.64, 0.36, 1.0), P("chartdown", 0.84, 0.30, 0.6)])
G("66 Say the thousand, separated by continents, live in groups of a few hundred...", "ruins",
  [C("P", 0.30, "think", 1)], [P("map", 0.62, 0.30, 0.9), P("tent", 0.84, 0.66, 0.6)])
G("67 After four or five generations in a community of two or three hundred...", "camp",
  [C("P", 0.30, "stand", 1)], [P("family", 0.60, 0.66, 0.8), P("calendar", 0.84, 0.30, 0.6)])
G("68 family lines would join up again however hard they tried to avoid it.", "camp",
  [C("P", 0.30, "sad", 1), C("F", 0.46, "sad", -1)], [P("chain", 0.66, 0.30, 0.8), P("family", 0.84, 0.66, 0.6)])
G("69 With no new genes from outside, diversity falls and inherited diseases and weak immunity slowly rise.", "hospital",
  [C("P", 0.40, "sad", 1)], [P("dna", 0.62, 0.36, 0.8), P("virus", 0.82, 0.32, 0.7)])

# ---- P17 (70-73): languages and art ----
G("70 More striking than genes is the loss of culture.", "hall",
  [C("P", 0.40, "think", 1)], [P("pagoda", 0.66, 0.66, 0.8), P("book", 0.86, 0.40, 0.6)])
G("71 Over 99 percent of the world's nearly seven thousand languages would vanish at once...", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.64, 0.32, 0.9), P("chartdown", 0.86, 0.30, 0.6)])
G("72 Music, painting, sculpture, poetry, temples and festivals built over centuries would have no one to keep them.", "ruins",
  [C("P", 0.30, "sad", 1)], [P("pagoda", 0.62, 0.66, 0.9), P("mic", 0.82, 0.40, 0.6), P("candles", 0.92, 0.46, 0.6)])
G("73 The few survivors would share one common language, and the beauty of different cultures would go silent.", "camp",
  [C("P", 0.30, "wave", 1), C("F", 0.48, "wave", -1)], [P("campfire", 0.68, 0.66, 0.8), P("book", 0.86, 0.36, 0.6)])

# ---- P18 (74-77): legends by the fire ----
G("74 Imagine the children born a century later...", "camp",
  [C("P", 0.30, "think", 1)], [P("family", 0.60, 0.66, 0.8), P("calendar", 0.84, 0.30, 0.6)])
G("75 They'd hear of airplanes above the clouds and glass panes that talked across the world like legends told by the fire.", "camp",
  [C("P", 0.30, "point", 1), C("F", 0.46, "happy", -1)], [P("campfire", 0.64, 0.66, 0.8), P("airplane", 0.80, 0.24, 0.7, "လေယာဉ်ပျံကြီးတွေ"), P("phone", 0.90, 0.40, 0.6)])
G("76 Then is humanity the number of people breathing...", "plain",
  [C("P", 0.40, "think", 1)], [P("heart", 0.64, 0.30, 0.8), P("family", 0.84, 0.66, 0.6)])
G("77 or the culture and knowledge we have created?", "hall",
  [C("P", 0.40, "point", 1)], [P("book", 0.62, 0.40, 0.8), P("pagoda", 0.84, 0.66, 0.7)])

# ---- P19 (78-80): a new family ----
G("78 Think too of the feelings in the hearts of that last lonely village...", "camp",
  [C("P", 0.30, "sad", 1)], [P("tent", 0.64, 0.66, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("79 Each would carry immense grief for lost parents, friends and home towns.", "night",
  [C("P", 0.40, "sad", 1)], [P("family", 0.66, 0.66, 0.6), P("house", 0.86, 0.66, 0.6)])
G("80 Yet each morning they'd join strangers as a new family, caring for the children so humanity's torch doesn't go out.", "sunset",
  [C("P", 0.30, "happy", 1), C("F", 0.46, "happy", -1)], [P("family", 0.66, 0.66, 0.8), P("torch", 0.86, 0.66, 0.8)])

# ---- P20-21 (81-83): the two sides ----
G("81 Summing up the two sides we've looked at...", "plain",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.34, 1.0), P("book", 0.84, 0.40, 0.6)])
G("82 On one side, a thousand people means plentiful resources, recovering ecosystems and forests, and nature healing.", "sky",
  [C("P", 0.40, "happy", 1)], [P("tree", 0.64, 0.66, 1.0), P("bird", 0.80, 0.30, 0.7), P("cans", 0.90, 0.66, 0.5), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("83 On the other, enormous losses of knowledge and science, genetic decline, and thousands of cultures and languages.", "ruins",
  [C("P", 0.30, "sad", 1)], [P("book", 0.56, 0.40, 0.7), P("dna", 0.72, 0.36, 0.7), P("pagoda", 0.88, 0.66, 0.6)])

# ---- P22 (84-87): we depend on each other ----
G("84 So the answer is both.", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.34, 1.0), P("board", 0.84, 0.32, 0.6)])
G("85 This thought experiment isn't saying there should be fewer people...", "street",
  [C("P", 0.30, "wave", 1)], [P("crowd", 0.62, 0.66, 0.7), P("heart", 0.86, 0.30, 0.6), M("passcar", 0.98, 0.04)])
G("86 It reminds us how amazing and interdependent our modern society is.", "office",
  [C("P", 0.40, "happy", 1)], [P("laptop", 0.62, 0.66, 0.7), P("globe", 0.82, 0.30, 0.7)])
G("87 Only because millions of strangers quietly work together do our lights shine, medicines exist and culture live.", "night",
  [C("P", 0.40, "point", 1)], [P("bulb", 0.62, 0.30, 0.8), P("pill", 0.78, 0.40, 0.6), P("crowd", 0.74, 0.66, 0.6)])

# ---- P23 (88-90): back to the hill ----
G("88 Well...", "ruins",
  [C("P", 0.30, "stand", 1)], [P("sun", 0.80, 0.22, 0.8), P("tree", 0.12, 0.66, 0.8)])
G("89 Let's go back to the dark silent hill where you stood at the start.", "ruins",
  [C("P", 0.24, "walk", 1, None, 0.40)], [P("moon", 0.80, 0.22, 0.7), P("tree", 0.12, 0.66, 0.8)])
G("90 Picture the last thousand's small fires flickering on the wide land under the stars.", "camp",
  [C("P", 0.30, "point", 1)], [P("campfire", 0.62, 0.66, 0.9), P("tent", 0.84, 0.66, 0.7)])

# ---- P24 (91-94): what you would save ----
G("91 Before you return to our world of eight billion, I'd like to leave you one question...", "street",
  [C("P", 0.30, "think", 1)], [P("crowd", 0.62, 0.66, 0.7), P("bulb", 0.84, 0.28, 0.6), M("passwalker", 0.98, 0.70, 0.82, 0.6)])
G("92 If only a thousand people were left on earth...", "camp",
  [C("P", 0.30, "stand", 1)], [P("campfire", 0.62, 0.66, 0.8), P("globe", 0.82, 0.26, 0.6)])
G("93 what would you save first for future generations...", "camp",
  [C("P", 0.30, "carry", 1)], [P("chest", 0.62, 0.66, 0.8), P("family", 0.84, 0.66, 0.6)])
G("94 science books, your own culture and language, or the living people beside you?", "sunset",
  [C("P", 0.30, "think", 1), C("F", 0.46, "happy", -1)], [P("book", 0.64, 0.40, 0.7, "စာအုပ်တွေကိုလား"), P("pagoda", 0.82, 0.66, 0.7), P("heart", 0.90, 0.30, 0.6)])

assert len(SHOTS) == N_SENTENCES, len(SHOTS)


def B(characters, props, bg=None, camera=None):
    b = {"characters": list(characters), "props": list(props)}
    if bg is not None:
        b["bg"] = bg
    if camera is not None:
        b["camera"] = camera
    return b


def R(i, bg=None, camera=None):
    """A beat that reuses sentence i's own scene (for merged groups)."""
    import copy
    e = copy.deepcopy(SHOTS[i])
    return B(e["characters"], e["props"], bg or e["bg"], camera)


BEATS = {
    2: [R(2, camera="pan-right"),
        B([C("P", 0.40, "think", 1)], [P("crowd", 0.62, 0.66, 0.6), P("globe", 0.84, 0.30, 0.7)], "plain", "push-in")],
    6: [R(6, camera="push-in"), R(7, camera="pan-right")],
    10: [R(10, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.46)], [P("tree", 0.70, 0.66, 1.0), P("bird", 0.86, 0.30, 0.6)], "ruins", "pan-left")],
    11: [R(11, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("book", 0.62, 0.40, 0.8), P("pagoda", 0.84, 0.66, 0.7)], "hall", "pan-right")],
    16: [R(16, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("snowpile", 0.62, 0.66, 0.8), P("family", 0.84, 0.66, 0.6)], "snow", "pan-left")],
    18: [R(18, camera="pan-right"),
         B([C("P", 0.40, "point", 1)], [P("dna", 0.62, 0.36, 1.0, "ကိုးဆယ့်ကိုး"), P("crowd", 0.74, 0.66, 0.6)], "hospital", "push-in"),
         B([C("P", 0.30, "happy", 1)], [P("chimp", 0.60, 0.66, 0.9), P("tree", 0.82, 0.66, 0.9)], "sky", "pull-out")],
    22: [R(22, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("leaf", 0.60, 0.34, 0.8), P("cross", 0.80, 0.30, 0.6)], "camp", "pan-right")],
    26: [R(26, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("board", 0.64, 0.32, 0.9, "ငါးဆယ်"), P("family", 0.86, 0.66, 0.6)], "classroom", "pan-left")],
    29: [R(29, camera="push-in"), R(30, camera="pan-right")],
    37: [R(37, camera="push-in"), R(38, camera="pan-left")],
    42: [R(42, camera="pan-left"),
         B([C("P", 0.40, "carry", 1)], [P("campfire", 0.62, 0.66, 0.8), P("tent", 0.84, 0.66, 0.6)], "camp", "push-in")],
    44: [R(44, camera="push-in"), R(45, camera="pan-right")],
    53: [R(53, camera="push-in"), R(54, camera="pan-left")],
    56: [R(56, camera="push-in"), R(57, camera="pan-right"),
         B([C("P", 0.40, "think", 1)], [P("brain", 0.62, 0.30, 0.9), P("book", 0.84, 0.40, 0.6)], "classroom", "pull-out")],
    58: [R(58, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.9), P("closed", 0.82, 0.34, 0.6)], "bedroom", "pan-left"),
         B([C("P", 0.30, "sad", 1)], [P("chest", 0.62, 0.66, 1.0), P("moon", 0.84, 0.22, 0.6)], "camp", "pull-out")],
    60: [R(60, camera="push-in"),
         B([C("P", 0.40, "carry", 1)], [P("flame", 0.66, 0.66, 0.8, "ပန်းပဲဆရာ"), P("shovel", 0.84, 0.66, 0.7)], "factory", "pan-right")],
    62: [R(62, camera="push-in"), R(63, camera="pan-right")],
    64: [R(64, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("bookshelf", 0.62, 0.66, 0.8), P("tree", 0.84, 0.66, 0.8)], "ruins", "pan-left")],
    69: [R(69, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("chartdown", 0.62, 0.30, 0.9), P("family", 0.82, 0.66, 0.6)], "camp", "pan-right")],
    72: [R(72, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("mic", 0.62, 0.40, 0.8), P("candles", 0.84, 0.46, 0.7)], "hall", "pan-left")],
    73: [R(73, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("book", 0.62, 0.40, 0.8), P("pagoda", 0.84, 0.66, 0.6)], "plain", "pan-right")],
    75: [R(75, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("airplane", 0.66, 0.26, 0.9), P("phone", 0.84, 0.40, 0.7, "မှန်ပြားလေးတွေ")], "sky", "pan-left"),
         B([C("P", 0.30, "happy", 1), C("F", 0.46, "think", -1)], [P("campfire", 0.66, 0.66, 0.8), P("tent", 0.86, 0.66, 0.6)], "camp", "pull-out")],
    79: [R(79, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("heart", 0.62, 0.30, 0.8), P("house", 0.82, 0.66, 0.7)], "ruins", "pan-right")],
    80: [B([C("P", 0.30, "stand", 1), C("F", 0.70, "wave", -1)], [P("sun", 0.86, 0.20, 0.8), P("tent", 0.54, 0.66, 0.6)], "sunset", "push-in"),
         R(80, camera="pan-left"),
         B([C("P", 0.30, "carry", 1)], [P("torch", 0.60, 0.66, 1.0), P("family", 0.82, 0.66, 0.7)], "ruins", "pull-out")],
    82: [R(82, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("tree", 0.62, 0.66, 1.0), P("chimp", 0.80, 0.66, 0.7)], "ruins", "pan-left"),
         B([C("P", 0.40, "stretch", 1)], [P("plant", 0.62, 0.66, 0.9), P("sun", 0.86, 0.20, 0.8)], "farm", "pan-right")],
    83: [R(83, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("brain", 0.82, 0.30, 0.7)], "classroom", "pan-left"),
         B([C("P", 0.40, "sad", 1)], [P("dna", 0.64, 0.36, 0.9), P("chartdown", 0.84, 0.30, 0.6)], "hospital", "pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("pagoda", 0.66, 0.66, 0.8), P("mic", 0.86, 0.40, 0.6)], "hall", "pull-out")],
    84: [R(84, camera="push-in"), R(85, camera="pan-right")],
    86: [R(86, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("truck", 0.66, 0.66, 0.8), P("shop", 0.88, 0.66, 0.6), M("passcar", 0.98, 0.04)], "street", "pan-left")],
    87: [R(87, camera="push-in"),
         B([C("P", 0.40, "hold", 1)], [P("pill", 0.62, 0.40, 0.8), P("mask", 0.82, 0.36, 0.7)], "hospital", "pan-right"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("candles", 0.84, 0.46, 0.6)], "hall", "pull-out")],
    88: [R(88, camera="push-in"), R(89, camera="pan-right")],
    91: [R(91, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("bulb", 0.62, 0.28, 0.9), P("globe", 0.84, 0.30, 0.6)], "classroom", "pan-left")],
    94: [R(94, camera="push-in"),
         B([C("P", 0.30, "happy", 1), C("F", 0.46, "happy", -1)], [P("family", 0.66, 0.66, 0.8), P("campfire", 0.86, 0.66, 0.6)], "camp", "pull-out")],
}


GROUNDED_KINDS = {"bed", "cage", "chair", "sofa", "family", "dome", "coral", "seaweed", "laptop", "suitcase", "robot", "factory", "rocket", "rover", "spacesuit", "oxygen", "plant", "tree", "flag", "wall", "suitcase", "briefcase", "parcel", "tower", "shop", "crowd", "snowpile", "flame", "mirror", "plastic", "campfire", "tent", "chest", "torch", "solar", "cans", "chimp", "house", "factory", "car", "tv", "pagoda", "candles", "bookshelf", "cart", "bag", "tiger"}


def fit_habitat(entry, bg):
    """In the habitat (and the Mars colony, whose vegetable racks fill the left wall) the wall panel fills the upper left and the round window the middle: small wall props
    go to the free wall right of the window, and furniture is drawn at room size."""
    if bg not in ("habitat", "colony"):
        return
    slot = [0.86, 0.94]
    for p in entry["props"]:
        if p["kind"] in ("bed", "cage"):
            p["scale"] = max(p["scale"], 1.6 if p["kind"] == "bed" else 1.3)
        elif p["kind"] not in GROUNDED_KINDS and p["x"] < 0.27 and slot:
            p["x"] = slot.pop(0)


def fit_props(entry, bg):
    """Grid review fixes: the crowd's four figures fit inside the frame, glass domes on the Mars ground
    stand clear of the caption band, and planted flags and families are big enough to read."""
    for p in entry["props"]:
        if p["kind"] == "crowd":
            p["x"] = min(p["x"], 0.76)
        elif p["kind"] == "dome" and bg == "mars":
            p["scale"] = max(p["scale"], 1.1)
        elif p["kind"] == "flag":
            p["scale"] = max(p["scale"], 1.2)
        elif p["kind"] == "family":
            p["scale"] = max(p["scale"], 0.85)


def lay_on_furniture(entry, bg):
    """A lying or sleeping figure lies on the bed or sofa in its scene, not on the floor in front of it."""
    for ch in entry["characters"]:
        if ch["pose"] in ("lie", "sleep") and "y" not in ch:
            beds = [p for p in entry["props"] if p["kind"] in ("bed", "sofa")]
            if beds:
                beds[0]["x"] = ch["x"]
                if beds[0]["kind"] == "sofa" and bg == "room":
                    beds[0]["scale"] = 1.0
                    ch["y"] = 0.70
                else:  # a big bed, so the sleeper sits clear of the caption band
                    beds[0]["scale"] = 2.2
                    ch["y"] = 0.685


if __name__ == "__main__":
    for s in SHOTS:
        fit_habitat(s, s["bg"])
        fit_props(s, s["bg"])
        lay_on_furniture(s, s["bg"])
    for i, bl in BEATS.items():
        for b in bl:
            fit_habitat(b, b.get("bg", SHOTS[i]["bg"]))
            fit_props(b, b.get("bg", SHOTS[i]["bg"]))
            lay_on_furniture(b, b.get("bg", SHOTS[i]["bg"]))
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    for i, bl in BEATS.items():
        SHOTS[i]["beats"] = bl
    with open("examples/tab07/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab07/shots.json")
