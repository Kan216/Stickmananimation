# Shot plan for tab06 (living on Mars): one entry per script sentence (88, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab06.txt
# (narration out/tab06/narration.wav, 537.0 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# mars (the red desert under a pink sky, the Earth a blue dot), colony (inside a Mars dome: a curved glass
# wall onto the desert, racks of vegetables under purple grow lights) and space (stars, the Earth rising,
# a station walkway); props drawn for it: rocket, rover, spacesuit, redplanet, oxygen, eggbasket, ticket.
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab06/shots_spec.py   (writes examples/tab05/shots.json)
import json

N_SENTENCES = 88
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


# ---- P0 (0-4): an evening on Mars ----
G("0 Imagine one evening standing before a thick glass window caked with red dust.", "colony",
  [C("P", 0.40, "stand", 1)], [P("clock", 0.86, 0.30, 0.6), P("gauge", 0.60, 0.40, 0.7)])
G("1 Outside, a red-brown desert without a single tree, and a pale pink sky...", "mars",
  [C("P", 0.30, "think", 1)], [P("rover", 0.72, 0.66, 0.9), P("rocket", 0.90, 0.66, 0.7)])
G("2 High in the sky a blue dot twinkles like a tiny star: the Earth where you were born.", "colony",
  [C("P", 0.40, "point", 1)], [P("globe", 0.74, 0.20, 0.5, "ကမ္ဘာမြေကြီး"), P("heart", 0.88, 0.32, 0.6), P("satellite", 0.58, 0.22, 0.5)])
G("3 Behind you in the small domed town, vegetables grow under purple lamps...", "colony",
  [C("P", 0.40, "carry", -1)], [P("plant", 0.56, 0.66, 0.9), P("bulb", 0.86, 0.30, 0.7)])
G("4 Drinking water the plant recycles and always watching the air-pressure gauges: a life on Mars.", "mars",
  [C("P", 0.30, "hold", 1)], [P("cup", 0.46, 0.46, 0.6), P("gauge", 0.66, 0.34, 0.9), P("dome", 0.86, 0.66, 0.8)])

# ---- P1 (5-8): to the Moon and beyond ----
G("5 People first stepped on the Moon in 1969: more than fifty years ago.", "space",
  [C("P", 0.46, "wave", 1)], [P("flag", 0.64, 0.66, 0.9, "၁၉၆၉"), P("moon", 0.80, 0.26, 1.0), P("calendar", 0.92, 0.42, 0.6)])
G("6 Today space agencies and private companies race to return to the Moon and send people to Mars.", "office",
  [C("P", 0.40, "point", 1)], [P("rocket", 0.70, 0.66, 0.8), P("redplanet", 0.88, 0.30, 0.6), P("chartup", 0.56, 0.30, 0.7)])
G("7 Now let's push that future forward a little...", "sky",
  [C("P", 0.40, "think", 1)], [P("hourglass", 0.62, 0.36, 0.8), P("dream", 0.80, 0.30, 0.8), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("8 If people built cities and space colonies on Mars, how would our society change?", "mars",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("dome", 0.70, 0.66, 1.1), P("rocket", 0.90, 0.66, 0.7)])

# ---- P2 (9-12): triumph or old story ----
G("9 At first glance becoming a many-planet species looks like history's greatest triumph.", "hall",
  [C("P", 0.40, "happy", 1)], [P("flag", 0.62, 0.66, 0.9), P("redplanet", 0.80, 0.30, 0.7), P("globe", 0.92, 0.36, 0.5)])
G("10 But thinking past the flames of the rockets...", "space",
  [C("P", 0.50, "think", -1)], [P("rocket", 0.76, 0.40, 0.9), P("bulb", 0.62, 0.26, 0.6)])
G("11 would a Mars colony be a new step that secures humanity's future...", "mars",
  [C("P", 0.30, "point", 1)], [P("dome", 0.62, 0.66, 1.0), P("family", 0.84, 0.66, 0.8)])
G("12 or an old story carrying Earth's inequality and wars into space?", "night",
  [C("P", 0.40, "sad", 1)], [P("scales", 0.66, 0.36, 0.9), P("flame", 0.84, 0.66, 0.7)])

# ---- P3 (13-14): the journey ----
G("13 Today let's travel into space together.", "space",
  [C("P", 0.46, "wave", 1)], [P("rocket", 0.74, 0.40, 1.0), P("satellite", 0.90, 0.32, 0.6)])
G("14 Because asking what society we'd build on Mars is really asking what kind of people we are on Earth.", "street",
  [C("P", 0.30, "think", 1)], [P("mirror", 0.56, 0.62, 0.9), P("globe", 0.74, 0.30, 0.7), M("passwalker", 0.98, 0.70, 0.82, 0.6)])

# ---- P4 (15-18): the hard facts ----
G("15 Before colonies, we must understand the real physics and environment of living on Mars.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.58, 0.48, 0.8), P("redplanet", 0.76, 0.30, 0.7)])
G("16 Mars is about 225 million km away; even at closest approach a ship takes six to nine months.", "space",
  [C("P", 0.40, "point", 1)], [P("rocket", 0.62, 0.40, 0.7), P("calendar", 0.74, 0.30, 0.7, "ခြောက်လ"), P("map", 0.88, 0.44, 0.6)])
G("17 A Mars day is 24 hours 40 minutes, close to Earth's, but gravity is only 38 percent.", "mars",
  [C("P", 0.30, "stretch", 1)], [P("clock", 0.56, 0.30, 0.8), P("chartdown", 0.76, 0.30, 0.8, "သုံးဆယ့်ရှစ်"), P("sun", 0.90, 0.18, 0.7)])
G("18 Average temperature is about minus sixty, the air is thin and 95 percent carbon dioxide.", "mars",
  [C("P", 0.30, "sad", 1)], [P("thermo", 0.56, 0.34, 1.0), P("snowpile", 0.80, 0.66, 0.8)])

# ---- P5 (19-21): radiation and domes ----
G("19 Worse, Mars has no strong magnetic field, so solar and cosmic radiation falls straight on the surface.", "space",
  [C("P", 0.46, "sad", 1)], [P("sun", 0.80, 0.26, 1.1), P("redplanet", 0.66, 0.40, 0.6)])
G("20 Settlers could not take one step outside without a spacesuit...", "colony",
  [C("P", 0.40, "point", 1)], [P("spacesuit", 0.58, 0.66, 0.9), P("closed", 0.86, 0.30, 0.6)])
G("21 and would crowd into radiation-shielded domes or underground lava tubes.", "mars",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("dome", 0.68, 0.66, 1.0), P("crowd", 0.84, 0.66, 0.7)])

# ---- P6 (22-24): the law ----
G("22 Legally, space is still a territory with incomplete rules.", "office",
  [C("P", 0.40, "think", 1)], [P("scales", 0.66, 0.34, 0.9), P("book", 0.84, 0.46, 0.7)])
G("23 Under the 1967 Outer Space Treaty, signed by over a hundred nations, no country may claim the Moon or Mars.", "hall",
  [C("P", 0.40, "read", 1)], [P("book", 0.58, 0.48, 0.8, "၁၉၆၇"), P("globe", 0.76, 0.30, 0.8), P("flag", 0.90, 0.66, 0.7)])
G("24 But it was written in the Cold War, without thinking of permanent cities and mining camps.", "night",
  [C("P", 0.40, "stand", 1)], [P("radio", 0.62, 0.50, 0.8), P("calendar", 0.82, 0.30, 0.7)])

# ---- P7 (25-26): the real battles ----
G("25 So once engineering beats radiation and rocket problems...", "factory",
  [C("P", 0.40, "carry", 1)], [P("rocket", 0.70, 0.66, 0.8), P("robot", 0.88, 0.66, 0.7)])
G("26 the real battles on Mars will be about identity, justice and power.", "hall",
  [C("P", 0.40, "point", 1)], [P("scales", 0.62, 0.34, 0.9), P("flag", 0.80, 0.66, 0.8)])

# ---- P8 (27-31): a lifeboat for humanity ----
G("27 The first thing to weigh is humanity's expansion and science.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("rocket", 0.86, 0.66, 0.6)])
G("28 In Earth's history, asteroid strikes and huge eruptions caused mass extinctions again and again...", "sunset",
  [C("P", 0.30, "sad", 1)], [P("flame", 0.66, 0.66, 0.9, "မီးတောင်"), P("chartdown", 0.86, 0.30, 0.7)])
G("29 and today there are human-made dangers like nuclear war or a severe pandemic.", "hospital",
  [C("P", 0.40, "think", 1)], [P("virus", 0.62, 0.32, 0.9), P("mask", 0.82, 0.36, 0.7)])
G("30 As Sagan and Hawking warned, living on one planet is like keeping all your eggs in one basket.", "kitchen",
  [C("P", 0.40, "hold", 1)], [P("eggbasket", 0.62, 0.52, 1.0, "ကြက်ဥ"), P("globe", 0.82, 0.30, 0.7), P("chicken", 0.86, 0.66, 0.7)])
G("31 A self-sufficient colony on Mars could be a lifeboat for humanity's survival.", "space",
  [C("P", 0.46, "happy", 1)], [P("rocket", 0.70, 0.40, 0.9), P("redplanet", 0.66, 0.20, 0.6), P("family", 0.88, 0.66, 0.6)])

# ---- P9 (32-33): spin-offs for Earth ----
G("32 At the same time, surviving on a harsh planet would push science and technology forward unbelievably...", "factory",
  [C("P", 0.40, "type", 1)], [P("laptop", 0.60, 0.66, 0.8), P("chartup", 0.80, 0.30, 0.8)])
G("33 Water recycling, radiation-proof crops and energy storage made for Mars could save lives in Earth's droughts and disasters.", "farm",
  [C("P", 0.30, "carry", 1)], [P("plant", 0.52, 0.66, 0.9), P("battery", 0.70, 0.34, 0.8), P("cup", 0.86, 0.40, 0.6)])

# ---- P10 (34-38): children of the domes ----
G("34 But think two generations ahead.", "colony",
  [C("P", 0.40, "think", 1)], [P("hourglass", 0.86, 0.30, 0.7), P("family", 0.62, 0.66, 0.7)])
G("35 Consider the children born and raised under Mars's glass domes...", "mars",
  [C("P", 0.30, "point", 1), C("F", 0.48, "happy", -1)], [P("dome", 0.74, 0.66, 1.0), P("gradcap", 0.90, 0.30, 0.6)])
G("36 They have never smelled rain on soil, never run under an open blue sky.", "sky",
  [C("P", 0.40, "sad", 1)], [P("leaf", 0.62, 0.34, 0.8), P("tree", 0.84, 0.66, 0.9), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("37 Raised in lower gravity, their bones and muscles might not cope on Earth.", "hospital",
  [C("P", 0.40, "stand", 1)], [P("heart", 0.62, 0.32, 0.8), P("chartdown", 0.82, 0.30, 0.8)])
G("38 Radio takes four to twenty-four minutes each way, so you can't even phone Earth live.", "colony",
  [C("P", 0.40, "phone", 1)], [P("nosignal", 0.58, 0.30, 0.8), P("clock", 0.86, 0.30, 0.7), P("satellite", 0.74, 0.18, 0.5)])

# ---- P11 (39-41): Earthlings or Martians ----
G("39 Here a strange question appears.", "classroom",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.26, 0.9), P("board", 0.80, 0.32, 0.8)])
G("40 Are people born on Mars Earthlings...", "space",
  [C("P", 0.46, "point", -1)], [P("globe", 0.62, 0.30, 0.8, "ကမ္ဘာသားတွေ"), P("satellite", 0.80, 0.38, 0.6)])
G("41 or Martians with their own culture, spirit and identity?", "mars",
  [C("P", 0.30, "happy", 1)], [P("flag", 0.56, 0.66, 0.9), P("redplanet", 0.78, 0.30, 0.6, "အင်္ဂါသားတွေ"), P("dome", 0.90, 0.66, 0.6)])

# ---- P12 (42-46): who can pay ----
G("42 The second thing to examine is global inequality.", "street",
  [C("P", 0.30, "think", 1)], [P("scales", 0.56, 0.34, 0.9), P("shop", 0.80, 0.66, 0.8), M("passcar", 0.98, 0.04)])
G("43 Sending one kilogram to orbit still costs thousands of dollars...", "factory",
  [C("P", 0.40, "carry", 1)], [P("parcel", 0.60, 0.66, 0.8), P("coin", 0.80, 0.34, 0.8)])
G("44 and a city on Mars would need many trillions.", "office",
  [C("P", 0.40, "sad", 1)], [P("chartup", 0.62, 0.30, 0.9), P("coin", 0.80, 0.40, 1.0), P("dome", 0.90, 0.66, 0.6)])
G("45 Who could afford such an investment?", "office",
  [C("P", 0.40, "think", 1)], [P("briefcase", 0.62, 0.66, 0.8), P("coin", 0.80, 0.34, 0.7)])
G("46 Rich powerful nations and billionaire corporations.", "night",
  [C("P", 0.30, "point", 1)], [P("tower", 0.62, 0.66, 0.9), P("coin", 0.82, 0.30, 0.8)])

# ---- P13 (47-49): only the rich leave ----
G("47 So a worrying future appears...", "sunset",
  [C("P", 0.40, "sad", 1)], [P("rocket", 0.70, 0.66, 0.8), P("chartdown", 0.86, 0.30, 0.7)])
G("48 While billions stay behind amid climate breakdown, heat and poverty on Earth...", "farm",
  [C("P", 0.30, "sad", 1)], [P("sun", 0.80, 0.22, 1.0), P("thermo", 0.56, 0.34, 0.8), P("crowd", 0.84, 0.66, 0.7)])
G("49 would only a rich few ride modern spaceships to the new planet?", "space",
  [C("P", 0.46, "stand", -1)], [P("rocket", 0.70, 0.40, 1.0), P("briefcase", 0.62, 0.66, 0.6), P("coin", 0.86, 0.36, 0.6)])

# ---- P14 (50-54): owning the air ----
G("50 More frightening is the social system inside a Mars colony.", "colony",
  [C("P", 0.40, "sad", 1)], [P("cage", 0.60, 0.66, 0.9), P("closed", 0.86, 0.30, 0.6)])
G("51 On Earth you breathe oxygen for free.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.70, 0.66, 1.0), P("leaf", 0.56, 0.30, 0.7), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("52 On Mars someone, a company or an authority, would own the air, the water and the domed homes...", "colony",
  [C("P", 0.40, "point", 1)], [P("oxygen", 0.60, 0.66, 0.9), P("tag", 0.86, 0.30, 0.7)])
G("53 If a private company controlled the oxygen machine...", "factory",
  [C("P", 0.40, "think", 1)], [P("oxygen", 0.62, 0.66, 1.0), P("briefcase", 0.80, 0.66, 0.7)])
G("54 then being fired or protesting could threaten not only a worker's pay but the right to breathe.", "colony",
  [C("P", 0.40, "sad", 1)], [P("mask", 0.60, 0.40, 0.8), P("chain", 0.86, 0.32, 0.7), P("oxygen", 0.72, 0.66, 0.6)])

# ---- P15 (55-57): whose future ----
G("55 Here a question appears.", "classroom",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.26, 0.9), P("redplanet", 0.80, 0.32, 0.6)])
G("56 Is a space colony truly the future of all humanity...", "space",
  [C("P", 0.46, "point", 1)], [P("globe", 0.66, 0.30, 0.8), P("family", 0.86, 0.66, 0.7)])
G("57 or a future made only for the rich, stretching inequality into space?", "night",
  [C("P", 0.30, "sad", 1)], [P("scales", 0.56, 0.34, 0.9), P("rocket", 0.80, 0.66, 0.7), P("coin", 0.92, 0.30, 0.6)])

# ---- P16 (58-60): fighting over resources ----
G("58 The third thing to look at is space war and political conflict.", "office",
  [C("P", 0.40, "point", 1)], [P("map", 0.66, 0.30, 0.9), P("flag", 0.86, 0.66, 0.7)])
G("59 Once people settle on Mars, arguments over who owns key resources will start at once.", "mars",
  [C("P", 0.30, "point", 1), C("F", 0.70, "point", -1)], [P("flag", 0.50, 0.66, 0.8), P("gauge", 0.88, 0.30, 0.6)])
G("60 Ice-filled valleys, sunny highlands and rare metals in the asteroid belt would be new rivalries between powers.", "mars",
  [C("P", 0.30, "think", 1)], [P("snowpile", 0.56, 0.66, 0.8), P("sun", 0.86, 0.22, 0.8), P("coin", 0.70, 0.34, 0.7)])

# ---- P17 (61-63): colonial history repeats ----
G("61 History shows what wars and exploitation came when European powers carved up other continents...", "classroom",
  [C("P", 0.40, "read", 1)], [P("map", 0.66, 0.30, 1.0), P("book", 0.84, 0.48, 0.7)])
G("62 Without a fair international system, flags planted on the red planet could become hostile borders...", "mars",
  [C("P", 0.30, "stand", 1)], [P("flag", 0.52, 0.66, 0.9), P("wall", 0.72, 0.66, 0.8), P("flag", 0.90, 0.66, 0.7)])
G("63 even space wars targeting supply ships and communication satellites.", "space",
  [C("P", 0.46, "sad", 1)], [P("satellite", 0.66, 0.30, 0.8), P("flame", 0.84, 0.40, 0.6), P("rocket", 0.76, 0.56, 0.5)])

# ---- P18 (64-68): independence and escape ----
G("64 Think also of a deeper historical pattern...", "hall",
  [C("P", 0.40, "think", 1)], [P("book", 0.62, 0.48, 0.8), P("hourglass", 0.82, 0.34, 0.7)])
G("65 When Mars-born generations tire of paying taxes and obeying governments hundreds of millions of km away...", "colony",
  [C("P", 0.40, "sad", 1), C("F", 0.58, "sad", -1)], [P("coin", 0.86, 0.30, 0.7), P("chain", 0.74, 0.36, 0.6)])
G("66 couldn't interplanetary independence revolutions happen?", "mars",
  [C("P", 0.30, "wave", 1), C("F", 0.46, "wave", 1)], [P("flag", 0.66, 0.66, 1.0), P("crowd", 0.86, 0.66, 0.6)])
G("67 And if Earth's leaders fail to repair the damaged planet because 'we have a Mars plan B'...", "street",
  [C("P", 0.30, "point", 1)], [P("plastic", 0.56, 0.66, 0.8), P("flame", 0.74, 0.66, 0.7), P("rocket", 0.90, 0.66, 0.6), M("passcar", 0.98, 0.04)])
G("68 is space a real future, or an irresponsible escape hatch?", "sunset",
  [C("P", 0.40, "think", 1)], [P("rocket", 0.66, 0.66, 0.8), P("scales", 0.84, 0.34, 0.7)])

# ---- P19 (69-72): the blue marble ----
G("69 But almost every astronaut who has gone to space tells of one experience...", "space",
  [C("P", 0.46, "stand", 1)], [P("spacesuit", 0.66, 0.66, 0.9), P("satellite", 0.84, 0.34, 0.6)])
G("70 Looking back at our Earth from the dark void of space...", "space",
  [C("P", 0.50, "point", -1)], [P("rocket", 0.80, 0.40, 0.7), P("moon", 0.66, 0.24, 0.6)])
G("71 they see no borders, only a living blue jewel with a thin atmosphere.", "sky",
  [C("P", 0.40, "happy", 1)], [P("globe", 0.64, 0.30, 1.1), P("heart", 0.82, 0.30, 0.7), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("72 Living on dry silent Mars could teach how irreplaceable Earth's free air, rain, forests and birdsong are.", "mars",
  [C("P", 0.30, "sad", 1)], [P("tree", 0.60, 0.66, 0.8), P("bird", 0.76, 0.32, 0.7), P("leaf", 0.88, 0.40, 0.6)])

# ---- P20-21 (73-74): the two sides ----
G("73 On one side, colonies could protect humanity from extinction, advance science and carry our curiosity to the stars.", "space",
  [C("P", 0.46, "happy", 1)], [P("rocket", 0.70, 0.40, 0.9), P("chartup", 0.86, 0.30, 0.7)])
G("74 On the other, deeper inequality, wars over power and resources, and controlled rights.", "night",
  [C("P", 0.40, "sad", 1)], [P("scales", 0.62, 0.34, 0.9), P("chain", 0.84, 0.32, 0.7)])

# ---- P22 (75-79): values in the rockets ----
G("75 So the answer is both.", "plain",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.34, 1.0), P("redplanet", 0.84, 0.30, 0.6)])
G("76 This isn't saying space exploration is bad...", "classroom",
  [C("P", 0.40, "wave", 1)], [P("rocket", 0.66, 0.66, 0.8), P("book", 0.84, 0.48, 0.7)])
G("77 What matters is less how we launch rockets to Mars...", "factory",
  [C("P", 0.40, "point", 1)], [P("rocket", 0.66, 0.66, 0.9), P("gauge", 0.86, 0.30, 0.6)])
G("78 than which values, laws and compassion we carry inside them.", "colony",
  [C("P", 0.40, "carry", 1)], [P("heart", 0.60, 0.34, 0.9), P("book", 0.86, 0.36, 0.6)])
G("79 Changing planets without changing within, we'd repeat old mistakes on a new world.", "mars",
  [C("P", 0.30, "think", 1)], [P("mirror", 0.56, 0.62, 0.8), P("dome", 0.80, 0.66, 0.9)])

# ---- P23 (80-83): back to the window ----
G("80 Well...", "colony",
  [C("P", 0.40, "stand", 1)], [P("gauge", 0.60, 0.40, 0.7), P("clock", 0.86, 0.30, 0.6)])
G("81 Let's go back to the domed town's window where you stood at the start.", "colony",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("plant", 0.56, 0.66, 0.8), P("bulb", 0.86, 0.30, 0.6)])
G("82 Outside, the red-brown desert...", "mars",
  [C("P", 0.30, "stand", 1)], [P("rover", 0.66, 0.66, 0.8), P("rocket", 0.88, 0.66, 0.6)])
G("83 Picture again the moment you gaze at our Earth twinkling like a star in the pink evening sky.", "colony",
  [C("P", 0.40, "point", 1)], [P("heart", 0.86, 0.32, 0.6), P("globe", 0.74, 0.20, 0.5)])

# ---- P24 (84-87): the ticket ----
G("84 While you still breathe Earth's gentle breeze, ask yourself one question...", "sky",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.70, 0.66, 1.0), P("leaf", 0.56, 0.32, 0.7), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("85 If tomorrow morning a ticket to live on Mars landed in your hand...", "bedroom",
  [C("P", 0.40, "hold", 1)], [P("ticket", 0.58, 0.44, 0.8, "လက်မှတ်"), P("suitcase", 0.82, 0.66, 0.8), P("clock", 0.86, 0.28, 0.6)])
G("86 would you leave rain and forests to build a new planet, or stay to protect this Earth?", "farm",
  [C("P", 0.40, "think", 1)], [P("rocket", 0.74, 0.66, 0.8), P("tree", 0.22, 0.66, 0.8), P("globe", 0.56, 0.30, 0.6)])
G("87 And your answer will tell what you value most in life.", "sunset",
  [C("P", 0.40, "happy", 1)], [P("heart", 0.62, 0.32, 0.9), P("globe", 0.80, 0.30, 0.7)])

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
    3: [R(3, camera="pan-left"),
        B([C("P", 0.40, "hold", 1)], [P("plant", 0.58, 0.66, 0.9), P("cup", 0.86, 0.34, 0.6)], "colony", "push-in")],
    4: [R(4, camera="push-in"),
        B([C("P", 0.40, "point", 1)], [P("gauge", 0.62, 0.34, 1.1), P("oxygen", 0.84, 0.66, 0.7)], "colony", "pull-out")],
    5: [R(5, camera="push-in"),
        B([C("P", 0.40, "point", 1)], [P("calendar", 0.62, 0.30, 0.9, "ငါးဆယ်"), P("moon", 0.84, 0.30, 0.7)], "classroom", "pan-right")],
    6: [R(6, camera="push-in"),
        B([C("P", 0.40, "wave", 1)], [P("rocket", 0.70, 0.40, 1.0), P("redplanet", 0.88, 0.22, 0.6)], "space", "pan-left")],
    7: [R(7, camera="push-in"), R(8, camera="pan-right")],
    11: [R(11, camera="push-in"),
         B([C("P", 0.40, "happy", 1)], [P("family", 0.62, 0.66, 0.8), P("plant", 0.84, 0.66, 0.7)], "colony", "pan-left")],
    14: [R(14, camera="pan-right"),
         B([C("P", 0.40, "think", -1)], [P("redplanet", 0.20, 0.30, 0.7), P("globe", 0.66, 0.30, 0.8)], "space", "push-in"),
         B([C("P", 0.40, "point", 1)], [P("mirror", 0.62, 0.62, 0.9), P("family", 0.84, 0.66, 0.7)], "room", "pull-out")],
    16: [R(16, camera="pan-right"),
         B([C("P", 0.40, "stand", 1)], [P("calendar", 0.62, 0.30, 0.9, "ကိုးလ"), P("rocket", 0.84, 0.66, 0.6)], "office", "push-in")],
    17: [R(17, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("chartdown", 0.60, 0.30, 0.9, "ဆွဲငင်အား"), P("rover", 0.82, 0.66, 0.7)], "mars", "pan-left")],
    18: [R(18, camera="push-in"),
         B([C("P", 0.40, "stand", 1)], [P("mask", 0.62, 0.36, 0.9, "ကာဗွန်ဒိုင်အောက်ဆိုက်"), P("oxygen", 0.84, 0.66, 0.7)], "colony", "pan-right")],
    19: [R(19, camera="pan-left"),
         B([C("P", 0.30, "sad", 1)], [P("sun", 0.84, 0.20, 1.0), P("rover", 0.66, 0.66, 0.7)], "mars", "push-in"),
         B([C("P", 0.40, "point", 1)], [P("dome", 0.66, 0.66, 1.0), P("gauge", 0.88, 0.30, 0.6)], "mars", "pull-out")],
    23: [R(23, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("moon", 0.62, 0.26, 0.8), P("chain", 0.80, 0.34, 0.7), P("redplanet", 0.90, 0.20, 0.5)], "space", "pan-right")],
    24: [R(24, camera="push-in"),
         B([C("P", 0.30, "think", 1)], [P("tower", 0.60, 0.66, 0.8), P("shovel", 0.80, 0.66, 0.8)], "mars", "pan-left")],
    28: [R(28, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("tiger", 0.62, 0.66, 0.7), P("cross", 0.82, 0.34, 0.6)], "plain", "pan-right")],
    30: [B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.48, 0.8), P("brain", 0.80, 0.30, 0.8)], "classroom", "push-in"),
         R(30, camera="pan-left"),
         B([C("P", 0.46, "point", 1)], [P("globe", 0.66, 0.30, 0.9), P("chartdown", 0.84, 0.36, 0.6)], "space", "pull-out")],
    31: [R(31, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.46)], [P("dome", 0.70, 0.66, 1.0), P("family", 0.88, 0.66, 0.6)], "mars", "pan-right")],
    33: [R(33, camera="pan-left"),
         B([C("P", 0.40, "point", 1)], [P("plant", 0.58, 0.66, 0.9), P("bulb", 0.86, 0.30, 0.7)], "colony", "push-in"),
         B([C("P", 0.40, "happy", 1)], [P("cup", 0.58, 0.44, 0.8), P("family", 0.82, 0.66, 0.7)], "sky", "pull-out")],
    34: [R(34, camera="push-in"), R(35, camera="pan-right")],
    37: [R(37, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("chartdown", 0.60, 0.30, 0.8, "အရိုး"), P("globe", 0.82, 0.30, 0.6)], "sky", "pan-left")],
    38: [R(38, camera="push-in"),
         B([C("P", 0.46, "phone", 1)], [P("satellite", 0.66, 0.30, 0.8), P("clock", 0.84, 0.34, 0.6, "မိနစ်")], "space", "pan-right")],
    48: [R(48, camera="pan-left"),
         B([C("P", 0.30, "sad", 1)], [P("crowd", 0.62, 0.66, 0.7), P("chartdown", 0.86, 0.30, 0.6)], "street", "push-in")],
    49: [R(49, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("rocket", 0.66, 0.66, 0.8), P("crowd", 0.86, 0.66, 0.6)], "sunset", "pull-out")],
    52: [R(52, camera="push-in"),
         B([C("P", 0.40, "hold", 1)], [P("cup", 0.58, 0.44, 0.7), P("tag", 0.80, 0.34, 0.7), P("dome", 0.90, 0.66, 0.6)], "mars", "pan-right")],
    54: [R(54, camera="push-in"),
         B([C("P", 0.40, "wave", 1), C("F", 0.58, "wave", 1)], [P("closed", 0.86, 0.30, 0.6), P("oxygen", 0.74, 0.66, 0.6)], "factory", "pan-left")],
    55: [R(55, camera="push-in"), R(56, camera="pan-right")],
    59: [R(59, camera="push-in"),
         B([C("P", 0.30, "think", 1)], [P("snowpile", 0.62, 0.66, 0.8), P("coin", 0.80, 0.32, 0.7)], "mars", "pan-left")],
    60: [R(60, camera="pan-right"),
         B([C("P", 0.40, "point", 1)], [P("coin", 0.62, 0.34, 0.9), P("rocket", 0.80, 0.40, 0.6)], "space", "push-in")],
    61: [R(61, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("ship", 0.66, 0.66, 0.8), P("chain", 0.86, 0.32, 0.6)], "sunset", "pan-left")],
    62: [R(62, camera="push-in"),
         B([C("P", 0.30, "point", 1), C("F", 0.74, "point", -1)], [P("flag", 0.52, 0.66, 0.8), P("wall", 0.62, 0.66, 0.6)], "mars", "pan-right")],
    65: [R(65, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("coin", 0.62, 0.34, 0.8), P("globe", 0.82, 0.30, 0.6)], "office", "pan-left")],
    66: [R(66, camera="push-in"), R(67, camera="pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("plastic", 0.58, 0.66, 0.8), P("redplanet", 0.84, 0.30, 0.6)], "street", "pull-out")],
    69: [R(69, camera="pan-left"),
         B([C("P", 0.40, "point", 1)], [P("rocket", 0.66, 0.40, 0.8), P("globe", 0.84, 0.30, 0.6)], "space", "push-in")],
    70: [R(70, camera="push-in"),
         B([C("P", 0.50, "stand", -1)], [P("satellite", 0.74, 0.30, 0.7), P("heart", 0.62, 0.26, 0.6)], "space", "pull-out")],
    72: [R(72, camera="push-in"),
         B([C("P", 0.40, "happy", 1)], [P("tree", 0.66, 0.66, 1.0), P("bird", 0.80, 0.30, 0.7), M("passpigeon", 0.95, 0.10, 0.20, 0.6)], "sky", "pan-right")],
    73: [R(73, camera="push-in"),
         B([C("P", 0.40, "happy", 1)], [P("family", 0.62, 0.66, 0.8), P("dome", 0.84, 0.66, 0.8)], "mars", "pan-left"),
         B([C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("chartup", 0.86, 0.30, 0.6)], "classroom", "pan-right"),
         B([C("P", 0.40, "wave", 1)], [P("redplanet", 0.66, 0.26, 0.7), P("satellite", 0.84, 0.34, 0.6)], "space", "pull-out")],
    74: [R(74, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("coin", 0.56, 0.34, 0.8), P("crowd", 0.82, 0.66, 0.6)], "street", "pan-left"),
         B([C("P", 0.30, "point", 1), C("F", 0.70, "point", -1)], [P("flag", 0.50, 0.66, 0.8), P("oxygen", 0.88, 0.66, 0.6)], "mars", "pan-right")],
    75: [R(75, camera="push-in"), R(76, camera="pan-right")],
    80: [R(80, camera="push-in"), R(81, camera="pan-right")],
    82: [R(82, camera="pan-left"), R(83, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("globe", 0.74, 0.20, 0.5), P("heart", 0.88, 0.30, 0.6)], "colony", "pull-out")],
}


GROUNDED_KINDS = {"bed", "cage", "chair", "sofa", "family", "dome", "coral", "seaweed", "laptop", "suitcase", "robot", "factory", "rocket", "rover", "spacesuit", "oxygen", "plant", "tree", "flag", "wall", "suitcase", "briefcase", "parcel", "tower", "shop", "crowd", "snowpile", "flame", "mirror", "plastic"}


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
    stand clear of the caption band, and planted flags are big enough to read."""
    for p in entry["props"]:
        if p["kind"] == "crowd":
            p["x"] = min(p["x"], 0.76)
        elif p["kind"] == "dome" and bg == "mars":
            p["scale"] = max(p["scale"], 1.1)
        elif p["kind"] == "flag":
            p["scale"] = max(p["scale"], 1.2)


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
    with open("examples/tab06/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab06/shots.json")
