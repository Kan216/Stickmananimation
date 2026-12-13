# Shot plan for tab02 (distance and the world): one entry per script sentence (88, in order).
# Sentences come from scripts/queue/tab02.txt (narration out/tab02/narration.wav, 508.2 s), split like
# align_sentences.py. Each entry is one scene: a setting (`bg`), the figure acting on it (`characters`),
# and props that match the sentence (`props`). The meaning field is an English reading for review.
#
# Cast: P = the viewer (yellow hoodie); F = a second person (green dress) in some scenes.
# Run from the repo root:  python3 examples/tab02/shots_spec.py   (writes examples/tab02/shots.json)
import json

N_SENTENCES = 88
CAMS = ["push-in", "static", "pan-right", "pull-out", "pan-left"]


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


SHOTS = []


def G(meaning, bg, characters, props=()):
    SHOTS.append({"meaning": meaning, "bg": bg, "characters": list(characters),
                  "props": list(props), "flash": False})


# 0-5: the bedroom doorway, then the cut to an imagined city and the figure's first step out of the room.
G("0 You take one step out of your bedroom doorway.", "room",
  [C("P", 0.30, "walk", 1, 0.74, 0.60)], [P("plant", 0.88, 0.66, 0.9), P("lamp", 0.20, 0.66, 0.9), P("calendar", 0.22, 0.34, 1.0)])
G("1 In a moment you are on a street in Tokyo with cherry blossoms.", "sky",
  [C("P", 0.40, "wide", 1)], [P("tree", 0.14, 0.66, 1.0), P("tree", 0.86, 0.66, 1.0), P("pagoda", 0.66, 0.66, 0.7)])
G("2 Or in the blink of an eye, you stand under the Eiffel Tower in Paris.", "street",
  [C("P", 0.40, "glance", 1)], [P("tower", 0.80, 0.66, 1.0), dict(P("passcar", 0.02, 0.86, 1.0), tx=0.94)])
G("3 New York's Times Square lights surround you right away.", "night",
  [C("P", 0.40, "point", 1)], [P("board", 0.76, 0.44, 1.0), dict(P("passcar", 0.98, 0.86, 1.0), tx=0.30)])
G("4 No plane ticket, no airport queue, no visa application.", "room",
  [C("P", 0.40, "wave", 1, 0.74)], [P("airplane", 0.72, 0.26, 1.0), P("suitcase", 0.22, 0.66, 0.9)])
G("5 Just a single click of a finger.", "street",
  [C("P", 0.40, "point", 1)], [P("bulb", 0.20, 0.30, 1.0)])

# 6-13: the wish to be anywhere; the whole world's people and the future they could share.
G("6 Or a wish in your mind takes you to any place on Earth.", "room",
  [C("P", 0.40, "think", 1, 0.74)], [P("brain", 0.74, 0.34, 1.1), P("globe", 0.22, 0.40, 0.9)])
G("7 Not only the rich, with their private jets.", "street",
  [C("P", 0.40, "stand", 1)], [P("airplane", 0.78, 0.28, 0.9), P("car", 0.20, 0.86, 1.0)])
G("8 All eight billion people on Earth, anytime, anywhere, at a distance that means nothing.", "sky",
  [C("P", 0.36, "stand", 1), C("F", 0.70, "stand", -1)], [P("globe", 0.82, 0.40, 1.2), P("tree", 0.20, 0.66, 1.0)])
G("9 Looking at it this way, this is the boundless freedom people have always imagined.", "sunset",
  [C("P", 0.40, "happy", 1)], [P("globe", 0.74, 0.40, 1.1), P("bird", 0.40, 0.30, 0.9)])
G("10 But take a pause, and look again at a world where distance is gone for all eight billion.", "street",
  [C("P", 0.40, "think", 1)], [P("family", 0.30, 0.66, 1.0), P("phone", 0.70, 0.52, 0.9)])
G("11 If everyone could reach any corner of the world at once, that would change everything.", "sunset",
  [C("P", 0.40, "happy", 1)], [P("airplane", 0.70, 0.26, 0.9), P("globe", 0.82, 0.40, 1.0)])
G("12 Or borders, cultures and everyday social rules would all collapse into chaos.", "street",
  [C("P", 0.40, "sad", 1)], [P("wall", 0.66, 0.56, 1.1), P("virus", 0.20, 0.40, 0.9)])
G("13 Today, let us walk together into a new world where distance has disappeared.", "sky",
  [C("P", 0.40, "wave", 1)], [P("globe", 0.18, 0.40, 0.9), P("tree", 0.82, 0.66, 1.0)])

# 14-18: the question of what happens when distance disappears, and how travel has changed.
G("14 Why ask what happens when distance is gone?", "room",
  [C("P", 0.40, "think", 1)], [P("chartdown", 0.72, 0.36, 1.0), P("mic", 0.20, 0.46, 0.9)])
G("15 Through almost all of human history, distance has shaped how we live.", "sunset",
  [C("P", 0.40, "stand", 1)], [P("horse", 0.74, 0.66, 1.0), P("stall", 0.22, 0.66, 0.9)])
G("16 For thousands of years people walked, or travelled on horseback.", "sky",
  [C("P", 0.30, "walk", 1, None, 0.52)], [P("horse", 0.76, 0.66, 1.0), P("tree", 0.90, 0.66, 0.8)])
G("17 Later came sailing ships across the seas, then steam engines in the nineteenth century.", "plain",
  [C("P", 0.40, "wave", 1)], [P("ship", 0.74, 0.66, 1.0), P("airplane", 0.82, 0.24, 0.9)])
G("18 Yet even today, travel time has never fallen to zero.", "room",
  [C("P", 0.40, "sad", 1, 0.74)], [P("hourglass", 0.72, 0.44, 1.1), P("clock", 0.22, 0.40, 0.9)])

# 19-21: quantum teleportation, the particle experiment, the person who would arrive in a moment.
G("19 In modern quantum physics there is a process called quantum teleportation.", "studio",
  [C("P", 0.40, "point", 1)], [P("chart", 0.20, 0.36, 1.0), P("bulb", 0.74, 0.30, 1.0)])
G("20 It transfers quantum information between tiny particles, without the particles moving.", "studio",
  [C("P", 0.40, "think", 1)], [P("brain", 0.74, 0.34, 1.0), P("scales", 0.22, 0.46, 0.9)])
G("21 A person arriving in another continent in a blink of an eye would be a huge change in how we think.", "plain",
  [C("P", 0.40, "wide", 1)], [P("suitcase", 0.70, 0.66, 1.0), P("globe", 0.20, 0.36, 1.0)])

# 22-27: taking distance away, and what it means for our lives: family, home, the far-away.
G("22 If we remove distance entirely, what does our society look like?", "street",
  [C("P", 0.40, "happy", 1)], [P("family", 0.22, 0.66, 1.0), P("house", 0.76, 0.66, 1.0)])
G("23 When we are far from loved ones, or stuck in a traffic jam, distance feels heavy.", "street",
  [C("P", 0.40, "sad", 1)], [P("phone", 0.70, 0.52, 1.0), dict(P("passcar", 0.98, 0.86, 1.0), tx=0.60)])
G("24 Distance quietly protects things we rarely notice.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.80, 0.66, 1.0), P("leaf", 0.30, 0.30, 0.9)])
G("25 Distance spreads people across the land and protects local cultures from being swept away.", "sky",
  [C("P", 0.40, "stand", 1)], [P("house", 0.30, 0.66, 1.0), P("house", 0.66, 0.66, 0.9), P("tree", 0.88, 0.66, 0.9)])
G("26 It also gives us the meaning of leaving home and coming back to it.", "street",
  [C("P", 0.40, "wave", 1)], [P("suitcase", 0.74, 0.66, 1.0), P("airplane", 0.24, 0.26, 0.9)])
G("27 If that gap were removed in one day, what would happen to everyday life?", "room",
  [C("P", 0.40, "point", 1, 0.74)], [P("globe", 0.74, 0.40, 1.0), P("clock", 0.22, 0.40, 0.9)])

# 28-34: freedom and rights, birthplace, the Myanmar student, work abroad, patients, fuel and roads.
G("28 The first thing to consider is freedom and opportunity.", "kitchen",
  [C("P", 0.40, "stand", 1)], [P("board", 0.74, 0.40, 1.0), P("pin", 0.22, 0.40, 0.9)])
G("29 Where you are born will no longer limit the life chances you have.", "night",
  [C("P", 0.40, "glance", 1)], [P("house", 0.70, 0.66, 1.0), P("lamp", 0.22, 0.56, 0.9)])
G("30 A student in a village in Myanmar gets up at nine in the morning and studies online abroad.", "sky",
  [C("P", 0.30, "walk", 1, None, 0.52)], [P("pagoda", 0.80, 0.66, 1.0), P("bag", 0.56, 0.66, 0.9)])
G("31 Work in Thailand, Singapore or Malaysia becomes as easy as commuting.", "street",
  [C("P", 0.40, "carry", 1)], [P("airplane", 0.76, 0.26, 0.9), P("bag", 0.66, 0.66, 0.9), P("tower", 0.86, 0.66, 1.0)])
G("32 There are many other practical benefits too.", "plain",
  [C("P", 0.40, "happy", 1)], [P("chartup", 0.74, 0.36, 1.1), P("heart", 0.20, 0.30, 1.0)])
G("33 A patient in the hills with a sudden heart attack can reach a hospital at once.", "sky",
  [C("P", 0.40, "sad", 1)], [P("hospital", 0.74, 0.66, 1.0), P("car", 0.20, 0.86, 1.0)])
G("34 Airplanes, long highways, and fuel use all drop sharply.", "sunset",
  [C("P", 0.40, "point", 1)], [P("chartdown", 0.24, 0.36, 1.0), P("factory", 0.72, 0.66, 1.0)])

# 35-38: the problems of instant travel: crowds, heritage, mental health, the freedom question.
G("35 But when everyone can reach any place instantly, new problems appear.", "street",
  [C("P", 0.40, "think", 1)], [P("virus", 0.20, 0.40, 1.0), P("mask", 0.74, 0.40, 0.9)])
G("36 On one sunny Saturday morning, millions around the world flock to one temple in Bagan.", "sunset",
  [C("P", 0.40, "wave", 1)], [P("pagoda", 0.80, 0.66, 1.0), P("pagoda", 0.22, 0.66, 0.9), P("family", 0.50, 0.66, 0.8)])
G("37 Crowds take over, nature and ancient heritage are damaged in a short time.", "street",
  [C("P", 0.40, "sad", 1)], [P("factory", 0.74, 0.66, 1.0), P("virus", 0.28, 0.40, 0.9)])
G("38 Mentally too, when you can reach anywhere in seconds, your mind is pulled in many directions.", "room",
  [C("P", 0.40, "think", 1)], [P("brain", 0.72, 0.34, 1.1), P("phone", 0.22, 0.52, 0.9)])
G("39 Here a question about freedom arises.", "plain",
  [C("P", 0.40, "point", 1)], [P("scales", 0.72, 0.46, 1.1), P("mat", 0.30, 0.66, 0.9)])

# 40-43: the freedom question, the cultures and languages question.
G("40 When there are no regional limits, are people truly becoming free?", "sky",
  [C("P", 0.40, "think", 1)], [P("scales", 0.66, 0.46, 1.0), P("globe", 0.24, 0.40, 0.9)])
G("41 Or in a world where you can be anywhere, does freedom disappear for everyone?", "night",
  [C("P", 0.40, "sad", 1)], [P("bed", 0.30, 0.66, 1.0), P("globe", 0.76, 0.40, 1.0)])
G("42 The second area to think about is the loss of culture and language.", "kitchen",
  [C("P", 0.40, "read", 1)], [P("bookshelf", 0.20, 0.46, 1.0), P("book", 0.66, 0.52, 0.9)])
G("43 In earlier times, culture exchange flourished and gave us so much.", "street",
  [C("P", 0.40, "happy", 1)], [P("flag", 0.20, 0.40, 1.0), P("tree", 0.84, 0.66, 1.0)])

# 44-49: breakfast in Yangon and lunch in Italy, strangers, UNESCO languages, small languages.
G("44 You eat breakfast in Yangon and lunch in a village in Italy.", "kitchen",
  [C("P", 0.40, "happy", 1)], [P("cup", 0.74, 0.56, 0.9), P("globe", 0.22, 0.36, 1.0), P("table", 0.40, 0.66, 1.0)])
G("45 Suspicion between people of different races could fade.", "sky",
  [C("P", 0.40, "wave", 1)], [P("family", 0.24, 0.66, 1.0), P("family", 0.72, 0.66, 0.9)])
G("46 Yet distance also protects small cultures and local languages.", "sunset",
  [C("P", 0.40, "point", 1)], [P("book", 0.70, 0.52, 0.9), P("tree", 0.24, 0.66, 1.0)])
G("47 UNESCO estimates that there are around seven thousand languages in the world today.", "kitchen",
  [C("P", 0.40, "point", 1)], [P("book", 0.72, 0.52, 0.9), P("chart", 0.20, 0.36, 1.0)])
G("48 If distance itself vanished, the big world languages would dominate.", "street",
  [C("P", 0.40, "sad", 1)], [P("tower", 0.74, 0.66, 1.0), P("chartdown", 0.22, 0.36, 1.0)])
G("49 Small minority languages and old traditions would fade quickly.", "sunset",
  [C("P", 0.40, "sad", 1)], [P("pagoda", 0.80, 0.66, 1.0), P("book", 0.24, 0.52, 0.9)])

# 50-54: what makes a place unique, the market, the constant flow of people, the blending of cultures.
G("50 What makes a town or village unique?", "sky",
  [C("P", 0.40, "think", 1)], [P("house", 0.22, 0.66, 1.0), P("tree", 0.80, 0.66, 1.0)])
G("51 The smell of a morning market, local people's way of speaking, and food made for the season.", "street",
  [C("P", 0.40, "glance", 1)], [P("stall", 0.74, 0.66, 1.0), P("bag", 0.56, 0.66, 0.9)])
G("52 Every day millions move through places, and nobody ever settles down for good.", "street",
  [C("P", 0.30, "walk", 1, None, 0.54)], [P("suitcase", 0.70, 0.66, 1.0), P("tower", 0.88, 0.66, 0.9)])
G("53 So instant reach can mix different cultures together.", "plain",
  [C("P", 0.40, "point", 1)], [P("family", 0.74, 0.66, 1.0), P("globe", 0.26, 0.36, 1.0)])
G("54 Or it can make a colourful world turn into one single colour.", "plain",
  [C("P", 0.40, "wave", 1)], [P("heart", 0.24, 0.30, 1.0), P("globe", 0.76, 0.36, 1.0)])

# 55-61: security, governance, borders, the thief, the locked room, the new virus.
G("55 The third area to examine is security and governance.", "hall",
  [C("P", 0.40, "point", 1)], [P("briefcase", 0.72, 0.66, 1.0), P("wall", 0.22, 0.56, 1.0)])
G("56 We use national borders to stop people from entering, as a political tool.", "sunset",
  [C("P", 0.40, "point", 1)], [P("wall", 0.66, 0.56, 1.1), P("shutter", 0.20, 0.66, 1.0)])
G("57 In reality, a border is the rule of law, national lines, the tax system, and public health.", "room",
  [C("P", 0.40, "think", 1)], [P("board", 0.72, 0.40, 1.0), P("scales", 0.22, 0.46, 1.0)])
G("58 When travel checkpoints and security gates are fully gone, security systems face new risk.", "night",
  [C("P", 0.40, "sad", 1)], [P("nosignal", 0.72, 0.40, 1.0), P("shutter", 0.24, 0.66, 1.0)])
G("59 A thief who breaks into a bank can reach a faraway building within two seconds.", "night",
  [C("P", 0.40, "stand", 1)], [P("bag", 0.30, 0.66, 1.0), P("camera", 0.72, 0.42, 1.0)])
G("60 A stranger should not be able to walk suddenly into your locked bedroom.", "room",
  [C("P", 0.40, "sad", 1)], [P("shutter", 0.72, 0.66, 1.0), P("lamp", 0.20, 0.66, 0.9)])
G("61 Even more worrying, if a new infectious disease appeared, it would spread quickly.", "street",
  [C("P", 0.40, "point", 1)], [P("virus", 0.72, 0.40, 1.0), P("hospital", 0.26, 0.66, 1.0)])

# 62-67: the other side of borders, the cruelty of borders, the question of identity.
G("62 But on the other side, we see the cruel face of borders.", "street",
  [C("P", 0.40, "think", 1)], [P("wall", 0.64, 0.56, 1.0), P("family", 0.24, 0.66, 1.0)])
G("63 For millions of people in the world, a border is not protection at all.", "sunset",
  [C("P", 0.40, "sad", 1)], [P("shutter", 0.70, 0.66, 1.0), P("family", 0.24, 0.66, 1.0)])
G("64 Where you were born decides your poverty or your struggle, by luck alone.", "sky",
  [C("P", 0.40, "wide", 1)], [P("tag", 0.70, 0.44, 1.0), P("family", 0.24, 0.66, 1.0)])
G("65 Some passport holders can travel the world freely, while others cannot.", "street",
  [C("P", 0.40, "point", 1)], [P("tag", 0.70, 0.44, 1.0), P("briefcase", 0.26, 0.66, 1.0)])
G("66 Here a weighty question arises.", "hall",
  [C("P", 0.40, "think", 1)], [P("chartdown", 0.74, 0.36, 1.0), P("brain", 0.22, 0.34, 1.0)])
G("67 A border protects our security and our sovereignty.", "street",
  [C("P", 0.40, "stand", 1)], [P("pole", 0.76, 0.66, 1.0), P("wall", 0.22, 0.56, 1.0)])

# 68-72: identity; what makes a Myanmar person Myanmar, a Japanese person Japanese, a French person French.
G("68 Or it divides one human family into separate groups by force.", "street",
  [C("P", 0.40, "sad", 1)], [P("family", 0.74, 0.66, 1.0), P("wall", 0.20, 0.56, 1.0)])
G("69 This question leads us to the deeper subject of personal identity.", "night",
  [C("P", 0.40, "think", 1)], [P("brain", 0.74, 0.34, 1.0), P("book", 0.22, 0.52, 0.9)])
G("70 What makes a Myanmar person a Myanmar person?", "sky",
  [C("P", 0.40, "point", 1)], [P("pagoda", 0.78, 0.66, 1.0), P("flag", 0.22, 0.40, 1.0)])
G("71 And what makes a person Japanese or French?", "street",
  [C("P", 0.40, "glance", 1)], [P("tower", 0.80, 0.66, 1.0), P("flag", 0.22, 0.40, 0.9)])
G("72 Is it simply living inside a line on a map?", "plain",
  [C("P", 0.40, "sad", 1)], [P("map", 0.74, 0.40, 1.0), P("pin", 0.30, 0.40, 0.9)])

# 73-77: living far away for years, roots, both sides.
G("73 Some people spend years living in a far-away country, thousands of miles away.", "sunset",
  [C("P", 0.30, "walk", 1, None, 0.52)], [P("airplane", 0.72, 0.28, 0.9), P("globe", 0.26, 0.36, 1.0)])
G("74 Identity is not a single spot on the ground, but the way we carry the places we come from.", "room",
  [C("P", 0.40, "stand", 1, 0.74)], [P("plant", 0.20, 0.66, 1.0), P("family", 0.78, 0.66, 1.0)])
G("75 The place where you were born is the soil that keeps those roots alive.", "sky",
  [C("P", 0.40, "happy", 1)], [P("plant", 0.22, 0.66, 1.0), P("tree", 0.78, 0.66, 1.0)])
G("76 Looking back at both views we have examined so far.", "kitchen",
  [C("P", 0.40, "think", 1)], [P("scales", 0.30, 0.46, 1.0), P("globe", 0.72, 0.40, 1.0)])
G("77 In every place, crowding, small cultures, and the people who live there all pull in different ways.", "street",
  [C("P", 0.40, "sad", 1)], [P("family", 0.24, 0.66, 1.0), P("globe", 0.80, 0.40, 1.0)])

# 78-82: the answer is both; the thought experiment; a pause; the pull of the wide world.
G("78 So the answer is that both are true.", "plain",
  [C("P", 0.40, "stand", 1)], [P("scales", 0.30, 0.46, 1.0)])
G("79 This thought experiment does not say borders are bad, nor that travel is bad.", "studio",
  [C("P", 0.40, "point", 1)], [P("board", 0.72, 0.40, 1.0), P("chart", 0.20, 0.36, 1.0)])
G("80 What it really reminds us is that a full human life needs both.", "plain",
  [C("P", 0.40, "wave", 1)], [P("heart", 0.74, 0.34, 1.0), P("globe", 0.22, 0.40, 1.0)])
G("81 The freedom to explore a wide world, and the freedom to love the place we call our own.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("globe", 0.70, 0.40, 1.0), P("heart", 0.22, 0.30, 1.0)])
G("82 Well...", "room",
  [C("P", 0.40, "wide", 1, 0.74)], [P("lamp", 0.20, 0.66, 0.9), P("calendar", 0.76, 0.34, 1.0)])

# 83-87: back to the bedroom doorway, the world within a step, where you would choose to live.
G("83 Now let us go back to the bedroom doorway where the story started.", "room",
  [C("P", 0.60, "walk", -1, 0.74, 0.40)], [P("plant", 0.88, 0.66, 0.9)])
G("84 No plane, no visa, just one step, and you reach Tokyo, Paris and New York.", "street",
  [C("P", 0.40, "point", 1)], [P("tower", 0.24, 0.66, 1.0), P("pagoda", 0.76, 0.66, 0.9), P("airplane", 0.52, 0.24, 0.8)])
G("85 If you could really reach any place on the planet in an instant, every corner would be close.", "sunset",
  [C("P", 0.40, "happy", 1)], [P("globe", 0.74, 0.40, 1.0), P("family", 0.22, 0.66, 1.0)])
G("86 Where would you really like to settle down?", "night",
  [C("P", 0.40, "think", 1)], [P("house", 0.72, 0.66, 1.0), P("globe", 0.24, 0.40, 1.0)])
G("87 Why, when you can be anywhere, do you choose to go back home?", "room",
  [C("P", 0.40, "happy", 1, 0.74)], [P("bed", 0.26, 0.66, 1.0), P("heart", 0.76, 0.34, 1.0)])

assert len(SHOTS) == N_SENTENCES, f"expected {N_SENTENCES} entries, got {len(SHOTS)}"

# Beats: a sentence group with its own beats is cut into one scene per beat, each with its own action.
# Key = the sentence index that starts the group (see build_storyboard.py --plan).
def B(characters, props, bg=None, camera=None):
    b = {"characters": list(characters), "props": list(props)}
    if bg is not None:
        b["bg"] = bg
    if camera is not None:
        b["camera"] = camera
    return b


BEATS = {
    # UNESCO's count of languages (kitchen, pointing at the chart), then the languages at risk (street, sad).
    47: [
        B([C("P", 0.40, "point", 1)], [P("book", 0.72, 0.52, 0.9), P("chart", 0.20, 0.36, 1.0)], "kitchen", "push-in"),
        B([C("P", 0.40, "think", 1)], [P("globe", 0.20, 0.36, 1.0), P("family", 0.74, 0.66, 1.0)], "street", "pull-out"),
    ],
}

if __name__ == "__main__":
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    for i, bl in BEATS.items():
        SHOTS[i]["beats"] = bl
    with open("examples/tab02/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab02/shots.json")
