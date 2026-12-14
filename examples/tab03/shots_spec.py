# Shot plan for tab03 (a year without work): one entry per script sentence (86, in order), plus beats
# for every group longer than about 7 s. Sentences come from scripts/queue/tab03.txt (narration
# out/tab03/narration.wav, 516.5 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# office, hospital, factory, farm, classroom (src/remotion/shapes/Background.tsx).
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab03/shots_spec.py   (writes examples/tab03/shots.json)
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


def M(kind, x, tx, y=0.86, scale=1.0):
    """A mover that crosses the frame from x to tx (passcar, passbike, passwalker, passpigeon)."""
    return dict(P(kind, x, y, scale), tx=tx)


SHOTS = []


def G(meaning, bg, characters, props=()):
    SHOTS.append({"meaning": meaning, "bg": bg, "characters": list(characters),
                  "props": list(props), "flash": False})


# ---- P0 (0-2): the alarm and the morning rush ----
G("0 This morning, the moment the alarm beside your bed rings, how do you feel?", "bedroom",
  [C("P", 0.42, "lie", 1)], [P("bed", 0.42, 0.66, 1.2), P("clock", 0.70, 0.36, 1.1, "နှိုးစက်သံ")])
G("1 Do you jump up for work, or switch off the alarm and stay under the blanket ten more minutes?", "bedroom",
  [C("P", 0.40, "sit", 1)], [P("bed", 0.42, 0.66, 1.2), P("clock", 0.72, 0.36, 1.0), P("zzz", 0.30, 0.30, 0.9)])
G("2 Forget the traffic, the endless tasks and the month-end accounts for a moment.", "street",
  [C("P", 0.40, "sad", 1)], [P("calendar", 0.78, 0.30, 1.0), P("briefcase", 0.56, 0.66, 0.9),
                             M("passcar", 0.02, 0.96), M("passbike", 0.98, 0.10, 0.86, 0.9)])

# ---- P1 (3-6): no alarm for a year, the whole world at once ----
G("3 From tomorrow morning you no longer need an alarm.", "bedroom",
  [C("P", 0.44, "stretch", 1)], [P("bed", 0.30, 0.66, 1.1), P("sun", 0.80, 0.24, 0.9), P("clock", 0.62, 0.36, 0.9)])
G("4 For the next three hundred and sixty-five days.", "sky",
  [C("P", 0.36, "walk", 1, None, 0.56)], [P("calendar", 0.78, 0.30, 1.1, "ရက်ပေါင်း"), P("tree", 0.12, 0.66, 1.0),
                                         M("passpigeon", 0.95, 0.20, 0.24)])
G("5 Within a year, your rent, bills and food are all covered.", "kitchen",
  [C("P", 0.36, "happy", 1)], [P("fridge", 0.80, 0.66, 1.0), P("coin", 0.56, 0.32, 1.0, "အိမ်လခ"), P("table", 0.58, 0.66, 1.0)])
G("6 Not only you: everyone on Earth stops work for a whole year.", "street",
  [C("P", 0.30, "wave", 1), C("F", 0.62, "wave", -1)], [P("globe", 0.84, 0.30, 1.0), P("family", 0.86, 0.66, 0.9),
                                                       M("passwalker", 0.98, 0.10)])

# ---- P2 (7-11): first joy, then the doubt ----
G("7 At first it sounds like the paradise every human has dreamed of.", "sunset",
  [C("P", 0.40, "wide", 1)], [P("sun", 0.78, 0.26, 1.1), P("bird", 0.30, 0.24, 0.9), P("tree", 0.12, 0.66, 1.0)])
G("8 It seems like one long paid holiday.", "room",
  [C("P", 0.48, "sit", 1)], [P("sofa", 0.50, 0.66, 1.2), P("tv", 0.82, 0.62, 1.0), P("cup", 0.30, 0.58, 0.8)])
G("9 But think past the first week of comfort.", "room",
  [C("P", 0.44, "think", -1)], [P("calendar", 0.18, 0.30, 1.0), P("sofa", 0.70, 0.66, 1.0)])
G("10 If everyone could stop working for a whole year, would that free time help the world?", "street",
  [C("P", 0.40, "glance", 1)], [P("globe", 0.78, 0.28, 1.0), P("shutter", 0.20, 0.66, 0.9),
                               M("passpigeon", 0.05, 0.90, 0.22)])
G("11 Or would our economy, skills and life goals quietly fall apart?", "night",
  [C("P", 0.42, "sad", 1)], [P("chartdown", 0.76, 0.32, 1.1, "စီးပွားရေး"), P("gradcap", 0.20, 0.30, 0.9)])

# ---- P3 (12-13): the plan for today ----
G("12 Today let us step together into a world with a year of no work.", "sky",
  [C("P", 0.20, "walk", 1, None, 0.50), C("F", 0.08, "walk", 1, None, 0.34)],
  [P("globe", 0.80, 0.28, 1.1), P("tree", 0.88, 0.66, 1.0)])
G("13 Because we will test what happens if we stop working, one area at a time.", "classroom",
  [C("P", 0.40, "point", 1)], [P("chart", 0.72, 0.30, 1.0), P("brain", 0.86, 0.32, 0.9)])

# ---- P4 (14-16): history, hunters and gatherers ----
G("14 In history, the long working hours we know now are recent.", "plain",
  [C("P", 0.40, "read", 1)], [P("book", 0.62, 0.52, 1.0), P("hourglass", 0.82, 0.44, 1.0)])
G("15 Anthropologists found early hunter-gatherers spent only a few hours a day finding food.", "sky",
  [C("P", 0.34, "carry", 1, None, 0.52)], [P("fish", 0.62, 0.50, 1.0), P("tree", 0.86, 0.66, 1.1),
                                          P("goat", 0.14, 0.66, 0.9)])
G("16 The rest of their time went to rest, stories and friends.", "sunset",
  [C("P", 0.30, "sit", 1), C("F", 0.60, "happy", -1)], [P("flame", 0.46, 0.66, 0.9), P("family", 0.84, 0.66, 0.9)])

# ---- P5 (17-20): farming, factories, Keynes, still tired ----
G("17 Later, with farming and the factories of the 1700s and 1800s, people worked longer and longer.", "farm",
  [C("P", 0.40, "carry", 1)], [P("shovel", 0.56, 0.66, 1.0), P("cow", 0.82, 0.66, 0.9)])
G("18 In 1930 the economist John Maynard Keynes predicted machines would cut our work to fifteen hours a week.", "classroom",
  [C("P", 0.40, "point", 1)], [P("robot", 0.80, 0.66, 0.9), P("clock", 0.18, 0.30, 0.9, "၁၉၃၀")])
G("19 But in the twenty-first century, people work even more.", "office",
  [C("P", 0.44, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("clock", 0.84, 0.30, 0.9)])
G("20 And they are more tired than ever.", "office",
  [C("P", 0.44, "sad", -1)], [P("zzz", 0.56, 0.28, 0.9), P("briefcase", 0.20, 0.66, 0.9)])

# ---- P6 (21-22): real trials ----
G("21 In recent years Finland ran a basic income trial in 2017 and 2018, paying people monthly with no conditions.", "snow",
  [C("P", 0.40, "hold", 1)], [P("coin", 0.56, 0.40, 1.0, "ဖင်လန်"), P("house", 0.82, 0.66, 1.0), P("flag", 0.16, 0.60, 1.0)])
G("22 But no one has ever seen the whole world stop working for a year at the same time.", "factory",
  [C("P", 0.30, "wide", 1)], [P("globe", 0.16, 0.30, 1.0), P("closed", 0.78, 0.40, 1.0)])

# ---- P7 (23-24): the silent morning ----
G("23 So once the alarms fall silent across the country,", "night",
  [C("P", 0.40, "glance", 1)], [P("moon", 0.80, 0.22, 1.0), P("house", 0.20, 0.66, 1.0), P("clock", 0.60, 0.32, 0.8)])
G("24 let us look at how our mental health, economy and skills would change.", "classroom",
  [C("P", 0.40, "point", 1)], [P("brain", 0.66, 0.30, 1.0), P("chart", 0.84, 0.30, 0.9), P("gradcap", 0.20, 0.30, 0.8)])

# ---- P8 (25-27): mind and creativity, the first months ----
G("25 First: mental health and creativity.", "room",
  [C("P", 0.40, "think", 1)], [P("brain", 0.72, 0.30, 1.1, "စိတ်ကျန်းမာရေး"), P("bulb", 0.84, 0.22, 0.9)])
G("26 In the first month or two without work, society would feel a great relief.", "sky",
  [C("P", 0.40, "stretch", 1)], [P("sun", 0.80, 0.22, 1.0), P("tree", 0.14, 0.66, 1.0), M("passbike", 0.98, 0.10)])
G("27 People would sleep off years of lost sleep, spend time with family, and get healthier.", "bedroom",
  [C("P", 0.42, "sleep", 1)], [P("bed", 0.42, 0.66, 1.2), P("moon", 0.78, 0.24, 0.9)])

# ---- P9 (28-30): curiosity returns ----
G("28 When body and mind are rested, natural curiosity comes back.", "plain",
  [C("P", 0.40, "happy", 1)], [P("bulb", 0.66, 0.26, 1.1), P("plant", 0.16, 0.66, 1.0)])
G("29 The novels, songs and inventions you never got to because you got home at seven too tired...", "nightroom",
  [C("P", 0.40, "type", 1)], [P("desk", 0.56, 0.66, 1.0), P("book", 0.80, 0.52, 0.9), P("lamp", 0.24, 0.66, 0.9)])
G("30 A year free of the pressure to earn could start a new age of art, writing and science.", "classroom",
  [C("P", 0.40, "wide", 1)], [P("book", 0.80, 0.52, 1.0), P("bulb", 0.66, 0.24, 1.0), P("brain", 0.20, 0.30, 0.9)])

# ---- P10 (31-35): the unexpected crisis ----
G("31 But after four or five months, an unexpected mental crisis could appear.", "room",
  [C("P", 0.40, "sad", 1)], [P("calendar", 0.20, 0.30, 1.0), P("clock", 0.80, 0.30, 0.9)])
G("32 Studies of people who suddenly retire or lose their jobs show it.", "office",
  [C("P", 0.40, "carry", -1, None, 0.18)], [P("briefcase", 0.78, 0.66, 0.9), P("closed", 0.86, 0.36, 0.8)])
G("33 When outside schedules and duties disappear, the days blur together.", "room",
  [C("P", 0.40, "lie", 1)], [P("sofa", 0.46, 0.66, 1.2), P("clock", 0.80, 0.30, 0.9), P("calendar", 0.18, 0.30, 0.9)])
G("34 People need a goal to get up for each morning, something to overcome, someone who needs them.", "bedroom",
  [C("P", 0.40, "think", 1)], [P("bed", 0.24, 0.66, 1.0), P("sun", 0.80, 0.22, 0.9), P("heart", 0.62, 0.30, 0.8)])
G("35 Without that order and meaning, free time turns into boredom and anxiety.", "nightroom",
  [C("P", 0.48, "sit", 1)], [P("sofa", 0.50, 0.66, 1.1), P("tv", 0.82, 0.62, 1.0)])

# ---- P11 (36-38): the psychology question ----
G("36 Here a question about psychology appears.", "classroom",
  [C("P", 0.40, "glance", 1)], [P("brain", 0.70, 0.30, 1.1), P("bulb", 0.84, 0.22, 0.8)])
G("37 Does a year without work pressure make people more creative,", "plain",
  [C("P", 0.40, "happy", 1)], [P("bulb", 0.62, 0.24, 1.1), P("book", 0.80, 0.52, 0.9)])
G("38 or do they lose the anchor of purpose and drift into laziness?", "room",
  [C("P", 0.48, "lie", 1)], [P("sofa", 0.50, 0.66, 1.2), P("zzz", 0.64, 0.30, 0.9)])

# ---- P12 (39-43): the economy ----
G("39 The second area is the economic system.", "office",
  [C("P", 0.40, "point", 1)], [P("chart", 0.72, 0.30, 1.1), P("coin", 0.86, 0.36, 0.9)])
G("40 We need to separate two meanings of this thought experiment.", "classroom",
  [C("P", 0.40, "think", -1)], [P("scales", 0.70, 0.46, 1.0), P("bulb", 0.20, 0.24, 0.8)])
G("41 If 'no one works' means no one does anything at all,", "factory",
  [C("P", 0.40, "wide", 1)], [P("closed", 0.20, 0.32, 1.0), P("zzz", 0.62, 0.30, 0.9)])
G("42 no one plants rice, no one cares for patients, no one runs the power stations,", "farm",
  [C("P", 0.40, "sad", 1)], [P("plant", 0.72, 0.66, 1.0), P("tower", 0.88, 0.66, 0.8), P("hospital", 0.14, 0.66, 0.8)])
G("43 then the economy would collapse within a week, not a year.", "street",
  [C("P", 0.40, "wide", -1)], [P("chartdown", 0.70, 0.30, 1.1), P("shutter", 0.20, 0.66, 1.0), P("cart", 0.86, 0.66, 0.9)])

# ---- P13 (44-45): no work, but not no money ----
G("44 But 'not working' could mean not having to work to eat.", "kitchen",
  [C("P", 0.40, "happy", 1)], [P("table", 0.62, 0.66, 1.0), P("cup", 0.62, 0.52, 0.8), P("coin", 0.84, 0.32, 0.9)])
G("45 For example, automated robots or savings set aside in advance could cover the basics.", "factory",
  [C("P", 0.30, "point", 1)], [P("robot", 0.70, 0.66, 1.0), P("parcel", 0.86, 0.62, 0.8)])

# ---- P14 (46-50): who still works ----
G("46 In that case an interesting human trait appears.", "street",
  [C("P", 0.40, "glance", 1)], [P("heart", 0.70, 0.28, 1.0), P("family", 0.84, 0.66, 0.9), M("passwalker", 0.02, 0.96)])
G("47 Even unpaid, doctors, teachers and farmers with a calling would keep working.", "hospital",
  [C("F", 0.66, "hold", -1), C("P", 0.36, "happy", 1)], [P("heart", 0.50, 0.26, 0.9), P("pill", 0.82, 0.50, 0.8)])
G("48 But clearing drains at three in the morning, or dangerous jobs in rain and wind...", "night",
  [C("P", 0.40, "carry", 1)], [P("shovel", 0.58, 0.66, 1.0), P("moon", 0.82, 0.22, 0.9), P("pole", 0.16, 0.66, 1.0)])
G("49 Could robots take over those jobs?", "factory",
  [C("P", 0.30, "think", 1)], [P("robot", 0.66, 0.66, 1.1), P("gauge", 0.86, 0.34, 0.8)])
G("50 Or would the whole society share them out?", "street",
  [C("P", 0.30, "point", 1), C("F", 0.62, "carry", -1)], [P("family", 0.86, 0.66, 0.9), P("shovel", 0.48, 0.66, 0.9)])

# ---- P15 (51-53): the big economic question ----
G("51 So a big question appears for the economy.", "office",
  [C("P", 0.40, "think", 1)], [P("scales", 0.70, 0.46, 1.0), P("chart", 0.86, 0.30, 0.8)])
G("52 Could society run on kindness and duty alone, with no money pressure?", "sunset",
  [C("P", 0.32, "hold", 1), C("F", 0.60, "happy", -1)], [P("heart", 0.46, 0.26, 1.0), P("plant", 0.84, 0.66, 1.0)])
G("53 Or is the need to earn a living what keeps the wheels of society turning?", "factory",
  [C("P", 0.40, "sad", 1)], [P("gauge", 0.76, 0.34, 1.0), P("coin", 0.18, 0.32, 0.9)])

# ---- P16 (54-57): losing skills ----
G("54 The third area: losing skills, and identity.", "classroom",
  [C("P", 0.40, "think", -1)], [P("brain", 0.70, 0.30, 1.0), P("hourglass", 0.20, 0.44, 0.9)])
G("55 Think of a surgeon, a pilot or a software engineer stopping for a whole year.", "hospital",
  [C("P", 0.40, "point", 1)], [P("airplane", 0.24, 0.24, 0.8), P("laptop", 0.62, 0.66, 0.8)])
G("56 Memory in the brain and muscles fades when it is not used.", "plain",
  [C("P", 0.40, "sad", 1)], [P("brain", 0.70, 0.30, 1.0), P("hourglass", 0.84, 0.44, 0.9)])
G("57 After a year, a surgeon's hands might shake and an engineer might fall behind.", "hospital",
  [C("P", 0.40, "wide", 1)], [P("pill", 0.62, 0.50, 0.9), P("hourglass", 0.20, 0.44, 0.9)])

# ---- P17 (58-61): the other side, a fresh start ----
G("58 On the other hand, people are not machines that stay the same.", "factory",
  [C("P", 0.30, "happy", 1)], [P("robot", 0.76, 0.66, 0.9), P("heart", 0.46, 0.26, 0.9)])
G("59 A year's break gives people the chance to rethink their work.", "street",
  [C("P", 0.40, "think", 1)], [P("briefcase", 0.18, 0.66, 0.9), P("bulb", 0.66, 0.24, 0.9), M("passcar", 0.98, 0.10)])
G("60 Without money worries, they could train for a new career.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.62, 0.52, 1.0), P("gradcap", 0.80, 0.30, 0.9)])
G("61 It could free people stuck their whole life in a job they had to choose at twenty.", "office",
  [C("P", 0.42, "walk", 1, None, 0.78)], [P("briefcase", 0.20, 0.66, 0.9), P("sun", 0.88, 0.22, 0.8)])

# ---- P18 (62-66): work and identity ----
G("62 Deeper than skill is the link between work and identity.", "plain",
  [C("P", 0.40, "glance", -1)], [P("mirror", 0.22, 0.46, 1.0), P("briefcase", 0.72, 0.66, 0.9)])
G("63 When we meet a stranger, the first question is usually: what do you do?", "street",
  [C("P", 0.30, "wave", 1), C("F", 0.62, "point", -1)], [P("tag", 0.62, 0.26, 0.9), P("briefcase", 0.86, 0.66, 0.8),
                                                          M("passbike", 0.02, 0.96)])
G("64 Slowly, our job title becomes who we are.", "office",
  [C("P", 0.40, "type", 1)], [P("tag", 0.66, 0.30, 1.0), P("laptop", 0.60, 0.66, 0.8)])
G("65 After a year without work, those labels fall away...", "office",
  [C("P", 0.40, "stand", 1)], [P("tag", 0.66, 0.60, 0.9), P("briefcase", 0.20, 0.66, 0.8)])
G("66 and we have to stand as a parent, a friend, a citizen, without a title.", "sunset",
  [C("P", 0.30, "hold", 1), C("F", 0.58, "happy", -1)], [P("family", 0.82, 0.66, 1.0), P("house", 0.14, 0.66, 0.9)])

# ---- P19 (67-68): dignity or a cage ----
G("67 Is work what gives people dignity and meaning,", "farm",
  [C("P", 0.40, "carry", 1)], [P("plant", 0.66, 0.66, 1.0), P("sun", 0.86, 0.22, 0.9)])
G("68 or has it locked our wide abilities inside a job title?", "office",
  [C("P", 0.40, "sad", -1)], [P("cage", 0.66, 0.66, 1.0), P("tag", 0.86, 0.30, 0.8)])

# ---- P20 (69-71): the neighbourhood and day 366 ----
G("69 In a year of free time, neighbours could help each other, and community bonds could grow.", "street",
  [C("P", 0.30, "carry", 1), C("F", 0.62, "wave", -1)], [P("parcel", 0.44, 0.62, 0.8), P("house", 0.86, 0.66, 1.0),
                                                        M("passwalker", 0.98, 0.10)])
G("70 On day 366, when the alarm rings again,", "bedroom",
  [C("P", 0.42, "sit", 1)], [P("bed", 0.42, 0.66, 1.2), P("clock", 0.72, 0.36, 1.1, "၃၆၆")])
G("71 after that year, no one would see Monday morning the same way again.", "snow",
  [C("P", 0.30, "walk", 1, None, 0.60)], [P("calendar", 0.78, 0.30, 1.0), P("sun", 0.14, 0.22, 0.8)])

# ---- P21 (72): the two views ----
G("72 Summing up: on one side, a year off brings rest, family time and creativity.", "sky",
  [C("P", 0.34, "happy", 1), C("F", 0.62, "wave", -1)], [P("family", 0.86, 0.66, 0.9), P("bulb", 0.52, 0.24, 0.9)])

# ---- P22 (73-74): the other view ----
G("73 On the other side, basic production stops and society could break down.", "factory",
  [C("P", 0.30, "sad", 1)], [P("closed", 0.70, 0.34, 1.0), P("chartdown", 0.86, 0.30, 0.8)])
G("74 and people could lose the daily meaning in their lives.", "nightroom",
  [C("P", 0.48, "sit", -1)], [P("sofa", 0.50, 0.66, 1.1), P("clock", 0.18, 0.30, 0.9)])

# ---- P23 (75-78): the answer is both ----
G("75 So the answer is both.", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.46, 1.1), P("bulb", 0.20, 0.24, 0.8)])
G("76 This question is not saying work is bad...", "office",
  [C("P", 0.40, "happy", 1)], [P("laptop", 0.62, 0.66, 0.8), P("heart", 0.80, 0.28, 0.8)])
G("77 What it really asks is: do we just see work as a way to make a living,", "office",
  [C("P", 0.40, "think", 1)], [P("coin", 0.70, 0.30, 1.0), P("briefcase", 0.20, 0.66, 0.8)])
G("78 or a way to find meaning while helping society with our skills?", "farm",
  [C("P", 0.30, "carry", 1), C("F", 0.62, "happy", -1)], [P("plant", 0.46, 0.66, 1.0), P("heart", 0.80, 0.26, 0.9)])

# ---- P24 (79-81): back to the alarm ----
G("79 Well...", "room",
  [C("P", 0.40, "stand", 1)], [P("lamp", 0.20, 0.66, 0.9), P("plant", 0.84, 0.66, 1.0)])
G("80 Now, think again of the alarm beside your bed that will ring tomorrow morning.", "bedroom",
  [C("P", 0.42, "lie", 1)], [P("bed", 0.42, 0.66, 1.2), P("clock", 0.72, 0.36, 1.1)])
G("81 Tomorrow, the traffic, the tasks and the accounts will be waiting for you again.", "street",
  [C("P", 0.30, "walk", 1, None, 0.66)], [P("briefcase", 0.80, 0.66, 0.9), P("calendar", 0.86, 0.30, 0.8),
                                          M("passcar", 0.98, 0.04), M("passbike", 0.02, 0.96)])

# ---- P25 (82-85): the question for tonight ----
G("82 Tonight before you sleep, ask yourself one question.", "nightroom",
  [C("P", 0.40, "think", 1)], [P("moon", 0.78, 0.22, 1.0), P("lamp", 0.20, 0.66, 0.9)])
G("83 If you never had to worry about money and could stop working for a year,", "sunset",
  [C("P", 0.40, "wide", 1)], [P("sun", 0.80, 0.24, 1.0), P("coin", 0.20, 0.32, 0.8)])
G("84 what would get you out of bed each morning?", "bedroom",
  [C("P", 0.44, "stretch", 1)], [P("sun", 0.80, 0.22, 1.0), P("bed", 0.24, 0.66, 1.0)])
G("85 And that answer will tell you how you really see your work and your life.", "plain",
  [C("P", 0.40, "glance", 1)], [P("mirror", 0.70, 0.46, 1.0), P("heart", 0.86, 0.26, 0.8)])

assert len(SHOTS) == N_SENTENCES, f"expected {N_SENTENCES} entries, got {len(SHOTS)}"


# Beats: a group longer than about 7 s is cut into one scene per beat, each with its own action.
# Key = the sentence index that starts the group (build_storyboard.py --plan).
def B(characters, props, bg=None, camera=None):
    b = {"characters": list(characters), "props": list(props)}
    if bg is not None:
        b["bg"] = bg
    if camera is not None:
        b["camera"] = camera
    return b


BEATS = {
    1: [  # jump up for work ... or snooze
        B([C("P", 0.24, "walk", 1, None, 0.62)], [P("briefcase", 0.84, 0.66, 0.9), P("sun", 0.86, 0.20, 0.8), M("passcar", 0.98, 0.04)], "street", "pan-right"),
        B([C("P", 0.42, "sleep", 1)], [P("bed", 0.42, 0.66, 1.2), P("zzz", 0.56, 0.30, 0.9), P("clock", 0.72, 0.36, 0.9)], camera="pull-out"),
    ],
    2: [  # traffic, endless tasks, then month-end accounts
        B([C("P", 0.40, "sad", 1)], [P("car", 0.70, 0.86, 1.0), M("passcar", 0.02, 0.96), M("passbike", 0.98, 0.10)], "street", "pan-right"),
        B([C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("calendar", 0.84, 0.30, 0.9)], "office", "push-in"),
    ],
    4: [  # 365 days ... rent, bills, food covered
        B([C("P", 0.36, "walk", 1, None, 0.56)], [P("calendar", 0.78, 0.30, 1.1), P("tree", 0.12, 0.66, 1.0), M("passpigeon", 0.95, 0.20, 0.24)], "sky", "pan-right"),
        B([C("P", 0.36, "happy", 1)], [P("fridge", 0.80, 0.66, 1.0), P("coin", 0.56, 0.32, 1.0), P("table", 0.58, 0.66, 1.0)], "kitchen", "push-in"),
    ],
    8: [  # a long paid holiday ... but think past the first week
        B([C("P", 0.48, "sit", 1)], [P("sofa", 0.50, 0.66, 1.2), P("tv", 0.82, 0.62, 1.0), P("cup", 0.30, 0.58, 0.8)], "room", "pull-out"),
        B([C("P", 0.44, "think", -1)], [P("calendar", 0.18, 0.30, 1.0), P("sofa", 0.70, 0.66, 1.0)], "room", "push-in"),
    ],
    10: [
        B([C("P", 0.40, "glance", 1)], [P("globe", 0.78, 0.28, 1.0), P("shutter", 0.20, 0.66, 0.9), M("passpigeon", 0.05, 0.90, 0.22)], "street", "pan-left"),
        B([C("P", 0.40, "think", 1)], [P("globe", 0.74, 0.28, 1.1), P("heart", 0.86, 0.26, 0.8)], "sky", "push-in"),
    ],
    13: [
        B([C("P", 0.40, "point", 1)], [P("chart", 0.72, 0.30, 1.0), P("brain", 0.86, 0.32, 0.9)], "classroom", "pan-right"),
        B([C("P", 0.44, "think", -1)], [P("bulb", 0.20, 0.24, 1.0), P("scales", 0.70, 0.46, 0.9)], "classroom", "push-in"),
    ],
    14: [
        B([C("P", 0.40, "read", 1)], [P("book", 0.62, 0.52, 1.0), P("hourglass", 0.82, 0.44, 1.0)], "plain", "push-in"),
        B([C("P", 0.40, "glance", -1)], [P("clock", 0.20, 0.30, 1.0), P("briefcase", 0.72, 0.66, 0.9)], "office", "pull-out"),
    ],
    15: [  # few hours finding food ... then rest
        B([C("P", 0.30, "carry", 1, None, 0.52)], [P("fish", 0.62, 0.50, 1.0), P("tree", 0.86, 0.66, 1.1), P("goat", 0.14, 0.66, 0.9)], "sky", "pan-right"),
        B([C("P", 0.40, "sit", 1)], [P("tree", 0.70, 0.66, 1.1), P("sun", 0.86, 0.22, 0.8), P("fish", 0.24, 0.50, 0.8)], "sunset", "pull-out"),
    ],
    17: [  # farming ... factories
        B([C("P", 0.40, "carry", 1)], [P("shovel", 0.56, 0.66, 1.0), P("cow", 0.82, 0.66, 0.9)], "farm", "pan-left"),
        B([C("P", 0.30, "carry", 1, None, 0.50)], [P("parcel", 0.66, 0.62, 0.9), P("clock", 0.84, 0.30, 0.8)], "factory", "pan-right"),
    ],
    18: [  # Keynes 1930 ... machines ... fifteen hours
        B([C("P", 0.40, "read", 1)], [P("book", 0.62, 0.52, 1.0), P("clock", 0.18, 0.30, 0.9)], "classroom", "push-in"),
        B([C("P", 0.30, "point", 1)], [P("robot", 0.70, 0.66, 1.0), P("gauge", 0.86, 0.34, 0.8)], "factory", "pan-right"),
        B([C("P", 0.40, "happy", 1)], [P("clock", 0.72, 0.30, 1.1), P("calendar", 0.86, 0.32, 0.8)], "classroom", "pull-out"),
    ],
    19: [  # work even more ... more tired
        B([C("P", 0.44, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("clock", 0.84, 0.30, 0.9)], "office", "push-in"),
        B([C("P", 0.44, "sad", -1)], [P("zzz", 0.56, 0.28, 0.9), P("briefcase", 0.20, 0.66, 0.9)], "office", "pan-left"),
    ],
    21: [  # Finland ... monthly money ... results
        B([C("P", 0.30, "walk", 1, None, 0.50)], [P("flag", 0.16, 0.60, 1.0), P("house", 0.82, 0.66, 1.0)], "snow", "pan-right"),
        B([C("P", 0.40, "hold", 1)], [P("coin", 0.56, 0.40, 1.0), P("calendar", 0.80, 0.30, 0.9)], "snow", "push-in"),
        B([C("P", 0.40, "happy", 1)], [P("chartup", 0.72, 0.30, 1.0), P("heart", 0.86, 0.26, 0.8)], "office", "pull-out"),
    ],
    22: [
        B([C("P", 0.30, "wide", 1)], [P("globe", 0.16, 0.30, 1.0), P("closed", 0.78, 0.40, 1.0)], "factory", "pan-left"),
        B([C("P", 0.40, "think", 1)], [P("globe", 0.72, 0.28, 1.1), M("passpigeon", 0.98, 0.10, 0.22)], "sky", "push-in"),
    ],
    26: [  # relief ... first months
        B([C("P", 0.40, "stretch", 1)], [P("sun", 0.80, 0.22, 1.0), P("tree", 0.14, 0.66, 1.0), M("passbike", 0.98, 0.10)], "sky", "pan-right"),
        B([C("P", 0.30, "happy", 1), C("F", 0.60, "wave", -1)], [P("tree", 0.86, 0.66, 1.0), P("bird", 0.44, 0.22, 0.8)], "sky", "pull-out"),
    ],
    27: [  # sleep ... family ... healthier
        B([C("P", 0.42, "sleep", 1)], [P("bed", 0.42, 0.66, 1.2), P("moon", 0.78, 0.24, 0.9)], "bedroom", "push-in"),
        B([C("P", 0.30, "happy", 1)], [P("family", 0.70, 0.66, 1.0), P("table", 0.48, 0.66, 0.9)], "kitchen", "pan-left"),
        B([C("P", 0.30, "walk", 1, None, 0.64)], [P("tree", 0.84, 0.66, 1.0), P("heart", 0.50, 0.24, 0.8), M("passpigeon", 0.95, 0.10, 0.22)], "sky", "pan-right"),
    ],
    29: [  # novels, songs, inventions you never got to
        B([C("P", 0.40, "walk", 1, None, 0.60)], [P("house", 0.82, 0.66, 1.0), P("moon", 0.20, 0.22, 0.9), M("passcar", 0.98, 0.04)], "night", "pan-right"),
        B([C("P", 0.40, "type", 1)], [P("desk", 0.56, 0.66, 1.0), P("book", 0.80, 0.52, 0.9), P("lamp", 0.24, 0.66, 0.9)], "nightroom", "push-in"),
    ],
    34: [
        B([C("P", 0.40, "sit", 1)], [P("bed", 0.42, 0.66, 1.1), P("sun", 0.80, 0.22, 0.9)], "bedroom", "pull-out"),
        B([C("P", 0.30, "walk", 1, None, 0.62)], [P("heart", 0.80, 0.26, 0.9), P("family", 0.86, 0.66, 0.9)], "street", "pan-right"),
    ],
    39: [  # economic system ... two meanings
        B([C("P", 0.40, "point", 1)], [P("chart", 0.72, 0.30, 1.1), P("coin", 0.86, 0.36, 0.9)], "office", "push-in"),
        B([C("P", 0.40, "think", -1)], [P("scales", 0.70, 0.46, 1.0), P("bulb", 0.20, 0.24, 0.8)], "classroom", "pan-left"),
    ],
    45: [
        B([C("P", 0.30, "point", 1)], [P("robot", 0.70, 0.66, 1.0), P("parcel", 0.86, 0.62, 0.8)], "factory", "pan-right"),
        B([C("P", 0.40, "hold", 1)], [P("coin", 0.56, 0.40, 1.0), P("house", 0.82, 0.66, 0.9)], "kitchen", "push-in"),
    ],
    47: [  # doctors ... teachers ... farmers
        B([C("F", 0.66, "hold", -1), C("P", 0.36, "happy", 1)], [P("heart", 0.50, 0.26, 0.9), P("pill", 0.82, 0.50, 0.8)], "hospital", "push-in"),
        B([C("P", 0.40, "point", 1)], [P("book", 0.70, 0.52, 0.9), P("gradcap", 0.86, 0.30, 0.8)], "classroom", "pan-right"),
        B([C("P", 0.40, "carry", 1)], [P("plant", 0.66, 0.66, 1.0), P("cow", 0.86, 0.66, 0.9)], "farm", "pull-out"),
    ],
    48: [  # drains at 3am ... rain and wind
        B([C("P", 0.40, "carry", 1)], [P("shovel", 0.58, 0.66, 1.0), P("moon", 0.82, 0.22, 0.9), P("clock", 0.20, 0.30, 0.8)], "night", "push-in"),
        B([C("P", 0.40, "sad", -1)], [P("pole", 0.70, 0.66, 1.0), P("cable", 0.50, 0.34, 0.9)], "snow", "pan-left"),
    ],
    52: [
        B([C("P", 0.32, "hold", 1), C("F", 0.60, "happy", -1)], [P("heart", 0.46, 0.26, 1.0), P("plant", 0.84, 0.66, 1.0)], "sunset", "push-in"),
        B([C("P", 0.30, "carry", 1), C("F", 0.62, "carry", -1)], [P("parcel", 0.46, 0.62, 0.9), P("house", 0.86, 0.66, 0.9), M("passwalker", 0.98, 0.10)], "street", "pan-right"),
    ],
    55: [  # surgeon, pilot, engineer
        B([C("P", 0.40, "point", 1)], [P("pill", 0.62, 0.50, 0.9), P("heart", 0.80, 0.26, 0.8)], "hospital", "push-in"),
        B([C("P", 0.40, "glance", 1)], [P("airplane", 0.64, 0.24, 1.1), P("sun", 0.86, 0.20, 0.8)], "sky", "pan-right"),
        B([C("P", 0.40, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("clock", 0.84, 0.30, 0.8)], "office", "pull-out"),
    ],
    57: [  # hands shake ... tech falls behind
        B([C("P", 0.40, "wide", 1)], [P("pill", 0.62, 0.50, 0.9), P("hourglass", 0.20, 0.44, 0.9)], "hospital", "push-in"),
        B([C("P", 0.40, "sad", -1)], [P("laptop", 0.62, 0.66, 0.9), P("robot", 0.84, 0.66, 0.8)], "office", "pan-left"),
    ],
    61: [  # stuck at twenty ... freed
        B([C("P", 0.42, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("cage", 0.84, 0.66, 0.8)], "office", "push-in"),
        B([C("P", 0.42, "walk", 1, None, 0.78)], [P("briefcase", 0.20, 0.66, 0.9), P("sun", 0.88, 0.22, 0.8)], "office", "pan-right"),
    ],
    69: [  # neighbours help ... community bonds grow
        B([C("P", 0.30, "carry", 1), C("F", 0.62, "wave", -1)], [P("parcel", 0.44, 0.62, 0.8), P("house", 0.86, 0.66, 1.0), M("passwalker", 0.98, 0.10)], "street", "pan-right"),
        B([C("P", 0.30, "hold", 1), C("F", 0.60, "happy", -1)], [P("plant", 0.46, 0.66, 1.0), P("tree", 0.86, 0.66, 1.0)], "sky", "push-in"),
        B([C("P", 0.30, "happy", 1), C("F", 0.58, "wave", -1)], [P("family", 0.84, 0.66, 1.0), P("flame", 0.44, 0.66, 0.8)], "sunset", "pull-out"),
    ],
    72: [  # sum up ... rest, family, creativity
        B([C("P", 0.40, "point", 1)], [P("scales", 0.70, 0.46, 1.1), P("bulb", 0.20, 0.24, 0.8)], "classroom", "push-in"),
        B([C("P", 0.42, "sleep", 1)], [P("bed", 0.42, 0.66, 1.2), P("moon", 0.78, 0.24, 0.8)], "bedroom", "pan-left"),
        B([C("P", 0.34, "happy", 1), C("F", 0.62, "wave", -1)], [P("family", 0.86, 0.66, 0.9), P("tree", 0.12, 0.66, 1.0)], "sky", "pan-right"),
        B([C("P", 0.40, "type", 1)], [P("desk", 0.56, 0.66, 1.0), P("bulb", 0.70, 0.24, 0.9), P("lamp", 0.22, 0.66, 0.9)], "nightroom", "pull-out"),
    ],
    73: [  # production stops ... society breaks down
        B([C("P", 0.30, "sad", 1)], [P("closed", 0.70, 0.34, 1.0), P("chartdown", 0.86, 0.30, 0.8)], "factory", "pan-left"),
        B([C("P", 0.40, "wide", -1)], [P("shutter", 0.20, 0.66, 1.0), P("cart", 0.80, 0.66, 0.9)], "street", "pull-out"),
    ],
    81: [  # traffic, tasks, accounts waiting
        B([C("P", 0.30, "walk", 1, None, 0.66)], [P("briefcase", 0.80, 0.66, 0.9), M("passcar", 0.98, 0.04), M("passbike", 0.02, 0.96)], "street", "pan-right"),
        B([C("P", 0.44, "type", 1)], [P("laptop", 0.62, 0.66, 0.9), P("calendar", 0.84, 0.30, 0.9)], "office", "push-in"),
    ],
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
    with open("examples/tab03/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab03/shots.json")
