# Shot plan for tab04 (a world of only 100 million people): one entry per script sentence (96, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab04.txt
# (narration out/tab04/narration.wav, 542.5 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# office, hospital, factory, farm, classroom (src/remotion/shapes/Background.tsx). The empty city has
# no cars: only pigeons cross it, because the narration says not one engine is heard.
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab04/shots_spec.py   (writes examples/tab04/shots.json)
import json

N_SENTENCES = 96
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


def PIG(x=0.95, tx=0.08):
    """Pigeons: the only thing that moves across the empty city."""
    return M("passpigeon", x, tx, 0.24)


# ---- P0 (0-4): eight in the morning, an empty city ----
G("0 Eight in the morning...", "street",
  [C("P", 0.40, "stand", 1)], [P("clock", 0.72, 0.30, 1.1, "ရှစ်နာရီ"), P("sun", 0.88, 0.20, 0.8), PIG()])
G("1 Normally horns, buses, vendors and crowds of commuters fill the main road you walk onto.", "street",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("crowd", 0.74, 0.66), P("stall", 0.14, 0.66, 0.9),
                                         M("passcar", 0.98, 0.04), M("passbike", 0.02, 0.96)])
G("2 But this morning there is not one engine sound.", "street",
  [C("P", 0.40, "stand", -1)], [P("car", 0.74, 0.86, 1.0), P("leaf", 0.20, 0.40, 0.8), PIG(0.05, 0.92)])
G("3 The tower windows are all dark; traffic lights still change for no cars.", "night",
  [C("P", 0.36, "think", 1)], [P("pole", 0.70, 0.66, 1.0), P("moon", 0.86, 0.22, 0.9)])
G("4 The only sounds are wind between the towers and birds landing on the power lines.", "sky",
  [C("P", 0.40, "stand", 1)], [P("cable", 0.68, 0.34, 1.1), P("bird", 0.74, 0.26, 0.9), PIG(0.98, 0.20)])

# ---- P1 (5-11): from eight billion to one hundred million ----
G("5 Today more than eight billion people live on our planet.", "plain",
  [C("P", 0.30, "wave", 1)], [P("globe", 0.54, 0.30, 1.1), P("crowd", 0.76, 0.66)])
G("6 Now let's imagine...", "room",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.58, 0.24, 1.0), P("dream", 0.74, 0.30, 0.9)])
G("7 With no wars and no bombing at all...", "sunset",
  [C("P", 0.40, "happy", 1)], [P("flag", 0.70, 0.40, 1.0), P("heart", 0.84, 0.26, 0.8)])
G("8 suddenly the world's population is only one hundred million.", "plain",
  [C("P", 0.40, "sad", 1)], [P("globe", 0.70, 0.30, 1.1), P("chartdown", 0.86, 0.34, 0.9)])
G("9 Of eighty people standing on the earth yesterday, seventy-nine vanish and one is left.", "plain",
  [C("P", 0.26, "stand", 1)], [P("crowd", 0.78, 0.66), P("calendar", 0.46, 0.28, 0.9)])
G("10 A city of five million people would keep only about sixty thousand...", "street",
  [C("P", 0.40, "walk", 1, None, 0.56)], [P("house", 0.82, 0.66, 1.0), P("chartdown", 0.18, 0.30, 0.9), PIG()])
G("11 and a country of fifty million would keep only a middle-sized town.", "farm",
  [C("P", 0.40, "point", 1)], [P("map", 0.70, 0.32, 1.1), P("house", 0.86, 0.66, 0.8)])

# ---- P2 (12-15): disaster or chance ----
G("12 At first this silent, empty scene looks like a terrible disaster.", "night",
  [C("P", 0.40, "sad", 1)], [P("closed", 0.72, 0.32, 1.0), P("flame", 0.86, 0.66, 0.8)])
G("13 But stop and picture the earth breathing again under a smoke-free blue sky...", "sky",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.80, 0.66, 1.0), P("leaf", 0.62, 0.30, 0.9), P("sun", 0.88, 0.20, 0.8)])
G("14 If only one hundred million people were left, would it be a disaster for civilization...", "factory",
  [C("P", 0.40, "think", 1)], [P("closed", 0.20, 0.30, 0.9), P("chartdown", 0.84, 0.30, 0.9)])
G("15 or an unexpected new chance for the earth and for people?", "sunset",
  [C("P", 0.40, "happy", 1)], [P("bulb", 0.62, 0.24, 1.0), P("plant", 0.80, 0.66, 1.0)])

# ---- P3 (16-18): the question behind it ----
G("16 Today let's walk those silent streets together.", "street",
  [C("P", 0.22, "walk", 1, None, 0.46), C("F", 0.40, "walk", 1, None, 0.64)], [P("tree", 0.86, 0.66, 0.9), PIG()])
G("17 Imagining a nearly empty world tests whether a big population is a burden on the earth...", "plain",
  [C("P", 0.40, "think", 1)], [P("scales", 0.70, 0.44, 1.1), P("crowd", 0.18, 0.66)])
G("18 or the main strength of our civilization.", "factory",
  [C("P", 0.40, "happy", 1)], [P("chartup", 0.72, 0.30, 1.0), P("robot", 0.86, 0.66, 0.8)])

# ---- P4 (19-26): one hundred million in history ----
G("19 To see how small one hundred million is, let's look back at history.", "classroom",
  [C("P", 0.40, "point", 1)], [P("book", 0.66, 0.50, 1.0), P("hourglass", 0.82, 0.40, 0.9)])
G("20 About two thousand five hundred years ago...", "farm",
  [C("P", 0.40, "stand", 1)], [P("pagoda", 0.78, 0.66, 1.0), P("sun", 0.88, 0.20, 0.8)])
G("21 around 500 BC, the whole world had only about one hundred million people.", "farm",
  [C("P", 0.40, "carry", 1)], [P("plant", 0.66, 0.66, 1.0), P("globe", 0.84, 0.30, 0.9)])
G("22 Over nearly three hundred thousand years of human history, numbers grew slowly...", "plain",
  [C("P", 0.30, "walk", 1, None, 0.50)], [P("hourglass", 0.74, 0.40, 1.0), P("chartup", 0.88, 0.30, 0.8)])
G("23 and only around 1804 did the world reach one billion people for the first time.", "classroom",
  [C("P", 0.40, "point", 1)], [P("chartup", 0.70, 0.30, 1.1, "၁၈၀၄"), P("globe", 0.86, 0.36, 0.8)])
G("24 In about two hundred years, clean water, vaccines, medicine and farm technology raised it eightfold, past eight billion in 2022.", "hospital",
  [C("P", 0.40, "hold", 1)], [P("pill", 0.66, 0.40, 1.0), P("chartup", 0.84, 0.30, 0.9)])
G("25 Most of our species' growth happened within two or three lifetimes.", "sunset",
  [C("P", 0.26, "happy", 1)], [P("family", 0.66, 0.66, 1.0), P("hourglass", 0.86, 0.36, 0.8)])
G("26 Only when the hands and brains of eight billion came together did modern society appear.", "factory",
  [C("P", 0.40, "carry", 1)], [P("brain", 0.62, 0.28, 0.9), P("parcel", 0.66, 0.62, 0.8), P("robot", 0.86, 0.66, 0.8)])

# ---- P5 (27-31): nobody can do it alone ----
G("27 You will notice it yourself...", "room",
  [C("P", 0.40, "stand", 1)], [P("laptop", 0.66, 0.66, 0.8), P("bulb", 0.80, 0.24, 0.8)])
G("28 No one person today can mine iron, make chips, write software, build turbines and do heart surgery.", "factory",
  [C("P", 0.40, "type", 1)], [P("shovel", 0.66, 0.66, 1.0), P("chain", 0.84, 0.30, 0.8)])
G("29 Millions of skilled people across continents share the work; that keeps our easy lives going.", "sky",
  [C("P", 0.40, "wave", 1)], [P("globe", 0.66, 0.30, 1.1), P("airplane", 0.86, 0.22, 0.9)])
G("30 So the cities, factories and machines built by eight billion would all remain...", "street",
  [C("P", 0.40, "walk", 1, None, 0.56)], [P("factory", 0.82, 0.66, 0.9), P("tower", 0.12, 0.66, 0.8), PIG()])
G("31 Only the people drop to one hundred million: how would nature, economy and culture change?", "classroom",
  [C("P", 0.40, "point", 1)], [P("leaf", 0.62, 0.30, 0.9), P("coin", 0.76, 0.30, 0.9), P("book", 0.88, 0.50, 0.8)])

# ---- P6 (32-38): resources and nature ----
G("32 The first area to look at is resources and ecosystems.", "farm",
  [C("P", 0.40, "stand", 1)], [P("tree", 0.80, 0.66, 1.0), P("plant", 0.62, 0.66, 0.9)])
G("33 On the good side, every person would have unbelievably plentiful resources.", "farm",
  [C("P", 0.40, "happy", 1)], [P("coin", 0.66, 0.30, 1.0), P("plant", 0.82, 0.66, 1.0)])
G("34 Clean water, rich farmland and living space would all be more than enough.", "farm",
  [C("P", 0.40, "carry", 1)], [P("house", 0.82, 0.66, 1.0), P("plant", 0.62, 0.66, 0.8)])
G("35 Carbon emissions fall near zero, oceans recover, trees grow over empty highways and forests return.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("leaf", 0.66, 0.30, 1.0), P("tree", 0.84, 0.66, 1.0)])
G("36 For wild animals it would be a golden age.", "sunset",
  [C("P", 0.30, "happy", 1)], [P("tiger", 0.66, 0.66, 1.0), P("elephant", 0.86, 0.66, 0.9)])
G("37 Tigers, elephants, whales and birds would return to rivers, valleys and city parks.", "street",
  [C("P", 0.30, "point", 1)], [P("tiger", 0.70, 0.66, 1.0), P("bird", 0.84, 0.26, 0.9), PIG()])
G("38 Within decades the air clears and global warming slows clearly.", "sky",
  [C("P", 0.40, "sad", 1)], [P("thermo", 0.68, 0.36, 1.0), P("sun", 0.86, 0.20, 0.8)])

# ---- P7 (39-45): abundance becomes crisis ----
G("39 But look closely at the cities and infrastructure left behind: plenty turns into crisis.", "night",
  [C("P", 0.40, "think", 1)], [P("tower", 0.74, 0.66, 1.0), P("chartdown", 0.86, 0.30, 0.8)])
G("40 Power grids, nuclear and chemical plants, dams and water plants were not built to run without people.", "factory",
  [C("P", 0.40, "sad", 1)], [P("tower", 0.70, 0.66, 0.9), P("cable", 0.84, 0.32, 0.9)])
G("41 They stay safe only because thousands of skilled workers watch them day and night.", "factory",
  [C("P", 0.40, "type", 1)], [P("gauge", 0.68, 0.32, 1.0), P("clock", 0.84, 0.28, 0.8)])
G("42 Without enough people: blackouts within days, leaks and fires, and supermarket food rotting without fridges.", "night",
  [C("P", 0.40, "think", 1)], [P("nosignal", 0.70, 0.30, 1.0), P("bulb", 0.84, 0.24, 0.8)])
G("43 Here a question appears.", "classroom",
  [C("P", 0.40, "think", 1)], [P("board", 0.70, 0.40, 1.0), P("bulb", 0.86, 0.24, 0.8)])
G("44 Could one hundred million keep the economy, hospitals and power plants running...", "office",
  [C("P", 0.40, "point", 1)], [P("chart", 0.70, 0.30, 1.0), P("hospital", 0.86, 0.66, 0.7)])
G("45 or would they leave the big cities and retreat to small villages?", "farm",
  [C("P", 0.30, "walk", 1, None, 0.52)], [P("bag", 0.20, 0.66, 0.8), P("house", 0.82, 0.66, 1.0)])

# ---- P8 (46-49): lost skills ----
G("46 The second area is the loss of skills and knowledge.", "classroom",
  [C("P", 0.40, "point", 1)], [P("brain", 0.68, 0.30, 1.0), P("book", 0.84, 0.50, 0.9)])
G("47 When seventy-nine of eighty vanish, special skills are cut off unevenly...", "office",
  [C("P", 0.40, "sad", 1)], [P("chain", 0.68, 0.30, 1.0), P("gradcap", 0.84, 0.30, 0.8)])
G("48 the one heart surgeon left in a city could be gone...", "hospital",
  [C("P", 0.40, "think", 1)], [P("heart", 0.68, 0.30, 1.0), P("mask", 0.84, 0.36, 0.8)])
G("49 and a whole country might have no aircraft engineer, turbine expert or vaccine scientist left.", "sky",
  [C("P", 0.40, "stand", 1)], [P("airplane", 0.70, 0.24, 1.0), P("closed", 0.20, 0.30, 0.8)])

# ---- P9 (50-56): knowledge lives in people ----
G("50 But isn't all that knowledge still in library books, hard drives and servers?", "room",
  [C("P", 0.40, "think", 1)], [P("bookshelf", 0.72, 0.66, 1.0), P("router", 0.88, 0.40, 0.8)])
G("51 Yes, the information would remain.", "room",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.50, 0.9), P("laptop", 0.80, 0.66, 0.8)])
G("52 But when the power goes, the internet and servers stop, and digital storage decays within decades.", "nightroom",
  [C("P", 0.40, "sad", 1)], [P("router", 0.70, 0.40, 1.0), P("nosignal", 0.84, 0.30, 0.8)])
G("53 More importantly, being able to read a surgery book...", "hospital",
  [C("P", 0.40, "read", 1)], [P("book", 0.62, 0.50, 1.0), P("mask", 0.82, 0.36, 0.8)])
G("54 does not give the hands of a doctor who learned ten years in the operating room.", "hospital",
  [C("P", 0.30, "think", 1), C("F", 0.60, "hold", -1)], [P("clock", 0.84, 0.28, 0.8), P("heart", 0.46, 0.26, 0.7)])
G("55 Real knowledge lives not on paper but in the trained brains and hands of people.", "classroom",
  [C("P", 0.40, "point", 1)], [P("brain", 0.66, 0.30, 1.0), P("book", 0.84, 0.50, 0.8)])
G("56 So how long would rebuilding take?", "plain",
  [C("P", 0.40, "think", 1)], [P("hourglass", 0.68, 0.40, 1.0), P("house", 0.86, 0.66, 0.8)])

# ---- P10 (57-62): rebuilding ----
G("57 Survivors would gather in river valleys, easy to farm and good for solar power...", "farm",
  [C("P", 0.30, "carry", 1), C("F", 0.56, "walk", 1, None, 0.70)], [P("plant", 0.84, 0.66, 1.0), P("sun", 0.88, 0.20, 0.8)])
G("58 collecting paper books and teaching a new generation.", "classroom",
  [C("P", 0.30, "point", 1), C("F", 0.62, "read", -1)], [P("book", 0.46, 0.50, 0.9), P("board", 0.84, 0.40, 0.8)])
G("59 Modern technology could take one or two generations to return, and some might stop for a century.", "factory",
  [C("P", 0.40, "sad", 1)], [P("hourglass", 0.66, 0.40, 1.0), P("closed", 0.84, 0.30, 0.8)])
G("60 Here a question about human progress appears.", "sunset",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.24, 1.0), P("chartup", 0.82, 0.30, 0.8)])
G("61 Is our knowledge really safe in books and computers...", "room",
  [C("P", 0.40, "read", 1)], [P("bookshelf", 0.72, 0.66, 1.0), P("laptop", 0.88, 0.66, 0.7)])
G("62 or does a whole civilization slide back once too few people use and pass on that knowledge?", "night",
  [C("P", 0.40, "sad", 1)], [P("chartdown", 0.70, 0.30, 1.0), P("closed", 0.86, 0.34, 0.8)])

# ---- P11 (63-69): languages and culture ----
G("63 The third area is the loss of culture and language.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.68, 0.32, 1.0), P("book", 0.86, 0.50, 0.8)])
G("64 Of nearly seven thousand languages spoken today, about half are already close to dying out.", "classroom",
  [C("P", 0.40, "stand", 1)], [P("globe", 0.66, 0.30, 1.0), P("chartdown", 0.84, 0.30, 0.8)])
G("65 With only one hundred million people, thousands of minority languages could vanish within one generation.", "plain",
  [C("P", 0.30, "wave", 1), C("F", 0.62, "sad", -1)], [P("hourglass", 0.86, 0.40, 0.8), P("map", 0.46, 0.26, 0.7)])
G("66 Losing a language is not only losing words...", "room",
  [C("P", 0.40, "sad", 1)], [P("book", 0.64, 0.50, 0.9), P("mic", 0.82, 0.50, 0.8)])
G("67 it loses that people's poems, oral history, folk medicine and whole view of the world.", "sunset",
  [C("P", 0.30, "read", 1), C("F", 0.60, "sit", -1)], [P("lotus", 0.84, 0.66, 0.9), P("leaf", 0.46, 0.30, 0.8)])
G("68 Scattered survivors would move together into bigger hub towns, for food, schooling and safety...", "street",
  [C("P", 0.30, "walk", 1, None, 0.50), C("F", 0.10, "carry", 1, None, 0.32)], [P("house", 0.84, 0.66, 1.0), P("bag", 0.66, 0.66, 0.7), PIG()])
G("69 With one shared language, local music, traditional food and customs could slowly fade.", "plain",
  [C("P", 0.40, "sad", 1)], [P("radio", 0.66, 0.50, 0.9), P("pagoda", 0.84, 0.66, 0.8)])

# ---- P12 (70-72): what humanity is ----
G("70 Then we must ask ourselves a deep question.", "night",
  [C("P", 0.40, "think", 1)], [P("moon", 0.80, 0.22, 1.0), P("bulb", 0.62, 0.26, 0.8)])
G("71 Is humankind just the number of living bodies...", "plain",
  [C("P", 0.26, "stand", 1)], [P("crowd", 0.74, 0.66), P("chart", 0.46, 0.28, 0.8)])
G("72 or the languages, arts and heritage we create and keep together?", "sunset",
  [C("P", 0.40, "happy", 1)], [P("pagoda", 0.78, 0.66, 1.0), P("book", 0.60, 0.50, 0.8)])

# ---- P13 (73-78): loneliness, then each other ----
G("73 Think too of the silence in the mind of the survivors, beyond machines and numbers.", "nightroom",
  [C("P", 0.48, "sit", -1)], [P("sofa", 0.50, 0.66, 1.1), P("clock", 0.18, 0.30, 0.9)])
G("74 People are by nature social creatures.", "street",
  [C("P", 0.30, "wave", 1), C("F", 0.62, "wave", -1)], [P("heart", 0.46, 0.26, 0.9), P("house", 0.86, 0.66, 0.9), PIG()])
G("75 The loneliness of walking among empty flats and malls, and grief for lost loved ones, would be huge.", "night",
  [C("P", 0.30, "walk", 1, None, 0.52)], [P("shop", 0.80, 0.66, 0.9), P("closed", 0.80, 0.30, 0.8)])
G("76 Soon the survivors would look for each other...", "street",
  [C("P", 0.20, "walk", 1, None, 0.40), C("F", 0.80, "walk", -1, None, 0.60)], [P("tree", 0.50, 0.66, 0.8), PIG()])
G("77 light fires in wide squares and cook together...", "sunset",
  [C("P", 0.30, "carry", 1), C("F", 0.64, "happy", -1)], [P("flame", 0.48, 0.66, 0.9), P("cup", 0.82, 0.50, 0.7)])
G("78 However wide the world, people cannot live apart; they will surely rebuild families and communities.", "farm",
  [C("P", 0.30, "happy", 1)], [P("family", 0.66, 0.66, 1.0), P("house", 0.88, 0.66, 0.9)])

# ---- P14 (79-81): the two sides ----
G("79 Summing up the two sides we have discussed...", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.44, 1.1), P("board", 0.88, 0.40, 0.8)])
G("80 On one side, fewer people bring abundance, a recovering climate and nature breathing again.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("tree", 0.80, 0.66, 1.0), P("leaf", 0.62, 0.30, 0.9)])
G("81 On the other, economic collapse, lost skills and thousands of lost languages and cultures.", "factory",
  [C("P", 0.40, "sad", 1)], [P("chartdown", 0.70, 0.30, 1.0), P("closed", 0.86, 0.34, 0.8)])

# ---- P15 (82-87): the answer is both ----
G("82 So the answer is both.", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.44, 1.1), P("bulb", 0.20, 0.24, 0.8)])
G("83 This question does not say fewer people is better, nor that more people is simply good...", "plain",
  [C("P", 0.26, "think", 1)], [P("crowd", 0.74, 0.66), P("scales", 0.46, 0.28, 0.7)])
G("84 The real truth is that population is not automatically a burden...", "plain",
  [C("P", 0.40, "stand", 1)], [P("chain", 0.68, 0.30, 1.0), P("globe", 0.84, 0.30, 0.8)])
G("85 nor automatically a strength.", "sky",
  [C("P", 0.40, "sad", 1)], [P("chartup", 0.70, 0.30, 1.0), P("chartdown", 0.86, 0.30, 0.8)])
G("86 Eight billion people who are selfish and destroy nature can become a burden...", "factory",
  [C("P", 0.40, "sad", 1)], [P("flame", 0.70, 0.66, 0.9), P("chartdown", 0.86, 0.30, 0.8)])
G("87 but when they work together and share knowledge and kindness, they become the greatest force to make the world beautiful.", "sunset",
  [C("P", 0.30, "happy", 1), C("F", 0.58, "wave", -1)], [P("heart", 0.44, 0.26, 0.9), P("globe", 0.84, 0.30, 0.9)])

# ---- P16 (88-91): back to the silent street ----
G("88 Well...", "street",
  [C("P", 0.40, "stand", 1)], [P("clock", 0.72, 0.30, 1.0), P("tree", 0.88, 0.66, 0.8), PIG()])
G("89 Now let's go back to the silent main street at eight in the morning where you stood at the start.", "street",
  [C("P", 0.24, "walk", 1, None, 0.50)], [P("clock", 0.72, 0.30, 1.0, "ရှစ်နာရီ"), P("pole", 0.86, 0.66, 0.9), PIG()])
G("90 On a road with no car sounds...", "street",
  [C("P", 0.40, "stand", 1)], [P("car", 0.76, 0.86, 1.0), P("leaf", 0.20, 0.40, 0.8)])
G("91 picture the moment when only your footsteps are heard, the one left of eighty.", "plain",
  [C("P", 0.30, "stand", 1)], [P("sun", 0.86, 0.20, 0.9), P("crowd", 0.76, 0.66)])

# ---- P17 (92-95): the question for you ----
G("92 Before you go back into today's noisy world, I'd like to leave you one question.", "sunset",
  [C("P", 0.40, "point", 1)], [P("bulb", 0.66, 0.24, 1.0), P("heart", 0.82, 0.28, 0.8)])
G("93 If only one hundred million people were left and you had to build a new community...", "farm",
  [C("P", 0.40, "carry", 1)], [P("house", 0.80, 0.66, 1.0), P("plant", 0.62, 0.66, 0.8)])
G("94 who would you look for first, to have beside you...", "street",
  [C("P", 0.30, "wave", 1), C("F", 0.70, "walk", -1, None, 0.52)], [P("heart", 0.50, 0.26, 0.9), PIG()])
G("95 and doesn't that answer show who matters most in your life today?", "sunset",
  [C("P", 0.30, "happy", 1)], [P("family", 0.66, 0.66, 1.0), P("heart", 0.84, 0.26, 0.9)])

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
    0: [R(0, camera="push-in"), R(1, camera="pan-right")],
    3: [R(3, camera="push-in"),
        B([C("P", 0.30, "point", 1)], [P("pole", 0.62, 0.66, 1.0), P("closed", 0.84, 0.30, 0.8), PIG()], "street", "pan-left")],
    17: [R(17, camera="pull-out"),
         B([C("P", 0.40, "stand", 1)], [P("globe", 0.68, 0.30, 1.0), P("chain", 0.84, 0.30, 0.8)], "sky", "pan-right")],
    21: [R(21, camera="push-in"),
         B([C("P", 0.40, "wave", 1)], [P("globe", 0.68, 0.30, 1.0), P("hourglass", 0.86, 0.40, 0.8)], "sky", "pan-left")],
    24: [R(24, camera="push-in"),
         B([C("P", 0.40, "carry", 1)], [P("plant", 0.66, 0.66, 1.0), P("factory", 0.86, 0.66, 0.7)], "farm", "pan-right"),
         B([C("P", 0.40, "point", 1)], [P("chartup", 0.70, 0.30, 1.1, "၂၀၂၂"), P("globe", 0.86, 0.36, 0.8)], "classroom", "pull-out")],
    26: [R(26, camera="push-in"),
         B([C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("brain", 0.82, 0.28, 0.9)], "office", "pan-left")],
    27: [R(27, camera="push-in"),
         B([C("P", 0.40, "carry", 1)], [P("shovel", 0.66, 0.66, 1.0), P("tower", 0.86, 0.66, 0.8)], "factory", "pan-right"),
         B([C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("robot", 0.84, 0.66, 0.8)], "office", "pull-out"),
         B([C("P", 0.40, "think", 1)], [P("heart", 0.68, 0.30, 1.0), P("mask", 0.84, 0.36, 0.8)], "hospital", "pan-left")],
    29: [R(29, camera="pan-right"),
         B([C("P", 0.30, "point", 1)], [P("ship", 0.70, 0.66, 1.0), P("globe", 0.86, 0.30, 0.8)], "plain", "push-in")],
    31: [R(31, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("tree", 0.80, 0.66, 1.0), P("coin", 0.62, 0.30, 0.9)], "plain", "pan-right")],
    33: [R(33, camera="push-in"),
         B([C("P", 0.40, "stretch", 1)], [P("sun", 0.86, 0.20, 0.9), P("house", 0.76, 0.66, 1.0)], "sunset", "pull-out")],
    35: [R(35, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("ship", 0.72, 0.66, 1.0), P("fish", 0.56, 0.40, 0.9), P("fish", 0.88, 0.34, 0.7)], "plain", "pan-right"),
         B([C("P", 0.30, "walk", 1, None, 0.50)], [P("tree", 0.76, 0.66, 1.0), P("plant", 0.90, 0.66, 0.8), PIG()], "street", "pull-out")],
    37: [R(37, camera="pan-right"),
         B([C("P", 0.30, "wave", 1)], [P("elephant", 0.72, 0.66, 1.0), P("bird", 0.86, 0.24, 0.8)], "plain", "push-in")],
    38: [R(38, camera="push-in"),
         B([C("P", 0.40, "stretch", 1)], [P("leaf", 0.64, 0.30, 0.9), P("tree", 0.84, 0.66, 1.0)], "farm", "pan-left")],
    39: [R(39, camera="push-in"),
         B([C("P", 0.40, "stand", 1)], [P("shop", 0.78, 0.66, 0.9), P("closed", 0.78, 0.28, 0.8), PIG()], "street", "pan-right")],
    40: [R(40, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("gauge", 0.68, 0.32, 1.0), P("flame", 0.86, 0.66, 0.8)], "factory", "pan-left"),
         B([C("P", 0.30, "sad", 1)], [P("wall", 0.70, 0.66, 1.0), P("gauge", 0.86, 0.32, 0.8)], "plain", "pull-out")],
    42: [R(42, camera="push-in"),
         B([C("P", 0.40, "sad", 1)], [P("flame", 0.70, 0.66, 1.0), P("closed", 0.86, 0.30, 0.8)], "factory", "pan-right"),
         B([C("P", 0.40, "stand", 1)], [P("fridge", 0.72, 0.66, 1.0), P("fish", 0.56, 0.50, 0.7)], "kitchen", "pull-out")],
    43: [R(43, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("chart", 0.70, 0.30, 1.0), P("coin", 0.86, 0.30, 0.8)], "office", "pan-right"),
         B([C("P", 0.40, "stand", 1)], [P("mask", 0.68, 0.36, 1.0), P("pill", 0.84, 0.40, 0.8)], "hospital", "pull-out"),
         B([C("P", 0.40, "type", 1)], [P("tower", 0.72, 0.66, 0.9), P("gauge", 0.88, 0.32, 0.8)], "factory", "pan-left")],
    49: [R(49, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("tower", 0.72, 0.66, 0.9), P("gauge", 0.88, 0.32, 0.8)], "factory", "pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("pill", 0.66, 0.40, 1.0), P("mask", 0.84, 0.36, 0.8)], "hospital", "pull-out")],
    50: [R(50, camera="push-in"),
         B([C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("router", 0.82, 0.40, 0.8)], "office", "pan-left")],
    51: [R(51, camera="push-in"), R(52, camera="pan-right")],
    53: [R(53, camera="push-in"), R(54, camera="pull-out")],
    56: [R(56, camera="push-in"), R(57, camera="pan-right")],
    59: [B([C("P", 0.40, "think", 1)], [P("hourglass", 0.66, 0.40, 1.0), P("gradcap", 0.84, 0.30, 0.8)], "classroom", "push-in"),
         B([C("P", 0.40, "sad", 1)], [P("closed", 0.70, 0.30, 1.0), P("robot", 0.86, 0.66, 0.8)], "factory", "pan-left")],
    62: [R(62, camera="push-in"),
         B([C("P", 0.40, "carry", 1)], [P("house", 0.80, 0.66, 1.0), P("plant", 0.62, 0.66, 0.8)], "farm", "pan-right")],
    65: [R(65, camera="push-in"),
         B([C("P", 0.40, "stand", 1)], [P("mic", 0.66, 0.50, 0.9), P("hourglass", 0.84, 0.40, 0.8)], "classroom", "pan-left")],
    68: [R(68, camera="pan-right"),
         B([C("P", 0.40, "carry", 1)], [P("plant", 0.66, 0.66, 1.0), P("house", 0.86, 0.66, 0.8)], "farm", "push-in"),
         B([C("P", 0.30, "point", 1), C("F", 0.62, "read", -1)], [P("book", 0.46, 0.50, 0.9), P("board", 0.84, 0.40, 0.8)], "classroom", "pull-out")],
    69: [R(69, camera="push-in"),
         B([C("P", 0.40, "stand", 1)], [P("cup", 0.62, 0.50, 0.8), P("fish", 0.78, 0.50, 0.8)], "kitchen", "pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("pagoda", 0.78, 0.66, 1.0), P("candles", 0.60, 0.50, 0.8)], "sunset", "pull-out")],
    75: [R(75, camera="pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("family", 0.70, 0.66, 0.9), P("mirror", 0.20, 0.46, 0.9)], "bedroom", "push-in")],
    78: [R(78, camera="push-in"),
         B([C("P", 0.30, "wave", 1), C("F", 0.62, "wave", -1)], [P("heart", 0.46, 0.26, 0.9), P("house", 0.86, 0.66, 0.9)], "street", "pan-left")],
    80: [R(80, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("ship", 0.74, 0.66, 1.0), P("fish", 0.58, 0.40, 0.9)], "plain", "pan-right")],
    81: [R(81, camera="push-in"),
         B([C("P", 0.40, "stand", 1)], [P("book", 0.66, 0.50, 0.9), P("chain", 0.84, 0.30, 0.8)], "classroom", "pan-left")],
    82: [R(82, camera="push-in"), R(83, camera="pull-out")],
    87: [R(87, camera="push-in"),
         B([C("P", 0.30, "carry", 1), C("F", 0.62, "happy", -1)], [P("plant", 0.46, 0.66, 0.9), P("heart", 0.80, 0.26, 0.9)], "farm", "pan-right")],
    88: [R(88, bg="sky", camera="push-in"), R(89, camera="pan-right")],
    90: [R(90, camera="push-in"),
         B([C("P", 0.24, "walk", 1, None, 0.60)], [P("tree", 0.86, 0.66, 0.9), PIG()], "street", "pan-right"),
         R(91, camera="pull-out")],
}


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
        lay_on_furniture(s, s["bg"])
    for i, bl in BEATS.items():
        for b in bl:
            lay_on_furniture(b, b.get("bg", SHOTS[i]["bg"]))
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    for i, bl in BEATS.items():
        SHOTS[i]["beats"] = bl
    with open("examples/tab04/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab04/shots.json")
