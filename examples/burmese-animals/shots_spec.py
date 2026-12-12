# Shot plan for the animal-talk episode (narration 1): one entry per script sentence (88, in order).
# Sentences come from examples/burmese-animals/script-my.txt, split with the same rule as
# examples/burmese-animals/align_sentences.py (after ။ ? ! and after "...").
#
# Entry: `meaning` (English reading of the sentence), `bg` (setting), `characters` (cast and pose),
# `props` (on-screen objects). A prop with a `cue` appears when that Burmese word is spoken: the cue must
# be an exact substring of the sentence. A label, card or bubble shows its `text`, which must also be
# an exact substring of the sentence.
#
# Cast: P viewer (yellow hoodie), F friend (green coat, red cap), M mother (teal), D father (grey suit,
# white helmet), C child (orange top, blue cap), A presenter (blue suit), E farmer (maroon).
# Animals are props with kind "<name>".
#
# Run from the repo root:  python3 examples/burmese-animals/shots_spec.py
# It writes examples/burmese-animals/shots.json (one entry per sentence, read by build_storyboard.py).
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


BG_ALIAS = {"sun": "sky", "forest": "plain", "sea": "sky"}  # settings the renderer knows


def G(meaning, bg, characters, props=(), flash=False):
    bg = BG_ALIAS.get(bg, bg)
    SHOTS.append({"meaning": meaning, "bg": bg, "characters": list(characters),
                  "props": list(props), "flash": flash})


# 0-5: the imagined morning and the animals' voices
G("0 One morning you wake up.", "bedroom", [C("P", 0.42, "lie", 1, 0.72)],
  [P("bed", 0.42, 0.66, 1.4), P("bubble", 0.52, 0.42, 1, "နိုးလာတဲ့", "နိုးလာတဲ့")])
G("1 The puppy or kitten by your bed calls your name in human speech.", "bedroom",
  [C("P", 0.36, "sit", 1)],
  [P("dog", 0.66, 0.6, 1.2, "ခွေးလေး"), P("cat", 0.8, 0.6, 1.0, "ကြောင်လေး"),
   P("bubble", 0.66, 0.3, 1, "နာမည်", "နာမည်")])
G("2 Pets are not the only ones.", "room", [C("P", 0.42, "think", 1)],
  [P("label", 0.5, 0.22, 1, "အိမ်မွေးတိရစ္ဆာန်", "အိမ်မွေးတိရစ္ဆာန်")])
G("3 Birds on the wires, a street dog, cows, chickens and pigs from the farms all start talking.",
  "street", [C("P", 0.36, "point", 1)],
  [P("bird", 0.2, 0.22, 1.0, "စာကလေးတွေ"), P("dog", 0.7, 0.66, 1.1, "ခွေးလေခွေးလွင့်"),
   P("cow", 0.84, 0.5, 1.1, "နွားတွေ"), P("chicken", 0.6, 0.6, 0.9, "ကြက်တွေ"),
   P("pig", 0.9, 0.66, 1.0, "ဝက်တွေ")])
G("4 But this does not last forever.", "sunset", [C("P", 0.42, "think", 1)],
  [P("bubble", 0.52, 0.22, 1, "မဟုတ်ပါဘူး", "မဟုတ်ပါဘူး")])
G("5 Twenty-four hours.", "sunset", [C("P", 0.42, "stand", 1)],
  [P("clock", 0.7, 0.3, 1.0, "နှစ်ဆယ့်လေးနာရီ", "နှစ်ဆယ့်လေးနာရီ")])

# 6-8: one day, every animal speaks; then they fall silent
G("6 For one whole day, animals on land, in water and in the sky can speak human words.",
  "sky", [C("P", 0.42, "point", 1)],
  [P("elephant", 0.8, 0.62, 1.1, "ကုန်းပေါ်က"), P("fish", 0.2, 0.62, 1.0, "ရေထဲက"),
   P("bird", 0.7, 0.2, 1.0, "ကောင်းကင်ပေါ်က")])
G("7 They explain what hurts them, what scares them and what they want.", "room",
  [C("P", 0.36, "think", 1)],
  [P("bubble", 0.62, 0.3, 1, "နာကျင်", "နာကျင်"), P("bubble", 0.8, 0.46, 1, "ကြောက်ရွံ့", "ကြောက်ရွံ့")])
G("8 The next evening at dusk, they all fall silent for the rest of their lives.", "sunset",
  [C("P", 0.42, "sad", 1)],
  [P("sun", 0.7, 0.32, 1.1, "မိုးသောက်ချိန်"), P("card", 0.84, 0.18, 1, "တိတ်ဆိတ်", "တိတ်ဆိတ်")])

# 9-11: the fable, the pause, the question
G("9 At first it sounds like a lovely children's story.", "room", [C("P", 0.42, "read", 1)],
  [P("book", 0.5, 0.56, 1.1, "ပုံပြင်"), P("bubble", 0.52, 0.24, 1, "ချစ်စရာ", "ချစ်စရာ")])
G("10 But if you stop for five seconds and think, a chilling truth appears.", "night",
  [C("P", 0.42, "think", 1)],
  [P("clock", 0.2, 0.3, 1.0, "ငါးစက္ကန့်"), P("bubble", 0.6, 0.26, 1, "အမှန်တရား", "အမှန်တရား")])
G("11 Would that one day melt our hearts with kindness, or shatter the mirror in which humans look at themselves?",
  "room", [C("P", 0.4, "think", 1)],
  [P("mirror", 0.7, 0.4, 1.1, "ကြည့်မှန်", "ကြည့်မှန်"), P("card", 0.28, 0.2, 1, "သနားကြင်နာမှု", "သနားကြင်နာမှု")])

# 12-13: the storm, the ethics exam
G("12 Let us watch this storm together, from sunrise to midnight.", "sky", [C("P", 0.42, "stand", 1)],
  [P("sun", 0.5, 0.26, 1.0, "မနက်မိုးလင်းချိန်"), P("moon", 0.8, 0.22, 0.9, "ညသန်းခေါင်")])
G("13 Listening to animals is a test of our own ethics, not only about animals.", "hall",
  [C("P", 0.42, "think", 1)],
  [P("scales", 0.7, 0.4, 1.1, "ကိုယ်ကျင့်တရား", "ကိုယ်ကျင့်တရား"), P("card", 0.3, 0.2, 1, "စာမေးပွဲ", "စာမေးပွဲ")])

# 14-17: animals already communicate
G("14 In truth, animals are not silent even now.", "room", [C("P", 0.42, "point", 1)],
  [P("bubble", 0.5, 0.22, 1, "တိတ်ဆိတ်နေ", "တိတ်ဆိတ်နေ")])
G("15 Biology shows they have remarkable communication systems of their own.", "room",
  [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "ဆက်သွယ်ရေး", "ဆက်သွယ်ရေး")])
G("16 Bees dance in geometric patterns, elephants talk over long distances, whales sing across oceans.",
  "sun", [C("P", 0.36, "point", 1)],
  [P("bee", 0.66, 0.42, 1.2, "ပျားတွေ"), P("elephant", 0.84, 0.62, 1.1, "ဆင်တွေ"),
   P("whale", 0.52, 0.7, 1.2, "ဝေလငါးကြီးတွေ")])
G("17 Scientists now use artificial intelligence to decode whale songs and bird alarm calls.",
  "sky", [C("P", 0.42, "wave", 1)],
  [P("whale", 0.7, 0.5, 1.2, "ဝေလငါးတွေ"), P("card", 0.22, 0.24, 1.0, "ဉာဏ်ရည်တု", "ဉာဏ်ရည်တု")])

# 18-19: the thought experiment; the excuse removed
G("18 Animals speaking human words for twenty-four hours is only a thought experiment.", "room",
  [C("P", 0.4, "think", 1)],
  [P("bubble", 0.52, 0.24, 1, "စိတ်ကူးယဉ်", "စိတ်ကူးယဉ်")])
G("19 It removes the excuse we always use: that we do not know what they feel.", "room",
  [C("P", 0.42, "point", 1)],
  [P("card", 0.5, 0.2, 1, "ဆင်ခြေ", "ဆင်ခြေ"), P("cross", 0.7, 0.4, 1.0)])

# 20-26: the morning conversations at home
G("20 In the first hours of morning, strange conversations start in homes.", "bedroom",
  [C("P", 0.42, "sit", 1)],
  [P("sun", 0.7, 0.24, 1.0, "မနက်ပိုင်း")])
G("21 Your beloved dog explains why it feels lonely and afraid whenever you leave for work.", "street",
  [C("P", 0.42, "stand", 1), C("F", 0.7, "sad", -1)],
  [P("dog", 0.64, 0.6, 1.2, "အိမ်မွေးခွေးလေး"), P("card", 0.66, 0.22, 1, "အထီးကျန်", "အထီးကျန်")])
G("22 At night, when you stare at a screen instead of walking it, the dog says how sad it is.",
  "room", [C("P", 0.42, "sad", 1)],
  [P("dog", 0.22, 0.6, 1.2, "လမ်းလျှောက်"), P("tv", 0.7, 0.36, 1.1, "မှန်ဘောင်"),
   P("bubble", 0.5, 0.22, 1, "ဝမ်းနည်း", "ဝမ်းနည်း")])
G("23 A stray dog by the tea shop describes running between car wheels and the pain of hunger.",
  "street", [C("P", 0.42, "sad", 1)],
  [P("dog", 0.7, 0.62, 1.2, "လမ်းဘေး"), P("car", 0.22, 0.62, 1.2, "ကားဘီး"),
   P("bubble", 0.7, 0.3, 1, "ဆာလောင်ခြင်း", "ဆာလောင်ခြင်း")])
G("24 That morning there may be laughter and warm confessions, and unexpected guilt.",
  "sunset", [C("P", 0.42, "wave", 1), C("F", 0.66, "happy", -1)],
  [P("card", 0.5, 0.2, 1, "ရယ်မောစရာ", "ရယ်မောစရာ")])
G("25 A bird kept in a small cage for years describes how much it misses the blue sky.", "sky",
  [C("P", 0.42, "sad", 1)],
  [P("cage", 0.7, 0.44, 1.1, "လှောင်အိမ်"), P("bird", 0.7, 0.3, 0.9, "ငှက်တစ်ကောင်"),
   P("card", 0.3, 0.2, 1, "ကောင်းကင်ပြာ", "ကောင်းကင်ပြာ")])
G("26 A guard dog on a short iron chain asks what it did to deserve this.", "night",
  [C("P", 0.42, "think", 1)],
  [P("dog", 0.66, 0.6, 1.2, "အိမ်စောင့်ခွေး"), P("chain", 0.5, 0.52, 1.0, "သံကြိုး")])

# 27-35: the second half, the farm animals
G("27 In the second half, those laughing voices suddenly fall silent.", "night",
  [C("P", 0.42, "stand", 1)],
  [P("clock", 0.7, 0.3, 1.0, "ဒုတိယ နာရီပိုင်း")])
G("28 Across the world, animals on farms, in slaughterhouses and markets all start speaking.", "street",
  [C("P", 0.36, "point", 1)],
  [P("goat", 0.22, 0.6, 1.0, "ဆိတ်တွေ"), P("pig", 0.46, 0.66, 1.0, "ဝက်တွေ"),
   P("cow", 0.66, 0.62, 1.1, "နွားတွေ"), P("chicken", 0.86, 0.66, 0.9, "ကြက်တွေ")])
G("29 A dairy cow cries because her newborn calf was taken from her.", "plain", [C("P", 0.42, "sad", 1)],
  [P("cow", 0.66, 0.6, 1.3, "နို့စားနွား"), P("cow", 0.3, 0.66, 0.8, "သားငယ်လေး"),
   P("bubble", 0.66, 0.26, 1, "ငိုကြွေး", "ငိုကြွေး")])
G("30 Chickens packed in a cramped cage gasp for air and beg for a drop of water.", "room",
  [C("P", 0.42, "sad", 1)],
  [P("cage", 0.66, 0.5, 1.2, "လှောင်ခြင်း"), P("chicken", 0.66, 0.62, 1.0, "ကြက်တွေ"),
   P("bubble", 0.4, 0.22, 1, "ရေတစ်စက်", "ရေတစ်စက်")])
G("31 Humans live inside a strange moral boundary.", "hall", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "ကိုယ်ကျင့်တရား", "ကိုယ်ကျင့်တရား")])
G("32 At breakfast you kiss your puppy and love it.", "bedroom", [C("P", 0.42, "wave", 1)],
  [P("dog", 0.66, 0.66, 1.1, "ခွေးပေါက်လေး"), P("heart", 0.66, 0.34, 1.0)])
G("33 At lunch you calmly eat pork, though the pig's mind is nearly as sharp and feeling as the puppy's.",
  "room", [C("P", 0.42, "hold", 1)],
  [P("pig", 0.7, 0.62, 1.1, "ဝက်သား"), P("card", 0.3, 0.2, 1, "ဉာဏ်ရည်", "ဉာဏ်ရည်")])
G("34 When cows and pigs describe their fear and pain in words we understand.", "room",
  [C("P", 0.42, "stand", 1)],
  [P("cow", 0.22, 0.62, 1.1, "နွားတွေ"), P("pig", 0.7, 0.62, 1.1, "ဝက်တွေ"),
   P("bubble", 0.5, 0.2, 1, "ကြောက်ရွံ့မှု", "ကြောက်ရွံ့မှု")])
G("35 The invisible wall we keep in our minds collapses at once.", "room", [C("P", 0.42, "point", 1)],
  [P("wall", 0.5, 0.42, 1.2, "တံတိုင်းကြီး")])

# 36-43: Bentham and the question of suffering
G("36 More than two centuries ago.", "sunset", [C("P", 0.42, "point", 1)],
  [P("calendar", 0.66, 0.3, 1.0, "ရာစုနှစ်")])
G("37 In 1789 the thinker Jeremy Bentham raised a deep question about animal rights.", "hall",
  [C("P", 0.42, "read", 1)],
  [P("card", 0.5, 0.22, 1, "၁၇၈၉", "၁၇၈၉"), P("book", 0.7, 0.56, 1.0, "အခွင့်အရေး")])
G("38 The main question for kindness to animals is whether they can think.", "room",
  [C("P", 0.42, "think", 1)],
  [P("bubble", 0.5, 0.22, 1, "စဉ်းစားတွေးခေါ်", "စဉ်းစားတွေးခေါ်")])
G("39 It is not whether they can speak, but whether they can feel pain.", "room",
  [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "နာကျင်ခံစား", "နာကျင်ခံစား")])
G("40 But humans tend to show sympathy only to those who share their language.", "room",
  [C("P", 0.4, "sad", 1)],
  [P("card", 0.66, 0.24, 1, "ဘာသာစကား", "ဘာသာစကား")])
G("41 Here a serious ethical question appears.", "plain", [C("P", 0.42, "point", 1)],
  [P("bulb", 0.5, 0.28, 1.1, "မေးခွန်းကြီး")], flash=True)
G("42 If animals one day can speak and people stop eating meat because of it.", "room",
  [C("P", 0.42, "think", 1)],
  [P("cow", 0.7, 0.62, 1.0, "စကားပြော"), P("card", 0.3, 0.22, 1, "အသားစား", "အသားစား")])
G("43 Must a creature speak human words to earn compassion and the right to live, or is pain enough?",
  "room", [C("P", 0.42, "think", 1)],
  [P("scales", 0.7, 0.4, 1.1, "သနားညှာတာမှု"), P("bubble", 0.3, 0.24, 1, "နာကျင်မှု", "နာကျင်မှု")])

# 44-47: the economy built on silent animals
G("44 Next we must consider the economy and culture.", "plain", [C("P", 0.42, "point", 1)],
  [P("card", 0.5, 0.2, 1, "စီးပွားရေး", "စီးပွားရေး"), P("card", 0.3, 0.42, 1, "ယဉ်ကျေးမှု", "ယဉ်ကျေးမှု")])
G("45 Meat farming, dairy, fishing, leather and drug testing are industries worth billions of dollars.",
  "street", [C("P", 0.42, "stand", 1)],
  [P("coin", 0.66, 0.4, 1.1, "ဒေါ်လာ ဘီလီယံ"), P("fish", 0.22, 0.6, 1.0, "ငါးဖမ်း"),
   P("cow", 0.46, 0.66, 1.0, "နို့ထွက်")])
G("46 All of it depends on animals that stay silent.", "room", [C("P", 0.42, "point", 1)],
  [P("bubble", 0.5, 0.24, 1, "အသံတိတ်", "အသံတိတ်")])
G("47 If animals began to speak, slaughterhouse workers could not work and markets would stop.",
  "street", [C("P", 0.42, "sad", 1), C("E", 0.66, "sad", -1)],
  [P("card", 0.5, 0.2, 1, "သားသတ်ရုံ", "သားသတ်ရုံ"), P("chartdown", 0.8, 0.42, 1.0, "ဈေးကွက်")])

# 48-50: farming in Myanmar and Asia
G("48 Look at farming in Myanmar and across Asia.", "sun", [C("P", 0.42, "point", 1)],
  [P("pagoda", 0.7, 0.4, 1.0, "မြန်မာနိုင်ငံ"), P("card", 0.3, 0.2, 1, "လယ်ယာစိုက်ပျိုးရေး", "လယ်ယာစိုက်ပျိုးရေး")])
G("49 Under the scorching sun, working cattle pull ploughs, buffalo wade fields, horses carry loads, elephants haul logs.",
  "sun", [C("E", 0.42, "stand", 1)],
  [P("cow", 0.2, 0.62, 1.0, "ခိုင်းနွား"), P("elephant", 0.8, 0.6, 1.2, "ဆင်တွေ"),
   P("horse", 0.6, 0.66, 1.1, "မြင်းတွေ")])
G("50 Many farmers love their cattle like family, but the old working relationship must be questioned.",
  "sun", [C("E", 0.42, "sad", 1), C("F", 0.7, "sad", -1)],
  [P("bubble", 0.66, 0.3, 1, "မိသားစုဝင်", "မိသားစုဝင်")])

# 51-56: the tired ox, culture, the hidden contradiction, the choice
G("51 When an exhausted ox says its shoulders hurt badly, our old work relationships must be questioned.",
  "sun", [C("E", 0.42, "sad", 1)],
  [P("cow", 0.66, 0.62, 1.2, "ခြေကုန်လက်ပန်း"), P("bubble", 0.66, 0.3, 1, "ပခုံး", "ပခုံး")])
G("52 Buddhism and many faiths, based on compassion, already recognise animals as beings that feel.",
  "sky", [C("P", 0.42, "point", 1)],
  [P("card", 0.5, 0.2, 1, "မေတ္တာတရား", "မေတ္တာတရား"), P("lotus", 0.7, 0.56, 1.0, "သံသရာ")])
G("53 Our culture has traditions of releasing lives, yet daily eating often contradicts compassion.",
  "room", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.2, 1, "ဇီဝိတဒါန", "ဇီဝိတဒါန"), P("bubble", 0.7, 0.4, 1, "ဝိရောဓိ", "ဝိရောဓိ")])
G("54 Talking animals would drag that hidden contradiction into the open.", "room",
  [C("P", 0.42, "point", 1)],
  [P("bubble", 0.5, 0.24, 1, "ဖုံးကွယ်နေတဲ့", "ဖုံးကွယ်နေတဲ့"), P("card", 0.7, 0.4, 1, "ဝိရောဓိ", "ဝိရောဓိ")])
G("55 Would it throw the food chain and the economy into a crisis?", "street", [C("P", 0.42, "think", 1)],
  [P("chartdown", 0.7, 0.42, 1.0, "အစားအစာ"), P("card", 0.3, 0.2, 1, "အကျပ်အတည်း", "အကျပ်အတည်း")])
G("56 Or would it push humans toward a new, more compassionate way to make a living?", "sun",
  [C("P", 0.42, "wave", 1)],
  [P("bulb", 0.5, 0.26, 1.1, "စနစ်သစ်")])

# 57-63: noon, the wild, the sea
G("58 At noon the loudest voices come from forests, rivers and oceans.", "sun",
  [C("P", 0.42, "stand", 1)],
  [P("sun", 0.7, 0.22, 1.1, "မွန်းလွဲပိုင်း"), P("tree", 0.2, 0.6, 1.2, "သစ်တောကြီးတွေ")])
G("59 Whales and porpoises describe the deafening ship sonar in the sea.", "sea",
  [C("P", 0.42, "sad", 1)],
  [P("whale", 0.66, 0.56, 1.2, "ဝေလငါး"), P("fish", 0.3, 0.7, 1.0, "လင်းပိုင်"),
   P("waves", 0.66, 0.34, 1.0, "ဆိုနာလှိုင်း")])
G("60 Sea turtles describe the pain after mistaking plastic bags for jellyfish.", "sea",
  [C("P", 0.42, "sad", 1)],
  [P("turtle", 0.66, 0.62, 1.2, "ပင်လယ်လိပ်"), P("plastic", 0.5, 0.36, 1.0, "ပလတ်စတစ်အိတ်")])
G("61 Elephants and birds in the deep forest explain how fires, logging and polluted rivers destroy their homes.",
  "forest", [C("P", 0.42, "point", 1)],
  [P("elephant", 0.22, 0.62, 1.2, "တောနက်"), P("flame", 0.7, 0.44, 1.0, "တောမီး"),
   P("bird", 0.7, 0.24, 0.9, "ငှက်တွေ"), P("waves", 0.5, 0.56, 1.0, "မြစ်ရေ")])
G("62 We treat climate change like columns of numbers and paper in treaties.", "hall",
  [C("P", 0.42, "stand", 1)],
  [P("chart", 0.7, 0.4, 1.1, "ကိန်းဂဏန်း"), P("card", 0.3, 0.2, 1, "စာချုပ်", "စာချုပ်")])
G("63 Yet millions of eyewitnesses live in the middle of this crisis, watching seasons fail.",
  "sun", [C("P", 0.42, "sad", 1)],
  [P("bird", 0.22, 0.24, 0.9, "သားပေါက်ရာသီ"), P("wall", 0.7, 0.56, 1.2, "ကွန်ကရစ် နံရံ")])
G("64 Migration routes are blocked by concrete walls, and nobody can look away.", "plain",
  [C("P", 0.42, "stand", 1)],
  [P("card", 0.5, 0.2, 1, "မျက်နှာလွှဲ", "မျက်နှာလွှဲ")])

# 65-69: humility and the shared roof
G("65 Hearing wild animals humbles our pride with a truth.", "forest", [C("P", 0.42, "think", 1)],
  [P("elephant", 0.7, 0.62, 1.1, "တောရိုင်း"), P("card", 0.5, 0.2, 1, "မာန", "မာန")])
G("66 This earth is not the home of one species that stands on two legs and speaks loudly.", "sun",
  [C("P", 0.42, "point", 1)],
  [P("globe", 0.7, 0.4, 1.1, "ကမ္ဘာမြေကြီး")])
G("67 It is one shared roof with billions of neighbours who quietly pay for our comfort.", "sun",
  [C("P", 0.42, "stand", 1)],
  [P("house", 0.66, 0.5, 1.2, "အမိုး"), P("bird", 0.22, 0.26, 0.9, "အိမ်နီးချင်း")])
G("68 So when nature speaks in human words, will we become real guardians?", "sun",
  [C("P", 0.42, "think", 1)],
  [P("bulb", 0.5, 0.26, 1.1, "ထိန်းသိမ်း")])
G("69 Or will we forget, as usual, once they fall silent again?", "sunset",
  [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.22, 1, "မေ့ပျောက်", "မေ့ပျောက်")])

# 70-73: midnight
G("70 The time nears midnight.", "night", [C("P", 0.42, "stand", 1)],
  [P("moon", 0.7, 0.24, 1.1, "သန်းခေါင်")])
G("71 At 11:59 the last soft farewells from bedrooms, fields and forests fade away.", "night",
  [C("P", 0.42, "sad", 1)],
  [P("clock", 0.7, 0.3, 1.0, "၁၁ နာရီ ၅၉ မိနစ်"), P("bird", 0.22, 0.26, 0.9, "နှုတ်ဆက်")])
G("72 After midnight the world returns to barking dogs, birdsong and mooing cows.", "night",
  [C("P", 0.42, "wave", 1)],
  [P("dog", 0.3, 0.62, 1.1, "ခွေးဟောင်သံ"), P("cow", 0.7, 0.62, 1.1, "နွားအော်သံ")])
G("73 But nothing can go back to how it was.", "night", [C("P", 0.42, "sad", 1)],
  [P("card", 0.5, 0.22, 1, "ဘယ်အရာမှ", "ဘယ်အရာမှ")])
G("74 Because you have heard a voice that asked forgiveness, explained, or forgave.", "night",
  [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.5, 0.26, 1, "ခွင့်လွှတ်", "ခွင့်လွှတ်")])

# 75-80: the two sides
G("75 Looking back at the two views, the answer is clear.", "plain", [C("P", 0.42, "point", 1)],
  [P("scales", 0.5, 0.4, 1.1, "နှစ်ဖက်အမြင်")])
G("76 On one side, animals speaking would awaken compassion and make food cruelty visible.",
  "sun", [C("P", 0.42, "stand", 1)],
  [P("heart", 0.66, 0.3, 1.1, "စာနာစိတ်"), P("leaf", 0.22, 0.6, 1.0, "ဂေဟစနစ်")])
G("77 On the other side, sudden economic shock, cultural crises and uncertainty about whether humans would change.",
  "street", [C("P", 0.42, "sad", 1)],
  [P("chartdown", 0.7, 0.42, 1.0, "စီးပွားရေး"), P("card", 0.3, 0.2, 1, "မသေချာမှု", "မသေချာမှု")])
G("78 So the answer is both.", "plain", [C("P", 0.42, "point", 1)],
  [P("scales", 0.5, 0.4, 1.1, "နှစ်ခုစလုံး")])
G("79 The more important question is how we should treat creatures that feel pain and fear.",
  "plain", [C("P", 0.42, "think", 1)],
  [P("bubble", 0.5, 0.24, 1, "အရေးကြီးတဲ့", "အရေးကြီးတဲ့")])
G("80 Living with creatures that cannot speak our words but feel hunger, joy, fear and pain is the real question.",
  "plain", [C("P", 0.42, "stand", 1)],
  [P("heart", 0.5, 0.3, 1.1, "ပျော်ရွှင်မှု"), P("heart", 0.3, 0.34, 1.0, "နာကျင်မှု")])

# 81-87: back to the morning, the closing question
G("81 Okay.", "plain", [C("P", 0.42, "point", 1)], [])
G("82 Now let us return to tomorrow morning from the beginning.", "bedroom", [C("P", 0.42, "stand", 1)],
  [P("sun", 0.7, 0.24, 1.0, "မနက်ခင်း")])
G("83 Imagine a small pet with its tail wagging at your feet.", "bedroom", [C("P", 0.42, "sit", 1)],
  [P("dog", 0.66, 0.62, 1.2, "အမြီးလေး"), P("heart", 0.7, 0.3, 1.0)])
G("84 Or round eyes looking up at you, waiting for your kindness without understanding a word.",
  "bedroom", [C("P", 0.42, "sit", 1)],
  [P("cat", 0.66, 0.62, 1.1, "မျက်လုံးဝိုင်းလေး"), P("bubble", 0.7, 0.3, 1, "စကား တစ်လုံး", "စကား တစ်လုံး")])
G("85 If your pet could say one sentence to you right now.", "bedroom",
  [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.5, 0.24, 1, "အိမ်မွေးတိရစ္ဆာန်လေး", "အိမ်မွေးတိရစ္ဆာန်လေး")])
G("86 Or if an animal near you could say one sentence to you right now.", "bedroom",
  [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.5, 0.24, 1, "တိရစ္ဆာန်တစ်ကောင်", "တိရစ္ဆာန်တစ်ကောင်"), P("card", 0.7, 0.4, 1, "စကားတစ်ခွန်း", "စကားတစ်ခွန်း")])
G("87 What do you think it would want to say?", "bedroom", [C("P", 0.42, "think", 1)],
  [P("card", 0.5, 0.22, 1, "ဘာပြောချင်နေမယ်", "ဘာပြောချင်နေမယ်")])
G("88 And are you really ready to hear the answer?", "night", [C("P", 0.42, "stand", 1)],
  [P("bulb", 0.5, 0.26, 1.1, "အဆင်သင့်")], flash=True)

if __name__ == "__main__":
    assert len(SHOTS) == 88, f"expected 88 groups, got {len(SHOTS)}"
    # no more than three scenes in a row on one setting (build_storyboard.py checks this)
    BG_OVERRIDE = {49: "street", 51: "plain", 52: "hall", 57: "plain", 71: "room", 78: "hall", 80: "sky",
                   81: "plain", 84: "room"}
    for i, s in enumerate(SHOTS):
        s["bg"] = BG_OVERRIDE.get(i, s["bg"])
        s["camera"] = CAMS[i % len(CAMS)]
    with open("examples/burmese-animals/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=2)
    print(len(SHOTS), "shots written")
