# Shot plan for tab09 (if people never needed food): one entry per script sentence (89, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab09.txt
# (narration out/tab09/narration.wav, 509.6 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# market (an open-air morning market with umbrella stalls) and teashop (a Myanmar teashop with low tables
# and stools); props drawn for it: bowl (a hot noodle bowl), ricepot, teacup, plate, cell, sheaf (rice
# stalks), tablet (a clay tablet), almsbowl, cake, stove, lowtable (a round family dining table), veg.
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab09/shots_spec.py   (writes examples/tab09/shots.json)
import json

N_SENTENCES = 89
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


# ---- P0 (0-4): what you ate today ----
G("0 What have you eaten so far today...", "kitchen",
  [C("P", 0.40, "think", 1)], [P("plate", 0.66, 0.56, 0.9), P("clock", 0.86, 0.30, 0.6)])
G("1 A hot bowl of mohinga for breakfast, rice and curry for lunch, tea and snacks in the evening...", "teashop",
  [C("P", 0.40, "happy", 1)], [P("bowl", 0.64, 0.50, 0.9), P("teacup", 0.84, 0.50, 0.7)])
G("2 Three times a day on average...", "room",
  [C("P", 0.40, "point", 1)], [P("plate", 0.64, 0.50, 0.8), P("clock", 0.84, 0.30, 0.6)])
G("3 more than a thousand times a year, and tens of thousands in a lifetime.", "classroom",
  [C("P", 0.40, "point", 1)], [P("calendar", 0.62, 0.30, 0.9), P("chartup", 0.84, 0.30, 0.6)])
G("4 Time for the market, effort for cooking, money earned each month: nearly all of it turns around food.", "market",
  [C("P", 0.30, "carry", 1)], [P("veg", 0.62, 0.66, 0.8), P("coin", 0.84, 0.36, 0.6), M("passwalker", 0.98, 0.06)])

# ---- P1 (5-9): no more hunger ----
G("5 Now let's imagine something...", "plain",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.9), P("plate", 0.84, 0.50, 0.6)])
G("6 Tomorrow morning you wake up and there is no hunger in your stomach at all.", "bedroom",
  [C("P", 0.40, "stretch", 1)], [P("bed", 0.66, 0.66, 1.2), P("sun", 0.86, 0.22, 0.6)])
G("7 Not because you ate a lot last night, and not because you are ill...", "room",
  [C("P", 0.40, "stand", 1)], [P("plate", 0.62, 0.50, 0.8), P("pill", 0.84, 0.40, 0.6)])
G("8 your body simply no longer needs calories, vitamins and nutrients from outside.", "hospital",
  [C("P", 0.40, "point", 1)], [P("cell", 0.62, 0.40, 0.9), P("pill", 0.84, 0.40, 0.6)])
G("9 Stoves go cold, fridges go empty, and no one on earth needs a single bite to live: what happens?", "kitchen",
  [C("P", 0.40, "sad", 1)], [P("stove", 0.62, 0.66, 0.8), P("fridge", 0.84, 0.66, 0.8)])

# ---- P2 (10-13): good news? ----
G("10 At first it seems hunger disappears, kitchen work eases and we save a lot of money.", "room",
  [C("P", 0.40, "happy", 1)], [P("coin", 0.62, 0.36, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("11 But when we think past the cold rice pot...", "kitchen",
  [C("P", 0.40, "think", 1)], [P("ricepot", 0.64, 0.66, 0.9), P("stove", 0.86, 0.66, 0.6)])
G("12 if people could live without food, would it free us from poverty and hunger...", "farm",
  [C("P", 0.30, "point", 1)], [P("family", 0.62, 0.66, 0.85), P("chartup", 0.84, 0.30, 0.6)])
G("13 or would it hollow out our economy, culture and relationships?", "street",
  [C("P", 0.30, "sad", 1)], [P("shop", 0.62, 0.66, 0.8), P("chartdown", 0.84, 0.30, 0.6), M("passcar", 0.98, 0.04)])

# ---- P3 (14-15): an empty table ----
G("14 Today let's sit together at a dining table with no food on it.", "room",
  [C("P", 0.30, "wave", 1)], [P("lowtable", 0.66, 0.66, 0.9), P("lamp", 0.88, 0.66, 0.6)])
G("15 Because this question really explores how deep a place food holds in human life.", "plain",
  [C("P", 0.40, "think", 1)], [P("bowl", 0.62, 0.50, 0.8), P("heart", 0.84, 0.30, 0.6)])

# ---- P4 (16-19): the body ----
G("16 First, let's see how food has shaped our bodies.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("plate", 0.86, 0.50, 0.6)])
G("17 Every cell in your body is a tiny factory that always needs energy...", "hospital",
  [C("P", 0.40, "point", 1)], [P("cell", 0.62, 0.40, 1.0), P("battery", 0.84, 0.36, 0.6)])
G("18 Even the brain, about two percent of your weight, uses a big share of the day's energy.", "classroom",
  [C("P", 0.40, "think", 1)], [P("brain", 0.62, 0.30, 0.9), P("battery", 0.84, 0.36, 0.6)])
G("19 Our teeth, stomach acid, gut bacteria and taste buds all evolved for food.", "hospital",
  [C("P", 0.40, "hold", 1)], [P("cell", 0.62, 0.40, 0.8), P("bowl", 0.84, 0.50, 0.6)])

# ---- P5 (20-24): civilisation began with hunger ----
G("20 Human civilisation itself began with hunger...", "camp",
  [C("P", 0.30, "sad", 1)], [P("campfire", 0.62, 0.66, 0.8), P("tent", 0.84, 0.66, 0.6)])
G("21 Ten to twelve thousand years ago, the farming revolution...", "farm",
  [C("P", 0.30, "carry", 1)], [P("sheaf", 0.62, 0.66, 0.9), P("shovel", 0.84, 0.66, 0.7)])
G("22 The earliest human writing, clay tablets from ancient Mesopotamia...", "classroom",
  [C("P", 0.40, "read", 1)], [P("tablet", 0.62, 0.62, 0.9), P("book", 0.84, 0.42, 0.6)])
G("23 were lists of grain stores and food rations.", "farm",
  [C("P", 0.30, "point", 1)], [P("tablet", 0.60, 0.62, 0.8), P("sheaf", 0.84, 0.66, 0.8)])
G("24 States, calendars and trade routes grew up to store and protect food.", "market",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("calendar", 0.66, 0.30, 0.8), P("cart", 0.86, 0.66, 0.6)])

# ---- P6 (25-27): the thought experiment ----
G("25 In real science, people cannot make food from sunlight like plants...", "sky",
  [C("P", 0.40, "point", 1)], [P("sun", 0.66, 0.22, 0.9), P("plant", 0.86, 0.66, 0.8)])
G("26 and without food we can die within a few weeks.", "hospital",
  [C("P", 0.40, "sad", 1)], [P("calendar", 0.62, 0.30, 0.8), P("chartdown", 0.84, 0.30, 0.6)])
G("27 In today's thought experiment we suppose future biotechnology or changed cells make it possible.", "hospital",
  [C("P", 0.40, "think", 1)], [P("dna", 0.62, 0.36, 0.9), P("cell", 0.84, 0.40, 0.6)])

# ---- P7 (28): the ripple ----
G("28 As soon as the stomach falls silent, the shock spreads to farming and beyond.", "farm",
  [C("P", 0.30, "stand", 1)], [P("sheaf", 0.62, 0.66, 0.9), P("chartdown", 0.84, 0.30, 0.6)])

# ---- P8 (29-32): farmland returns to the wild ----
G("29 First: less farming, and more spare time.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("hourglass", 0.86, 0.34, 0.6)])
G("30 Nearly half of the earth's habitable land is used for farming.", "farm",
  [C("P", 0.30, "point", 1)], [P("map", 0.62, 0.30, 0.8), P("cow", 0.84, 0.66, 0.7)])
G("31 And about seventy percent of all fresh water used worldwide goes to farming.", "farm",
  [C("P", 0.30, "think", 1)], [P("sheaf", 0.62, 0.66, 0.8), P("chartup", 0.84, 0.30, 0.6)])
G("32 Without the need for food, billions of acres of farmland would turn back into forest and grassland.", "sky",
  [C("P", 0.30, "happy", 1)], [P("tree", 0.62, 0.66, 1.0), P("bird", 0.84, 0.26, 0.6), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])

# ---- P9 (33-36): time and money ----
G("33 In your own daily life too, a huge freedom would arrive.", "room",
  [C("P", 0.40, "stretch", 1)], [P("sofa", 0.66, 0.66, 0.8), P("clock", 0.86, 0.30, 0.6)])
G("34 An ordinary family spends hours every day shopping, chopping vegetables, cooking and washing up.", "kitchen",
  [C("F", 0.40, "carry", 1)], [P("veg", 0.62, 0.66, 0.8), P("stove", 0.84, 0.66, 0.7)])
G("35 In developing countries most families spend thirty to sixty percent of monthly income on food.", "market",
  [C("P", 0.30, "sad", 1)], [P("coin", 0.62, 0.36, 0.8), P("veg", 0.84, 0.66, 0.7)])
G("36 With all that time and money freed, people no longer worry about filling their stomachs.", "street",
  [C("P", 0.30, "happy", 1)], [P("coin", 0.62, 0.36, 0.8), P("book", 0.84, 0.42, 0.6), M("passbike", 0.98, 0.04)])

# ---- P10 (37-40): a storm in the countryside ----
G("37 But looking at the countryside we see a great economic storm.", "farm",
  [C("P", 0.30, "sad", 1)], [P("sheaf", 0.62, 0.66, 0.8), P("chartdown", 0.84, 0.30, 0.7)])
G("38 In Myanmar, Asia, Africa and Latin America, more than half the people live from farming.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.62, 0.30, 0.9), P("sheaf", 0.84, 0.66, 0.7)])
G("39 If food buying stopped overnight around the world, farming economies would...", "market",
  [C("P", 0.30, "stand", 1)], [P("cross", 0.62, 0.30, 0.8), P("veg", 0.84, 0.66, 0.7)])
G("40 and the jobs and lives of millions of farmers would be hard to replace.", "farm",
  [C("P", 0.30, "sad", 1), C("F", 0.48, "stand", -1)], [P("shovel", 0.70, 0.66, 0.8), P("cow", 0.88, 0.66, 0.6)])

# ---- P11 (41-43): a question ----
G("41 Here a question appears.", "plain",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.9), P("brain", 0.84, 0.30, 0.6)])
G("42 If farming and the food industry, the base of the economy, disappear...", "factory",
  [C("P", 0.40, "sad", 1)], [P("factory", 0.66, 0.66, 0.8), P("chartdown", 0.86, 0.30, 0.6)])
G("43 could the time and energy we gain create a better economic system?", "office",
  [C("P", 0.40, "point", 1)], [P("laptop", 0.62, 0.66, 0.8), P("chartup", 0.84, 0.30, 0.6)])

# ---- P12 (44-48): food is identity ----
G("44 Second: culture and society.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("bowl", 0.86, 0.50, 0.6)])
G("45 Food is not just fuel to fill the stomach...", "teashop",
  [C("P", 0.40, "stand", 1)], [P("teacup", 0.62, 0.50, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("46 For someone from Myanmar, a hot bowl of mohinga, Shan noodles, tea-leaf salad...", "teashop",
  [C("P", 0.40, "happy", 1)], [P("bowl", 0.62, 0.50, 0.9), P("plate", 0.84, 0.50, 0.7)])
G("47 are our identity and our memory of history.", "oldtown",
  [C("P", 0.30, "think", 1)], [P("pagoda", 0.62, 0.66, 0.9), P("bowl", 0.84, 0.50, 0.6)])
G("48 Italian pasta, Japanese sushi and Indian spices everywhere in the world all...", "market",
  [C("P", 0.30, "point", 1)], [P("globe", 0.62, 0.34, 0.8), P("plate", 0.84, 0.50, 0.7)])

# ---- P13 (49-52): food at every festival ----
G("49 Deeper still are festivals, religious customs and emotional memories...", "hall",
  [C("P", 0.40, "point", 1)], [P("candles", 0.62, 0.46, 0.8), P("cake", 0.84, 0.66, 0.6)])
G("50 In Myanmar Buddhist culture, morning alms and feeding everyone...", "oldtown",
  [C("P", 0.30, "hold", 1)], [P("almsbowl", 0.62, 0.56, 0.9), P("pagoda", 0.84, 0.66, 0.7)])
G("51 Muslims breaking the Ramadan fast in the evening, Christian families at Christmas dinner...", "nightroom",
  [C("P", 0.40, "happy", 1)], [P("lowtable", 0.66, 0.66, 0.9), P("moon", 0.86, 0.22, 0.6)])
G("52 From weddings to cooking for a funeral house, food is a bridge between people.", "hall",
  [C("P", 0.40, "wave", 1)], [P("cake", 0.62, 0.66, 0.8), P("crowd", 0.74, 0.66, 0.6)])

# ---- P14 (53-57): would we still want to eat? ----
G("53 So the question is: would we still want to eat even without needing food?", "kitchen",
  [C("P", 0.40, "think", 1)], [P("plate", 0.62, 0.50, 0.8), P("bulb", 0.84, 0.28, 0.6)])
G("54 Think about it...", "plain",
  [C("P", 0.40, "stand", 1)], [P("brain", 0.62, 0.30, 0.8), P("bowl", 0.84, 0.50, 0.6)])
G("55 We don't die without music yet we listen to songs; we don't die without paintings yet we look at them.", "studio",
  [C("P", 0.40, "happy", 1)], [P("radio", 0.62, 0.40, 0.8), P("mic", 0.84, 0.40, 0.6)])
G("56 If eating stopped being a duty to stay alive and became an art...", "teashop",
  [C("P", 0.40, "hold", 1)], [P("cake", 0.62, 0.66, 0.8), P("teacup", 0.84, 0.50, 0.6)])
G("57 or, when we are truly never hungry, would the taste of food itself fade away?", "kitchen",
  [C("P", 0.40, "sad", 1)], [P("bowl", 0.62, 0.50, 0.8), P("chartdown", 0.84, 0.30, 0.6)])

# ---- P15 (58-61): health ----
G("58 Third: health and the social gap.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("scales", 0.86, 0.40, 0.6)])
G("59 For health, this would be the greatest achievement in human history.", "hospital",
  [C("P", 0.40, "happy", 1)], [P("heart", 0.62, 0.30, 0.9), P("chartup", 0.84, 0.30, 0.6)])
G("60 Children stunted by malnutrition and deaths from famine...", "farm",
  [C("P", 0.30, "sad", 1)], [P("family", 0.62, 0.66, 0.85), P("chartdown", 0.84, 0.30, 0.6)])
G("61 and food-related obesity, diabetes, high blood pressure and food poisoning would all vanish.", "hospital",
  [C("P", 0.40, "point", 1)], [P("thermo", 0.62, 0.40, 0.8), P("pill", 0.84, 0.40, 0.6)])

# ---- P16 (62-65): "have you eaten?" ----
G("62 But step into an ordinary family's home at seven in the evening...", "nightroom",
  [C("P", 0.30, "walk", 1, None, 0.42)], [P("lowtable", 0.70, 0.66, 0.9), P("clock", 0.88, 0.30, 0.6)])
G("63 When people in Myanmar meet, they ask 'have you eaten?' before 'are you well?'", "street",
  [C("P", 0.30, "wave", 1), C("F", 0.52, "wave", -1)], [P("bowl", 0.74, 0.50, 0.6), M("passbike", 0.98, 0.04)])
G("64 That one little phrase is full of care and affection.", "oldtown",
  [C("P", 0.30, "happy", 1), C("F", 0.50, "happy", -1)], [P("heart", 0.70, 0.30, 0.8), P("teacup", 0.88, 0.50, 0.6)])
G("65 And it brings busy parents and children into one room once a day to eat together.", "room",
  [C("P", 0.30, "stand", 1)], [P("lowtable", 0.62, 0.66, 0.9), P("family", 0.86, 0.66, 0.85)])

# ---- P17 (66-68): lonelier, or fairer ----
G("66 If family meals disappeared...", "nightroom",
  [C("P", 0.40, "sad", 1)], [P("lowtable", 0.66, 0.66, 0.9), P("cross", 0.86, 0.30, 0.6)])
G("67 and no one sat with friends at the teashop or went out for snacks, people could grow lonelier.", "teashop",
  [C("P", 0.40, "sad", 1)], [P("teacup", 0.62, 0.50, 0.8), P("phone", 0.84, 0.40, 0.6)])
G("68 On the other hand, part of the gap between rich and poor that comes from food pressure could shrink.", "market",
  [C("P", 0.30, "think", 1)], [P("scales", 0.62, 0.40, 0.8), P("coin", 0.84, 0.36, 0.6)])

# ---- P18 (69-72): hunger teaches humility ----
G("69 There is also a deeper philosophical point in not needing food...", "sunset",
  [C("P", 0.30, "think", 1)], [P("brain", 0.62, 0.30, 0.8), P("sun", 0.84, 0.22, 0.7)])
G("70 Being hungry three times a day is a quiet teacher of humility.", "plain",
  [C("P", 0.40, "stand", 1)], [P("plate", 0.62, 0.50, 0.8), P("clock", 0.84, 0.30, 0.6)])
G("71 We depend on rain, on rich soil, on farmers and on the people who cook for us.", "farm",
  [C("P", 0.30, "point", 1)], [P("sheaf", 0.62, 0.66, 0.9), P("cow", 0.84, 0.66, 0.6)])
G("72 With no hunger at all, people might forget that gratitude and sharing.", "room",
  [C("P", 0.40, "sad", 1)], [P("heart", 0.62, 0.30, 0.8), P("plate", 0.84, 0.50, 0.6)])

# ---- P19-20 (73-75): the two sides ----
G("73 Summing up both sides we have looked at...", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.40, 0.9), P("board", 0.86, 0.32, 0.6)])
G("74 On one side, no more need for food would end world hunger and malnutrition...", "farm",
  [C("P", 0.30, "happy", 1)], [P("family", 0.62, 0.66, 0.85), P("tree", 0.84, 0.66, 0.8)])
G("75 On the other, farming economies collapse and centuries of food culture and family meals are lost.", "market",
  [C("P", 0.30, "sad", 1)], [P("veg", 0.62, 0.66, 0.8), P("chartdown", 0.84, 0.30, 0.6)])

# ---- P21 (76-79): both ----
G("76 So the answer is both.", "plain",
  [C("P", 0.40, "think", 1)], [P("scales", 0.64, 0.40, 0.9), P("heart", 0.84, 0.30, 0.6)])
G("77 This question isn't saying food is bad...", "kitchen",
  [C("P", 0.40, "stand", 1)], [P("bowl", 0.62, 0.50, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("78 What it reminds us is that the bite of rice on your plate is not only for a full stomach...", "room",
  [C("P", 0.40, "hold", 1)], [P("plate", 0.62, 0.50, 0.9), P("ricepot", 0.84, 0.66, 0.6)])
G("79 it holds nature's gift, cultural history, the art of taste and human love.", "farm",
  [C("P", 0.30, "happy", 1)], [P("sheaf", 0.62, 0.66, 0.8), P("heart", 0.84, 0.30, 0.6)])

# ---- P22 (80-83): back to tonight's table ----
G("80 Well...", "sunset",
  [C("P", 0.30, "stand", 1)], [P("tree", 0.62, 0.66, 0.8), P("sun", 0.84, 0.20, 0.8)])
G("81 now the food you ate today...", "teashop",
  [C("P", 0.40, "think", 1)], [P("bowl", 0.62, 0.50, 0.8), P("teacup", 0.84, 0.50, 0.6)])
G("82 or tonight's table waiting for you: go back to it in your mind.", "nightroom",
  [C("P", 0.30, "walk", 1, None, 0.42)], [P("lowtable", 0.70, 0.66, 0.9), P("lamp", 0.90, 0.66, 0.6)])
G("83 Whether it's a plate eaten alone or a table shared with family and friends...", "room",
  [C("P", 0.30, "happy", 1), C("F", 0.48, "happy", -1)], [P("lowtable", 0.70, 0.66, 0.9), P("family", 0.90, 0.66, 0.85)])

# ---- P23 (84-88): a question for you ----
G("84 Before your next bite, I want to leave you a question...", "kitchen",
  [C("P", 0.40, "point", 1)], [P("bulb", 0.62, 0.28, 0.8), P("plate", 0.84, 0.50, 0.6)])
G("85 If people did not need a single drop of food to live...", "plain",
  [C("P", 0.40, "think", 1)], [P("cell", 0.62, 0.40, 0.8), P("cross", 0.84, 0.30, 0.6)])
G("86 what in your kitchen and daily eating could you give up first...", "kitchen",
  [C("P", 0.40, "hold", 1)], [P("stove", 0.62, 0.66, 0.8), P("ricepot", 0.84, 0.66, 0.6)])
G("87 and which table would you never let go of?", "room",
  [C("P", 0.30, "stand", 1)], [P("lowtable", 0.64, 0.66, 0.9), P("heart", 0.86, 0.30, 0.6)])
G("88 And that answer will tell you how you see food and life.", "sunset",
  [C("P", 0.30, "happy", 1)], [P("bowl", 0.62, 0.50, 0.8), P("heart", 0.84, 0.30, 0.6)])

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
    0: [R(0, camera="push-in"), R(1, camera="pan-right")],
    2: [R(2, camera="push-in"), R(3, camera="pan-left")],
    5: [R(5, camera="push-in"), R(6, camera="pan-right")],
    9: [R(9, camera="push-in"),
        B([C("P", 0.30, "think", 1)], [P("globe", 0.62, 0.34, 0.8), P("cross", 0.84, 0.30, 0.6)], "sky", "pan-left")],
    15: [R(15, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("lowtable", 0.66, 0.66, 0.9), P("heart", 0.88, 0.30, 0.6)], "room", "pan-right")],
    19: [R(19, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("brain", 0.62, 0.30, 0.8), P("bowl", 0.84, 0.50, 0.6)], "classroom", "pan-left")],
    21: [R(21, camera="pan-right"),
         B([C("P", 0.30, "point", 1)], [P("house", 0.64, 0.66, 0.8), P("cow", 0.86, 0.66, 0.6)], "farm", "push-in")],
    24: [R(24, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("map", 0.62, 0.30, 0.8), P("ship", 0.84, 0.66, 0.6)], "oldtown", "pan-left")],
    27: [R(27, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("cell", 0.62, 0.40, 0.9), P("sun", 0.84, 0.22, 0.6)], "sky", "pan-right")],
    28: [R(28, camera="push-in"),
         B([C("P", 0.30, "think", 1)], [P("truck", 0.66, 0.66, 0.8), P("shop", 0.88, 0.66, 0.6), M("passcar", 0.98, 0.04)], "market", "pan-left")],
    32: [R(32, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.44)], [P("tree", 0.66, 0.66, 1.0), P("cow", 0.86, 0.66, 0.6)], "farm", "pan-right")],
    34: [R(34, camera="push-in"),
         B([C("P", 0.30, "carry", 1)], [P("bag", 0.62, 0.66, 0.8), P("veg", 0.84, 0.66, 0.6)], "market", "pan-left")],
    35: [R(35, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("chartup", 0.62, 0.30, 0.8), P("coin", 0.84, 0.36, 0.6)], "office", "pan-right")],
    36: [R(36, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("sofa", 0.84, 0.66, 0.6)], "room", "pan-left")],
    38: [R(38, camera="push-in"),
         B([C("P", 0.30, "carry", 1)], [P("sheaf", 0.62, 0.66, 0.9), P("cow", 0.84, 0.66, 0.6)], "farm", "pan-right")],
    41: [R(41, camera="push-in"), R(42, camera="pan-right")],
    43: [R(43, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("tower", 0.62, 0.66, 0.9), P("bulb", 0.84, 0.28, 0.6)], "street", "pan-left")],
    45: [R(45, camera="push-in"), R(46, camera="pan-right")],
    51: [R(51, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("cake", 0.62, 0.66, 0.8), P("candles", 0.84, 0.46, 0.6)], "hall", "pan-left")],
    54: [R(54, camera="push-in"), R(55, camera="pan-right")],
    56: [R(56, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("plate", 0.62, 0.50, 0.9), P("heart", 0.84, 0.30, 0.6)], "kitchen", "pan-left")],
    66: [R(66, camera="push-in"), R(67, camera="pan-right")],
    68: [R(68, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("family", 0.62, 0.66, 0.85), P("coin", 0.84, 0.36, 0.6)], "oldtown", "pan-left")],
    71: [R(71, camera="push-in"),
         B([C("F", 0.40, "carry", 1)], [P("ricepot", 0.62, 0.66, 0.8), P("stove", 0.84, 0.66, 0.6)], "kitchen", "pan-right")],
    74: [R(74, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("heart", 0.62, 0.30, 0.8), P("chartup", 0.84, 0.30, 0.6)], "hospital", "pan-left"),
         B([C("P", 0.30, "walk", 1, None, 0.44)], [P("tree", 0.66, 0.66, 0.9), P("bird", 0.86, 0.26, 0.6)], "sky", "pull-out")],
    75: [R(75, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("bowl", 0.62, 0.50, 0.8), P("pagoda", 0.84, 0.66, 0.6)], "teashop", "pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("lowtable", 0.66, 0.66, 0.9), P("cross", 0.86, 0.30, 0.6)], "nightroom", "pull-out")],
    76: [R(76, camera="push-in"), R(77, camera="pan-right")],
    80: [R(80, camera="push-in"), R(81, camera="pan-right")],
}


GROUNDED_KINDS = {"bed", "cage", "chair", "sofa", "family", "dome", "coral", "seaweed", "laptop", "suitcase", "robot", "factory", "rocket", "rover", "spacesuit", "oxygen", "plant", "tree", "flag", "wall", "suitcase", "briefcase", "parcel", "tower", "shop", "crowd", "snowpile", "flame", "mirror", "plastic", "campfire", "tent", "chest", "torch", "solar", "cans", "chimp", "house", "factory", "car", "tv", "pagoda", "candles", "bookshelf", "cart", "bag", "tiger", "radar", "graves", "tank", "siren", "ricepot", "stove", "lowtable", "veg", "sheaf", "tablet", "cake"}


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
    with open("examples/tab09/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab09/shots.json")
