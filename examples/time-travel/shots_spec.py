# Shot plan for the time-travel episode: one entry per script sentence (94, in order).
# Sentences come from examples/time-travel/script-my.txt, split with the same rule as the pipeline's
# align_sentences.py (after ။ ? ! and after "...").
#
# Entry: `meaning` (English reading of the sentence), `bg` (setting), `characters` (cast and pose),
# `props` (on-screen objects). A prop with a `cue` appears when that Burmese word is spoken: the cue must
# be an exact substring of the sentence. A label or bubble shows its `text`, which must also be an exact
# substring of the sentence.
#
# Cast: P viewer (yellow hoodie). Only P appears; the story is told through props and settings.
#
# Run from the repo root:  python3 examples/time-travel/shots_spec.py
# It writes examples/time-travel/shots.json (one entry per sentence, read by build_storyboard.py).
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


# 0-4: the living room of childhood, the rainy street, the hand that passes through
G("0 Imagine the living room of the house where you once lived as a child.", "room",
  [C("P", 0.42, "stand", 1)], [P("table", 0.7, 0.7, 1.0), P("label", 0.5, 0.2, 1, "ဧည့်ခန်း", "ဧည့်ခန်း")])
G("1 Or you stand at a town corner, decades ago.", "street",
  [C("P", 0.42, "stand", 1)], [P("calendar", 0.72, 0.4, 1.0, "ဆယ်စုနှစ်တွေ")])
G("2 You breathe the smell of the drizzle that day, and hear the laughter of someone you loved who is gone.",
  "street", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "မိုးဖွဲဖွဲလေး", "မိုးဖွဲဖွဲလေး")])
G("3 But when you tap their shoulder, your hand passes straight through the air.",
  "street", [C("P", 0.42, "point", 1)], [P("label", 0.6, 0.22, 1, "လေထုကိုပဲ", "လေထုကိုပဲ")])
G("4 You open your mouth to shout a warning, but not a single sound comes out.",
  "night", [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "အသံတစ်စက်မှ", "အသံတစ်စက်မှ")])

# 5-10: the studio of the mind, the loop of time, the silent watcher
G("5 Let us picture this kind of situation.", "studio", [C("P", 0.42, "think", 1)])
G("6 You are allowed to go back to any place inside the loop of time.", "studio",
  [C("P", 0.42, "stand", 1)], [P("clock", 0.7, 0.3, 1.0, "အချိန်စက်ဝိုင်း")])
G("7 Five years ago, fifty years ago, or two thousand years...", "studio",
  [C("P", 0.42, "stand", 1)], [P("calendar", 0.7, 0.4, 1.0, "နှစ်ပေါင်း နှစ်ထောင်")])
G("8 You can go back to any era, but you are only a silent watcher.", "hall",
  [C("P", 0.42, "think", 1)], [P("label", 0.5, 0.2, 1, "အသံတိတ် စောင့်ကြည့်သူ", "အသံတိတ် စောင့်ကြည့်သူ")])
G("9 You cannot move even one speck of dust from the past, you have no right to speak a word, and you cannot stop any heartbreaking event.",
  "hall", [C("P", 0.42, "point", 1)], [P("chain", 0.7, 0.6, 1.0, "တားဆီးခွင့်")])
G("10 All you can do is keep watching.", "hall", [C("P", 0.42, "sit", 1)],
  [P("tv", 0.7, 0.5, 1.0, "ကြည့်နေဖို့ပါပဲ")])

# 11-14: the open sky of the thought experiment
G("11 Usually, when we imagine time travel, we think of it as a superpower that can fix past mistakes.",
  "sky", [C("P", 0.42, "point", 1)], [P("bulb", 0.7, 0.3, 1.0, "စူပါပါဝါ")])
G("12 But when you take away the power to change things, a deeper question appears.", "sky",
  [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "ပြောင်းလဲခွင့်", "ပြောင်းလဲခွင့်")])
G("13 If humans were allowed to look back at the past as watchers who cannot interfere...",
  "sky", [C("P", 0.42, "stand", 1)], [P("globe", 0.7, 0.4, 1.0, "လူသားတွေ")])
G("14 Is that opportunity a good thing that frees us with understanding, or a bad thing that crushes us under the feeling that we can do nothing?",
  "sunset", [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "ကောင်းကျိုး")])

# 15-16: stepping into the experiment, facing the past
G("15 Today, let us step together into this strange thought experiment.", "studio",
  [C("P", 0.42, "point", 1)])
G("16 Because facing a past that can never be repaired shows us most clearly how we live in the present today.",
  "studio", [C("P", 0.42, "think", 1)], [P("mirror", 0.7, 0.4, 1.0, "မျက်နှာချင်းဆိုင်")])

# 17-20: nature's gift of watching, the night sky
G("17 Really, nature itself has already given us the chance to look at the past without interfering.",
  "plain", [C("P", 0.42, "stand", 1)], [P("leaf", 0.7, 0.5, 1.0, "သဘာဝတရား")])
G("18 Every time you look up at the stars in the sky at night, what you see is not the universe as it is right now.",
  "night", [C("P", 0.42, "point", 1)], [P("label", 0.5, 0.2, 1, "ကောင်းကင်ယံ", "ကောင်းကင်ယံ")])
G("19 The light from the sun takes about eight minutes to reach the earth, while the light from distant galaxies left millions of years ago.",
  "night", [C("P", 0.42, "think", 1)], [P("clock", 0.7, 0.3, 1.0, "ရှစ်မိနစ်ခန့်")])
G("20 So looking at the night sky is the same as watching the history of the universe directly, without being able to touch it.",
  "night", [C("P", 0.42, "stand", 1)], [P("label", 0.5, 0.2, 1, "တိုက်ရိုက် ကြည့်ရှုနေရတာ", "တိုက်ရိုက် ကြည့်ရှုနေရတာ")])

# 21-24: the physics of time, the paradox hall
G("21 In the field of theoretical physics too, from Albert Einstein's relativity, ideas arose that see time like a reel of film, with past, present and future all existing at once.",
  "studio", [C("P", 0.42, "think", 1)], [P("calendar", 0.72, 0.4, 1.0, "ရုပ်ရှင်ဖလင်တစ်လိပ်")])
G("22 On the other hand, if you go back to the past and change something, paradoxes can appear that are logically chaotic, like killing your own grandfather, so scientists such as the physicist Igor Novikov have proposed that history is self-consistent and cannot be changed.",
  "hall", [C("P", 0.42, "think", 1)], [P("label", 0.5, 0.2, 1, "ယုတ္တိဗေဒ", "ယုတ္တိဗေဒ")])
G("23 A person disappearing and travelling back to the past exists only in science fiction...",
  "hall", [C("P", 0.42, "stand", 1)], [P("label", 0.5, 0.2, 1, "ကိုယ်ယောင်ဖျောက်", "ကိုယ်ယောင်ဖျောက်")])
G("24 But the nature of a past that cannot be changed matches real life.", "hall",
  [C("P", 0.42, "think", 1)], [P("chain", 0.7, 0.6, 1.0, "ပြောင်းလဲလို့ မရတဲ့")])

# 25-28: ordinary life, the blurred photo, the hidden truth, the tied hands
G("25 In everyday life, we tend to treat the past like an old, blurry photograph, or a story we retell the way we like.",
  "bedroom", [C("P", 0.42, "think", 1)], [P("label", 0.5, 0.2, 1, "ဓာတ်ပုံဟောင်း", "ဓာတ်ပုံဟောင်း")])
G("26 We hide our weaknesses a little, and we erase the painful details...", "bedroom",
  [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ဖုံးဖိထားမယ်"), P("bubble", 0.56, 0.24, 1, "မေ့ပျောက်ပစ်လိုက်မယ်", "မေ့ပျောက်ပစ်လိုက်မယ်")])
G("27 But time travel that only lets you watch removes the mercy of memory that hides things to make us feel better, and shows the raw truth.",
  "studio", [C("P", 0.42, "stand", 1)], [P("mirror", 0.7, 0.4, 1.0, "အမှန်တရား")])
G("28 So you are allowed to open the curtain of time, but in a situation where our hands are tied...",
  "studio", [C("P", 0.42, "sad", 1)], [P("chain", 0.7, 0.6, 1.0, "ကြိုးတုပ်ထား")])

# 29-32: lessons from history
G("29 Let us examine deeply how history's lessons, trauma and responsibility for the future change.",
  "room", [C("P", 0.42, "think", 1)], [P("chart", 0.7, 0.4, 1.0, "သင်ခန်းစာ")])
G("30 First, the thing to consider is the area of learning from history.", "room",
  [C("P", 0.42, "point", 1)], [P("book", 0.7, 0.5, 1.0, "သမိုင်းမှ သင်ယူမှု")])
G("31 Most of the human history we know today is reconstructed from broken clay pots, worn stone inscriptions, and chronicles written by the victors, which can be biased.",
  "hall", [C("P", 0.42, "sit", 1)], [P("wall", 0.7, 0.5, 1.0, "ကျောက်စာတွေ")])
G("32 If you could go back as a watcher, historians could see with their own eyes how ancient great cities were built, hear extinct languages in old markets, and confirm the real events of royal closed-door rooms.",
  "hall", [C("P", 0.42, "think", 1)], [P("house", 0.7, 0.6, 1.0, "မြို့ပြကြီးတွေ")])

# 33-37: the uncomfortable truth, pride, injustice, the watcher's pain
G("33 But seeing the true past that has not been checked is not really a comfortable thing...",
  "night", [C("P", 0.42, "sad", 1)], [P("label", 0.5, 0.2, 1, "စိတ်ချမ်းသာစရာ", "စိတ်ချမ်းသာစရာ")])
G("34 Nations, tribes and families often build their pride on decorated stories of glory.",
  "night", [C("P", 0.42, "think", 1)], [P("flame", 0.7, 0.5, 1.0, "မာနကို")])
G("35 When you look at the past directly, you will see not only heroism, but also forgotten injustices, the foolish mistakes of leaders and the egos of ordinary people, as they really were...",
  "sunset", [C("P", 0.42, "sad", 1)], [P("scales", 0.7, 0.5, 1.0, "မတရားမှုတွေ")])
G("36 We ourselves will have to face what kind of humans we were, and cannot look away.",
  "sunset", [C("P", 0.42, "stand", 1)], [P("mirror", 0.7, 0.4, 1.0, "မျက်နှာလွှဲလို့")])
G("37 Even more painful is the moral suffering of watching without being able to prevent anything.",
  "studio", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ကြည့်နေရခြင်း")])

# 38-41: the war room, the disaster street
G("38 In a room where a decision to start a great war is being made...", "hall",
  [C("P", 0.42, "think", 1)], [P("tv", 0.7, 0.5, 1.0, "စစ်ပွဲကြီးတစ်ခု")])
G("39 Or you stand unseen on the street of a city about to be hit by a natural disaster.",
  "street", [C("P", 0.42, "stand", 1)], [P("label", 0.5, 0.2, 1, "သဘာဝဘေးအန္တရာယ်", "သဘာဝဘေးအန္တရာယ်")])
G("40 Knowing exactly the death and destruction that will follow for millions of people...",
  "street", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "သေကြေပျက်စီးမှု")])
G("41 You cannot grab the pen from the paper, and you cannot shout to people to run...",
  "street", [C("P", 0.42, "point", 1)], [P("bubble", 0.56, 0.24, 1, "ပြေးကြတော့", "ပြေးကြတော့")])

# 42-46: the question of knowledge, the second angle of trauma
G("42 Here a sharp question about knowledge arises.", "room", [C("P", 0.42, "think", 1)])
G("43 Would fully understanding exactly what we did wrong in the past be enough to stop us repeating those mistakes in the future?",
  "room", [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "အမှန်တရား")])
G("44 Are humans wrong because they do not know?", "room", [C("P", 0.42, "think", 1)],
  [P("bubble", 0.56, 0.24, 1, "မသိလို့", "မသိလို့")])
G("45 Or do they know, and still repeat the same mistakes again and again because of greed, anger and ego?",
  "night", [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "လောဘ၊ ဒေါသ", "လောဘ၊ ဒေါသ")])
G("46 The second angle is personal emotional trauma and our capacity to accept.", "night",
  [C("P", 0.42, "hold", 1)], [P("chain", 0.7, 0.6, 1.0, "စိတ်ဒဏ်ရာ")])

# 47-50: the midnight memory, the painful day
G("47 Almost every one of us has moments in our heart that come back to mind whenever we cannot sleep at midnight.",
  "bedroom", [C("P", 0.42, "lie", 1, 0.72)], [P("bed", 0.42, 0.66, 1.4), P("clock", 0.72, 0.3, 1.0, "ညသန်းခေါင်")])
G("48 A painful word said out of anger, a last goodbye missed by five minutes, or an accident that changed a whole life...",
  "bedroom", [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "ဒေါသအလျောက်", "ဒေါသအလျောက်")])
G("49 If you could go back yourself to that painful day and look...", "hall",
  [C("P", 0.42, "walk", 1)])
G("50 Watching your own young, foolish self from behind an invisible glass wall...", "hall",
  [C("P", 0.42, "think", 1)], [P("mirror", 0.7, 0.4, 1.0, "မှန်နံရံကြီး")])

# 51-53: the painful event repeats, digging old maps, stuck in the past
G("51 Seeing that event happen again in front of your eyes, while you can do nothing to stop it, can feel like a knife pressing into your heart again.",
  "night", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "ဓားနဲ့")])
G("52 Like digging up old maps again and again...", "night", [C("P", 0.42, "think", 1)],
  [P("book", 0.7, 0.5, 1.0, "မြေပုံဟောင်း")])
G("53 You can get trapped floating in the pain of the past, and even make the present life meaningless.",
  "sunset", [C("P", 0.42, "sad", 1)], [P("chain", 0.7, 0.6, 1.0, "တဝဲလည်လည် ပိတ်မိ")])

# 54-56: an unexpected healing, the 'if only' doubt, seeing the past directly
G("54 But at the same time, an unexpected healing can also come from that experience.",
  "sky", [C("P", 0.42, "happy", 1)], [P("lotus", 0.7, 0.5, 1.0, "ကုစားမှု")])
G("55 Sometimes human sorrow gets worse because of the uncertain doubt: what if I had done it differently back then?",
  "sky", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "သံသယ", "သံသယ")])
G("56 When you see the past directly...", "sky", [C("P", 0.42, "think", 1)],
  [P("tv", 0.7, 0.5, 1.0, "အတိတ်ကို တိုက်ရိုက်")])

# 57-58: understanding it was not your fault, the last smile
G("57 Understanding that this bad fate was not caused by your fault alone...", "studio",
  [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "ကံကြမ္မာဆိုးဟာ")])
G("58 Or seeing once more the quiet smile of someone who has passed away can lift a burden carried for many years.",
  "studio", [C("P", 0.42, "sad", 1)], [P("lotus", 0.7, 0.5, 1.0, "တိတ်ဆိတ်တဲ့ အပြုံး")])

# 59-62: the past is carved in stone, the question of peace or trap
G("59 Being able to accept that the past is like letters already carved on stone, which can never be changed, can free the mind.",
  "hall", [C("P", 0.42, "think", 1)], [P("wall", 0.7, 0.5, 1.0, "ကျောက်သား")])
G("60 So, think about it...", "room", [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.56, 0.24, 1, "စဉ်းစားကြည့်ပါ", "စဉ်းစားကြည့်ပါ")])
G("61 Is truly understanding that the past that has already happened cannot be changed a peace that frees us from regret...",
  "room", [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "ငြိမ်းချမ်းမှုလား")])
G("62 Or is it a trap that sinks us into the despair that nothing can be done?",
  "room", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "ထောင်ချောက်")])

# 63-65: the future's responsibility, yesterday cannot be undone, the present
G("63 The third area to examine is responsibility for the future.", "plain",
  [C("P", 0.42, "point", 1)], [P("tree", 0.7, 0.6, 1.0, "အနာဂတ်အတွက်")])
G("64 At the moment when we fully accept that yesterday cannot be rewritten with any magic...",
  "plain", [C("P", 0.42, "think", 1)], [P("clock", 0.7, 0.3, 1.0, "ယမန်နေ့")])
G("65 All our attention returns strongly to today, the only time that can still be shaped.",
  "sky", [C("P", 0.42, "point", 1)], [P("lamp", 0.7, 0.6, 1.0, "ဒီနေ့ ပစ္စုပ္ပန်")])

# 66-68: looking back at yourself, others' eyes, small choices build a life
G("66 Imagine standing in a corner of the room, watching how you yourself behaved five years ago...",
  "street", [C("P", 0.42, "stand", 1)], [P("mirror", 0.7, 0.4, 1.0, "ငါးနှစ်တုန်းက")])
G("67 When you see your excuses, your weaknesses, and the small good deeds you tried to do, through the eyes of an outsider...",
  "street", [C("P", 0.42, "think", 1)], [P("heart", 0.7, 0.4, 1.0, "သေးငယ်တဲ့ ကောင်းမှု")])
G("68 You will come to understand that the life you exist in today was built from the small choices you made every day.",
  "street", [C("P", 0.42, "happy", 1)], [P("plant", 0.7, 0.6, 1.0, "သေးငယ်တဲ့ ဆုံးဖြတ်ချက်")])

# 69-70: awareness drives responsibility, the subtle danger
G("69 That awareness can push you to take more responsibility for every decision you make for tomorrow.",
  "room", [C("P", 0.42, "happy", 1)], [P("bulb", 0.7, 0.3, 1.0, "တွန်းအားပေး")])
G("70 On the other hand, though, there is a subtle danger.", "studio",
  [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "အန္တရာယ်")])

# 71-73: watching wars repeat, human nature, giving up
G("71 When you sit and watch, unable to stop, the human greed, broken promises and wars that keep happening for centuries...",
  "night", [C("P", 0.42, "sad", 1)], [P("tv", 0.7, 0.5, 1.0, "စစ်ပွဲတွေ")])
G("72 A discouraging mindset can come in: human nature will never change, and trying to make the future better is pointless.",
  "night", [C("P", 0.42, "sad", 1)], [P("wall", 0.7, 0.5, 1.0, "စိတ်ပျက်အားလျော့မှု")])
G("73 Instead of more responsibility, it can become a cold attitude of giving up on fate and raising the white flag.",
  "night", [C("P", 0.42, "sad", 1)], [P("cross", 0.7, 0.4, 1.0, "လက်မြှောက်အရှုံးပေး")])

# 74-75: does the truth make us responsible or give up
G("74 So, will the truth that the past cannot be changed make humans feel a stronger sense of responsibility for the future...",
  "sunset", [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "အတိတ်ကို မပြောင်းလဲနိုင်ဘူး")])
G("75 Or will it make them give up before they even begin? Whether it is one or the other depends on how you take it to heart.",
  "sunset", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "နှလုံးသွင်း", "နှလုံးသွင်း")])

# 76-79: time travel in the imagination, the memory and the present
G("76 Really, although there are no scientific time machines yet, all of us already travel in time through our imagination every day...",
  "room", [C("P", 0.42, "stand", 1)], [P("plastic", 0.7, 0.6, 1.0, "အချိန်ခရီးသွား")])
G("77 Every moment you regret, every time you miss the happy past, or hold a grudge against someone, we mentally go back to a past we cannot change, and sit and watch it.",
  "room", [C("P", 0.42, "think", 1)], [P("clock", 0.7, 0.3, 1.0, "အတိတ်က ပျော်စရာ")])
G("78 The difference is that memory blurs the event, but the present tends to steal all of your mental energy.",
  "studio", [C("P", 0.42, "think", 1)], [P("chartdown", 0.7, 0.5, 1.0, "ခိုးယူသွား")])
G("79 Looking back at the perspectives we have reviewed so far, we find truths on both sides that carry equal weight.",
  "studio", [C("P", 0.42, "stand", 1)], [P("scales", 0.7, 0.5, 1.0, "အလေးချိန် ညီမျှတဲ့")])

# 80-82: watching the past honours voices, but watching without acting reopens wounds
G("80 On one side, looking back at the past as watchers can remove the lies of history, honour voices that were ignored, help us accept the past we cannot change, and guide us to take more careful steps for the future.",
  "hall", [C("P", 0.42, "point", 1)], [P("globe", 0.7, 0.4, 1.0, "သမိုင်းလိမ်")])
G("81 On the other hand, watching without being able to intervene can reopen wounds that have not healed...",
  "sunset", [C("P", 0.42, "sad", 1)], [P("bubble", 0.56, 0.24, 1, "မကျက်သေးတဲ့", "မကျက်သေးတဲ့")])
G("82 Repeatedly facing your weaknesses and your helplessness can push you into despair and pessimism.",
  "sunset", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "အဆိုးမြင်ဝါဒ")])

# 83-86: the answer is both, the real lesson is carrying the past and shaping the future
G("83 So the answer is not only good, and not only bad...", "sky",
  [C("P", 0.42, "think", 1)], [P("scales", 0.7, 0.5, 1.0, "ကောင်းကျိုးချည်းပဲ")])
G("84 It is both.", "sky", [C("P", 0.42, "stand", 1)],
  [P("bubble", 0.56, 0.24, 1, "နှစ်ခုစလုံး", "နှစ်ခုစလုံး")])
G("85 The really important lesson is not about trying to fix the past...", "kitchen",
  [C("P", 0.42, "think", 1)], [P("chart", 0.7, 0.4, 1.0, "တကယ် အရေးကြီးတဲ့ သင်ခန်းစာ")])
G("86 But to learn the art of carrying the weight of a past that can no longer change, while bravely shaping a future that is not yet visible.",
  "kitchen", [C("P", 0.42, "think", 1)], [P("bulb", 0.7, 0.3, 1.0, "အနုပညာ")])

# 87-93: back to the beginning, the silent watching, the one question, the moment you would choose
G("87 Okay...", "hall", [C("P", 0.42, "stand", 1)])
G("88 Now, let us go back for a moment to the rainy street corner where you stood at the beginning of the story, or the living room of your childhood home.",
  "street", [C("P", 0.42, "stand", 1)], [P("bubble", 0.56, 0.24, 1, "မိုးဖွဲဖွဲလေး", "မိုးဖွဲဖွဲလေး")])
G("89 Imagine again that quiet moment, when you cannot reach the people you love, cannot speak a word, and can only watch in silence.",
  "street", [C("P", 0.42, "sad", 1)], [P("cage", 0.7, 0.6, 1.0, "အသံတိတ်")])
G("90 Before you return to the present, I want to leave you a question to answer honestly yourself...",
  "night", [C("P", 0.42, "think", 1)], [P("bubble", 0.56, 0.24, 1, "မေးခွန်းတစ်ခု", "မေးခွန်းတစ်ခု")])
G("91 If you knew you could only ever watch without changing anything, and you were given one chance to go back to the past...",
  "night", [C("P", 0.42, "think", 1)], [P("clock", 0.7, 0.3, 1.0, "တစ်ကြိမ်")])
G("92 Which moment of your life would you want to see first...", "night",
  [C("P", 0.42, "think", 1)], [P("mirror", 0.7, 0.4, 1.0, "ဘယ်အခိုက်အတန့်")])
G("93 And what does the scene you chose say about how you should live today?", "sunset",
  [C("P", 0.42, "stand", 1)], [P("lamp", 0.7, 0.6, 1.0, "ဒီနေ့ ခင်ဗျား ဘယ်လို ရှင်သန်သင့်သလဲ")])


if __name__ == "__main__":
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    assert len(SHOTS) == N_SENTENCES, f"expected {N_SENTENCES} entries, got {len(SHOTS)}"
    with open("examples/time-travel/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/time-travel/shots.json")
