# Shot plan for tab10 (if Myanmar had electricity 24 hours a day): one entry per script sentence (83, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab10.txt
# (narration out/tab10/narration.wav, 533.0 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# village (a Myanmar village at dusk with stilt houses and sugar palms) and powerplant (a power station with
# a cooling tower, pylons and a substation); props drawn for it: fan, candle, generator, plug (a wall socket),
# pylon, dam, aircon, wifi and meter (an electricity meter).
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab10/shots_spec.py   (writes examples/tab10/shots.json)
import json

N_SENTENCES = 83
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


# ---- P0 (0-3): the power goes out ----
G("0 One hot summer evening you sit down to dinner with your family...", "room",
  [C("P", 0.30, "happy", 1)], [P("lowtable", 0.66, 0.66, 1.6), P("fan", 0.88, 0.66, 0.8)])
G("1 or you are finishing important work at the computer...", "office",
  [C("P", 0.40, "point", 1)], [P("laptop", 0.62, 0.66, 0.9), P("clock", 0.84, 0.30, 0.6)])
G("2 or a student is studying for exams when suddenly, click...", "bedroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("bulb", 0.82, 0.28, 0.7)])
G("3 the ceiling fan slowly stops, the wifi light goes out...", "nightroom",
  [C("P", 0.40, "sad", 1)], [P("fan", 0.64, 0.66, 0.9), P("wifi", 0.86, 0.30, 0.6)])

# ---- P1 (4-8): no more schedules ----
G("4 For anyone who has lived in Myanmar, power-cut schedules are part of life.", "street",
  [C("P", 0.30, "phone", 1)], [P("calendar", 0.64, 0.30, 0.8), P("pole", 0.84, 0.66, 0.8), M("passbike", 0.98, 0.04)])
G("5 Now let's imagine something...", "plain",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.9), P("plug", 0.84, 0.40, 0.6)])
G("6 From tomorrow, there are no power-cut schedules at all.", "classroom",
  [C("P", 0.40, "point", 1)], [P("calendar", 0.62, 0.30, 0.9), P("cross", 0.84, 0.30, 0.6)])
G("7 Not just for a week in the rainy season, but all year round...", "sky",
  [C("P", 0.40, "happy", 1)], [P("calendar", 0.64, 0.30, 0.8), P("sun", 0.86, 0.22, 0.6)])
G("8 365 days, 24 hours a day, power across all of Myanmar.", "powerplant",
  [C("P", 0.30, "point", 1)], [P("pylon", 0.64, 0.66, 1.0), P("clock", 0.86, 0.30, 0.6)])

# ---- P2 (9-12): a fix for everything? ----
G("9 At first, power around the clock seems the answer to every problem we face.", "room",
  [C("P", 0.40, "stretch", 1)], [P("bulb", 0.62, 0.28, 0.9), P("heart", 0.84, 0.30, 0.6)])
G("10 But when we think past the socket on the wall...", "room",
  [C("P", 0.40, "think", 1)], [P("plug", 0.64, 0.40, 1.0), P("lamp", 0.86, 0.66, 0.7)])
G("11 how would the economy, education and daily life change if Myanmar had power all day?", "street",
  [C("P", 0.30, "point", 1)], [P("factory", 0.64, 0.66, 0.8), P("gradcap", 0.86, 0.34, 0.6), M("passcar", 0.98, 0.04)])
G("12 And what would we pay to keep those lights always on?", "night",
  [C("P", 0.40, "sad", 1)], [P("bulb", 0.62, 0.28, 0.8), P("coin", 0.84, 0.36, 0.6)])

# ---- P3 (13-14): stepping in ----
G("13 Today let's look together at a Myanmar where the power never goes off.", "oldtown",
  [C("P", 0.24, "walk", 1, None, 0.42)], [P("pagoda", 0.70, 0.66, 0.8), P("bulb", 0.88, 0.28, 0.6)])
G("14 Because asking what changes with constant power shows what real development needs.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("chartup", 0.86, 0.30, 0.6)])

# ---- P4 (15-17): power that follows the rain ----
G("15 To understand the value of 24-hour power, we need to look at our country's power story.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("map", 0.84, 0.32, 0.6)])
G("16 For decades, Myanmar's power has depended on rain falling on its dams.", "sky",
  [C("P", 0.30, "point", 1)], [P("dam", 0.64, 0.66, 0.9), P("pylon", 0.88, 0.66, 0.6)])
G("17 From March to May the heat rises and everyone wants more power, just when the reservoirs run low.", "sunset",
  [C("P", 0.30, "sad", 1)], [P("thermo", 0.62, 0.40, 0.9), P("chartdown", 0.84, 0.30, 0.6)])

# ---- P5 (18-21): the hidden bill ----
G("18 The costs people quietly pay for blackouts are not small.", "street",
  [C("P", 0.30, "sad", 1)], [P("coin", 0.62, 0.36, 0.8), P("generator", 0.84, 0.66, 0.6)])
G("19 Almost every family buys inverters, batteries, solar panels and generators...", "room",
  [C("P", 0.30, "carry", 1)], [P("battery", 0.60, 0.36, 0.8), P("solar", 0.80, 0.66, 0.8)])
G("20 Teashops, clinics and factories run on expensive diesel generators.", "teashop",
  [C("P", 0.40, "point", 1)], [P("generator", 0.64, 0.66, 1.0), P("teacup", 0.86, 0.50, 0.8)])
G("21 Counted up, each unit of power costs people far more because it is unreliable.", "office",
  [C("P", 0.40, "think", 1)], [P("meter", 0.62, 0.40, 0.9), P("chartup", 0.84, 0.30, 0.6)])

# ---- P6 (22-23): the base of the economy ----
G("22 Stable power is not just a bulb glowing at night.", "night",
  [C("P", 0.40, "stand", 1)], [P("bulb", 0.62, 0.28, 0.9), P("cross", 0.84, 0.30, 0.6)])
G("23 In modern economics, electricity is the base of industry, cold storage and digital services.", "factory",
  [C("P", 0.40, "point", 1)], [P("fridge", 0.64, 0.66, 0.9), P("laptop", 0.86, 0.66, 0.6)])

# ---- P7 (24-25): what we'll look at ----
G("24 So suppose from tomorrow Myanmar has power 24 hours without a cut...", "powerplant",
  [C("P", 0.30, "happy", 1)], [P("pylon", 0.64, 0.66, 1.0), P("bulb", 0.86, 0.28, 0.6)])
G("25 We'll look at productivity, energy choices, rising use and the gap between regions.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("scales", 0.86, 0.40, 0.6)])

# ---- P8 (26-29): factories and hospitals ----
G("26 First: productivity, health and education.", "plain",
  [C("P", 0.40, "point", 1)], [P("factory", 0.62, 0.66, 0.8), P("gradcap", 0.84, 0.34, 0.6)])
G("27 With constant power, garment and food factories could run full shifts.", "factory",
  [C("F", 0.40, "carry", 1)], [P("parcel", 0.62, 0.66, 0.8), P("truck", 0.84, 0.66, 0.7)])
G("28 Without paying for generator fuel, the cost of making goods would fall.", "factory",
  [C("P", 0.40, "happy", 1)], [P("generator", 0.62, 0.66, 0.9), P("chartdown", 0.84, 0.30, 0.6)])
G("29 And hospitals could run operating rooms, oxygen machines and blood banks without fear.", "hospital",
  [C("P", 0.40, "point", 1)], [P("oxygen", 0.64, 0.66, 0.9), P("heart", 0.84, 0.30, 0.6)])

# ---- P9 (30-32): studying ----
G("30 Education would change visibly too.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("bulb", 0.84, 0.28, 0.6)])
G("31 No more sweating through evenings studying by candle or a rechargeable lamp...", "nightroom",
  [C("P", 0.40, "read", 1)], [P("candle", 0.64, 0.66, 1.0), P("book", 0.84, 0.46, 0.6)])
G("32 With wifi that never drops, online courses and distance learning open up.", "room",
  [C("P", 0.40, "phone", 1)], [P("wifi", 0.62, 0.30, 0.9), P("laptop", 0.84, 0.66, 0.7)])

# ---- P10 (33-38): where does the power come from? ----
G("33 But here a very hard engineering and environmental question appears.", "powerplant",
  [C("P", 0.30, "think", 1)], [P("pylon", 0.64, 0.66, 0.9), P("leaf", 0.86, 0.34, 0.6)])
G("34 How do we give more than fifty million people full power around the clock?", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.62, 0.30, 0.9), P("crowd", 0.74, 0.66, 0.6)])
G("35 Coal plants are steady and cheap, but they pollute the air...", "powerplant",
  [C("P", 0.30, "sad", 1)], [P("factory", 0.64, 0.66, 0.9), P("mask", 0.86, 0.36, 0.6)])
G("36 Big dams on great rivers make hydropower, but flood land and move people...", "sky",
  [C("P", 0.30, "point", 1)], [P("dam", 0.64, 0.66, 1.0), P("house", 0.88, 0.66, 0.6)])
G("37 Natural gas is cleaner, but home reserves are shrinking and prices swing.", "office",
  [C("P", 0.40, "think", 1)], [P("flame", 0.62, 0.66, 0.8), P("chartdown", 0.84, 0.30, 0.6)])
G("38 The dry central zone has great promise for solar power.", "farm",
  [C("P", 0.30, "happy", 1)], [P("solar", 0.62, 0.66, 1.0), P("sun", 0.84, 0.22, 0.7)])

# ---- P11 (39-40): not a switch ----
G("39 So 24-hour power is not something you finish by flicking one switch...", "room",
  [C("P", 0.40, "point", 1)], [P("plug", 0.62, 0.40, 0.9), P("cross", 0.84, 0.30, 0.6)])
G("40 it means balancing cost, the environment and the rights of local people.", "hall",
  [C("P", 0.40, "stand", 1)], [P("scales", 0.62, 0.40, 0.9), P("leaf", 0.84, 0.34, 0.6)])

# ---- P12 (41-43): plenty means more use ----
G("41 Second: rising electricity use.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("chartup", 0.86, 0.30, 0.6)])
G("42 Economists have found an interesting principle...", "office",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("chartup", 0.84, 0.30, 0.6)])
G("43 When something becomes plentiful and reliable, people start using much more of it than before.", "street",
  [C("P", 0.30, "think", 1)], [P("bulb", 0.62, 0.28, 0.8), P("chartup", 0.84, 0.30, 0.7), M("passcar", 0.98, 0.04)])

# ---- P13 (44-46): air-conditioners and night shifts ----
G("44 If Myanmar got power around the clock...", "oldtown",
  [C("P", 0.30, "stand", 1)], [P("bulb", 0.64, 0.28, 0.8), P("pagoda", 0.84, 0.66, 0.7)])
G("45 homes that used only hand fans and electric fans would put an air-conditioner in every bedroom...", "bedroom",
  [C("P", 0.40, "happy", 1)], [P("aircon", 0.64, 0.30, 0.9), P("bed", 0.86, 0.66, 1.2)])
G("46 and factories would add night shifts as well as day shifts, so demand would soar.", "factory",
  [C("P", 0.40, "point", 1)], [P("moon", 0.62, 0.22, 0.7), P("chartup", 0.84, 0.30, 0.7)])

# ---- P14 (47-48): resources used up ----
G("47 Without energy-saving habits and good metering...", "room",
  [C("P", 0.40, "sad", 1)], [P("meter", 0.62, 0.40, 0.9), P("aircon", 0.84, 0.30, 0.6)])
G("48 we would burn ever more natural resources to meet that growing demand.", "powerplant",
  [C("P", 0.30, "sad", 1)], [P("flame", 0.64, 0.66, 0.8), P("chartup", 0.84, 0.30, 0.6)])

# ---- P15 (49-51): wiser, or wasteful? ----
G("49 Here a question appears.", "plain",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.9), P("brain", 0.84, 0.30, 0.6)])
G("50 With power all day, would we use energy more wisely...", "room",
  [C("P", 0.40, "point", 1)], [P("meter", 0.62, 0.40, 0.8), P("leaf", 0.84, 0.34, 0.6)])
G("51 or sink into using it without limit until our resources run out?", "night",
  [C("P", 0.40, "sad", 1)], [P("battery", 0.62, 0.36, 0.8), P("chartdown", 0.84, 0.30, 0.6)])

# ---- P16 (52-55): the village ----
G("52 Third: the gap between regions and living standards.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.62, 0.30, 0.9), P("scales", 0.84, 0.40, 0.6)])
G("53 Historically, Myanmar's national grid has centred on Yangon and Mandalay...", "street",
  [C("P", 0.30, "point", 1)], [P("tower", 0.62, 0.66, 0.9), P("pylon", 0.84, 0.66, 0.7), M("passcar", 0.98, 0.04)])
G("54 but many rural areas and remote ethnic states are still far from it.", "village",
  [C("P", 0.30, "sad", 1)], [P("map", 0.62, 0.30, 0.8), P("cross", 0.84, 0.30, 0.6)])
G("55 The solar lamps most villages use light one bulb at night and charge a phone.", "village",
  [C("P", 0.30, "hold", 1)], [P("solar", 0.62, 0.66, 0.9), P("phone", 0.84, 0.40, 0.6)])

# ---- P17 (56-58): city only, or everywhere ----
G("56 If 24-hour power came only to big cities and not the countryside, the gap would grow.", "street",
  [C("P", 0.30, "think", 1)], [P("tower", 0.62, 0.66, 0.9), P("scales", 0.84, 0.40, 0.6)])
G("57 But if full power reached the villages too...", "village",
  [C("P", 0.30, "happy", 1)], [P("pylon", 0.64, 0.66, 1.0), P("bulb", 0.86, 0.28, 0.6)])
G("58 farmers could build cold stores in their own village for tomatoes and vegetables...", "village",
  [C("F", 0.30, "carry", 1)], [P("veg", 0.62, 0.66, 1.2), P("fridge", 0.84, 0.66, 0.9)])

# ---- P18 (59-61): a right, or a luxury ----
G("59 This leads to a basic question.", "plain",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.8), P("scales", 0.84, 0.40, 0.6)])
G("60 Is electricity something only people with money in big cities deserve...", "street",
  [C("P", 0.30, "point", 1)], [P("coin", 0.62, 0.36, 0.8), P("tower", 0.84, 0.66, 0.7)])
G("61 or a basic human need that city and village people should share equally?", "village",
  [C("P", 0.30, "stand", 1), C("F", 0.50, "stand", -1)], [P("scales", 0.72, 0.40, 0.8), P("bulb", 0.88, 0.28, 0.6)])

# ---- P19 (62-63): good management ----
G("62 And 24-hour power is not only about building towers and power stations...", "powerplant",
  [C("P", 0.30, "point", 1)], [P("pylon", 0.64, 0.66, 1.0), P("shovel", 0.86, 0.66, 0.7)])
G("63 it needs open management, fair tariffs and fewer losses on the lines.", "office",
  [C("P", 0.40, "point", 1)], [P("meter", 0.62, 0.40, 0.9), P("scales", 0.84, 0.40, 0.6)])

# ---- P20 (64-67): peace of mind ----
G("64 Don't forget something deeper than economic numbers...", "sunset",
  [C("P", 0.30, "think", 1)], [P("heart", 0.62, 0.30, 0.8), P("chartup", 0.84, 0.30, 0.6)])
G("65 It's the peace of mind every ordinary family would gain.", "room",
  [C("P", 0.30, "happy", 1)], [P("family", 0.64, 0.66, 1.0), P("bulb", 0.86, 0.28, 0.6)])
G("66 A mother who no longer worries the food in the fridge will spoil in a blackout...", "kitchen",
  [C("F", 0.40, "happy", 1)], [P("fridge", 0.64, 0.66, 1.0), P("bowl", 0.86, 0.50, 0.9)])
G("67 Those small daily dignities can't be measured in money.", "room",
  [C("P", 0.40, "stand", 1)], [P("heart", 0.62, 0.30, 0.9), P("coin", 0.84, 0.36, 0.6)])

# ---- P21-22 (68-70): the two sides ----
G("68 Summing up both sides we have looked at...", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.40, 0.9), P("board", 0.86, 0.32, 0.6)])
G("69 On one side, constant power lifts productivity, health care and education.", "factory",
  [C("P", 0.40, "happy", 1)], [P("chartup", 0.62, 0.30, 0.9), P("bulb", 0.84, 0.28, 0.6)])
G("70 On the other, choosing energy that spares nature, controlling demand and closing the city-village gap.", "powerplant",
  [C("P", 0.30, "think", 1)], [P("leaf", 0.62, 0.34, 0.8), P("pylon", 0.84, 0.66, 0.8)])

# ---- P23 (71-74): both ----
G("71 So the answer is both.", "plain",
  [C("P", 0.40, "think", 1)], [P("scales", 0.64, 0.40, 0.9), P("bulb", 0.84, 0.28, 0.6)])
G("72 This thought experiment isn't just saying electricity is good...", "room",
  [C("P", 0.40, "stand", 1)], [P("plug", 0.62, 0.40, 0.9), P("heart", 0.84, 0.30, 0.6)])
G("73 It wants us to think about what Myanmar really needs to develop...", "oldtown",
  [C("P", 0.30, "point", 1)], [P("pagoda", 0.64, 0.66, 0.8), P("chartup", 0.86, 0.30, 0.6)])
G("74 clean energy in harmony with nature, careful use, and power shared fairly.", "farm",
  [C("P", 0.30, "happy", 1)], [P("solar", 0.62, 0.66, 1.0), P("tree", 0.84, 0.66, 0.8)])

# ---- P24 (75-79): back to dinner ----
G("75 Well...", "sunset",
  [C("P", 0.30, "stand", 1)], [P("tree", 0.62, 0.66, 0.8), P("sun", 0.84, 0.20, 0.8)])
G("76 now go back to that summer evening dining room where you sat at the start.", "room",
  [C("P", 0.30, "walk", 1, None, 0.42)], [P("lowtable", 0.70, 0.66, 1.6), P("clock", 0.88, 0.30, 0.6)])
G("77 No sudden blackout this time...", "nightroom",
  [C("P", 0.40, "happy", 1)], [P("bulb", 0.62, 0.28, 0.9), P("fan", 0.84, 0.66, 0.8)])
G("78 the family eats peacefully under the cool breeze of the fan.", "room",
  [C("P", 0.30, "happy", 1), C("F", 0.46, "happy", -1)], [P("lowtable", 0.68, 0.66, 1.6), P("fan", 0.90, 0.66, 0.8)])
G("79 and clear light falls on the book of the student in the next room.", "bedroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.9), P("lamp", 0.84, 0.66, 0.8)])

# ---- P25 (80-82): a question for you ----
G("80 If from tomorrow all of Myanmar had power 24 hours a day...", "oldtown",
  [C("P", 0.30, "think", 1)], [P("bulb", 0.64, 0.28, 0.8), P("pagoda", 0.84, 0.66, 0.7)])
G("81 what would you start doing first in your life...", "room",
  [C("P", 0.40, "point", 1)], [P("laptop", 0.62, 0.66, 0.8), P("book", 0.84, 0.42, 0.6)])
G("82 and that first answer shows what matters most in your life today.", "sunset",
  [C("P", 0.30, "happy", 1)], [P("bulb", 0.62, 0.28, 0.8), P("heart", 0.84, 0.30, 0.6)])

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
    3: [R(3, camera="push-in"),
        B([C("P", 0.40, "think", 1)], [P("candle", 0.64, 0.66, 1.0), P("phone", 0.84, 0.40, 0.6)], "nightroom", "pan-right")],
    4: [R(4, camera="push-in"),
        B([C("P", 0.40, "read", 1)], [P("newspaper", 0.62, 0.40, 0.9), P("clock", 0.84, 0.30, 0.6)], "room", "pan-left")],
    5: [R(5, camera="push-in"), R(6, camera="pan-right")],
    9: [R(9, camera="push-in"),
        B([C("P", 0.30, "happy", 1)], [P("bulb", 0.64, 0.28, 0.8), P("pylon", 0.86, 0.66, 0.7)], "village", "pan-left")],
    14: [R(14, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.44)], [P("factory", 0.66, 0.66, 0.8), P("bulb", 0.86, 0.28, 0.6), M("passcar", 0.98, 0.04)], "street", "pan-right")],
    16: [R(16, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("chartup", 0.62, 0.30, 0.8), P("dam", 0.84, 0.66, 0.7)], "classroom", "pan-left")],
    17: [R(17, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("dam", 0.64, 0.66, 0.9), P("chartdown", 0.86, 0.30, 0.6)], "sky", "pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("candle", 0.64, 0.66, 1.0), P("fan", 0.86, 0.66, 0.7)], "nightroom", "pull-out")],
    21: [R(21, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("coin", 0.62, 0.36, 0.8), P("generator", 0.84, 0.66, 0.7)], "room", "pan-left")],
    23: [R(23, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("laptop", 0.62, 0.66, 0.8), P("wifi", 0.84, 0.30, 0.6)], "office", "pan-right")],
    27: [R(27, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("bowl", 0.62, 0.50, 1.2), P("moon", 0.84, 0.22, 0.6)], "factory", "pan-left")],
    28: [R(28, camera="push-in"),
         B([C("P", 0.30, "carry", 1)], [P("shop", 0.64, 0.66, 0.8), P("coin", 0.86, 0.36, 0.6)], "market", "pan-right")],
    29: [R(29, camera="push-in"),
         B([C("P", 0.40, "hold", 1)], [P("vial", 0.62, 0.40, 0.9), P("fridge", 0.84, 0.66, 0.7)], "hospital", "pan-left")],
    31: [R(31, camera="push-in"),
         B([C("P", 0.40, "happy", 1)], [P("lamp", 0.64, 0.66, 0.9), P("book", 0.84, 0.46, 0.6)], "bedroom", "pan-right")],
    36: [R(36, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("house", 0.64, 0.66, 0.8), P("family", 0.86, 0.66, 1.0)], "village", "pan-left")],
    37: [R(37, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("factory", 0.64, 0.66, 0.8), P("coin", 0.86, 0.36, 0.6)], "powerplant", "pan-right")],
    38: [R(38, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("solar", 0.64, 0.66, 1.0), P("house", 0.86, 0.66, 0.6)], "village", "pan-left")],
    43: [R(43, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("chartup", 0.62, 0.30, 0.9), P("meter", 0.84, 0.40, 0.6)], "office", "pan-right")],
    45: [R(45, camera="push-in"),
         B([C("P", 0.40, "stretch", 1)], [P("aircon", 0.64, 0.30, 0.9), P("sofa", 0.86, 0.66, 0.8)], "room", "pan-left")],
    46: [R(46, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("pylon", 0.64, 0.66, 1.0), P("chartup", 0.86, 0.30, 0.6)], "powerplant", "pan-right")],
    47: [R(47, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.8), P("leaf", 0.84, 0.34, 0.6)], "classroom", "pan-left")],
    48: [R(48, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("dam", 0.64, 0.66, 0.9), P("tree", 0.86, 0.66, 0.7)], "sky", "pan-right")],
    49: [R(49, camera="push-in"), R(50, camera="pan-right")],
    55: [R(55, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("candle", 0.64, 0.66, 1.0), P("book", 0.84, 0.46, 0.6)], "nightroom", "pan-left")],
    56: [R(56, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("house", 0.64, 0.66, 0.8), P("chartdown", 0.86, 0.30, 0.6)], "village", "pan-right")],
    58: [R(58, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("truck", 0.64, 0.66, 0.8), P("veg", 0.86, 0.66, 1.2)], "market", "pan-left"),
         B([C("P", 0.30, "point", 1)], [P("sheaf", 0.62, 0.66, 0.9), P("chartup", 0.84, 0.30, 0.6)], "farm", "pull-out")],
    59: [R(59, camera="push-in"), R(60, camera="pan-right")],
    63: [R(63, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("pylon", 0.64, 0.66, 1.0), P("meter", 0.86, 0.40, 0.6)], "powerplant", "pan-left")],
    66: [R(66, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("family", 0.64, 0.66, 1.0), P("heart", 0.86, 0.30, 0.6)], "room", "pan-right")],
    69: [R(69, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("oxygen", 0.64, 0.66, 0.9), P("heart", 0.84, 0.30, 0.6)], "hospital", "pan-left"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("wifi", 0.84, 0.30, 0.6)], "classroom", "pull-out")],
    70: [R(70, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("aircon", 0.64, 0.30, 0.8), P("chartup", 0.84, 0.30, 0.6)], "room", "pan-right"),
         B([C("P", 0.30, "point", 1)], [P("house", 0.62, 0.66, 0.8), P("scales", 0.84, 0.40, 0.6)], "village", "pull-out")],
    71: [R(71, camera="push-in"), R(72, camera="pan-right")],
    74: [R(74, camera="push-in"),
         B([C("P", 0.30, "happy", 1), C("F", 0.48, "happy", -1)], [P("pylon", 0.70, 0.66, 1.0), P("bulb", 0.88, 0.28, 0.6)], "village", "pan-left")],
    75: [R(75, camera="push-in"), R(76, camera="pan-right")],
    77: [R(77, camera="push-in"), R(78, camera="pan-right")],
}


GROUNDED_KINDS = {"bed", "cage", "chair", "sofa", "family", "dome", "coral", "seaweed", "laptop", "suitcase", "robot", "factory", "rocket", "rover", "spacesuit", "oxygen", "plant", "tree", "flag", "wall", "suitcase", "briefcase", "parcel", "tower", "shop", "crowd", "snowpile", "flame", "mirror", "plastic", "campfire", "tent", "chest", "torch", "solar", "cans", "chimp", "house", "factory", "car", "tv", "pagoda", "candles", "bookshelf", "cart", "bag", "tiger", "radar", "graves", "tank", "siren", "ricepot", "stove", "lowtable", "veg", "sheaf", "tablet", "cake", "fan", "candle", "generator", "pylon", "dam"}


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


# Grid review: food and the dining table read too small at their first sizes.
FOOD_MIN = {"plate": 1.2, "bowl": 1.2, "teacup": 1.2, "lowtable": 1.6, "ricepot": 1.3, "stove": 1.3, "tablet": 1.4, "veg": 1.2, "family": 1.0}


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
        elif p["kind"] in ("tank", "train"):
            p["scale"] = max(p["scale"], 1.0)
        elif p["kind"] in FOOD_MIN:
            p["scale"] = max(p["scale"], FOOD_MIN[p["kind"]])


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
    with open("examples/tab10/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab10/shots.json")
