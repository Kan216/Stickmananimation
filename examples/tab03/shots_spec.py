# Shot plan for tab03 (a year without work): one entry per script sentence (86, in order).
# Sentences come from scripts/queue/tab03.txt (narration out/tab03/narration.wav), split like align_sentences.py.
# Each entry is one scene: a setting (`bg`), the figure acting on it (`characters`), and props that match the sentence.
# Run from the repo root:  python3 examples/tab03/shots_spec.py   (writes examples/tab03/shots.json)
import json

N_SENTENCES = 86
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


# 0-7: the alarm, the first morning, the year without work begins.
G("0 You hear the alarm clock beside your bed this morning.", "bedroom",
  [C("P", 0.40, "stretch", 1, 0.74)], [P("clock", 0.20, 0.34, 1.0), P("bed", 0.60, 0.66, 1.0)])
G("1 Did you jump up ready for work, or press snooze?", "bedroom",
  [C("P", 0.40, "think", 1, 0.74)], [P("phone", 0.76, 0.54, 0.9), P("clock", 0.20, 0.34, 1.0)])
G("2 Traffic jams, endless tasks, month-end deadlines.", "street",
  [C("P", 0.40, "stand", 1)], [P("car", 0.20, 0.86, 1.0), P("calendar", 0.78, 0.34, 1.0)])
G("3 Imagine no alarm tomorrow morning.", "bedroom",
  [C("P", 0.40, "stretch", 1, 0.74)], [P("bed", 0.62, 0.66, 1.0), P("sun", 0.20, 0.26, 0.8)])
G("4 For the next three hundred and sixty-five days.", "sky",
  [C("P", 0.40, "wide", 1)], [P("calendar", 0.72, 0.30, 1.0), P("moon", 0.22, 0.26, 0.9)])
G("5 Within a year, your rent, electricity, water and food bills are paid by a fund.", "room",
  [C("P", 0.40, "happy", 1)], [P("house", 0.22, 0.66, 1.0), P("coin", 0.76, 0.40, 0.9)])
G("6 Not only you, but everyone on Earth rests from work for a whole year.", "street",
  [C("P", 0.36, "wave", 1), C("F", 0.66, "wave", -1)], [P("globe", 0.80, 0.34, 1.0), P("family", 0.22, 0.66, 1.0)])

# 7-13: the first week is pure joy; then the question of what comes next.
G("7 At first, it is the dream every human has had: a pure holiday.", "bedroom",
  [C("P", 0.40, "lie", 1, 0.74)], [P("bed", 0.44, 0.66, 1.1), P("dream", 0.74, 0.30, 1.0)])
G("8 It feels like a paid year off, a well-earned break.", "sunset",
  [C("P", 0.40, "sit", 1, 0.74)], [P("sofa", 0.64, 0.66, 1.0), P("sun", 0.20, 0.24, 0.9)])
G("9 But after the first week of comfort, think further ahead.", "room",
  [C("P", 0.40, "think", 1)], [P("clock", 0.76, 0.34, 1.0), P("book", 0.22, 0.56, 0.9)])
G("10 If everyone could live a year without working, what would happen?", "plain",
  [C("P", 0.40, "point", 1)], [P("plant", 0.22, 0.66, 1.0), P("globe", 0.76, 0.34, 1.0)])
G("11 Our economy, our skills, and our life goals would all be tested.", "night",
  [C("P", 0.40, "point", 1)], [P("chart", 0.22, 0.36, 1.0), P("gradcap", 0.74, 0.30, 0.9)])
G("12 Today, we step together into a world with no work for a year.", "sky",
  [C("P", 0.40, "walk", 1)], [P("globe", 0.78, 0.34, 1.0), P("pole", 0.20, 0.66, 1.0)])
G("13 Why? Because we want to know what happens if we stop working.", "street",
  [C("P", 0.40, "think", -1)], [P("shop", 0.74, 0.66, 1.0), P("stall", 0.22, 0.66, 0.9)])

# 14-17: history, from hunter-gatherers to farmers.
G("14 Looking back at history, humans spent far more time resting than we do today.", "plain",
  [C("P", 0.40, "sit", 1, 0.74)], [P("tree", 0.20, 0.66, 1.0), P("fish", 0.78, 0.60, 0.9)])
G("15 Anthropologists found that early hunter-gatherers hunted and gathered for only a few hours a day.", "plain",
  [C("P", 0.40, "point", 1)], [P("tree", 0.78, 0.66, 1.0), P("family", 0.22, 0.66, 1.0)])
G("16 The rest of their time went to sleep, stories, and building friendships.", "sunset",
  [C("P", 0.40, "read", 1, 0.74)], [P("family", 0.22, 0.66, 1.0), P("book", 0.72, 0.52, 0.9)])
G("17 Later, with farming, and especially in the eighteenth and nineteenth centuries, work grew longer.", "plain",
  [C("P", 0.40, "carry", 1)], [P("plant", 0.20, 0.66, 1.0), P("shovel", 0.76, 0.66, 1.0)])

# 18-20: 1930 prediction, and today's exhausted workers.
G("18 In 1930, the famous economist John Maynard Keynes predicted that we would work only about fifteen hours a week.", "street",
  [C("P", 0.40, "point", 1)], [P("board", 0.74, 0.36, 1.0), P("clock", 0.22, 0.30, 0.9)])
G("19 Yet even in the twenty-first century, people are still busier and more tired than ever.", "street",
  [C("P", 0.40, "sad", 1)], [P("briefcase", 0.74, 0.66, 0.9), P("clock", 0.22, 0.30, 1.0)])
G("20 They are still exhausted, still worn down.", "room",
  [C("P", 0.40, "lie", 1, 0.74)], [P("bed", 0.60, 0.66, 1.0), P("zzz", 0.74, 0.30, 1.0)])

# 21-27: real trials of basic income and the first sleep.
G("21 In recent years, Finland ran a basic income trial in 2017 and 2018.", "plain",
  [C("P", 0.40, "point", 1)], [P("coin", 0.22, 0.44, 1.0), P("house", 0.76, 0.66, 1.0)])
G("22 But the whole world doing one year at the same time is something else.", "snow",
  [C("P", 0.40, "wide", 1)], [P("globe", 0.20, 0.34, 1.0), P("factory", 0.76, 0.66, 1.0)])
G("23 On the first morning, the alarms across the country fall silent.", "bedroom",
  [C("P", 0.40, "stretch", 1, 0.74)], [P("moon", 0.20, 0.26, 1.0), P("house", 0.76, 0.66, 1.0)])
G("24 Our mental health, our economy and our skills all change in ways no one has seen before.", "room",
  [C("P", 0.40, "think", 1)], [P("brain", 0.76, 0.34, 1.0), P("chart", 0.20, 0.36, 1.0)])
G("25 First, think about mental health and the power to create.", "room",
  [C("P", 0.40, "happy", -1)], [P("heart", 0.74, 0.34, 1.0), P("brain", 0.22, 0.36, 1.0)])
G("26 In the first months of a year without work, people sleep, rest and play.", "room",
  [C("P", 0.40, "sit", 1, 0.74)], [P("sofa", 0.56, 0.66, 1.1), P("zzz", 0.78, 0.30, 1.0)])
G("27 Years of built-up sleep debt are paid back.", "bedroom",
  [C("P", 0.40, "sleep", 1, 0.74)], [P("bed", 0.60, 0.66, 1.0), P("moon", 0.20, 0.24, 0.9)])

# 28-35: the body rests, then the cracks begin.
G("28 When the body and mind are fully rested, a human being's natural curiosity returns.", "plain",
  [C("P", 0.40, "stretch", 1)], [P("sun", 0.20, 0.26, 0.9), P("tree", 0.78, 0.66, 1.0)])
G("29 Every evening, you get home at seven o'clock, too tired to think.", "street",
  [C("P", 0.40, "sit", 1, 0.74)], [P("house", 0.22, 0.66, 1.0), P("sofa", 0.72, 0.66, 1.0)])
G("30 Without the pressure of earning a living, a year could bring art, literature and science.", "nightroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.72, 0.52, 0.9), P("desk", 0.22, 0.66, 1.0), P("bulb", 0.78, 0.22, 0.9)])
G("31 But after a few months, unexpected psychological problems appear.", "room",
  [C("P", 0.40, "sad", 1)], [P("clock", 0.76, 0.34, 1.0), P("zzz", 0.22, 0.30, 1.0)])
G("32 Early retirement and sudden unemployment show the same pattern.", "kitchen",
  [C("P", 0.40, "sad", -1)], [P("chair", 0.22, 0.66, 1.0), P("briefcase", 0.76, 0.66, 0.9)])
G("33 When outside schedules and duties disappear, days lose their shape.", "kitchen",
  [C("P", 0.40, "glance", 1)], [P("desk", 0.22, 0.66, 1.0), P("calendar", 0.76, 0.34, 1.0)])
G("34 People wake each morning without a goal, something to finish, something to prove.", "bedroom",
  [C("P", 0.40, "sit", 1, 0.74)], [P("clock", 0.76, 0.34, 1.0), P("bed", 0.44, 0.66, 1.0)])
G("35 When order and meaning are gone, free time turns into boredom and restlessness.", "room",
  [C("P", 0.40, "glance", 1)], [P("tv", 0.74, 0.44, 1.0), P("clock", 0.22, 0.34, 1.0)])

# 36-41: the psychology question, and the economic thought experiment.
G("36 This is where a question from psychology appears.", "nightroom",
  [C("P", 0.40, "think", 1)], [P("brain", 0.74, 0.34, 1.0), P("bulb", 0.22, 0.26, 1.0)])
G("37 With no work pressure, a year can make people more creative, or leave them dull and empty.", "nightroom",
  [C("P", 0.40, "point", 1)], [P("book", 0.76, 0.52, 0.9), P("brain", 0.22, 0.36, 1.0)])
G("38 Or when the purpose of life falls away, a heavy, aimless laziness takes its place.", "room",
  [C("P", 0.40, "sad", 1, 0.74)], [P("hourglass", 0.74, 0.44, 1.0), P("chair", 0.22, 0.66, 1.0)])
G("39 The second area to look at is the economic system.", "plain",
  [C("P", 0.40, "point", 1)], [P("chart", 0.74, 0.36, 1.0), P("coin", 0.22, 0.44, 1.0)])
G("40 Here the thought experiment has two meanings.", "plain",
  [C("P", 0.40, "think", -1)], [P("board", 0.74, 0.36, 1.0), P("chart", 0.22, 0.36, 1.0)])
G("41 If nobody worked, nobody would do anything at all.", "street",
  [C("P", 0.40, "wide", 1)], [P("plant", 0.20, 0.66, 1.0), P("factory", 0.76, 0.66, 1.0)])

# 42-48: who keeps the world running.
G("42 No one would plant rice, no one would staff hospitals, no one would keep the electricity on.", "plain",
  [C("P", 0.40, "carry", 1)], [P("plant", 0.22, 0.66, 1.0), P("hospital", 0.76, 0.66, 1.0)])
G("43 If that were true, the economy would stop within a week, not a year.", "street",
  [C("P", 0.40, "sad", 1)], [P("shutter", 0.22, 0.66, 1.0), P("stall", 0.76, 0.66, 0.9)])
G("44 Yet living without working is not the same as living without money.", "kitchen",
  [C("P", 0.40, "think", 1)], [P("coin", 0.74, 0.36, 1.0), P("bag", 0.22, 0.66, 0.9)])
G("45 For example, automated robot systems or money saved in advance can cover basic needs.", "plain",
  [C("P", 0.40, "point", 1)], [P("robot", 0.74, 0.66, 1.0), P("coin", 0.22, 0.36, 1.0)])
G("46 In such a case, an interesting trait of human nature appears.", "sunset",
  [C("P", 0.40, "happy", 1)], [P("family", 0.22, 0.66, 1.0), P("heart", 0.76, 0.34, 1.0)])
G("47 Even if no one is paid, many doctors and teachers keep working out of care and passion.", "plain",
  [C("P", 0.36, "wave", 1), C("F", 0.66, "happy", -1)], [P("book", 0.76, 0.52, 0.9), P("heart", 0.22, 0.34, 1.0)])
G("48 But some jobs, like clearing a sewer at three in the morning in the rain, are hard to give up.", "street",
  [C("P", 0.40, "carry", 1)], [P("pole", 0.76, 0.66, 1.0), P("shovel", 0.22, 0.66, 1.0)])

# 49-53: machines, or the whole society sharing the load.
G("49 Can robots replace those places?", "sunset",
  [C("P", 0.40, "think", 1)], [P("robot", 0.74, 0.66, 1.0), P("pole", 0.22, 0.66, 1.0)])
G("50 Or should the whole of society share those tasks?", "street",
  [C("P", 0.40, "point", -1)], [P("family", 0.76, 0.66, 1.0), P("globe", 0.22, 0.34, 1.0)])
G("51 So this leaves a big question about the economy.", "night",
  [C("P", 0.40, "think", 1)], [P("scales", 0.74, 0.50, 1.0), P("chart", 0.22, 0.36, 1.0)])
G("52 Will people help each other out of compassion and a sense of duty, with no money pressure at all?", "room",
  [C("P", 0.40, "happy", 1)], [P("heart", 0.74, 0.34, 1.0), P("plant", 0.22, 0.66, 1.0)])
G("53 Or is the need for a living the only force that keeps the wheels of society turning?", "kitchen",
  [C("P", 0.40, "sad", 1)], [P("gauge", 0.76, 0.40, 1.0), P("coin", 0.22, 0.44, 1.0)])

# 54-58: the third area, losing skills.
G("54 The third area to examine is the loss of skill, and the mind.", "studio",
  [C("P", 0.40, "think", 1)], [P("brain", 0.74, 0.34, 1.0), P("hourglass", 0.22, 0.44, 1.0)])
G("55 A surgeon, a pilot and a software engineer who take a year off may find their skills faded.", "room",
  [C("P", 0.40, "point", 1)], [P("airplane", 0.76, 0.24, 0.9), P("laptop", 0.22, 0.66, 1.0)])
G("56 If the human brain and muscles go unused, memory fades.", "bedroom",
  [C("P", 0.40, "think", -1, 0.74)], [P("brain", 0.74, 0.34, 1.0), P("clock", 0.22, 0.34, 1.0)])
G("57 When they return after a year, their surgical work may shake, and technology may have moved on.", "plain",
  [C("P", 0.40, "sad", 1)], [P("hourglass", 0.22, 0.44, 1.0), P("robot", 0.76, 0.66, 1.0)])
G("58 On the other side, people are not machines that stay the same.", "kitchen",
  [C("P", 0.40, "happy", 1)], [P("heart", 0.74, 0.34, 1.0), P("family", 0.22, 0.66, 1.0)])

# 59-65: rest as freedom, the job title, and who we are.
G("59 A year off from work means freedom from the livelihood that defines your days.", "room",
  [C("P", 0.40, "stand", 1)], [P("coin", 0.22, 0.44, 1.0), P("house", 0.76, 0.66, 1.0)])
G("60 Without money worry, you could start a new way to earn a living.", "street",
  [C("P", 0.40, "walk", 1)], [P("briefcase", 0.74, 0.66, 0.9), P("shop", 0.22, 0.66, 1.0)])
G("61 A job you were forced to choose at twenty could be reconsidered over a lifetime.", "kitchen",
  [C("P", 0.40, "think", 1)], [P("desk", 0.74, 0.66, 1.0), P("hourglass", 0.22, 0.44, 1.0)])
G("62 Deeper than skill is how your work connects to who you are.", "kitchen",
  [C("P", 0.40, "point", 1)], [P("desk", 0.22, 0.66, 1.0), P("mirror", 0.76, 0.40, 1.0)])
G("63 When we meet a stranger, the first question is often what we do for work.", "street",
  [C("P", 0.36, "wave", 1), C("F", 0.66, "wave", -1)], [P("family", 0.80, 0.66, 1.0), P("briefcase", 0.22, 0.66, 0.9)])
G("64 Gradually, our job title starts to feel like who we are.", "street",
  [C("P", 0.40, "sad", 1)], [P("briefcase", 0.74, 0.66, 1.0), P("mask", 0.22, 0.36, 1.0)])
G("65 After a year with no work, those title labels fall away.", "plain",
  [C("P", 0.40, "glance", 1)], [P("mask", 0.74, 0.36, 1.0), P("hourglass", 0.22, 0.44, 1.0)])

# 66-71: a person without a title, and the year ending.
G("66 We are still a parent, a friend, a neighbour, without any job title.", "room",
  [C("P", 0.40, "happy", 1)], [P("family", 0.22, 0.66, 1.0), P("house", 0.76, 0.66, 1.0)])
G("67 Work gives people dignity and a sense of purpose, that is clear.", "sky",
  [C("P", 0.40, "point", 1)], [P("briefcase", 0.74, 0.66, 1.0), P("heart", 0.22, 0.34, 1.0)])
G("68 Or perhaps our wide human abilities can outgrow any job title.", "kitchen",
  [C("P", 0.40, "happy", -1)], [P("brain", 0.74, 0.34, 1.0), P("bulb", 0.22, 0.26, 1.0)])
G("69 If everyone were free for a year, neighbourhoods would fill with people helping each other.", "street",
  [C("P", 0.40, "wave", 1)], [P("family", 0.22, 0.66, 1.0), P("plant", 0.76, 0.66, 1.0)])
G("70 On the three hundred and sixty-sixth morning, the alarm rings again.", "bedroom",
  [C("P", 0.40, "stretch", 1, 0.74)], [P("clock", 0.20, 0.34, 1.0), P("bed", 0.60, 0.66, 1.0)])
G("71 After the year is over, nobody remembers the difference between one Monday and another.", "snow",
  [C("P", 0.40, "think", 1)], [P("calendar", 0.76, 0.34, 1.0), P("clock", 0.22, 0.34, 1.0)])

# 72-80: summary of both sides, and the closing question.
G("72 Let us now sum up the two sides we have discussed.", "night",
  [C("P", 0.40, "point", 1)], [P("chart", 0.74, 0.36, 1.0), P("scales", 0.22, 0.50, 1.0)])
G("73 On one side, basic production stops, and daily necessities run short.", "street",
  [C("P", 0.40, "sad", 1)], [P("factory", 0.74, 0.66, 1.0), P("plant", 0.22, 0.66, 1.0)])
G("74 On the other side, the purpose of daily life can vanish, and the mind can suffer.", "room",
  [C("P", 0.40, "sad", -1)], [P("heart", 0.74, 0.34, 1.0), P("zzz", 0.22, 0.30, 1.0)])
G("75 So the answer is both.", "plain",
  [C("P", 0.40, "point", 1)], [P("scales", 0.74, 0.50, 1.0), P("bulb", 0.22, 0.26, 1.0)])
G("76 This question does not say that work is bad.", "kitchen",
  [C("P", 0.40, "happy", 1)], [P("desk", 0.74, 0.66, 1.0), P("plant", 0.22, 0.66, 1.0)])
G("77 What it asks is how we would contribute to each other, and what we would do with our time.", "street",
  [C("P", 0.40, "think", 1)], [P("family", 0.74, 0.66, 1.0), P("globe", 0.22, 0.34, 1.0)])
G("78 Our personal skills and our society both need to be served, and our life's meaning grows from both.", "sunset",
  [C("P", 0.40, "point", 1)], [P("brain", 0.74, 0.34, 1.0), P("family", 0.22, 0.66, 1.0)])
G("79 So... now.", "room",
  [C("P", 0.40, "stand", 1)], [P("plant", 0.22, 0.66, 1.0), P("lamp", 0.76, 0.66, 0.9)])
G("80 Back to where the story began: the alarm beside your bed for tomorrow morning.", "bedroom",
  [C("P", 0.40, "sit", 1, 0.74)], [P("clock", 0.20, 0.34, 1.0), P("bed", 0.60, 0.66, 1.0)])

# 81-85: the final reflection.
G("81 When tomorrow comes, traffic jams, work tasks and the briefcase are waiting for you.", "street",
  [C("P", 0.40, "walk", 1)], [P("car", 0.20, 0.86, 1.0), P("briefcase", 0.74, 0.66, 0.9)])
G("82 Tonight, before you sleep, ask yourself one question.", "room",
  [C("P", 0.40, "think", 1, 0.74)], [P("moon", 0.22, 0.26, 1.0), P("heart", 0.76, 0.34, 1.0)])
G("83 If money worry were gone and you had a year off, what would you do with it?", "street",
  [C("P", 0.40, "happy", 1)], [P("globe", 0.22, 0.34, 1.0), P("bag", 0.76, 0.66, 0.9)])
G("84 Every morning, when you wake up, what motivates you to get out of bed?", "room",
  [C("P", 0.40, "stretch", 1, 0.74)], [P("sun", 0.20, 0.26, 1.0), P("plant", 0.76, 0.66, 1.0)])
G("85 And how do you really see your work in your life?", "plain",
  [C("P", 0.40, "think", -1)], [P("desk", 0.74, 0.66, 1.0), P("mirror", 0.22, 0.40, 1.0), P("heart", 0.76, 0.34, 1.0)])

assert len(SHOTS) == N_SENTENCES, f"expected {N_SENTENCES} entries, got {len(SHOTS)}"


def B(characters, props, bg=None, camera=None):
    b = {"characters": list(characters), "props": list(props)}
    if bg is not None:
        b["bg"] = bg
    if camera is not None:
        b["camera"] = camera
    return b


BEATS = {}

if __name__ == "__main__":
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    for i, bl in BEATS.items():
        SHOTS[i]["beats"] = bl
    with open("examples/tab03/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab03/shots.json")
