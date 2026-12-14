# Shot plan for tab05 (living under the sea): one entry per script sentence (86, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab05.txt
# (narration out/tab05/narration.wav, 517.4 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# office, hospital, factory, farm, classroom, sea, and for this episode underwater (the open seabed with
# a far dome city) and habitat (inside an underwater home with a round window onto the sea); props drawn for
# it: coral, seaweed, dome (a glass-dome city) and submarine.
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab05/shots_spec.py   (writes examples/tab05/shots.json)
import json

N_SENTENCES = 86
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


# ---- P0 (0-2): waking up under the sea ----
G("0 Imagine waking one morning and pulling open the bedroom curtain.", "habitat",
  [C("P", 0.40, "stretch", 1)], [P("curtain", 0.20, 0.40, 1.0), P("clock", 0.08, 0.30, 0.7)])
G("1 But outside you don't see concrete towers or a dusty road...", "street",
  [C("P", 0.40, "think", 1)], [P("car", 0.74, 0.86, 1.0), P("closed", 0.86, 0.30, 0.8), M("passcar", 0.98, 0.04)])
G("2 Beyond the thick glass is blue-green sea, silver fish pass your balcony, sunlight ripples down, and far off underwater towns shine.", "habitat",
  [C("P", 0.30, "point", 1)], [P("fish", 0.50, 0.30, 0.8), P("bulb", 0.14, 0.26, 0.7)])

# ---- P1 (3-6): 71 percent water ----
G("3 Seventy-one percent of the earth's surface is water.", "sea",
  [C("P", 0.30, "point", 1)], [P("globe", 0.62, 0.26, 1.1, "ခုနစ်ဆယ့်တစ်"), P("dolphin", 0.80, 0.62, 0.9), P("sun", 0.88, 0.20, 0.8)])
G("4 Yet almost all of human history has been crowded onto the remaining twenty-nine percent of land.", "street",
  [C("P", 0.26, "sad", 1)], [P("crowd", 0.74, 0.66), P("map", 0.46, 0.28, 0.8)])
G("5 Now let's imagine...", "habitat",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.20, 0.26, 0.9), P("dream", 0.14, 0.50, 0.8)])
G("6 If technology or evolution let people live under the sea for good, how would the world map change?", "underwater",
  [C("P", 0.30, "walk", 1, None, 0.50)], [P("dome", 0.80, 0.66, 1.0), P("fish", 0.56, 0.30, 0.8)])

# ---- P2 (7-10): a second world, or a trap ----
G("7 Picture those glittering underwater cities: a whole second world right under our feet.", "underwater",
  [C("P", 0.30, "happy", 1)], [P("dome", 0.66, 0.66, 1.0), P("dome", 0.90, 0.66, 0.6), P("coral", 0.12, 0.66, 0.8)])
G("8 But looking down into the deep trenches, a question appears...", "underwater",
  [C("P", 0.40, "think", 1)], [P("seaweed", 0.76, 0.66, 1.0), P("bulb", 0.60, 0.26, 0.8)])
G("9 If we could live underwater, would the oceans be a new place of endless freedom...", "sea",
  [C("P", 0.40, "stretch", 1)], [P("sun", 0.86, 0.20, 0.9), P("dolphin", 0.70, 0.60, 0.9)])
G("10 or a tighter, more complicated trap?", "habitat",
  [C("P", 0.40, "sad", 1)], [P("cage", 0.20, 0.66, 0.9), P("clock", 0.10, 0.30, 0.7)])

# ---- P3 (11-12): diving in ----
G("11 Today let's dive below the surface together.", "sea",
  [C("P", 0.24, "walk", 1, None, 0.44)], [P("submarine", 0.74, 0.64, 0.8), P("sun", 0.88, 0.20, 0.8)])
G("12 Imagining life underwater is not only a tech fantasy: it asks how we treat every new frontier we find.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.70, 0.32, 1.0), P("flag", 0.88, 0.40, 0.8)])

# ---- P4 (13-17): why we can't live there yet ----
G("13 Before building cities on the seabed, we must understand the physics and biology that keep us out.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.62, 0.50, 0.9), P("gauge", 0.84, 0.32, 0.9)])
G("14 The ocean is a very harsh place...", "underwater",
  [C("P", 0.40, "sad", 1)], [P("seaweed", 0.76, 0.66, 1.0), P("fish", 0.60, 0.30, 0.7)])
G("15 Every ten metres down, the water pressure rises by one more atmosphere.", "underwater",
  [C("P", 0.40, "point", 1)], [P("gauge", 0.66, 0.30, 1.1), P("chartup", 0.84, 0.30, 0.8)])
G("16 At about a hundred metres, unprotected human lungs can be squeezed flat...", "hospital",
  [C("P", 0.40, "think", 1)], [P("mask", 0.66, 0.36, 1.0), P("gauge", 0.84, 0.30, 0.8)])
G("17 below a thousand metres no sunlight reaches: a dark world near freezing.", "underwater",
  [C("P", 0.40, "stand", 1)], [P("thermo", 0.66, 0.34, 1.0), P("moon", 0.84, 0.22, 0.7)])

# ---- P5 (18-20): bodies and early habitats ----
G("18 We have no gills, and deep pressure brings nitrogen narcosis, oxygen poisoning and the bends.", "hospital",
  [C("P", 0.40, "sad", 1)], [P("fish", 0.64, 0.34, 0.9), P("pill", 0.82, 0.40, 0.8)])
G("19 Still, people have tried living underwater for short stays...", "underwater",
  [C("P", 0.30, "walk", 1, None, 0.48)], [P("dome", 0.80, 0.66, 0.8), P("fish", 0.56, 0.30, 0.7)])
G("20 In the 1960s Cousteau's undersea station tests, and today the Aquarius lab twenty metres down off Florida, kept scientists living there for weeks.", "classroom",
  [C("P", 0.40, "point", 1)], [P("calendar", 0.70, 0.30, 1.0, "၁၉၆၀"), P("book", 0.86, 0.50, 0.8)])

# ---- P6 (21-23): from a lab to a city ----
G("21 But days in a small lab are nothing like cities of millions who have children, go to school and work.", "habitat",
  [C("P", 0.40, "type", 1)], [P("laptop", 0.64, 0.66, 0.8), P("calendar", 0.20, 0.30, 0.8)])
G("22 In our thought experiment, pressure-proof glass domes and systems making oxygen from water are ready...", "underwater",
  [C("P", 0.30, "point", 1)], [P("dome", 0.70, 0.66, 1.1), P("gauge", 0.90, 0.30, 0.7)])
G("23 let's assume people can live underwater safely.", "habitat",
  [C("P", 0.40, "happy", 1)], [P("heart", 0.22, 0.28, 0.8), P("bed", 0.30, 0.66, 1.0)])

# ---- P7 (24): the real questions ----
G("24 Once the engineering is solved, the hard questions come from economics, ecology and politics.", "classroom",
  [C("P", 0.40, "point", 1)], [P("coin", 0.66, 0.30, 0.9), P("leaf", 0.78, 0.30, 0.9), P("flag", 0.90, 0.40, 0.8)])

# ---- P8 (25-27): new space ----
G("25 The first area is new space and resources.", "underwater",
  [C("P", 0.40, "stand", 1)], [P("map", 0.66, 0.30, 1.0), P("coin", 0.84, 0.30, 0.8)])
G("26 Once we can live underwater, the area people can live on grows many times over...", "underwater",
  [C("P", 0.30, "happy", 1)], [P("dome", 0.62, 0.66, 0.9), P("dome", 0.88, 0.66, 0.7)])
G("27 The shallow continental shelves alone cover millions of square kilometres: room for crowded coastal cities and a refuge from rising seas.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.70, 0.32, 1.0), P("chartup", 0.88, 0.30, 0.8)])

# ---- P9 (28-31): seabed riches ----
G("28 More tempting than space are the rich resources under the seabed.", "underwater",
  [C("P", 0.40, "think", 1)], [P("coin", 0.66, 0.30, 1.0), P("coral", 0.84, 0.66, 0.8)])
G("29 There are big oil and gas fields under the sea...", "sea",
  [C("P", 0.30, "point", 1)], [P("ship", 0.72, 0.66, 1.0), P("flame", 0.90, 0.66, 0.7)])
G("30 and billions of lumps of cobalt, nickel, manganese and copper, needed for batteries and electric cars, lie on the seabed.", "underwater",
  [C("P", 0.40, "carry", 1)], [P("battery", 0.66, 0.40, 1.0), P("coin", 0.84, 0.70, 0.8)])
G("31 Tidal energy and underwater farming would also be big business.", "underwater",
  [C("P", 0.30, "happy", 1)], [P("seaweed", 0.62, 0.66, 1.0), P("bulb", 0.82, 0.26, 0.9)])

# ---- P10 (32-36): who owns the seabed ----
G("32 But once underwater land is worth something, the hardest question appears...", "office",
  [C("P", 0.40, "think", 1)], [P("chart", 0.70, 0.30, 1.0), P("coin", 0.86, 0.30, 0.8)])
G("33 who owns that underwater territory?", "underwater",
  [C("P", 0.40, "point", 1)], [P("flag", 0.70, 0.46, 1.0), P("map", 0.86, 0.28, 0.8)])
G("34 Under the 1982 UN law of the sea, coastal states have 200 nautical miles of exclusive zone; beyond that the seabed is the common heritage of all people.", "classroom",
  [C("P", 0.40, "read", 1)], [P("map", 0.70, 0.32, 1.0, "၁၉၈၂"), P("book", 0.86, 0.50, 0.8)])
G("35 If nations build permanent cities underwater...", "underwater",
  [C("P", 0.30, "stand", 1)], [P("dome", 0.70, 0.66, 1.0), P("flag", 0.90, 0.46, 0.7)])
G("36 would planting flags not lead to underwater border wars?", "night",
  [C("P", 0.40, "sad", 1)], [P("flag", 0.70, 0.46, 1.0), P("flame", 0.86, 0.66, 0.8)])

# ---- P11 (37-39): fair or greedy ----
G("37 Here an economic question appears.", "office",
  [C("P", 0.40, "think", 1)], [P("coin", 0.68, 0.30, 1.0), P("chart", 0.84, 0.30, 0.8)])
G("38 When we can use seventy-one percent of the surface, will we share that wealth fairly...", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.44, 1.1), P("globe", 0.88, 0.30, 0.8)])
G("39 or carry the greed and land-grabbing of the land down to the seabed?", "underwater",
  [C("P", 0.40, "sad", 1)], [P("coin", 0.66, 0.30, 1.0), P("chain", 0.84, 0.30, 0.8)])

# ---- P12 (40-43): damage to the sea ----
G("40 The second area is damage to ecosystems.", "underwater",
  [C("P", 0.40, "point", 1)], [P("coral", 0.70, 0.66, 1.1), P("fish", 0.86, 0.34, 0.8)])
G("41 Building underwater cities is not as simple as dropping harmless glass balls into the water...", "habitat",
  [C("P", 0.40, "think", 1)], [P("globe", 0.20, 0.28, 0.8), P("gauge", 0.10, 0.50, 0.6)])
G("42 Building stirs up seabed mud and can wreck coral reefs that a quarter of sea species depend on...", "underwater",
  [C("P", 0.30, "sad", 1)], [P("robot", 0.62, 0.66, 0.9), P("coral", 0.86, 0.66, 0.9)])
G("43 and city lights, machine noise, sewage and waste heat spread through the always-dark deep.", "night",
  [C("P", 0.40, "stand", 1)], [P("bulb", 0.62, 0.26, 1.0), P("factory", 0.84, 0.66, 0.8)])

# ---- P13 (44-46): whales, rivers, oxygen ----
G("44 Whales and dolphins that find their way by sound could get lost in the noise of underwater highways and submarines...", "underwater",
  [C("P", 0.26, "think", 1)], [P("dolphin", 0.56, 0.36, 1.0), P("submarine", 0.82, 0.30, 0.7)])
G("45 People have already polluted many rivers and coasts with industrial waste.", "factory",
  [C("P", 0.40, "sad", 1)], [P("flame", 0.70, 0.66, 0.9), P("chartdown", 0.86, 0.30, 0.8)])
G("46 The ocean makes over half the world's oxygen and steadies the climate; ruin it too and the whole ecosystem could collapse.", "sea",
  [C("P", 0.40, "stretch", 1)], [P("sun", 0.86, 0.20, 0.9), P("leaf", 0.66, 0.30, 0.9)])

# ---- P14 (47-50): relief for the land ----
G("47 Yet looking back up at the land, we see an unexpected benefit.", "sky",
  [C("P", 0.40, "stand", 1)], [P("tree", 0.80, 0.66, 1.0), P("sun", 0.88, 0.20, 0.8)])
G("48 If billions moved to underwater cities and floating farms...", "underwater",
  [C("P", 0.24, "walk", 1, None, 0.44), C("F", 0.08, "walk", 1, None, 0.28)], [P("dome", 0.80, 0.66, 1.0), P("fish", 0.56, 0.30, 0.8)])
G("49 the pressure on land resources would drop a lot.", "farm",
  [C("P", 0.40, "happy", 1)], [P("plant", 0.66, 0.66, 1.0), P("chartdown", 0.84, 0.30, 0.8)])
G("50 Logging stops, forests grow back on old farmland, and wild animals can breathe again.", "sky",
  [C("P", 0.30, "stretch", 1)], [P("tree", 0.70, 0.66, 1.0), P("tiger", 0.88, 0.66, 0.8)])

# ---- P15 (51-53): a paradox ----
G("51 So living underwater creates a paradox for nature.", "classroom",
  [C("P", 0.40, "think", 1)], [P("scales", 0.70, 0.44, 1.1), P("leaf", 0.88, 0.30, 0.8)])
G("52 Could moving into the ocean save the tired forests on land...", "farm",
  [C("P", 0.40, "carry", 1)], [P("tree", 0.76, 0.66, 1.0), P("leaf", 0.60, 0.30, 0.8)])
G("53 or spread our pollution and damage to the last clean ocean on earth?", "underwater",
  [C("P", 0.40, "sad", 1)], [P("plastic", 0.64, 0.40, 1.0), P("fish", 0.84, 0.30, 0.8)])

# ---- P16 (54-57): cables and borders ----
G("54 The third area is political tension and freedom.", "classroom",
  [C("P", 0.40, "point", 1)], [P("flag", 0.70, 0.40, 1.0), P("map", 0.86, 0.32, 0.8)])
G("55 Even today, over ninety-five percent of world internet data runs through fibre cables on the ocean floor.", "underwater",
  [C("P", 0.40, "stand", 1)], [P("cable", 0.66, 0.70, 1.2), P("router", 0.84, 0.40, 0.8)])
G("56 If cities, mines and transport routes are built underwater...", "underwater",
  [C("P", 0.30, "walk", 1, None, 0.48)], [P("dome", 0.80, 0.66, 0.9), P("submarine", 0.60, 0.28, 0.6)])
G("57 sea-border disputes become a three-dimensional chessboard thousands of metres deep.", "office",
  [C("P", 0.40, "think", 1)], [P("map", 0.70, 0.30, 1.0), P("flag", 0.86, 0.40, 0.8)])

# ---- P17 (58-59): invisible rivalry ----
G("58 Big powers could compete harder over straits, islands and pipelines, with unseen underwater watching and land-grabs.", "sea",
  [C("P", 0.30, "point", 1)], [P("ship", 0.72, 0.66, 1.0), P("flag", 0.90, 0.40, 0.7)])
G("59 Under the sea, tension is even harder to watch than borders on land.", "night",
  [C("P", 0.40, "stand", 1)], [P("camera", 0.70, 0.36, 1.0), P("wall", 0.86, 0.66, 0.8)])

# ---- P18 (60-64): living inside a dome ----
G("60 Beyond politics, think of the daily freedom of an ordinary person in an underwater city...", "habitat",
  [C("P", 0.40, "think", 1)], [P("clock", 0.10, 0.30, 0.7), P("bulb", 0.22, 0.26, 0.7)])
G("61 On land, when you feel shut in, you open the door, step outside and breathe fresh air for free.", "street",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.80, 0.66, 1.0), P("sun", 0.88, 0.20, 0.8), M("passpigeon", 0.95, 0.08, 0.24)])
G("62 Underwater, your whole life depends on the oxygen plant, the power plant and thick pressure glass.", "habitat",
  [C("P", 0.40, "sad", 1)], [P("gauge", 0.22, 0.30, 0.9), P("battery", 0.10, 0.50, 0.7)])
G("63 One small crack in the glass...", "habitat",
  [C("P", 0.30, "point", 1)], [P("gauge", 0.14, 0.30, 0.8), P("clock", 0.04, 0.26, 0.6)])
G("64 or if the authorities who control air and power flip the switch, no one inside can escape.", "habitat",
  [C("P", 0.40, "sad", 1)], [P("closed", 0.20, 0.30, 0.9), P("cage", 0.10, 0.66, 0.8)])

# ---- P19 (65-67): freedom or a cage ----
G("65 This gives you an important question to think about.", "classroom",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.66, 0.24, 1.0), P("board", 0.84, 0.40, 0.8)])
G("66 Is underwater life a freedom from the limits of land...", "sea",
  [C("P", 0.40, "stretch", 1)], [P("dolphin", 0.70, 0.60, 1.0), P("sun", 0.88, 0.20, 0.8)])
G("67 or a high-pressure glass cage where we ask power and technology for permission to breathe?", "habitat",
  [C("P", 0.40, "sad", 1)], [P("cage", 0.20, 0.66, 1.0), P("gauge", 0.10, 0.30, 0.7)])

# ---- P20 (68-72): the feeling of the deep ----
G("68 The last point is how people would feel.", "room",
  [C("P", 0.40, "think", 1)], [P("brain", 0.66, 0.28, 1.0), P("heart", 0.82, 0.28, 0.8)])
G("69 Our eyes and feelings evolved under wide blue skies, changing weather, breeze on our skin and the smell of earth.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("sun", 0.86, 0.20, 0.9), P("bird", 0.68, 0.26, 0.8)])
G("70 For months...", "habitat",
  [C("P", 0.40, "sit", 1)], [P("chair", 0.40, 0.66, 1.0), P("calendar", 0.20, 0.30, 0.8)])
G("71 for years, under fake light, hearing the pumps hum and watching the water press in all around...", "habitat",
  [C("P", 0.40, "sad", 1)], [P("bulb", 0.20, 0.26, 0.8), P("clock", 0.08, 0.30, 0.7)])
G("72 could bring a cramped, shut-in feeling and a strong urge to walk barefoot on the earth.", "farm",
  [C("P", 0.30, "walk", 1, None, 0.54)], [P("plant", 0.78, 0.66, 1.0), P("leaf", 0.62, 0.30, 0.8)])

# ---- P21 (73-75): the two sides ----
G("73 Summing up the two sides we have discussed...", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.44, 1.1), P("board", 0.88, 0.40, 0.8)])
G("74 On one side: huge new space, rich minerals and energy, business chances and rest for land forests.", "underwater",
  [C("P", 0.30, "happy", 1)], [P("dome", 0.66, 0.66, 1.0), P("coin", 0.86, 0.30, 0.8)])
G("75 On the other: damage to reefs and sea life, tension over waters and resources, engineering danger and lonely confinement.", "underwater",
  [C("P", 0.40, "sad", 1)], [P("coral", 0.66, 0.66, 1.0), P("flag", 0.86, 0.46, 0.8)])

# ---- P22 (76-79): the answer is both ----
G("76 So the answer is both.", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.44, 1.1), P("bulb", 0.20, 0.24, 0.8)])
G("77 This question isn't saying people should go and live underwater...", "plain",
  [C("P", 0.40, "think", 1)], [P("dome", 0.72, 0.66, 0.8), P("cross", 0.72, 0.30, 0.7)])
G("78 What it really asks: if we can't even keep the twenty-nine percent of land we live on clean and peaceful...", "street",
  [C("P", 0.40, "sad", 1)], [P("plastic", 0.66, 0.44, 0.9), P("flame", 0.86, 0.66, 0.8)])
G("79 will moving into the other seventy-one percent, the ocean, really fix our problems?", "sea",
  [C("P", 0.40, "point", 1)], [P("globe", 0.66, 0.28, 1.0), P("ship", 0.84, 0.66, 0.7)])

# ---- P23 (80-82): back to the underwater bedroom ----
G("80 Well...", "habitat",
  [C("P", 0.40, "stand", 1)], [P("curtain", 0.20, 0.40, 1.0)])
G("81 Now let's go back to the little underwater bedroom you looked out from at the start.", "habitat",
  [C("P", 0.20, "walk", 1, None, 0.36)], [P("curtain", 0.12, 0.40, 1.0), P("bed", 0.88, 0.66, 1.0)])
G("82 Picture again that quiet world beyond the thick glass, blue-green water moving and small schools of fish swimming.", "underwater",
  [C("P", 0.30, "happy", 1)], [P("fish", 0.58, 0.30, 1.0), P("fish", 0.78, 0.40, 0.8), P("coral", 0.86, 0.66, 0.9)])

# ---- P24 (83-85): your question ----
G("83 Before you rise back to the fresh air above, I'd like to leave you one last question...", "sea",
  [C("P", 0.40, "point", 1)], [P("bulb", 0.66, 0.24, 1.0), P("sun", 0.88, 0.20, 0.8)])
G("84 If you could live safely underwater, which sea or ocean of the world would you choose...", "underwater",
  [C("P", 0.40, "think", 1)], [P("globe", 0.66, 0.30, 1.0), P("map", 0.84, 0.30, 0.8)])
G("85 and what would you really be looking for down there that you can't find on land?", "habitat",
  [C("P", 0.40, "stand", 1)], [P("dream", 0.20, 0.30, 0.9), P("heart", 0.10, 0.26, 0.7)])

assert len(SHOTS) == N_SENTENCES, len(SHOTS)


# Beats: a group longer than about 7 s is cut into one scene per beat, each with its own action.
# Key = the sentence index that starts the group (build_storyboard.py --plan).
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
    2: [R(2, camera="push-in"),
        B([C("P", 0.30, "happy", 1)], [P("fish", 0.56, 0.30, 0.9), P("fish", 0.70, 0.40, 0.7), P("coral", 0.86, 0.66, 0.9)], "underwater", "pan-right"),
        B([C("P", 0.30, "stand", 1)], [P("dome", 0.70, 0.66, 1.1), P("seaweed", 0.92, 0.66, 0.8)], "underwater", "pull-out")],
    5: [R(5, camera="push-in"), R(6, camera="pan-right")],
    7: [R(7, camera="push-in"),
        B([C("P", 0.30, "point", 1)], [P("globe", 0.66, 0.28, 1.0), P("dome", 0.86, 0.66, 0.6)], "sea", "pan-left")],
    9: [R(9, camera="push-in"),
        B([C("P", 0.30, "walk", 1, None, 0.50)], [P("fish", 0.66, 0.30, 0.9), P("dolphin", 0.84, 0.40, 0.8)], "underwater", "pan-right")],
    12: [R(12, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("flag", 0.70, 0.40, 1.0), P("globe", 0.86, 0.30, 0.8)], "plain", "pan-left")],
    13: [R(13, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("brain", 0.66, 0.28, 0.9), P("gauge", 0.84, 0.32, 0.8)], "hospital", "pan-right")],
    16: [R(16, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("gauge", 0.66, 0.30, 1.1), P("chartup", 0.84, 0.30, 0.8)], "underwater", "pull-out")],
    18: [R(18, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("gauge", 0.66, 0.30, 1.0), P("heart", 0.84, 0.28, 0.8)], "underwater", "pan-left")],
    20: [R(20, camera="push-in"),
         B([C("P", 0.30, "read", 1)], [P("dome", 0.72, 0.66, 0.8), P("book", 0.50, 0.50, 0.7)], "underwater", "pan-right"),
         B([C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.8), P("calendar", 0.20, 0.30, 0.8)], "habitat", "pull-out")],
    21: [B([C("P", 0.40, "stand", 1)], [P("bed", 0.20, 0.66, 1.0), P("clock", 0.08, 0.30, 0.7)], "habitat", "push-in"),
         B([C("P", 0.30, "happy", 1)], [P("family", 0.56, 0.66, 0.9), P("dome", 0.84, 0.66, 0.9)], "underwater", "pan-right")],
    22: [R(22, camera="push-in"),
         B([C("P", 0.40, "carry", 1)], [P("factory", 0.74, 0.66, 0.8), P("leaf", 0.60, 0.30, 0.7)], "underwater", "pan-left")],
    24: [R(24, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("coin", 0.62, 0.30, 0.9), P("flag", 0.84, 0.40, 0.8)], "office", "pan-right")],
    27: [R(27, camera="push-in"),
         B([C("P", 0.26, "sad", 1)], [P("crowd", 0.74, 0.66), P("house", 0.46, 0.66, 0.7)], "street", "pan-right"),
         B([C("P", 0.24, "walk", 1, None, 0.46)], [P("suitcase", 0.14, 0.66, 0.8), P("dome", 0.80, 0.66, 0.9)], "underwater", "pull-out")],
    29: [R(29, camera="push-in"), R(30, camera="pan-right"),
         B([C("P", 0.40, "stand", 1)], [P("car", 0.70, 0.86, 1.0), P("battery", 0.88, 0.40, 0.8), M("passcar", 0.02, 0.96)], "street", "pull-out")],
    33: [R(33, camera="push-in"), R(34, camera="pan-right"),
         B([C("P", 0.30, "point", 1)], [P("ship", 0.72, 0.66, 1.0), P("flag", 0.90, 0.40, 0.7)], "sea", "pull-out"),
         B([C("P", 0.30, "happy", 1)], [P("globe", 0.66, 0.30, 1.0), P("heart", 0.84, 0.28, 0.8)], "plain", "pan-left")],
    38: [R(38, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("coin", 0.66, 0.30, 1.0), P("globe", 0.84, 0.30, 0.8)], "office", "pan-right")],
    42: [R(42, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("coral", 0.70, 0.66, 1.0), P("fish", 0.86, 0.34, 0.7)], "underwater", "pan-left")],
    44: [R(44, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("submarine", 0.70, 0.28, 0.9), P("dolphin", 0.86, 0.48, 0.8)], "underwater", "pan-right")],
    46: [R(46, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("chartdown", 0.70, 0.30, 1.0), P("globe", 0.86, 0.30, 0.8)], "plain", "pull-out")],
    50: [R(50, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.50)], [P("tree", 0.80, 0.66, 1.0), P("elephant", 0.62, 0.66, 0.8)], "farm", "pan-left")],
    53: [R(53, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("plastic", 0.66, 0.40, 0.9), P("dome", 0.84, 0.66, 0.8)], "underwater", "pan-right")],
    58: [R(58, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("submarine", 0.70, 0.30, 0.9), P("camera", 0.86, 0.50, 0.7)], "underwater", "pan-left")],
    62: [R(62, camera="push-in"),
         B([C("P", 0.40, "type", 1)], [P("gauge", 0.68, 0.32, 1.0), P("battery", 0.86, 0.40, 0.8)], "factory", "pan-right")],
    63: [R(63, camera="push-in"), R(64, camera="pull-out")],
    69: [R(69, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.50)], [P("tree", 0.80, 0.66, 1.0), P("leaf", 0.62, 0.30, 0.8)], "farm", "pan-right"),
         B([C("P", 0.40, "happy", 1)], [P("sun", 0.84, 0.22, 0.9), P("bird", 0.66, 0.26, 0.7)], "sunset", "pull-out")],
    70: [R(70, camera="push-in"), R(71, camera="pan-left")],
    72: [B([C("P", 0.40, "stand", 1)], [P("cage", 0.20, 0.66, 0.9), P("clock", 0.08, 0.30, 0.7)], "habitat", "push-in"),
         R(72, camera="pan-right")],
    74: [R(74, camera="push-in"),
         B([C("P", 0.40, "stretch", 1)], [P("tree", 0.80, 0.66, 1.0), P("leaf", 0.62, 0.30, 0.8)], "sky", "pan-right")],
    78: [R(78, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("tree", 0.80, 0.66, 1.0), P("flag", 0.62, 0.40, 0.8)], "plain", "pan-left")],
    82: [B([C("P", 0.30, "point", 1)], [P("curtain", 0.14, 0.40, 1.0), P("clock", 0.04, 0.26, 0.6)], "habitat", "push-in"),
         R(82, camera="pan-right")],
    84: [R(84, camera="push-in"),
         B([C("P", 0.40, "happy", 1)], [P("map", 0.66, 0.28, 1.0), P("dolphin", 0.84, 0.60, 0.8)], "sea", "pan-right")],
}


GROUNDED_KINDS = {"bed", "cage", "chair", "sofa", "family", "dome", "coral", "seaweed", "laptop", "suitcase", "robot", "factory"}


def fit_habitat(entry, bg):
    """In the habitat the wall panel fills the upper left and the round window the middle: small wall props
    go to the free wall right of the window, and furniture is drawn at room size."""
    if bg != "habitat":
        return
    slot = [0.86, 0.94]
    for p in entry["props"]:
        if p["kind"] in ("bed", "cage"):
            p["scale"] = max(p["scale"], 1.6 if p["kind"] == "bed" else 1.3)
        elif p["kind"] not in GROUNDED_KINDS and p["x"] < 0.27 and slot:
            p["x"] = slot.pop(0)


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
        lay_on_furniture(s, s["bg"])
    for i, bl in BEATS.items():
        for b in bl:
            fit_habitat(b, b.get("bg", SHOTS[i]["bg"]))
            lay_on_furniture(b, b.get("bg", SHOTS[i]["bg"]))
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    for i, bl in BEATS.items():
        SHOTS[i]["beats"] = bl
    with open("examples/tab05/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab05/shots.json")
