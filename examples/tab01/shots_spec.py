# Shot plan for tab01 (sleep and the eight extra hours): one entry per script sentence (96, in order).
# Sentences come from scripts/queue/tab01.txt, split like align_sentences.py (after ။ ? ! and after "...").
#
# Entry: `meaning` (English reading of the sentence), `bg` (setting), `characters` (cast and pose), `props`
# (drawn assets). A prop with a `cue` appears when that Burmese word is spoken: the cue must be an exact
# substring of the sentence. New drawn assets for this episode: brain, zzz, dolphin, tiger, factory, train,
# curtain, robot, mat, pill (src/remotion/shapes/Props.tsx); the night bedroom is the `nightroom` setting.
#
# Cast: P viewer (yellow hoodie); F a second person in some scenes (the two classes, the workers).
#
# Run from the repo root:  python3 examples/tab01/shots_spec.py
# It writes examples/tab01/shots.json (read by build_storyboard.py).
import json

N_SENTENCES = 96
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


# 0-5 (paragraph 1): the bedroom at night, the body awake, the sun coming up through the window.
# Each scene is an action: sitting up and looking at the clock, lying down with heavy eyelids, sitting up
# wide awake, walking to the window at dawn, stretching, then standing still in front of the calendar.
G("0 It is about eleven at night, and you glance at the clock beside your bed.", "nightroom",
  [C("P", 0.36, "glance", 1, 0.765)],
  [P("bed", 0.36, 0.66), P("table", 0.76, 0.66, 0.9), P("clock", 0.76, 0.44, 0.85, "နာရီလေး"), P("lamp", 0.92, 0.62, 0.8)])
G("1 Normally your eyelids would grow heavy and you would sleep until morning.", "nightroom",
  [C("P", 0.36, "sleep", 1, 0.765)],
  [P("bed", 0.36, 0.66), P("zzz", 0.62, 0.28, 1.0, "မျက်ခွံတွေ"), P("plant", 0.88, 0.66, 0.9)])
G("2 But tonight that urge to sleep never arrives.", "nightroom",
  [C("P", 0.36, "wide", 1, 0.765)],
  [P("bed", 0.36, 0.66), P("clock", 0.76, 0.40, 0.85, "ဒီည"), P("lamp", 0.92, 0.62, 0.8)])
G("3 Three o'clock strikes, four o'clock strikes, and then the sun comes up.", "sunset",
  [C("P", 0.40, "point", 1)],
  [P("clock", 0.14, 0.42, 0.85, "လေးနာရီ"), P("sun", 0.76, 0.26, 1.0, "နေထွက်လာတယ်"), P("tree", 0.91, 0.66, 0.9)])
G("4 Your brain is still clear, and your body still feels fresh.", "sky",
  [C("P", 0.40, "stretch", 1)],
  [P("brain", 0.74, 0.30, 1.0, "ဦးနှောက်"), P("sun", 0.16, 0.26, 0.9), P("plant", 0.88, 0.66, 0.9)])
G("5 Suppose you never need sleep again, tonight, tomorrow night, and every night after.", "room",
  [C("P", 0.40, "think", 1)],
  [P("bed", 0.14, 0.66, 0.9), P("hourglass", 0.36, 0.44, 0.9), P("calendar", 0.56, 0.34, 0.9, "နောက်နေ့တွေ")])

# 6-9: how much of a human life goes to sleep, eight hours a night
G("6 Let us work out how much of a human life is spent on sleep.", "room",
  [C("P", 0.42, "think", 1)], [P("hourglass", 0.74, 0.40, 1.0, "အချိန်ပေးနေရသလဲ")])
G("7 If a person lives to seventy-five years...", "street",
  [C("P", 0.42, "stand", 1)], [P("calendar", 0.74, 0.40, 1.0, "ခုနစ်ဆယ့်ငါးနှစ်")])
G("8 Nearly twenty-five years of it pass with the eyes closed, unaware, lying in bed.", "nightroom",
  [C("P", 0.42, "lie", 1, 0.765)], [P("bed", 0.42, 0.66), P("zzz", 0.70, 0.30, 1.0, "မျက်လုံးမှိတ်")])
G("9 The eight hours of each night that were always lost are now, suddenly, all back in your hands.", "sunset",
  [C("P", 0.42, "happy", 1)], [P("clock", 0.74, 0.40, 1.0, "ရှစ်နာရီစာ")])

# 10-13: wishing for more hours, and what that wish might cost
G("10 One day, most of us have grumbled that the clock should hold more hours.", "room",
  [C("P", 0.42, "think", 1)], [P("clock", 0.74, 0.40, 1.0, "နာရီတွေ")])
G("11 But think a little longer about the wish behind that complaint.", "night",
  [C("P", 0.42, "think", 1)], [P("bulb", 0.74, 0.30, 1.0, "နောက်ကွယ်")])
G("12 If humans no longer needed sleep, would those extra eight hours carry us toward a freer life?", "sky",
  [C("P", 0.42, "think", 1)], [P("globe", 0.74, 0.40, 1.0, "ဘဝဆီ")])
G("13 Or would they push us into an exhaustion we have never known?", "night",
  [C("P", 0.42, "sad", 1)], [P("cage", 0.74, 0.66, 1.0, "ပင်ပန်းနွမ်းနယ်မှု")])

# 14-15: walking into the new world without sleep
G("14 Today, let us walk together into this new world where sleep has disappeared.", "street",
  [C("P", 0.22, "walk", 1, walk_to=0.62)], [P("globe", 0.74, 0.40, 1.0, "ကမ္ဘာသစ်ကြီး")])
G("15 The question of whether we need sleep is really a question about what we measure human life by.", "sunset",
  [C("P", 0.42, "think", 1)], [P("scales", 0.74, 0.50, 1.0, "တိုင်းတာနေကြသလဲ")])

# 16-20: nature, the nights of the first humans, the animals that all sleep
G("16 First we must understand why sleep exists in nature at all.", "sky",
  [C("P", 0.42, "point", 1)], [P("tree", 0.74, 0.66, 1.0, "သဘာဝတရား")])
G("17 Looking back through evolution, lying helpless every night for eight hours was very dangerous for early humans and animals.", "night",
  [C("P", 0.42, "think", 1)], [P("flame", 0.74, 0.55, 1.0, "အန္တရာယ်များတဲ့")])
G("18 Even when a predator attacked, they could not defend themselves.", "night",
  [C("P", 0.42, "sad", 1)], [P("tiger", 0.74, 0.66, 1.0, "သားရဲတိရစ္ဆာန်တွေ")])
G("19 Nature usually removes useless weaknesses, but...", "sky",
  [C("P", 0.42, "stand", 1)], [P("leaf", 0.74, 0.40, 1.0, "အသုံးမဝင်တဲ့")])
G("20 Looking at the creatures on Earth, nearly all of them still sleep, so sleep is something that cannot be avoided.", "sky",
  [C("P", 0.42, "point", 1)], [P("dog", 0.74, 0.66, 1.0, "သတ္တဝါတိုင်းနီးပါး")])

# 21-24: what sleep does in the brain
G("21 Modern neuroscience has revealed this secret.", "room",
  [C("P", 0.42, "point", 1)], [P("brain", 0.74, 0.36, 1.0, "အာရုံကြော")])
G("22 While we sleep soundly, the brain's cleaning system switches on...", "nightroom",
  [C("P", 0.42, "lie", 1, 0.765)], [P("bed", 0.42, 0.66), P("brain", 0.74, 0.36, 1.0, "ဦးနှောက်ရဲ့")])
G("23 It washes away the waste that builds up from a day of work, and the protein fragments linked to diseases such as Alzheimer's.", "night",
  [C("P", 0.42, "think", 1)], [P("pill", 0.74, 0.40, 1.0, "ရောဂါတွေနဲ့")])
G("24 At the same time it files memories away in order, repairs the body's cells, and in the dream stage heals wounds of emotion.", "room",
  [C("P", 0.42, "stand", 1)], [P("book", 0.74, 0.50, 1.0, "မှတ်ဉာဏ်တွေကို")])

# 25-29: the human body needs sleep, the dolphin, the future technology
G("25 According to current biology, humans cannot survive without sleep.", "room",
  [C("P", 0.42, "think", 1)], [P("heart", 0.74, 0.30, 1.0, "အသက်မရှင်နိုင်")])
G("26 In rare genetic diseases where a person cannot sleep at all, the brain can be destroyed within a few months.", "street",
  [C("P", 0.42, "sad", 1)], [P("hospital", 0.74, 0.66, 1.0, "ရှားပါး ရောဂါ")])
G("27 Some aquatic creatures, such as dolphins, can sleep one half of the brain at a time.", "sky",
  [C("P", 0.42, "point", 1)], [P("dolphin", 0.72, 0.42, 1.0, "လင်းပိုင်တွေ")])
G("28 In our thought experiment, future biotechnology or evolution lets humans repair the brain and body fully while they stay awake.", "sunset",
  [C("P", 0.42, "think", 1)], [P("robot", 0.74, 0.66, 1.0, "ဇီဝနည်းပညာ")])
G("29 Let us assume that we can go without sleep and keep our health.", "room",
  [C("P", 0.42, "stand", 1)], [P("pill", 0.74, 0.40, 1.0, "ကျန်းမာရေး")])

# 30-35: the economy, the hours gained, a year of extra time
G("30 Once the limits of biology are passed, the real challenge moves into the economy, psychology and social justice.", "street",
  [C("P", 0.42, "think", 1)], [P("scales", 0.74, 0.50, 1.0, "တရားမျှတမှု")])
G("31 The first thing to consider is productivity and education.", "street",
  [C("P", 0.42, "point", 1)], [P("factory", 0.74, 0.66, 1.0, "ကုန်ထုတ်စွမ်းအား")])
G("32 If a person gained eight more hours each day, that is fifty-six more hours each week.", "room",
  [C("P", 0.42, "think", 1)], [P("clock", 0.74, 0.40, 1.0, "ရှစ်နာရီ")])
G("33 Over a whole year, that adds up to nearly two thousand nine hundred and twenty hours more.", "street",
  [C("P", 0.42, "stand", 1)], [P("calendar", 0.74, 0.40, 1.0, "တစ်နှစ်လုံးစာ")])
G("34 It is the same as gaining one hundred and twenty-one days.", "sky",
  [C("P", 0.42, "stand", 1)], [P("hourglass", 0.74, 0.40, 1.0, "အချိန်ပို")])
G("35 That is like extending a person's waking life by nearly half.", "sunset",
  [C("P", 0.42, "happy", 1)], [P("heart", 0.74, 0.40, 1.0, "ဘဝသက်တမ်း")])

# 36-38: the extra time for science and for young people
G("36 Think about how far human civilisation could advance with those extra hours.", "sky",
  [C("P", 0.42, "think", 1)], [P("globe", 0.74, 0.40, 1.0, "လူသားယဉ်ကျေးမှုကြီး")])
G("37 Medical scientists, engineers and researchers could spend many more hours each day on diseases not yet cured.", "room",
  [C("P", 0.42, "think", 1)], [P("crowd", 0.78, 0.66, 1.0)])
G("38 Students could study new languages, music, art and crafts at ease, and still have many hours left for family.", "sunset",
  [C("P", 0.42, "happy", 1)], [P("book", 0.74, 0.50, 1.0, "ကျောင်းစာတွေ"), P("family", 0.22, 0.66, 1.0, "မိသားစုနဲ့")])

# 39-43: the history of electric light, smartphones, the rent and the second job
G("39 But we must not forget one lesson from history.", "room",
  [C("P", 0.42, "think", 1)], [P("book", 0.74, 0.50, 1.0, "သမိုင်းထဲက")])
G("40 Centuries ago, when electric light bulbs were invented, factories began running at night...", "night",
  [C("P", 0.42, "stand", 1)], [P("bulb", 0.74, 0.30, 1.0, "လျှပ်စစ်မီးသီးတွေ"), P("factory", 0.22, 0.66, 1.0, "စက်ရုံတွေ")])
G("41 When smartphones arrived, we thought work would become faster and we would rest more, but we ended up answering work messages until midnight.", "night",
  [C("P", 0.42, "sad", 1)], [P("phone", 0.74, 0.50, 1.0, "စမတ်ဖုန်းတွေ")])
G("42 If workers no longer needed sleep, would employers make them work sixteen hours a day?", "room",
  [C("P", 0.42, "think", 1)], [P("desk", 0.74, 0.66, 1.0, "အလုပ်ရှင်တွေ")])
G("43 Rent and prices might rise until everyone has to hold two jobs to earn enough.", "street",
  [C("P", 0.42, "think", 1)], [P("house", 0.74, 0.66, 1.0, "အိမ်ငှား"), P("coin", 0.22, 0.40, 1.0, "ဝင်ငွေ")])

# 44-46: a sharp question about productivity, and the modern slavery it could bring
G("44 Here a sharp question appears.", "sky",
  [C("P", 0.42, "point", 1)], [P("bulb", 0.74, 0.30, 1.0, "ထက်မြက်တဲ့")])
G("45 Since we no longer need sleep, will doubling our productivity give us a more efficient and free life?", "street",
  [C("P", 0.42, "think", 1)], [P("chart", 0.74, 0.40, 1.0, "နှစ်ဆ")])
G("46 Or will it push us toward a modern system of slavery, working twenty-four hours a day without rest?", "night",
  [C("P", 0.42, "sad", 1)], [P("chain", 0.74, 0.60, 1.0, "ကျွန်စနစ်ကြီး")])

# 47-50: health and rest, and the curtain that divides the day from the night
G("47 The second area to examine is health and rest.", "sky",
  [C("P", 0.42, "point", 1)], [P("heart", 0.74, 0.40, 1.0, "အနားယူမှု")])
G("48 Even if we believe the brain can be cleansed and muscles repaired while the body is awake...", "room",
  [C("P", 0.42, "stand", 1)], [P("brain", 0.74, 0.36, 1.0, "ဦးနှောက်ကို")])
G("49 Sleep carries a responsibility deeper than biology, one of the mind.", "nightroom",
  [C("P", 0.42, "think", 1)], [P("heart", 0.74, 0.40, 1.0, "စိတ်ပိုင်းဆိုင်ရာ")])
G("50 It is a curtain that separates yesterday from today, with a mercy of its own.", "sunset",
  [C("P", 0.42, "think", 1)], [P("curtain", 0.60, 0.30, 1.0, "ကန့်လန့်ကာ")])

# 51-54: a day that hurt, the night that resets it, the train with no brake
G("51 Think back to a day in your life that hurt you deeply...", "night",
  [C("P", 0.42, "sad", 1)], [P("heart", 0.74, 0.40, 1.0, "စိတ်ထိခိုက်")])
G("52 A day of a fierce quarrel, a day you parted from someone you loved, or a day you committed a shameful mistake.", "street",
  [C("P", 0.42, "sad", 1)], [P("flame", 0.74, 0.50, 1.0, "ပြင်းထန်တဲ့")])
G("53 On such days, sleeping at night cools the brain's heat, settles the edges of the wounds through dreams, and gives you strength to start again at dawn.", "sky",
  [C("P", 0.42, "happy", 1)], [P("sun", 0.74, 0.30, 1.0, "မနက်မိုးလင်း")])
G("54 Without sleep, days would run on like a train with no brake, and the chance to begin again emotionally would be lost.", "street",
  [C("P", 0.42, "sad", 1)], [P("train", 0.74, 0.66, 1.0, "ရထားကြီး")])

# 55-58: is rest only sleep? the veranda, the sky, and the guilt of sitting still
G("55 This point leads to another question.", "sky",
  [C("P", 0.42, "point", 1)], [P("map", 0.74, 0.40, 1.0, "ဦးတည်သွား")])
G("56 Is rest really nothing but being asleep?...", "sunset",
  [C("P", 0.42, "think", 1)], [P("chair", 0.74, 0.66, 1.0, "အနားယူမှု")])
G("57 If the body no longer asked for sleep, would we allow ourselves to sit quietly on a veranda, gazing at the sky, thinking freely without doing anything?", "sky",
  [C("P", 0.42, "sit", 1)], [P("chair", 0.60, 0.66, 1.0, "ထိုင်ပြီး"), P("bird", 0.22, 0.40, 1.0, "ကောင်းကင်")])
G("58 Or would we become people who never rest, shaming ourselves that sitting awake is just wasting time?", "street",
  [C("P", 0.42, "sad", 1)], [P("clock", 0.74, 0.40, 1.0, "အချိန်ဖြုန်း")])

# 59-62: the class gap, and who would get the pill first
G("59 The third important area to consider is the gap between social classes.", "room",
  [C("P", 0.42, "think", 1)], [P("scales", 0.74, 0.50, 1.0, "လူတန်းစား")])
G("60 If the ability to go without sleep appeared as a medicine or a brain technology, rather than arriving for everyone at once, who would be the first to buy and use it?", "street",
  [C("P", 0.42, "point", 1)], [P("pill", 0.74, 0.40, 1.0, "ဆေးဝါးတစ်မျိုး")])
G("61 It is clear...", "sunset",
  [C("P", 0.42, "stand", 1)], [P("bulb", 0.74, 0.30, 1.0, "ရှင်းပါတယ်")])
G("62 The wealthy, the powerful and the top company executives would get it first.", "street",
  [C("P", 0.42, "stand", 1)], [P("coin", 0.74, 0.40, 1.0, "ငွေကြေး")])

# 63-68: society splits in two: the sleepless rich and the workers who must sleep
G("63 Then human society would split into two...", "street",
  [C("P", 0.30, "think", 1), C("F", 0.66, "stand", -1)], [P("curtain", 0.50, 0.30, 1.0, "နှစ်ပိုင်း")])
G("64 A class that gains over a thousand extra hours a year, studying and earning day and night without needing sleep...", "room",
  [C("P", 0.30, "happy", 1), C("F", 0.66, "stand", -1)], [P("book", 0.74, 0.50, 1.0, "ပညာသင်")])
G("65 And a class that still spends a third of each day stuck in bed, forced to need sleep.", "nightroom",
  [C("P", 0.42, "lie", 1, 0.765)], [P("bed", 0.42, 0.66), P("clock", 0.74, 0.40, 1.0, "တစ်နေ့တာရဲ့")])
G("66 In history, every technology first reached the rich, and only when it became cheap did it spread to the public...", "street",
  [C("P", 0.42, "stand", 1)], [P("laptop", 0.74, 0.45, 1.0, "နည်းပညာတိုင်း"), P("stall", 0.22, 0.66, 1.0, "ဈေးပေါလာ")])
G("67 In the decades in between, the gap between rich and poor could grow too large to close.", "night",
  [C("P", 0.42, "sad", 1)], [P("chartdown", 0.74, 0.40, 1.0, "ကွာဟမှု")])
G("68 Even when prices fell, ordinary workers, afraid of losing their jobs, could be pressed to give up sleep they did not want to give up.", "room",
  [C("P", 0.42, "sad", 1)], [P("mat", 0.42, 0.66, 1.0, "အခြေခံ အလုပ်သမား")])

# 69-70: equal gifts of time, or a tool for dividing people
G("69 So will technology that removes the need for sleep give every human being an equal gift of time?", "sky",
  [C("P", 0.42, "think", 1)], [P("globe", 0.74, 0.40, 1.0, "လူသားတိုင်း")])
G("70 Or will they change human biology itself into a tool for dividing people by class? That is a worrying question.", "night",
  [C("P", 0.42, "sad", 1)], [P("scales", 0.74, 0.50, 1.0, "ခွဲခြားတဲ့")])

# 71-73: the planet, the city lights that never switch off, the forest animals losing their stars
G("71 Look beyond individual lives to the planet and to the effect on society.", "sky",
  [C("P", 0.42, "point", 1)], [P("globe", 0.74, 0.40, 1.0, "ကမ္ဘာမြေကြီး")])
G("72 If eight billion people left their lights on at night, and air conditioners, cars, factories and phone screens ran twenty-four hours a day...", "night",
  [C("P", 0.42, "stand", 1)], [P("crowd", 0.78, 0.66, 1.0), P("lamp", 0.22, 0.66, 1.0, "မီးမပိတ်တော့ဘူး")])
G("73 Energy use and carbon emissions would rise sharply, and light pollution would hide the stars, damaging the ecosystems of the wild animals that feed at night.", "night",
  [C("P", 0.42, "sad", 1)], [P("tiger", 0.74, 0.66, 1.0, "တောရိုင်းတိရစ္ဆာန်တွေ")])

# 74-76: the quiet of the night, the traffic stops, the roar that never rests
G("74 Looking at the home and the social side, the night holds a special kind of peace.", "sunset",
  [C("P", 0.42, "think", 1)], [P("house", 0.74, 0.66, 1.0, "အိမ်တွင်းရေး")])
G("75 The traffic sounds on the road fall silent, the phones stop ringing, and the whole town seems to agree to rest together for a while.", "night",
  [C("P", 0.42, "stand", 1)], [P("car", 0.74, 0.66, 1.0, "ကားသံတွေ"), P("phone", 0.22, 0.45, 1.0, "ဖုန်းမြည်သံတွေ")])
G("76 If that calm night disappeared, our lives would become one endless roaring noise that never pauses.", "street",
  [C("P", 0.42, "stand", 1)], [P("crowd", 0.78, 0.66, 1.0), P("waves", 0.74, 0.40, 1.0, "ဆူညံ")])

# 77-78: the two sides, the medical advances
G("77 Now, looking back at the two sides we have examined, on one side, not needing sleep brings astonishing benefits.", "sky",
  [C("P", 0.42, "point", 1)], [P("scales", 0.74, 0.50, 1.0, "နှစ်ဖက်အမြင်")])
G("78 Science and medicine would speed up, learning and creative ability would grow, and waking life could become richer.", "room",
  [C("P", 0.42, "happy", 1)], [P("hospital", 0.74, 0.66, 1.0, "ဆေးပညာ"), P("bulb", 0.22, 0.30, 1.0, "ဖန်တီးနိုင်စွမ်း")])

# 79-80: the other side, the answer is both
G("79 But on the other side, there are also dangers: the loss of the ability to heal the mind and body, the loss of the art of rest, and a deeper gap between employers and workers and between classes.", "night",
  [C("P", 0.42, "sad", 1)], [P("chain", 0.74, 0.60, 1.0, "အန္တရာယ်တွေ")])
G("80 So the answer is both.", "sunset",
  [C("P", 0.42, "point", 1)], [P("scales", 0.74, 0.50, 1.0, "နှစ်ခုစလုံး")])

# 81-83: not saying sleep is bad, and whether we are weak or human
G("81 This thought experiment does not say that sleep is bad, nor that sleep should be removed...", "room",
  [C("P", 0.42, "stand", 1)], [P("bed", 0.74, 0.66, 1.0, "အိပ်စက်ခြင်းဟာ")])
G("82 A deeper question is whether lying helpless for eight hours every night is a weakness of human beings...", "nightroom",
  [C("P", 0.42, "lie", 1, 0.765)], [P("bed", 0.42, 0.66), P("zzz", 0.72, 0.30, 1.0, "ညတိုင်း")])
G("83 Or a human quality that keeps us from becoming machines.", "street",
  [C("P", 0.42, "think", 1)], [P("robot", 0.74, 0.66, 1.0, "စက်ရုပ်တွေ")])

# 84-87: vulnerable, yet healing; the eight hours are not the worry, the sixteen waking hours are
G("84 It is true that sleep is the time when we are unprotected and at our weakest.", "room",
  [C("P", 0.42, "sad", 1)], [P("cage", 0.74, 0.66, 1.0, "အကာအကွယ်မဲ့")])
G("85 But at the same time, that is the time when our bodies heal themselves, when we are allowed to dream, and when we can set down the day's exhaustion.", "sunset",
  [C("P", 0.42, "happy", 1)], [P("heart", 0.74, 0.40, 1.0, "ပြန်လည် ကုစား")])
G("86 What we should truly worry about is not the eight hours lost to sleep...", "street",
  [C("P", 0.42, "think", 1)], [P("clock", 0.74, 0.40, 1.0, "ရှစ်နာရီ အိပ်")])
G("87 But how valuably we spend the sixteen waking hours.", "sky",
  [C("P", 0.42, "point", 1)], [P("clock", 0.74, 0.40, 1.0, "ဆယ့်ခြောက်နာရီ")])

# 88-91: back to the bedroom at eleven at night
G("88 Okay...", "room",
  [C("P", 0.42, "stand", 1)])
G("89 Now let us go back to the small bedroom where you sat at the beginning of the story, at eleven at night.", "nightroom",
  [C("P", 0.42, "sit", 1)], [P("bed", 0.30, 0.66), P("clock", 0.74, 0.40, 1.0, "ညဆယ့်တစ်နာရီ")])
G("90 Outside, the whole town is still, and under the dim light you are about to go to bed...", "night",
  [C("P", 0.42, "stand", 1)], [P("lamp", 0.74, 0.66, 1.0, "မီးရောင်မှိန်မှိန်လေး")])
G("91 Picture the start of a night when no one asks anything from you.", "nightroom",
  [C("P", 0.42, "lie", 1, 0.765)], [P("bed", 0.42, 0.66)])

# 92-95: the final question, and what the answer says about your life
G("92 Before the lights go out tonight, I want to leave you one question to answer yourself...", "nightroom",
  [C("P", 0.42, "think", 1)], [P("bulb", 0.74, 0.30, 1.0, "မေးခွန်းတစ်ခု")])
G("93 If from tomorrow you no longer needed sleep at all, and every day you had eight full extra hours...", "sunset",
  [C("P", 0.42, "happy", 1)], [P("clock", 0.74, 0.40, 1.0, "ရှစ်နာရီစာ")])
G("94 What would you actually spend those eight hours on?", "street",
  [C("P", 0.42, "point", 1)], [P("bag", 0.74, 0.66, 1.0, "သုံးစွဲမလဲ")])
G("95 And isn't the answer you give a sign of what you truly value in your life today?", "sky",
  [C("P", 0.42, "happy", 1)], [P("heart", 0.74, 0.40, 1.0, "တန်ဖိုးထား")])

# Richness pass: a second and third prop per sentence that has fewer than two, chosen from the words
# (sleep, time, money, work, body, brain). Extra props stand away from the figure (x not near 0.42).
EXTRA = {
    6: [("bed", .16, .66), ("plant", .88, .66)],
    7: [("hourglass", .20, .44), ("family", .88, .66)],
    9: [("sun", .16, .30), ("hourglass", .86, .40)],
    10: [("hourglass", .86, .40), ("chair", .14, .66)],
    11: [("heart", .14, .40), ("mirror", .86, .66)],
    12: [("bulb", .14, .30), ("house", .86, .66)],
    13: [("chain", .14, .60), ("chartdown", .86, .40)],
    14: [("laptop", .86, .50), ("bulb", .14, .30)],
    15: [("calendar", .86, .40), ("clock", .14, .40)],
    16: [("leaf", .14, .40), ("plant", .86, .66)],
    17: [("tree", .14, .66), ("moon", .86, .30)],
    18: [("tree", .14, .66), ("moon", .86, .30)],
    19: [("tree", .86, .66), ("bird", .14, .40)],
    20: [("cat", .14, .66), ("bird", .86, .40)],
    21: [("book", .14, .50), ("bulb", .86, .30)],
    23: [("virus", .86, .66), ("brain", .14, .36)],
    24: [("bed", .14, .66), ("heart", .86, .40)],
    25: [("bed", .14, .66), ("battery", .86, .66)],
    26: [("bed", .14, .66), ("virus", .86, .40)],
    27: [("waves", .14, .40), ("whale", .86, .66)],
    28: [("laptop", .14, .50), ("pill", .86, .40)],
    29: [("heart", .14, .40), ("hospital", .86, .66)],
    30: [("family", .14, .66), ("coin", .86, .40)],
    31: [("clock", .14, .40), ("book", .86, .50)],
    32: [("calendar", .14, .40), ("hourglass", .86, .40)],
    33: [("clock", .14, .40), ("chartup", .86, .40)],
    34: [("calendar", .14, .40), ("sun", .86, .30)],
    35: [("family", .14, .66), ("clock", .86, .40)],
    36: [("book", .14, .50), ("bulb", .86, .30)],
    37: [("hospital", .14, .66), ("virus", .86, .40)],
    39: [("chair", .14, .66), ("candles", .86, .50)],
    41: [("laptop", .14, .50), ("desk", .86, .66)],
    42: [("clock", .14, .40), ("chair", .86, .66)],
    44: [("book", .14, .50), ("chartup", .86, .40)],
    45: [("gauge", .14, .40), ("factory", .86, .66)],
    46: [("clock", .14, .40), ("briefcase", .86, .66)],
    47: [("bed", .14, .66), ("sun", .86, .30)],
    48: [("bed", .14, .66), ("candles", .86, .50)],
    49: [("book", .14, .50), ("lamp", .86, .66)],
    50: [("bed", .14, .66), ("moon", .86, .30)],
    51: [("chair", .14, .66), ("waves", .86, .40)],
    52: [("tag", .14, .40), ("chair", .86, .66)],
    53: [("bed", .14, .66), ("heart", .86, .40)],
    54: [("gauge", .14, .40), ("chartdown", .86, .40)],
    55: [("globe", .14, .40), ("pin", .86, .40)],
    56: [("tv", .14, .66), ("plant", .86, .66)],
    57: [("bird", .14, .40)],
    58: [("sofa", .14, .66), ("tv", .86, .66)],
    59: [("book", .14, .50), ("coin", .86, .40)],
    60: [("coin", .14, .40), ("cage", .86, .66)],
    61: [("board", .14, .40), ("tag", .86, .40)],
    62: [("briefcase", .14, .66), ("car", .86, .66)],
    63: [("scales", .14, .50), ("chain", .86, .60)],
    64: [("laptop", .14, .45), ("chartup", .86, .40)],
    67: [("coin", .14, .40), ("house", .86, .66)],
    68: [("factory", .14, .66), ("clock", .86, .40)],
    69: [("scales", .14, .50), ("bulb", .86, .30)],
    70: [("chain", .14, .60), ("globe", .86, .40)],
    71: [("tree", .14, .66), ("moon", .86, .30)],
    73: [("lamp", .14, .66), ("moon", .86, .30)],
    74: [("moon", .14, .30), ("tree", .86, .66)],
    77: [("heart", .14, .40), ("bulb", .86, .30)],
    79: [("scales", .14, .50), ("factory", .86, .66)],
    80: [("heart", .14, .40), ("bulb", .86, .30)],
    81: [("book", .14, .50), ("mirror", .86, .40)],
    83: [("bulb", .14, .30), ("heart", .86, .40)],
    84: [("house", .14, .66), ("mask", .86, .40)],
    85: [("bed", .14, .66), ("moon", .86, .30)],
    86: [("hourglass", .14, .40), ("bed", .86, .66)],
    87: [("sun", .14, .30), ("book", .86, .50)],
    88: [("bed", .30, .66), ("lamp", .84, .66)],
    90: [("house", .14, .66), ("moon", .86, .30)],
    91: [("lamp", .14, .66), ("moon", .86, .30)],
    92: [("clock", .14, .40), ("book", .86, .50)],
    93: [("mirror", .14, .40), ("heart", .86, .40)],
    94: [("book", .14, .50), ("clock", .86, .40)],
    95: [("mirror", .14, .40), ("book", .86, .50)],
    22: [("candles", 0.14, 0.5), ("mirror", 0.86, 0.4)],
    38: [("chair", 0.14, 0.66), ("tv", 0.86, 0.66)],
    40: [("book", 0.14, 0.5), ("chartup", 0.86, 0.4)],
    66: [("laptop", 0.14, 0.45), ("stall", 0.86, 0.66)],
    76: [("tree", 0.14, 0.66), ("moon", 0.86, 0.3)],
}


# Retention pass (see the skill's Retention section): a visual reset about every 45 s, and figures that
# move with the story. WALK: sentence index -> (x from, x to) for the viewer figure (walks in the scene).
FLASH_AT = [10, 17, 25, 32, 40, 47, 55, 64, 71, 77, 82, 90]  # pattern interrupts, one per ~45 s
WALK = {
    3: (0.40, 0.58), 14: (0.22, 0.62), 17: (0.30, 0.55), 26: (0.42, 0.66), 31: (0.22, 0.55), 37: (0.42, 0.60),
    45: (0.30, 0.50), 51: (0.42, 0.20), 54: (0.22, 0.70), 59: (0.30, 0.52), 62: (0.42, 0.70),
    66: (0.42, 0.66), 72: (0.42, 0.30), 83: (0.42, 0.62), 88: (0.42, 0.60), 90: (0.30, 0.55),
}

# Beats (paragraph 1, the sample): each sentence group is cut into beats, one scene per beat, so the picture
# changes every 2 to 3 seconds as the narration goes on. A beat has its own cast (action), props, setting and
# camera. Props here are uncued: they are on screen for their beat. Keys are the first sentence of a group.
def B(characters, props, bg=None, camera=None):
    b = {"characters": list(characters), "props": list(props)}
    if bg is not None:
        b["bg"] = bg
    if camera is not None:
        b["camera"] = camera
    return b


BEATS = {
    0: [  # 'It is about eleven at night, and you glance at the clock beside your bed.'
        B([C("P", 0.36, "glance", 1, 0.765)], [P("bed", 0.36, 0.66), P("clock", 0.76, 0.44, 0.9), P("lamp", 0.92, 0.62, 0.8)], "nightroom", "push-in"),
        B([C("P", 0.36, "walk", 1, 0.765, walk_to=0.50)], [P("bed", 0.36, 0.66), P("clock", 0.76, 0.44, 1.1)], "nightroom", "pan-right"),
    ],
    1: [  # 'Normally your eyelids would grow heavy and you would sleep until morning.'
        B([C("P", 0.36, "sleep", 1, 0.765)], [P("bed", 0.36, 0.66), P("zzz", 0.62, 0.28, 1.0)], "nightroom", "static"),
        B([C("P", 0.36, "sleep", 1, 0.765)], [P("bed", 0.36, 0.66), P("zzz", 0.66, 0.22, 1.2), P("plant", 0.88, 0.66, 0.9)], "nightroom", "push-in"),
        B([C("P", 0.36, "lie", 1, 0.765)], [P("bed", 0.36, 0.66), P("sun", 0.23, 0.24, 1.0), P("plant", 0.88, 0.66, 0.9)], "bedroom", "pan-left"),
    ],
    2: [  # 'But tonight that urge to sleep never arrives.'
        B([C("P", 0.36, "wide", 1, 0.765)], [P("bed", 0.36, 0.66), P("clock", 0.76, 0.40, 0.85)], "nightroom", "push-in"),
        B([C("P", 0.36, "wide", 1, 0.765)], [P("bed", 0.36, 0.66), P("lamp", 0.92, 0.62, 0.8)], "nightroom", "pan-right"),
    ],
    3: [  # 'Three o'clock strikes, four o'clock strikes, and then the sun comes up.'
        B([C("P", 0.40, "glance", 1)], [P("clock", 0.20, 0.42, 0.9), dict(P("passcar", 0.98, 0.86, 1.0), tx=0.70)], "street", "pan-right"),
        B([C("P", 0.40, "point", 1)], [P("sun", 0.50, 0.24, 1.1), P("passwalker", 0.10, 0.80, 1.0), P("tree", 0.91, 0.66, 0.9)], "street", "push-in"),
    ],
    4: [  # 'Your brain is still clear, and your body still feels fresh. Tonight and every night after, you never need sleep.'
        B([C("P", 0.40, "stretch", 1)], [P("brain", 0.74, 0.30, 1.0), P("passpigeon", 0.92, 0.30, 1.0), P("plant", 0.88, 0.66, 0.9)], "sky", "pan-left"),
        B([C("P", 0.40, "happy", 1)], [P("heart", 0.16, 0.40, 0.9), P("calendar", 0.80, 0.34, 1.0)], "sky", "push-in"),
        B([C("P", 0.40, "think", 1)], [P("bed", 0.14, 0.66), P("hourglass", 0.40, 0.44)], "room", "pan-right"),
    ],
}

# Creative-lead rewrite of groups 5-88 (the first paragraph above is kept).
import os as _os, sys as _sys
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from beats_all import BEATS as _BEATS_ALL  # noqa: E402
BEATS.update(_BEATS_ALL)


if __name__ == "__main__":
    for i, (x0, x1) in WALK.items():
        ch = SHOTS[i]["characters"][0]
        ch["x"], ch["walk_to"], ch["pose"] = x0, x1, "walk"
    for i in FLASH_AT:
        SHOTS[i]["flash"] = True
    for i, extra in EXTRA.items():
        SHOTS[i]["props"] += [P(k, x, y, 0.9) for k, x, y in extra]
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    SHOTS[2]["flash"] = True  # 'but tonight...' cuts back from the imagined morning to tonight: a reveal flash
    SHOTS[6]["props"] = [P("bed", 0.22, 0.66), P("hourglass", 0.66, 0.44, 1.1)]
    for i, bl in BEATS.items():
        SHOTS[i]["beats"] = bl
    assert len(SHOTS) == N_SENTENCES, f"expected {N_SENTENCES} entries, got {len(SHOTS)}"
    with open("examples/tab01/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab01/shots.json")
