# Shot plan for the animal-talk episode (narration 1): one entry per script sentence (88, in order).
# Sentences come from examples/burmese-animals/script-my.txt, split with the same rule as
# examples/burmese-internet/align_sentences.py (after ။ ? ! and after "...").
#
# Entry: `meaning` (English reading of the sentence), `bg` (setting), `characters` (cast and pose),
# `props` (on-screen objects). A prop, label, card or bubble with a `cue` appears when that Burmese
# word is spoken. A label, card or bubble shows a word copied from its narration.
#
# Cast (same as the internet episode): P viewer (yellow hoodie), F friend (green coat, red cap),
# M mother (teal), D father (grey suit, white helmet), C child (orange top, blue cap),
# A presenter (blue suit), E neighbour or farmer (maroon).
# Animals are props with kind "animal:<name>" (dog, cat, bird, cow, pig, chicken, goat, whale,
# bee, elephant, turtle, fish, horse). Check the shape library before rendering; add missing kinds first.
#
# Run from the repo root:  python3 examples/burmese-animals/shots_spec.py
# It writes examples/burmese-animals/shots.json (the same format build_storyboard.py reads).
import json

CAMS = ["push-in", "static", "pan-right", "pull-out", "pan-left"]


def C(who, x, pose, facing=1, y=None):
    c = {"who": who, "x": x, "pose": pose, "facing": facing}
    if y is not None:
        c["y"] = y
    return c


def P(kind, x, y=0.5, scale=1.0, cue=None, text=None, tx=None, ty=None):
    p = {"kind": kind, "x": x, "y": y, "scale": scale}
    if cue is not None:
        p["cue"] = cue
    if text is not None:
        p["text"] = text
    if tx is not None:
        p["tx"] = tx
        p["ty"] = ty
    return p


SHOTS = []


def G(meaning, bg, characters, props=(), flash=False):
    SHOTS.append({"meaning": meaning, "bg": bg, "characters": list(characters),
                  "props": list(props), "flash": flash})


# ---- Paragraph 1: the imagined morning (sentences 0-3) ----
G("0 One morning you wake up in bed.", "bedroom", [C("P", 0.42, "lie", 1, 0.72)],
  [P("bed", 0.42, 0.66, 1.4), P("bubble", 0.52, 0.5, 1, "နိုးလာတဲ့", "နိုးလာတဲ့")])
G("1 The dog or cat that waits by your bed looks at you and calls your name in human speech.", "bedroom",
  [C("P", 0.36, "sit", 1)],
  [P("animal:dog", 0.66, 0.6, 1.2, "ခွေးလေး"), P("animal:cat", 0.8, 0.6, 1.0, "ကြောင်လေး"),
   P("bubble", 0.66, 0.36, 1, "နာမည်", "နာမည်")])
G("2 Not only pets.", "room", [C("P", 0.42, "think", 1)],
  [P("label", 0.5, 0.22, 1, "အိမ်မွေးတိရစ္ဆာန်", "အိမ်မွေးတိရစ္ဆာန်")])
G("3 Outside the window, birds on the power lines chat, a street dog sighs, and cows, chickens and pigs from the farms all start talking.",
  "street", [C("P", 0.36, "point", 1)],
  [P("animal:bird", 0.2, 0.22, 1.0, "စာကလေးတွေ"), P("animal:dog", 0.7, 0.66, 1.1, "ခွေးလေခွေးလွင့်"),
   P("animal:cow", 0.84, 0.5, 1.1, "နွားတွေ"), P("animal:chicken", 0.6, 0.6, 0.9, "ကြက်တွေ"),
   P("animal:pig", 0.9, 0.66, 1.0, "ဝက်တွေ")])

# ---- Paragraph 2: the one day when animals talk (sentences 4-8) ----
G("4 But this will not happen forever.", "sunset", [C("P", 0.42, "think", 1)],
  [P("bubble", 0.52, 0.22, 1, "အမြဲတမ်း မဟုတ်", "အမြဲတမ်း မဟုတ်")])
G("5 It lasts twenty-four hours.", "sunset", [C("P", 0.42, "stand", 1)],
  [P("clock", 0.7, 0.3, 1.0, "နှစ်ဆယ့်လေးနာရီ")])
G("6 For one whole day, animals on land, in the water and in the sky are allowed to speak human words.",
  "sky", [C("P", 0.42, "point", 1)],
  [P("animal:fish", 0.2, 0.62, 1.0, "ရေထဲက"), P("animal:bird", 0.7, 0.2, 1.0, "ကောင်းကင်ပေါ်က"),
   P("animal:elephant", 0.8, 0.62, 1.1, "ကုန်းပေါ်က")])
G("7 They explain what hurts them, what scares them and what they want, in words humans understand.",
  "room", [C("P", 0.36, "think", 1)],
  [P("bubble", 0.62, 0.3, 1, "နာကျင်", "နာကျင်"), P("bubble", 0.8, 0.46, 1, "ကြောက်ရွံ့", "ကြောက်ရွံ့")])
G("8 Then, the next day at dusk, they all fall silent again for the rest of their lives.", "sunset",
  [C("P", 0.42, "sad", 1)],
  [P("calendar", 0.7, 0.32, 1.1, "နောက်တစ်နေ့"), P("card", 0.84, 0.18, 1, "တိတ်ဆိတ်", "တိတ်ဆိတ်")])

# ---- Paragraph 3: the fable and the first question (sentences 9-11) ----
G("9 At first glance it sounds like a lovely children's story you once read.", "room",
  [C("P", 0.42, "read", 1)],
  [P("book", 0.5, 0.56, 1.1, "ပုံပြင်"), P("bubble", 0.52, 0.24, 1, "ချစ်စရာ", "ချစ်စရာ")])
G("10 But if you stop for five seconds and think it through, a chilling truth comes into view.", "night",
  [C("P", 0.42, "think", 1)],
  [P("clock", 0.2, 0.3, 1.0, "ငါးစက္ကန့်"), P("bubble", 0.6, 0.26, 1, "အမှန်တရား", "အမှန်တရား")])
G("11 If animals could talk for one day, would that day melt our hearts with kindness, or shatter the mirror in which humans look at themselves?",
  "room", [C("P", 0.4, "think", 1)],
  [P("mirror", 0.7, 0.4, 1.1, "ကြည့်မှန်"), P("card", 0.28, 0.2, 1, "ကြည့်မှန်", "ကြည့်မှန်")])

# ---- Paragraph 4: the storm and the science (sentences 12-17) ----
G("12 Let us watch this twenty-four-hour storm together, from sunrise until midnight.", "sky",
  [C("P", 0.42, "stand", 1)],
  [P("sun", 0.5, 0.26, 1.0, "မနက်မိုးလင်း"), P("moon", 0.8, 0.22, 0.9, "ညသန်းခေါင်")])
G("13 Listening to what animals say is a test of human ethics, not only about animals.", "hall",
  [C("P", 0.42, "think", 1)],
  [P("scales", 0.7, 0.4, 1.1, "ကိုယ်ကျင့်တရား"), P("card", 0.3, 0.2, 1, "စာမေးပွဲ", "စာမေးပွဲ")])
G("14 In truth, animals are not silent right now.", "room", [C("P", 0.42, "point", 1)],
  [P("bubble", 0.5, 0.22, 1, "တိတ်ဆိတ်နေ", "တိတ်ဆိတ်နေ")])
G("15 Science shows they have remarkable communication systems of their own.", "room",
  [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "ဆက်သွယ်ရေး စနစ်", "ဆက်သွယ်ရေး စနစ်")])
G("16 Bees dance in geometric patterns to show where the nectar is, and elephants talk over vast distances through low frequency sounds humans cannot hear.",
  "sun", [C("P", 0.36, "point", 1)],
  [P("animal:bee", 0.66, 0.42, 1.2, "ပျားတွေ"), P("animal:elephant", 0.84, 0.62, 1.1, "ဆင်တွေ"),
   P("label", 0.66, 0.24, 1, "ပန်းဝတ်ရည်", "ပန်းဝတ်ရည်", 0.66, 0.36)])
G("17 Today scientists use artificial intelligence to start decoding meaning in whale songs, dolphin clicks and bird alarm calls.",
  "sky", [C("P", 0.42, "wave", 1)],
  [P("animal:whale", 0.7, 0.5, 1.2, "ဝေလငါးတွေ"), P("chartup", 0.22, 0.44, 1.0, "AI")])

# ---- Paragraph 5: the thought experiment (sentences 18-19) ----
G("18 Animals speaking human words for twenty-four hours is only a thought experiment.", "room",
  [C("P", 0.4, "think", 1)],
  [P("bubble", 0.52, 0.24, 1, "စိတ်ကူးယဉ်", "စိတ်ကူးယဉ်")])
G("19 But it removes the excuse we always use: that we do not know what they feel.", "room",
  [C("P", 0.42, "point", 1)],
  [P("card", 0.5, 0.2, 1, "ဆင်ခြေ", "ဆင်ခြေ"), P("cross", 0.7, 0.4, 1.0)])

# ---- Paragraph 6: the morning, the pets speak (sentences 20-26) ----
G("20 In the first hours of the morning, strange conversations start in people's homes.", "bedroom",
  [C("P", 0.42, "sit", 1)],
  [P("sun", 0.7, 0.24, 1.0, "မနက်ပိုင်း")])
G("21 Your beloved dog explains why it feels lonely and afraid each time you leave for work.", "street",
  [C("P", 0.42, "stand", 1), C("F", 0.7, "sad", -1)],
  [P("animal:dog", 0.64, 0.6, 1.2, "အိမ်မွေးခွေးလေး"), P("card", 0.66, 0.22, 1, "အထီးကျန်", "အထီးကျန်")])
G("22 In the evenings, when you stare at a screen instead of walking it, the dog says how sad it feels.",
  "room", [C("P", 0.42, "sad", 1)],
  [P("animal:dog", 0.22, 0.6, 1.2, "လမ်းလျှောက်"), P("tv", 0.7, 0.36, 1.1, "မျက်နှာပြင်")])
G("23 A stray dog by the tea shop explains how frightening it is to run between car wheels, and how painful hunger is.",
  "street", [C("P", 0.42, "sad", 1)],
  [P("animal:dog", 0.7, 0.62, 1.2, "လမ်းဘေး"), P("car", 0.22, 0.62, 1.2, "ကားဘီး"),
   P("bubble", 0.7, 0.3, 1, "ဆာလောင်ခြင်း", "ဆာလောင်ခြင်း")])
G("24 That morning there can be laughter and warm confessions, and also unexpected feelings of guilt.",
  "sunset", [C("P", 0.42, "wave", 1), C("F", 0.66, "smile", -1)],
  [P("card", 0.5, 0.2, 1, "ရယ်မောစရာ", "ရယ်မောစရာ")])
G("25 A bird kept in a small cage for years describes how much it misses the blue sky.", "sky",
  [C("P", 0.42, "sad", 1)],
  [P("cage", 0.7, 0.44, 1.1, "လှောင်အိမ်"), P("animal:bird", 0.7, 0.3, 0.9, "ငှက်တစ်ကောင်"),
   P("card", 0.3, 0.2, 1, "ကောင်းကင်ပြာ", "ကောင်းကင်ပြာ")])
G("26 A guard dog on a short iron chain asks what crime it committed to deserve this.", "night",
  [C("P", 0.42, "think", 1)],
  [P("animal:dog", 0.66, 0.6, 1.2, "အိမ်စောင့်ခွေး"), P("chain", 0.5, 0.52, 1.0, "သံကြိုး")])

# ---- Paragraph 7: the second half, the farm animals (sentences 27-35) ----
G("27 In the second half, those laughing voices suddenly fall silent.", "night", [C("P", 0.42, "stand", 1)],
  [P("clock", 0.7, 0.3, 1.0, "ဒုတိယ နာရီပိုင်း")])
G("28 Across the world, animals on farms, in slaughterhouses and in markets all start speaking.", "street",
  [C("P", 0.36, "point", 1)],
  [P("animal:goat", 0.22, 0.6, 1.0, "ဆိတ်တွေ"), P("animal:pig", 0.46, 0.66, 1.0, "ဝက်တွေ"),
   P("animal:cow", 0.66, 0.62, 1.1, "နွားတွေ"), P("animal:chicken", 0.86, 0.66, 0.9, "ကြက်တွေ")])
G("29 A dairy cow cries out, because her newborn calf was taken from her.", "plain", [C("P", 0.42, "sad", 1)],
  [P("animal:cow", 0.66, 0.6, 1.3, "နို့စားနွား"), P("animal:cow", 0.3, 0.66, 0.8, "သားငယ်လေး"),
   P("bubble", 0.66, 0.26, 1, "ငိုကြွေး", "ငိုကြွေး")])
G("30 Packed chickens in a cramped cage gasp for air and beg for a drop of water.", "room",
  [C("P", 0.42, "sad", 1)],
  [P("cage", 0.66, 0.5, 1.2, "လှောင်ခြင်း"), P("animal:chicken", 0.66, 0.62, 1.0, "ကြက်တွေ"),
   P("bubble", 0.4, 0.22, 1, "ရေတစ်စက်", "ရေတစ်စက်")])
G("31 Humans live inside a strange moral boundary.", "hall", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "ကိုယ်ကျင့်တရား", "ကိုယ်ကျင့်တရား")])
G("32 At breakfast you kiss the puppy and love it.", "bedroom", [C("P", 0.42, "wave", 1)],
  [P("animal:dog", 0.66, 0.66, 1.1, "ခွေးပေါက်လေး"), P("heart", 0.66, 0.34, 1.0)])
G("33 At lunch you calmly eat pork, though the pig is about as intelligent and feeling as the puppy.",
  "room", [C("P", 0.42, "eat", 1)],
  [P("animal:pig", 0.7, 0.62, 1.1, "ဝက်သား"), P("card", 0.3, 0.2, 1, "ဉာဏ်ရည်", "ဉာဏ်ရည်")])
G("34 When cows and pigs describe their fear, pain and wish to live in words humans understand.",
  "room", [C("P", 0.42, "stand", 1)],
  [P("animal:cow", 0.22, 0.62, 1.1, "ကြောက်ရွံ့"), P("animal:pig", 0.7, 0.62, 1.1, "နာကျင်")])
G("35 The invisible wall we keep in our minds collapses at once.", "room", [C("P", 0.42, "point", 1)],
  [P("wall", 0.5, 0.42, 1.2, "တံတိုင်း")])

# ---- Paragraph 8: Jeremy Bentham and the question of rights (sentences 36-43) ----
G("36 More than two centuries ago.", "sunset", [C("P", 0.42, "point", 1)],
  [P("calendar", 0.66, 0.3, 1.0, "ရာစုနှစ် နှစ်ခု")])
G("37 In 1789 the thinker Jeremy Bentham raised a deep question about animal rights.", "hall",
  [C("P", 0.42, "read", 1)],
  [P("card", 0.5, 0.22, 1, "၁၇၈၉", "၁၇၈၉"), P("book", 0.7, 0.56, 1.0, "အခွင့်အရေး")])
G("38 When deciding whether to show animals kindness, the main question is whether they can suffer.",
  "room", [C("P", 0.42, "think", 1)],
  [P("bubble", 0.5, 0.22, 1, "နာကျင်ခံစား", "နာကျင်ခံစား")])
G("39 Not whether they can think or speak, but whether they can feel pain.", "room",
  [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "နာကျင်", "နာကျင်")])
G("40 But humans tend to show sympathy only to those who share their language.", "room", [C("P", 0.4, "sad", 1)],
  [P("card", 0.66, 0.24, 1, "ဘာသာစကား", "ဘာသာစကား")])
G("41 Here a serious ethical question appears.", "plain", [C("P", 0.42, "point", 1)],
  [P("bulb", 0.5, 0.28, 1.1, "မေးခွန်း")], flash=True)
G("42 If animals one day can speak and people stop eating meat because of it.", "room", [C("P", 0.42, "think", 1)],
  [P("animal:cow", 0.7, 0.62, 1.0, "ပြောလာ"), P("card", 0.3, 0.22, 1, "စားမှု", "စားမှု")])
G("43 Must a creature speak human words to earn compassion and the right to live, or is feeling pain enough?",
  "room", [C("P", 0.42, "think", 1)],
  [P("scales", 0.7, 0.4, 1.1, "ကြင်နာမှု"), P("bubble", 0.3, 0.24, 1, "နာကျင်မှု", "နာကျင်မှု")])

# ---- Paragraph 9: the economy built on silent animals (sentences 44-47) ----
G("44 Next we must consider the economy and culture.", "plain", [C("P", 0.42, "point", 1)],
  [P("card", 0.5, 0.2, 1, "စီးပွားရေး", "စီးပွားရေး")])
G("45 Across the world, meat farming, dairy, fishing, leather and drug testing are huge industries worth billions of dollars.",
  "street", [C("P", 0.42, "stand", 1)],
  [P("coin", 0.66, 0.4, 1.1, "ဒေါ်လာ ဘီလီယံ"), P("animal:fish", 0.22, 0.6, 1.0, "ငါးဖမ်း"),
   P("animal:cow", 0.46, 0.66, 1.0, "နို့ထွက်")])
G("46 All of it depends on animals that stay silent.", "room", [C("P", 0.42, "point", 1)],
  [P("bubble", 0.5, 0.24, 1, "အသံတိတ်", "အသံတိတ်")])
G("47 If animals began to speak, slaughterhouse workers could no longer work, markets would stop, and millions of families would be shaken.",
  "street", [C("P", 0.42, "sad", 1), C("E", 0.66, "sad", -1)],
  [P("card", 0.5, 0.2, 1, "သားသတ်ရုံ", "သားသတ်ရုံ"), P("chartdown", 0.8, 0.42, 1.0, "ဈေးကွက်")])

# ---- Paragraph 10: farming in Myanmar and Asia (sentences 48-50) ----
G("48 Look at farming in Myanmar and across Asia.", "sun", [C("P", 0.42, "point", 1)],
  [P("pagoda", 0.7, 0.4, 1.0, "မြန်မာနိုင်ငံ")])
G("49 Under the scorching sun, working cattle pull the plough through mud, buffalo wade through fields, horses carry loads and elephants haul logs.",
  "sun", [C("E", 0.42, "stand", 1)],
  [P("animal:cow", 0.2, 0.62, 1.0, "ခိုင်းနွား"), P("animal:elephant", 0.8, 0.6, 1.2, "ဆင်တွေ"),
   P("animal:horse", 0.6, 0.66, 1.1, "မြင်း")])
G("50 Many farmers love their cattle like family, but when an exhausted ox says its shoulders hurt badly, our old work relationships must be questioned.",
  "sun", [C("E", 0.42, "sad", 1), C("F", 0.7, "sad", -1)],
  [P("animal:cow", 0.66, 0.62, 1.2, "ခြေကုန်လက်ပန်း"), P("bubble", 0.66, 0.3, 1, "ပခုံး", "ပခုံး")])

# ---- Paragraph 11: culture, religion and the food contradiction (sentences 51-54) ----
G("51 Buddhism and many other faiths, based on compassion for all beings, already recognise animals as beings that can feel.",
  "sky", [C("P", 0.42, "point", 1)],
  [P("card", 0.5, 0.2, 1, "မေတ္တာ", "မေတ္တာ"), P("lotus", 0.7, 0.56, 1.0, "သံသရာ")])
G("52 Our culture has traditions of releasing animals, yet our daily eating habits often contradict compassion.",
  "room", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "ဝိရောဓိ", "ဝိရောဓိ")])
G("53 Talking animals would drag that hidden contradiction into the open.", "room", [C("P", 0.42, "point", 1)],
  [P("bubble", 0.5, 0.24, 1, "ဖုံးကွယ်", "ဖုံးကွယ်")])
G("54 Would animals speaking throw the food chain and the economy into an alarming crisis?", "street",
  [C("P", 0.42, "think", 1)],
  [P("chartdown", 0.7, 0.42, 1.0, "အစားအစာ"), P("card", 0.3, 0.2, 1, "အကျပ်အတည်း", "အကျပ်အတည်း")])

# ---- Paragraph 12: the choice ahead (sentences 55-56) ----
G("55 Or would it push humans toward a new, more compassionate way to make a living without causing animals pain?",
  "sun", [C("P", 0.42, "wave", 1)],
  [P("bulb", 0.5, 0.26, 1.1, "စနစ်သစ်")])
G("56 That question is worth thinking about.", "sun", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.22, 1, "စဉ်းစား", "စဉ်းစား")])

# ---- Paragraph 13: noon, the wild and the sea (sentences 57-63) ----
G("57 At noon the loudest voices come not from living rooms and farms but from forests, rivers and oceans.",
  "sun", [C("P", 0.42, "stand", 1)],
  [P("sun", 0.7, 0.22, 1.1, "မွန်းလွဲ"), P("tree", 0.2, 0.6, 1.2, "သစ်တော")])
G("58 Whales and dolphins in the sea describe the deafening noise of ship sonar.", "sea",
  [C("P", 0.42, "sad", 1)],
  [P("animal:whale", 0.66, 0.56, 1.2, "ဝေလငါး"), P("animal:fish", 0.3, 0.7, 1.0, "လင်းပိုင်"),
   P("waves", 0.66, 0.34, 1.0, "ဆိုနာလှိုင်း")])
G("59 Sea turtles explain the pain in their stomachs after mistaking plastic bags for jellyfish.", "sea",
  [C("P", 0.42, "sad", 1)],
  [P("animal:turtle", 0.66, 0.62, 1.2, "ပင်လယ်လိပ်"), P("plastic", 0.5, 0.36, 1.0, "ပလတ်စတစ်အိတ်")])
G("60 Elephants and birds in the deep forest explain how forest fires, deforestation and polluted rivers make their homes disappear.",
  "forest", [C("P", 0.42, "point", 1)],
  [P("animal:elephant", 0.22, 0.62, 1.2, "တောနက်"), P("fire", 0.7, 0.44, 1.0, "တောမီး"),
   P("animal:bird", 0.7, 0.24, 0.9, "ငှက်တွေ")])
G("61 We humans treat climate change and environmental destruction like columns of numbers in tables, or paper in treaties.",
  "hall", [C("P", 0.42, "stand", 1)],
  [P("chart", 0.7, 0.4, 1.1, "ကိန်းဂဏန်း"), P("card", 0.3, 0.2, 1, "စာချုပ်", "စာချုပ်")])
G("62 Yet millions of eyewitnesses live in the middle of this crisis, watching breeding seasons fail and rivers warm.",
  "sun", [C("P", 0.42, "sad", 1)],
  [P("animal:bird", 0.22, 0.24, 0.9, "သားပေါက်ရာသီ"), P("waves", 0.5, 0.46, 1.0, "မြစ်ရေ")])
G("63 Migration routes are blocked by concrete walls, and nobody can look away.", "plain",
  [C("P", 0.42, "stand", 1)],
  [P("wall", 0.7, 0.56, 1.2, "ကွန်ကရစ် နံရံ"), P("card", 0.5, 0.2, 1, "မျက်နှာလွှဲ", "မျက်နှာလွှဲ")])

# ---- Paragraph 14: humility and the shared roof (sentences 64-68) ----
G("64 Hearing the voices of wild animals humbles our pride with a truth.", "forest", [C("P", 0.42, "think", 1)],
  [P("animal:elephant", 0.7, 0.62, 1.1, "တောရိုင်း"), P("card", 0.5, 0.2, 1, "မာန", "မာန")])
G("65 This earth is not the home of one species of humans who stand on two legs and speak loudly.", "sun",
  [C("P", 0.42, "point", 1)],
  [P("globe", 0.7, 0.4, 1.1, "ကမ္ဘာမြေကြီး")])
G("66 It is one shared roof with billions of neighbours who quietly pay for our comfort.", "sun",
  [C("P", 0.42, "stand", 1)],
  [P("house", 0.66, 0.5, 1.2, "အမိုး"), P("animal:bird", 0.22, 0.26, 0.9, "အိမ်နီးချင်း")])
G("67 So when nature itself speaks in human words, will we become real guardians?", "sun",
  [C("P", 0.42, "think", 1)],
  [P("bulb", 0.5, 0.26, 1.1, "ထိန်းသိမ်း")])
G("68 Or will we forget, as usual, once they fall silent again after a day?", "sunset",
  [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.22, 1, "မေ့ပျောက်", "မေ့ပျောက်")])

# ---- Paragraph 15: the midnight countdown (sentences 69-73) ----
G("69 The time nears midnight.", "night", [C("P", 0.42, "stand", 1)],
  [P("moon", 0.7, 0.24, 1.1, "သန်းခေါင်")])
G("70 At 11:59, the last soft farewells from bedrooms, grazing fields and forests fade away one by one.",
  "night", [C("P", 0.42, "sad", 1)],
  [P("clock", 0.7, 0.3, 1.0, "၁၁ နာရီ ၅၉ မိနစ်"), P("animal:bird", 0.22, 0.26, 0.9, "နှုတ်ဆက်")])
G("71 After midnight the whole world returns to barking dogs, birdsong and mooing cows.", "night",
  [C("P", 0.42, "wave", 1)],
  [P("animal:dog", 0.3, 0.62, 1.1, "ဟောင်သံ"), P("animal:cow", 0.7, 0.62, 1.1, "အော်သံ")])
G("72 But nothing can go back to how it was.", "night", [C("P", 0.42, "sad", 1)],
  [P("card", 0.5, 0.22, 1, "ဘယ်အရာမှ", "ဘယ်အရာမှ")])
G("73 Because you have heard a voice that asked for forgiveness, explained, or forgave.", "night",
  [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.5, 0.26, 1, "ခွင့်လွှတ်", "ခွင့်လွှတ်")])

# ---- Paragraph 16: the two sides (sentences 74-79) ----
G("74 Looking back over the two views we have explored, the answer is very clear.", "plain",
  [C("P", 0.42, "point", 1)],
  [P("scales", 0.5, 0.4, 1.1, "နှစ်ဖက်အမြင်")])
G("75 On one side, animals speaking for one day would awaken our compassion, make food cruelty visible, and spark urgent action to protect ecosystems.",
  "sun", [C("P", 0.42, "stand", 1)],
  [P("heart", 0.66, 0.3, 1.1, "စာနာစိတ်"), P("leaf", 0.22, 0.6, 1.0, "ဂေဟစနစ်")])
G("76 On the other side, sudden economic shock, cultural and livelihood crises, and uncertainty about whether humans would change at all.",
  "street", [C("P", 0.42, "sad", 1)],
  [P("chartdown", 0.7, 0.42, 1.0, "စီးပွားရေး"), P("card", 0.3, 0.2, 1, "မသေချာ", "မသေချာ")])
G("77 So the answer is both.", "plain", [C("P", 0.42, "point", 1)],
  [P("scales", 0.5, 0.4, 1.1, "နှစ်ခုစလုံး")])
G("78 The more important question is how we should treat creatures that feel pain and fear, even though they cannot speak our language.",
  "plain", [C("P", 0.42, "think", 1)],
  [P("bubble", 0.5, 0.24, 1, "နာကျင်ခံစား", "နာကျင်ခံစား")])
G("79 Living alongside creatures that cannot speak our words but feel hunger, joy, fear and pain fully is the real question.",
  "plain", [C("P", 0.42, "stand", 1)],
  [P("heart", 0.5, 0.3, 1.1, "ကြင်နာ")])

# ---- Paragraph 17: the return to the morning and the closing question (sentences 80-87) ----
G("80 Okay.", "plain", [C("P", 0.42, "point", 1)], [])
G("81 Now let us return to the morning from the beginning.", "bedroom", [C("P", 0.42, "stand", 1)],
  [P("sun", 0.7, 0.24, 1.0, "မနက်ဖြန်")])
G("82 Imagine a small pet with its tail wagging at your feet.", "bedroom", [C("P", 0.42, "sit", 1)],
  [P("animal:dog", 0.66, 0.62, 1.2, "အမြီးလေး"), P("heart", 0.7, 0.3, 1.0)])
G("83 Or round eyes looking up at you, waiting for your kindness without understanding a word you say.",
  "bedroom", [C("P", 0.42, "sit", 1)],
  [P("animal:cat", 0.66, 0.62, 1.1, "မျက်လုံးဝိုင်း"), P("heart", 0.7, 0.3, 1.0)])
G("84 If your pet, or an animal near you, could say one sentence to you right now.", "bedroom",
  [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.5, 0.24, 1, "စကားတစ်ခွန်း", "စကားတစ်ခွန်း")])
G("85 Or if an animal near you could speak one sentence to you right now.", "bedroom",
  [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.5, 0.24, 1, "တိရစ္ဆာန်", "တိရစ္ဆာန်")])
G("86 What do you think it would say?", "bedroom", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.22, 1, "ဘာပြောချင်နေမလဲ", "ဘာပြောချင်နေမလဲ")])
G("87 And are you really ready to hear the answer?", "night", [C("P", 0.42, "stand", 1)],
  [P("bulb", 0.5, 0.26, 1.1, "အဆင်သင့်")], flash=True)

if __name__ == "__main__":
    assert len(SHOTS) == 88, f"expected 88 groups, got {len(SHOTS)}"
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    with open("examples/burmese-animals/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=2)
    print(len(SHOTS), "shots written")
