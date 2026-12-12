# Shot plan for the thought-reading episode: one entry per script sentence (94, in order).
# Sentences come from examples/thought-reading/script-my.txt, split with the same rule as the pipeline's
# align_sentences.py (after ။ ? ! and after "...").
#
# Entry: `meaning` (English reading of the sentence), `bg` (setting), `characters` (cast and pose),
# `props` (on-screen objects). A prop with a `cue` appears when that Burmese word is spoken: the cue must
# be an exact substring of the sentence. A label or bubble shows its `text`, which must also be an exact
# substring of the sentence.
#
# Cast: P viewer (yellow hoodie), F friend (green coat, red cap), E stranger (maroon), M mother (teal),
# D father (grey suit), C child (orange top, blue cap).
#
# Run from the repo root:  python3 examples/thought-reading/shots_spec.py
# It writes examples/thought-reading/shots.json (one entry per sentence, read by build_storyboard.py).
import json

N_SENTENCES = 94
CAMS = ["push-in", "static", "pan-right", "pull-out", "pan-left"]


def C(who, x, pose, facing=1, y=None):
    c = {"who": who, "x": x, "pose": pose, "facing": facing}
    if y is not None:
        c["y"] = y
    return c


def P(kind, x, y=0.5, scale=1.0, cue=None, text=None):
    p = {"kind": kind, "x": x, "y": y, "scale": scale}
    if cue is not None:
        p["cue"] = cue
    if text is not None:
        p["text"] = text
    return p


SHOTS = []


def G(meaning, bg, characters, props=()):
    SHOTS.append({"meaning": meaning, "bg": bg, "characters": list(characters),
                  "props": list(props), "flash": False})


# 0-6: the morning bus, the cafe, the stream of thoughts that never stops
G("0 One morning you get on the bus to go to work.", "street",
  [C("P", 0.42, "stand", 1)], [P("car", 0.72, 0.6, 1.1, "ဘတ်စ်ကား")])
G("1 Or you sit down in a coffee shop.", "room",
  [C("P", 0.42, "sit", 1)], [P("table", 0.7, 0.7, 1.0, "ကော်ဖီဆိုင်")])
G("2 A friend with a sweet smile sits beside you, a stranger sits across from you, and a colleague is nearby.",
  "room", [C("F", 0.26, "happy", 1), C("P", 0.46, "sit", 1), C("E", 0.7, "sit", -1)],
  [P("label", 0.5, 0.2, 1, "လုပ်ဖော်ကိုင်ဖက်", "လုပ်ဖော်ကိုင်ဖက်")])
G("3 At that moment, suddenly you can clearly see every thought they are thinking inside their heads.",
  "room", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "အတွေးအားလုံး", "အတွေးအားလုံး")])
G("4 Not just for a moment.", "studio", [C("P", 0.42, "sad", 1)],
  [P("clock", 0.7, 0.3, 1.0, "တစ်ခဏလေး")])
G("5 Not just for an hour.", "studio", [C("P", 0.42, "sad", 1)],
  [P("clock", 0.7, 0.3, 1.0, "တစ်နာရီတည်း")])
G("6 What happens if, for all twenty-four hours, you and every person can see and hear one another's thoughts directly?",
  "studio", [C("P", 0.42, "stand", 1)], [P("globe", 0.7, 0.4, 1.0, "လူတိုင်း")])

# 7-10: the door of the skull, the flashes of feeling, no button to hide
G("7 In that situation, you can never shut the door inside your skull again.", "hall",
  [C("P", 0.42, "stand", 1)], [P("wall", 0.7, 0.5, 1.0, "တံခါး")])
G("8 Brief flashes of irritation, traces of envy, and feelings of unease with yourself...",
  "hall", [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "စိတ်တိုမှုတွေ", "စိတ်တိုမှုတွေ")])
G("9 And your gentle feelings of love that you never dared to tell anyone, all become openly visible in the air.",
  "hall", [C("P", 0.42, "happy", 1)], [P("lotus", 0.7, 0.5, 1.0, "မေတ္တာစိတ်")])
G("10 There is no button to hide your thoughts, and no chance to take them back.", "kitchen",
  [C("P", 0.42, "sad", 1)], [P("chain", 0.7, 0.6, 1.0, "ခလုတ်")])

# 11-13: hope with a fearful question underneath
G("11 At a glance, we might think that lies have finally disappeared.", "sky",
  [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "လိမ်ညာမှု")])
G("12 But underneath that hope there is a rather frightening question...", "sky",
  [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "မေးခွန်းတစ်ခု")])
G("13 If everyone could see one another's thoughts for twenty-four hours, would that make human society the most honest in all of history, or would it tear apart the whole social network we have built, from the inside?",
  "night", [C("P", 0.42, "sad", 1)], [P("globe", 0.7, 0.4, 1.0, "နှစ်ဆယ့်လေးနာရီလုံး")])

# 14-16: the experiment, the window between inner mind and speech
G("14 Today we want to explore together this thought experiment.", "studio",
  [C("P", 0.42, "point", 1)], [P("chart", 0.7, 0.4, 1.0, "စူးစမ်းကြည့်ချင်တာ")])
G("15 This is not about satisfying the simple curiosity of what the people beside you are thinking...",
  "studio", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "သိချင်စိတ်", "သိချင်စိတ်")])
G("16 We are standing up a mirror to see why the thin border between our inner mind and our spoken words matters so much.",
  "hall", [C("P", 0.42, "point", 1)], [P("mirror", 0.7, 0.4, 1.0, "ကြည့်မှန်တစ်ချပ်")])

# 17-21: evolution of the brain, the skull as protection, science today
G("17 To understand why the human capacity to keep secrets is valuable, we need to look briefly at the evolution of our brains.",
  "hall", [C("P", 0.42, "think", 1)], [P("tree", 0.7, 0.6, 1.0, "ဆင့်ကဲဖြစ်စဉ်")])
G("18 Millions of years ago, humans gained the ability to guess what others might be thinking, and at the same time they grew up in a system where only they themselves can know their own thoughts.",
  "plain", [C("P", 0.42, "stand", 1)], [P("calendar", 0.7, 0.4, 1.0, "နှစ်သန်းပေါင်းများစွာ")])
G("19 Having a private world of thought under the skin and skull is not an accident, but a protection that nature gave so humans can live together safely.",
  "plain", [C("P", 0.42, "think", 1)], [P("lamp", 0.7, 0.6, 1.0, "အကာအကွယ်")])
G("20 From a scientific point of view, today neuroscientists are beginning to roughly pick out simple images people are thinking of, or some words they want to say, in the laboratory, using brain scanners and brain-computer connection technology.",
  "studio", [C("P", 0.42, "think", 1)], [P("tv", 0.7, 0.5, 1.0, "ဦးနှောက်စကင်ဖတ်စက်")])
G("21 But being able to see every person's thoughts automatically, for twenty-four hours, is still only a thought experiment in the field of science fiction.",
  "studio", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "စိတ်ကူးယဉ်", "စိတ်ကူးယဉ်")])

# 22-24: the pillars of society, messy thoughts, fears
G("22 Even so, by imagining it, we see clearly the invisible pillars that keep our society from collapsing.",
  "hall", [C("P", 0.42, "think", 1)], [P("house", 0.7, 0.6, 1.0, "လူ့အဖွဲ့အစည်း")])
G("23 From the viewpoint of psychology, the thoughts that pass through one human brain in a single minute are actually quite complicated and undisciplined.",
  "hall", [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "ရှုပ်ထွေး", "ရှုပ်ထွေး")])
G("24 In all of our minds, unexpected wild thoughts, impossible daydreams and fears run past by the thousands every day...",
  "hall", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ကြောက်ရွံ့မှု")])

# 25-27: the filter of intellect, the real person, choosing
G("25 But our intellect filters those raw thoughts, rejects what is inappropriate, and shows only what is suitable, in words and actions.",
  "kitchen", [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "အသိဉာဏ်က")])
G("26 A person's true character is not the first thought that appears...",
  "kitchen", [C("P", 0.42, "point", 1)], [P("mirror", 0.7, 0.4, 1.0, "တကယ့် စိတ်နေစိတ်ထား")])
G("27 It is what they choose to do from among those thoughts.", "room",
  [C("P", 0.42, "think", 1)], [P("book", 0.7, 0.5, 1.0, "ရွေးချယ်")])

# 28-30: without the filter, the notebook published, the connections between people
G("28 If you could see all of the thoughts for twenty-four hours, that filtering system in the mind would disappear.",
  "room", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "စစ်ထုတ်မှုစနစ်")])
G("29 The rough notes in your brain would become like a book published right in the middle of the crowd.",
  "hall", [C("P", 0.42, "sit", 1)], [P("book", 0.7, 0.5, 1.0, "စာအုပ်တစ်အုပ်")])
G("30 So let us examine one by one how trust, relationships and power would change in such a world.",
  "room", [C("P", 0.42, "point", 1)], [P("chain", 0.7, 0.6, 1.0, "ဆက်ဆံရေး")])

# 31-34: trust and honesty, lies vanish, the question of kindness
G("31 The first thing to consider is the area of trust and honesty.", "street",
  [C("P", 0.42, "think", 1)], [P("heart", 0.7, 0.4, 1.0, "ယုံကြည်မှု")])
G("32 Looked at from the good side, since everyone can see one another's thoughts, lies and deception would vanish overnight.",
  "street", [C("P", 0.42, "happy", 1)], [P("bulb", 0.7, 0.3, 1.0, "လိမ်ညာလှည့်ဖြားမှု")])
G("33 A seller cannot pretend bad goods are good, a con artist cannot pretend to be honest, and when signing contracts, the dishonest motives behind them are seen at once, so many crimes built on deceit could greatly decline.",
  "sunset", [C("P", 0.42, "point", 1)], [P("scales", 0.7, 0.5, 1.0, "ရာဇဝတ်မှုတွေ")])
G("34 But would a society without lies become kind right away?", "room",
  [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "ကြင်နာသနားတတ်လာပါ့မလား", "ကြင်နာသနားတတ်လာပါ့မလား")])

# 35-37: your own tired moments, the bump on the street
G("35 Think honestly about the thoughts that pop into your head when you are exhausted, hungry, or under stress...",
  "bedroom", [C("P", 0.42, "sad", 1)], [P("bed", 0.42, 0.66, 1.4, "စိတ်ဖိစီးနေတဲ့")])
G("36 When someone bumps into you rudely on the street, your mouth says it is fine, but in your mind a rude thought of irritation for half a second may flash across.",
  "street", [C("P", 0.3, "stand", 1), C("F", 0.66, "stand", -1)],
  [P("bubble", 0.5, 0.2, 1, "စက္ကန့်ဝက်", "စက္ကန့်ဝက်")])
G("37 In a world where thoughts can be seen, the other person would fully feel that half-second of cruelty.",
  "street", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "ရက်စက်မှုလေး")])

# 38-41: people fear their own thoughts, suffocating control
G("38 Then what would happen is that people would start to fear their own thoughts.", "hall",
  [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ကိုယ့်အတွေးကို")])
G("39 If you knew that your employer, your neighbours and strangers on the street could hear everything you think, honesty would no longer feel like freedom, but become a suffocating control.",
  "hall", [C("P", 0.42, "sad", 1)], [P("chain", 0.7, 0.6, 1.0, "ထိန်းချုပ်မှုကြီး")])
G("40 People would have to strain all day long to avoid having bad thoughts...", "hall",
  [C("P", 0.42, "stand", 1)])
G("41 In psychology, the more something is forbidden not to think, the louder and more echoing that thought tends to become in the head.",
  "night", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "တားမြစ်လေလေ", "တားမြစ်လေလေ")])

# 42-44: the question about trust
G("42 So the question we must face about trust is clear.", "studio", [C("P", 0.42, "think", 1)])
G("43 When all thoughts become open and visible, will human society come to trust and be honest with one another more...",
  "studio", [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "ပွင့်လင်းမြင်သာ")])
G("44 Or will the world become more cruel and harsh, because one person can see another's inner wounds in the open?",
  "night", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "ကြမ်းကြုတ်")])

# 45-48: the second angle, family, patience, forgiveness
G("45 The second angle is personal freedom and the closest human relationships.", "plain",
  [C("P", 0.42, "stand", 1)], [P("heart", 0.7, 0.4, 1.0, "ကိုယ်ရေးကိုယ်တာ")])
G("46 Why can relationships among families, married couples and close friends last for many years?",
  "plain", [C("P", 0.42, "think", 1)], [P("chain", 0.7, 0.6, 1.0, "နှစ်ပေါင်းများစွာ")])
G("47 An exhausted parent may briefly feel irritated with a child, but out of love still keeps caring with a smile.",
  "bedroom", [C("D", 0.3, "stand", 1), C("C", 0.64, "happy", -1)],
  [P("bubble", 0.5, 0.2, 1, "ပင်ပန်းနွမ်းနယ်", "ပင်ပန်းနွမ်းနယ်")])
G("48 Between spouses too, there are many times when one feels briefly unhappy about the other's bad habit, but swallows it and forgives, to avoid a quarrel.",
  "bedroom", [C("M", 0.42, "stand", 1)], [P("cage", 0.7, 0.6, 1.0, "မျိုသိပ်")])

# 49-50: cultural restraint, the polite answer about the food
G("49 Especially in human communities like ours in Myanmar, where we worry about hurting one another's feelings, we value tact and harmony, and the quiet manners we keep without saying them out loud are like oil that makes social life smooth.",
  "room", [C("P", 0.42, "think", 1)], [P("book", 0.7, 0.5, 1.0, "ယဉ်ကျေးမှု")])
G("50 When a friend asks you to taste the dish they cooked themselves, even if it lacks flavour, answering that it is good out of respect for their goodwill is a kind of compassion more human than a lie.",
  "room", [C("F", 0.3, "happy", 1), C("P", 0.6, "happy", -1)],
  [P("plant", 0.7, 0.6, 1.0, "ဟင်း")])

# 51-52: the fragile cover, the beautiful moments
G("51 If you could see every thought all the time, all those gentle shields would collapse, and every everyday relationship would become so fragile that it would bleed.",
  "night", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "နူးညံ့တဲ့ အကာအကွယ်")])
G("52 On the other side, being able to see thoughts can also create beautiful moments.", "sky",
  [C("P", 0.42, "happy", 1)], [P("lotus", 0.7, 0.5, 1.0, "လှပတဲ့ အခိုက်အတန့်")])

# 53-56: a father who rarely shows love, a friend's gratitude, the doubts that burst out
G("53 When children directly see the worry in the heart of a father who speaks little and does not show his love...",
  "sky", [C("D", 0.3, "sad", 1), C("C", 0.66, "think", -1)],
  [P("bubble", 0.5, 0.2, 1, "ဖခင်", "ဖခင်")])
G("54 Or when you learn the true feelings of a friend who is quietly grateful, understanding can come without any words needed.",
  "sky", [C("F", 0.3, "happy", 1), C("P", 0.6, "happy", -1)],
  [P("heart", 0.7, 0.4, 1.0, "တိတ်တဆိတ် ကျေးဇူးတင်နေတဲ့")])
G("55 However, every time such a beautiful truth appears, we cannot close our eyes to the unexpected doubts, comparisons and dissatisfactions that can burst out by the hundreds at the same time.",
  "sunset", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "သံသယ", "သံသယ")])
G("56 This is where an important question about human dignity arises.", "sunset",
  [C("P", 0.42, "think", 1)])

# 57-58: secrets, the human quality
G("57 Is having secrets stored in your own mind nothing but deception...", "studio",
  [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "လျှို့ဝှက်ချက်")])
G("58 Or is it a necessary part of humanity needed for a person to live with dignity? Please think about it yourself.",
  "studio", [C("P", 0.42, "stand", 1)], [P("bubble", 0.56, 0.24, 1, "လူသားဆန်မှု", "လူသားဆန်မှု")])

# 59-62: the third area, politics and power, the speeches
G("59 The third area to examine is politics and power.", "hall",
  [C("P", 0.42, "point", 1)], [P("scales", 0.7, 0.5, 1.0, "နိုင်ငံရေး")])
G("60 If the leaders of a country are giving speeches on the campaign stage...", "hall",
  [C("P", 0.42, "stand", 1)], [P("tv", 0.7, 0.5, 1.0, "မဲဆွယ်စင်မြင့်")])
G("61 What would happen if the people could directly see the true purpose in those leaders' hearts?",
  "hall", [C("P", 0.42, "think", 1)], [P("globe", 0.7, 0.4, 1.0, "ပြည်သူတွေက")])
G("62 When they say it is for the country with their mouths, but everyone sees that their minds are thinking about personal gain and corruption, the pretend politicians would no longer be able to stand.",
  "kitchen", [C("P", 0.42, "sad", 1)], [P("chain", 0.7, 0.6, 1.0, "အဂတိလိုက်စား")])

# 63-66: elections and democracy, the other side of the coin, power over people
G("63 Elections may seem to turn from a contest of propaganda into a democratic system that chooses people's true intentions.",
  "sunset", [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "ဒီမိုကရေစီ")])
G("64 But when you turn over the other side of the coin, you will see a chilling scene.", "night",
  [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "ဒင်္ဂါးပြား", "ဒင်္ဂါးပြား")])
G("65 The people can see the leaders' thoughts, as the leaders...", "night",
  [C("P", 0.42, "stand", 1)])
G("66 And those who hold weapons, laws and power would also be able to see each individual citizen's thoughts, for twenty-four hours.",
  "night", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "လက်နက်")])

# 67-69: the prison of thought, the thought crime, social change begins as a single thought
G("67 A prison-like structure where nobody can escape being watched, as the thinker Jeremy Bentham imagined in the eighteenth century...",
  "hall", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ဂျရမီ ဘန်သမ်")])
G("68 And the idea of thought crime that the writer George Orwell warned about would leap out of the book into real life.",
  "hall", [C("P", 0.42, "sad", 1)], [P("book", 0.7, 0.5, 1.0, "ဂျော့ချ် အော်ဝဲလ်")])
G("69 Almost every great social reform and demand for justice in history has begun with a single unusual thought, born quietly in one person's brain.",
  "hall", [C("P", 0.42, "think", 1)], [P("tree", 0.7, 0.6, 1.0, "ကြီးကျယ်တဲ့ လူမှုရေး")])

# 70-73: the early thought suppressed, the seizure of thought tools, the two possible societies
G("70 Before that small thought is shared with anyone, and before a single word has come out, if those in power can see it in advance and suppress it, social movements and the freedom to think can be cut off at the root.",
  "studio", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "အာဏာရှိသူတွေ")])
G("71 Worse still, if those with technology or money find a way to hide their thoughts from everyone else, human society would split in two...",
  "night", [C("P", 0.42, "sad", 1)], [P("chart", 0.7, 0.4, 1.0, "နည်းပညာ")])
G("72 It could become a ruling class that can hide its thoughts, and ordinary people whose every feeling is checked.",
  "night", [C("P", 0.42, "sad", 1)], [P("chartdown", 0.7, 0.5, 1.0, "အာဏာရှင်")])
G("73 So whether seeing thoughts increases freedom, or pushes control to its highest point, becomes a very serious question.",
  "night", [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "ထိန်းချုပ်မှု")])

# 74-76: prolonged exposure changes the mind, two possibilities, the robot and the lonely life
G("74 If you had to live for months in a state where there is no inner safety at all, watched for twenty-four hours, how would human psychology itself change?",
  "plain", [C("P", 0.42, "think", 1)], [P("lamp", 0.7, 0.6, 1.0, "လုံခြုံမှု")])
G("75 There are two possibilities.", "plain", [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.56, 0.24, 1, "ဖြစ်နိုင်ခြေ နှစ်ခု", "ဖြစ်နိုင်ခြေ နှစ်ခု")])
G("76 One is that people train themselves to empty their minds as much as possible and stay calm, like robots without feelings, so they never hurt anyone.",
  "plain", [C("P", 0.42, "stand", 1)], [P("plastic", 0.7, 0.6, 1.0, "စက်ရုပ်")])

# 77-79: the lonely life, the two results, the summary
G("77 The other is that people cannot bear one another's thoughts, avoid crowds, and fall apart into distant, solitary lives.",
  "room", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ဝေးကွာ")])
G("78 Summarising the views we have examined so far, we see two consequences pulling against each other.",
  "room", [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "အကျိုးဆက် နှစ်ခု")])
G("79 On one side, seeing thoughts can create honesty free from pretence, transparent politics, and relationships with few misunderstandings.",
  "room", [C("P", 0.42, "happy", 1)], [P("lotus", 0.7, 0.5, 1.0, "ရိုးသားမှု")])

# 80-83: no need to guess, the loss of the inner workshop, the basic freedoms
G("80 You could say it is a world where there is no need to guess who is treating you with true intentions.",
  "hall", [C("P", 0.42, "point", 1)], [P("globe", 0.7, 0.4, 1.0, "မှန်းဆ")])
G("81 But on the other side, full transparency destroys the human spirit's own private workshop.",
  "sky", [C("P", 0.42, "sad", 1)], [P("mirror", 0.7, 0.4, 1.0, "ပွင့်လင်းမြင်သာမှု")])
G("82 We could lose the basic freedoms: making mistakes quietly in our own minds, releasing anger safely, protecting loved ones from being hurt, and thinking against power.",
  "sky", [C("P", 0.42, "sad", 1)], [P("chain", 0.7, 0.6, 1.0, "အခြေခံ လွတ်လပ်ခွင့်")])
G("83 So the answer cannot be said to be simply good or simply bad, because both are present.",
  "sky", [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "နှစ်ခုစလုံး")])

# 84-86: the more important lesson, the security of our own thoughts, trust has value only when chosen
G("84 The more important lesson is that our human society does not stand firm merely by enduring...",
  "kitchen", [C("P", 0.42, "think", 1)], [P("chart", 0.7, 0.4, 1.0, "အရေးကြီးတဲ့ သင်ခန်းစာ")])
G("85 It is precisely because of our own inner security of thought that society endures and remains firm.",
  "kitchen", [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "အတွေးလုံခြုံမှု")])
G("86 Trust truly gains value only in the moment when you could hide your thoughts, yet choose on your own accord to be honest.",
  "kitchen", [C("P", 0.42, "happy", 1)], [P("heart", 0.7, 0.4, 1.0, "ယုံကြည်မှု")])

# 87-93: back to the start, the reflection, the final question
G("87 Okay...", "hall", [C("P", 0.42, "stand", 1)])
G("88 Now, let us go back for a moment to the morning coffee shop where you sat at the start of the story, or to the bus.",
  "street", [C("P", 0.42, "stand", 1)], [P("car", 0.72, 0.6, 1.1, "ကော်ဖီဆိုင်")])
G("89 Look at the friend sitting beside you, your husband or wife, or a stranger you do not know.",
  "street", [C("F", 0.3, "happy", 1), C("P", 0.55, "think", 1)], [P("bubble", 0.5, 0.2, 1, "ဘေးနား", "ဘေးနား")])
G("90 Imagine the moment when you are sure that for the next twenty-four hours, every thought running through your head will be seen by them from beginning to end.",
  "night", [C("P", 0.42, "think", 1)], [P("clock", 0.7, 0.3, 1.0, "နှစ်ဆယ့်လေးနာရီ")])
G("91 Before you want to know what others are thinking, ask yourself one last question...",
  "night", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "ကိုယ့်ကိုယ်ကိုယ်", "ကိုယ့်ကိုယ်ကိုယ်")])
G("92 If everyone around you could see every thought you have from sunrise to midnight, how would you face them?",
  "night", [C("P", 0.42, "think", 1)], [P("clock", 0.7, 0.3, 1.0, "နေထွက်ချိန်")])
G("93 And can you yourself recognise your true image when it has no protection at all?",
  "sunset", [C("P", 0.42, "stand", 1)], [P("mirror", 0.7, 0.4, 1.0, "အကာအကွယ်မဲ့")])


if __name__ == "__main__":
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    assert len(SHOTS) == N_SENTENCES, f"expected {N_SENTENCES} entries, got {len(SHOTS)}"
    with open("examples/thought-reading/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/thought-reading/shots.json")
