# The shot plan for the long-form internet-blackout video: one entry per narration group (95, in order).
#
# Rules for every shot (see CONCEPT.md):
#   - one clear subject from the sentence: a prop, a person doing something, or both
#   - a setting that fits the sentence; no bare figure on a blank wall
#   - a word card or speech bubble that quotes a key word from the sentence, where it helps
#   - the same people in every scene (cast below); the same setting never runs more than three groups in a row
#
# Each entry: `meaning` (English reading of the group), `bg` (setting), `characters` (who is in it and
# what they do), `props` (what is on screen). A prop, label, card or bubble with a `cue` appears when that
# Burmese word is spoken. A label, card or bubble shows a word copied from its narration.
#
# Cast:
#   P  the viewer ("you"): yellow hoodie, black head
#   F  friend: green coat, red cap
#   M  mother: teal top
#   D  father: grey suit, white helmet
#   C  child: small, orange top, blue cap
#   A  presenter: blue suit
#   E  neighbour or farmer: maroon
#
# Run from the repo root:  python3 examples/burmese-internet/shots_spec.py
# It writes examples/burmese-internet/shots.json, which build_storyboard.py reads.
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


# ---- Waking up, the phone, the signal gone (groups 0-14) ----
G("You wake up one morning in bed.", "bedroom", [C("P", 0.42, "lie", 1, 0.72)],
  [P("bed", 0.42, 0.66, 1.4), P("bubble", 0.52, 0.5, 1, "နိုးလာတယ်", "နိုးလာတယ်")])
G("You pick up your phone and the signal bars have gone.", "bedroom",
  [C("P", 0.36, "hold", 1)],
  [P("nosignal", 0.6, 0.42, 1.1, "ဖုန်းကို"),
   P("label", 0.6, 0.22, 1, "လိုင်းတိုင်လေးတွေ", "လိုင်းတိုင်လေးတွေ", 0.6, 0.38)])
G("The Wi-Fi symbol is also gone.", "kitchen", [C("P", 0.42, "think", 1)],
  [P("router", 0.66, 0.66, 1.1, "Wi-Fi"), P("label", 0.66, 0.36, 1, "Wi-Fi", "Wi-Fi", 0.66, 0.5)])
G("No messages load, only a spinning circle; one hour passes.", "room", [C("P", 0.36, "hold", 1)],
  [P("gauge", 0.66, 0.36, 1.1, "စက်ဝိုင်းလေး"), P("clock", 0.2, 0.3, 1.0, "တစ်နာရီ"),
   P("bubble", 0.46, 0.2, 1, "တစ်နာရီ", "တစ်နာရီ")])
G("It does not come back. One day passes.", "sunset", [C("P", 0.42, "sad", 1)],
  [P("calendar", 0.7, 0.32, 1.1, "တစ်ရက်"), P("card", 0.84, 0.18, 1, "တစ်ရက်", "တစ်ရက်"),
   P("bubble", 0.52, 0.22, 1, "ပြန်မလာဘူး", "ပြန်မလာဘူး")])
G("One week passes; then the whole country loses the internet for a year.", "room", [C("P", 0.6, "think", -1)],
  [P("calendar", 0.22, 0.34, 1.0, "တစ်ပတ်"), P("map", 0.38, 0.5, 0.9, "မြန်မာနိုင်ငံတစ်ဝန်းလုံး"),
   P("card", 0.66, 0.2, 1, "တစ်နှစ်လုံး", "တစ်နှစ်လုံး")])
G("At that moment everything we rely on daily stops at once.", "street", [C("P", 0.42, "stand", 1)],
  [P("shutter", 0.12, 0.66, 1.2, "တစ်ပြိုင်နက်တည်း"), P("shutter", 0.72, 0.66, 1.2, "တစ်ပြိုင်နက်တည်း"),
   P("shutter", 0.9, 0.66, 1.2, "တစ်ပြိုင်နက်တည်း"), P("card", 0.5, 0.2, 1, "ရပ်တန့်သွား", "ရပ်တန့်သွား")])
G("Phone signal is gone, online money transfer fails, Facebook and YouTube disappear.", "room",
  [C("P", 0.4, "hold", 1)],
  [P("nosignal", 0.2, 0.42, 1.0, "ဖုန်းလိုင်းတွေ"), P("coin", 0.6, 0.42, 1.0, "ငွေလွှဲစနစ်တွေ"),
   P("card", 0.22, 0.2, 1, "Facebook", "Facebook"), P("card", 0.78, 0.2, 1, "YouTube", "YouTube")])
G("Some ask whether this could happen; undersea cables, telecom towers and power grids carry the country.", "sky",
  [C("P", 0.42, "think", 1)],
  [P("cable", 0.68, 0.14, 1.0, "ကေဘယ်ကြိုးတွေ"), P("pole", 0.18, 0.66, 1.2, "လျှပ်စစ်ဓာတ်အား"),
   P("tower", 0.82, 0.66, 1.2, "ဆက်သွယ်ရေး တာဝါတိုင်တွေ"),
   P("bubble", 0.5, 0.25, 1, "ဖြစ်နိုင်ပါ့မလား", "ဖြစ်နိုင်ပါ့မလား")])
G("This is not an impossible fantasy story.", "sky", [C("P", 0.4, "point", 1)],
  [P("dream", 0.7, 0.3, 1.0, "စိတ်ကူးယဉ်")])
G("A better question is not whether it could happen but what would change.", "hall",
  [C("P", 0.42, "think", 1)],
  [P("bulb", 0.5, 0.28, 1.1, "မေးခွန်း")], flash=True)
G("What would happen to our society if it did happen?", "street", [C("P", 0.36, "point", 1)],
  [P("family", 0.66, 0.66, 1.1, "လူ့အဖွဲ့အစည်း")])
G("Beneath the surface, a deeper question is hidden.", "night", [C("P", 0.42, "think", 1)],
  [P("mask", 0.7, 0.36, 1.1, "ပုန်းကွယ်နေပါတယ်")])
G("Is the internet a basic right that opens opportunity for people?", "room", [C("P", 0.4, "type", 1)],
  [P("laptop", 0.66, 0.5, 1.1, "အင်တာနက်ဆိုတာ"), P("label", 0.66, 0.28, 1, "အင်တာနက်ဆိုတာ", "အင်တာနက်", 0.66, 0.42)])
G("Or is it a dependence we made ourselves? Or both at once?", "plain", [C("P", 0.4, "think", 1)],
  [P("scales", 0.7, 0.4, 1.1, "နှစ်ခုစလုံး"), P("phone", 0.22, 0.46, 1.0, "မှီခိုမှု"),
   P("card", 0.3, 0.2, 1, "မှီခိုမှု", "မှီခိုမှု")])

# ---- The past: radio, SIM cards, the first smartphones (groups 15-24) ----
G("When the internet is gone, the phone screens go dark; you dust off an old radio and turn the knob.", "room",
  [C("P", 0.36, "point", 1)],
  [P("nosignal", 0.22, 0.36, 1.0, "ဖုန်းစကရင်တွေ"), P("radio", 0.68, 0.66, 1.2, "ရေဒီယို")])
G("Hissing static, and a human voice far away.", "night", [C("P", 0.6, "think", -1)],
  [P("radio", 0.3, 0.66, 1.2, "လှိုင်းဖမ်းသံ"), P("waves", 0.3, 0.36, 1.0)])
G("To understand the cost of a year without internet, look back at how the internet entered our country.", "room",
  [C("P", 0.42, "read", 1)],
  [P("book", 0.28, 0.66, 1.0, "နောက်ခံသမိုင်း"), P("hourglass", 0.72, 0.62, 1.0, "တစ်နှစ်လုံး")])
G("Over the last decade, Myanmar was almost completely cut off from the internet.", "sunset", [C("P", 0.42, "sad", 1)],
  [P("clock", 0.7, 0.3, 1.0, "ဆယ်စုနှစ်"), P("pagoda", 0.74, 0.66, 1.1, "မြန်မာနိုင်ငံ")])
G("Before 2013 a SIM card was a dream for ordinary people, hundreds of dollars.", "street", [C("P", 0.42, "sad", 1)],
  [P("phone", 0.7, 0.46, 1.0, "ဆင်းမ်ကတ်"), P("coin", 0.26, 0.42, 1.0, "ဒေါ်လာ"),
   P("label", 0.26, 0.26, 1, "ဒေါ်လာ", "ဒေါ်လာ", 0.26, 0.38)])
G("Across the country, only about one percent of people used the internet, and only in city cafes.", "street",
  [C("P", 0.42, "stand", 1)],
  [P("gauge", 0.24, 0.32, 1.0, "တစ်ရာခိုင်နှုန်း"), P("cup", 0.66, 0.66, 1.2, "ကဖေးဆိုင်လေးတွေ")])
G("In 2014 the telecom reform sparked a digital revolution overnight.", "plain", [C("P", 0.42, "wave", 1)],
  [P("card", 0.5, 0.2, 1, "၂၀၁၄", "၂၀၁၄"), P("chartup", 0.74, 0.44, 1.0, "ဒစ်ဂျစ်တယ်")])
G("SIM card prices fell to 1,500 kyat, and Myanmar leapt straight to smartphones.", "street", [C("P", 0.42, "hold", 1)],
  [P("chartdown", 0.22, 0.34, 1.0, "၁,၅၀၀ ကျပ်"), P("label", 0.22, 0.2, 1, "၁,၅၀၀ ကျပ်", "၁,၅၀၀ ကျပ်", 0.22, 0.32),
   P("phone", 0.66, 0.48, 1.1, "စမတ်ဖုန်း")])
G("Within a few years millions held the whole world in their palm.", "plain", [C("P", 0.42, "hold", 1)],
  [P("crowd", 0.5, 0.66, 1.0, "လူသန်းပေါင်းများစွာ"), P("globe", 0.64, 0.3, 1.2, "ကမ္ဘာကြီး")])
G("Digital technology replaced old systems instead of just helping them.", "room", [C("P", 0.42, "type", 1)],
  [P("laptop", 0.68, 0.5, 1.0, "ဒစ်ဂျစ်တယ်"), P("chartdown", 0.24, 0.34, 1.0, "ရှေးဟောင်း")])

# ---- Money and the economy (groups 25-33) ----
G("People send money by mobile wallet; Facebook pages became the market instead of local shops.", "street",
  [C("P", 0.34, "hold", 1), C("F", 0.66, "hold", -1)],
  [P("bag", 0.22, 0.66, 1.1, "မိုဘိုင်းပိုက်ဆံအိတ်"), P("shop", 0.5, 0.66, 1.0, "ရပ်ကွက်ထဲက"),
   P("phone", 0.78, 0.44, 0.9, "Facebook")])
G("Cut the internet cable for a whole year and we lose more than entertainment.", "street", [C("P", 0.42, "sad", 1)],
  [P("cable", 0.5, 0.2, 1.0, "အင်တာနက်ကြိုး"), P("nosignal", 0.62, 0.44, 1.1, "ဖြတ်တောက်လိုက်မယ်"),
   P("label", 0.62, 0.28, 1, "ဖြတ်တောက်လိုက်မယ်", "ဖြတ်တောက်", 0.62, 0.4)])
G("Past shutdowns in some regions cost billions of dollars and made life hard for local people.", "night",
  [C("P", 0.42, "sad", 1)],
  [P("chartdown", 0.24, 0.34, 1.0, "ဘီလီယံနဲ့ချီ"), P("house", 0.7, 0.66, 1.1, "ဒေသတချို့")])
G("Imagine this silence covering the whole country for exactly one year.", "night", [C("P", 0.42, "sad", 1)],
  [P("hourglass", 0.66, 0.66, 1.1, "တစ်နှစ်တိတိ"), P("card", 0.5, 0.2, 1, "တစ်နှစ်တိတိ", "တစ်နှစ်တိတိ")])
G("The first and strongest impact is on the economy.", "street", [C("P", 0.42, "think", 1)],
  [P("coin", 0.62, 0.36, 1.3, "စီးပွားရေး"), P("card", 0.3, 0.2, 1, "စီးပွားရေး", "စီးပွားရေး")])
G("During the outage, people who earn from online work are hit first.", "room", [C("P", 0.42, "sad", 1)],
  [P("laptop", 0.66, 0.5, 1.0, "အွန်လိုင်းပေါ်ကနေ"),
   P("card", 0.3, 0.2, 1, "အသက်မွေးဝမ်းကျောင်း", "အသက်မွေးဝမ်းကျောင်း")])
G("Digital marketers, online shops, money transfer and delivery apps all hit a wall.", "street", [C("P", 0.42, "carry", 1)],
  [P("parcel", 0.6, 0.66, 1.1, "ပို့ဆောင်ရေး"), P("shutter", 0.22, 0.66, 1.1, "တံတိုင်းကြီး"),
   P("cart", 0.8, 0.66, 1.0, "အွန်လိုင်း ဈေးဆိုင်တွေ")])
G("Customers cannot be reached, and in a day the city's digital income falls to zero.", "street", [C("P", 0.42, "hold", 1)],
  [P("nosignal", 0.7, 0.44, 1.0, "ဖောက်သည်နဲ့ ဆက်သွယ်လို့"), P("chartdown", 0.24, 0.34, 1.0, "ဝင်ငွေ သုည")])
G("The damage will not stay in big cities.", "plain", [C("P", 0.42, "point", 1)],
  [P("map", 0.66, 0.4, 1.0, "မြို့ကြီးပြကြီးတွေ"), P("pin", 0.8, 0.3, 1.0, "မြို့ကြီးပြကြီးတွေ")])

# ---- Farmers, markets, trust (groups 34-42) ----
G("It spreads to rural farming too.", "sky", [C("P", 0.42, "stand", 1)],
  [P("plant", 0.64, 0.66, 1.2, "ကျေးလက်ဒေသက စိုက်ပျိုးရေး")])
G("Farmers in the delta and upper regions check city prices on their phones before dealing with brokers.", "sky",
  [C("E", 0.42, "hold", 1)],
  [P("phone", 0.66, 0.44, 1.0, "ဖုန်းထဲကနေ"), P("plant", 0.2, 0.66, 1.1, "တောင်သူလယ်သမား"),
   P("coin", 0.8, 0.5, 0.9, "ပွဲစား")])
G("Without internet, market transparency disappears and farmers accept whatever the broker pays.", "street",
  [C("E", 0.42, "sad", 1)],
  [P("nosignal", 0.66, 0.42, 1.0, "အင်တာနက်သာ မရှိတော့ရင်"), P("coin", 0.2, 0.48, 0.9, "ကြားခံပွဲစား")])
G("Still, human economies can adapt surprisingly well.", "sky", [C("P", 0.42, "happy", 1)],
  [P("plant", 0.64, 0.66, 1.1, "လိုက်လျောညီထွေ"), P("tree", 0.82, 0.66, 1.1)])
G("As digital trade collapses, people go back to carrying cash.", "street", [C("P", 0.42, "carry", 1)],
  [P("bag", 0.62, 0.66, 1.1, "ငွေသား ကိုင်ဆောင်"), P("card", 0.3, 0.2, 1, "ငွေသား", "ငွေသား")])
G("Bank ledgers and sales receipts come back.", "room", [C("P", 0.42, "read", 1)],
  [P("bookshelf", 0.7, 0.66, 1.2, "ဘဏ်စာရင်း")])
G("Tea shops and market stalls become trade centres again, built on face-to-face trust.", "street",
  [C("P", 0.36, "stand", 1), C("F", 0.66, "stand", -1)],
  [P("cup", 0.22, 0.66, 1.2, "လက်ဖက်ရည်ဆိုင်တွေ"), P("stall", 0.84, 0.66, 1.1, "ဈေးတန်းတွေ")])
G("A complex economic contradiction appears here.", "plain", [C("P", 0.42, "think", 1)],
  [P("scales", 0.5, 0.36, 1.1, "ဝိရောဓိ"), P("card", 0.5, 0.18, 1, "စီးပွားရေးနဲ့", "စီးပွားရေးနဲ့")])
G("Are people poorer without internet, or do they trust each other more?", "street", [C("P", 0.4, "think", 1)],
  [P("coin", 0.22, 0.46, 1.0, "ဆင်းရဲ"), P("family", 0.7, 0.66, 1.1, "ရင်းနှီး")])

# ---- Both at once; the news and the truth (groups 43-50) ----
G("Both can happen together: the national economy shrinks, and local communities quietly rebuild trust.", "street",
  [C("P", 0.4, "think", 1), C("F", 0.66, "hold", -1)],
  [P("family", 0.22, 0.66, 1.1, "လူသားချင်း"), P("chartdown", 0.8, 0.34, 1.0, "ကျုံ့ဝင်")])
G("The second strong impact is on information and truth.", "studio", [C("A", 0.5, "point", 1)],
  [P("mask", 0.22, 0.4, 1.1, "သတင်းအချက်အလက်")])
G("The moment the internet is completely cut, the steady news flow stops and a frightening silence falls.",
  "night", [C("P", 0.42, "sad", 1)],
  [P("nosignal", 0.62, 0.42, 1.1, "ပြတ်တောက်သွားတဲ့"), P("label", 0.62, 0.26, 1, "ပြတ်တောက်သွားတဲ့", "ပြတ်တောက်", 0.62, 0.36),
   P("tv", 0.22, 0.46, 1.1, "သတင်းစီးဆင်းမှု")])
G("In that gap, people are trapped between who is telling the truth and what is happening next door.", "night",
  [C("P", 0.36, "sad", 1), C("F", 0.66, "think", -1)],
  [P("mask", 0.22, 0.36, 1.0, "ဘယ်သူပြောတဲ့"), P("globe", 0.82, 0.3, 1.1, "တစ်ဖက်မြို့နယ်")])
G("Looking at history, information has never fully died; it only changes its form.", "room", [C("P", 0.42, "read", 1)],
  [P("book", 0.7, 0.66, 1.0, "သမိုင်းကြောင်း")])
G("Shortwave radio stations are listened to again.", "kitchen", [C("P", 0.42, "point", 1)],
  [P("radio", 0.7, 0.66, 1.2, "ရေဒီယို")])
G("Notice boards, printed bulletins, tea shop tables and word of mouth become the veins of news again.", "street",
  [C("P", 0.36, "read", 1), C("E", 0.66, "stand", -1)],
  [P("board", 0.2, 0.36, 1.1, "ကြေညာသင်ပုန်း"), P("book", 0.5, 0.66, 1.0, "ပုံနှိပ် စာစောင်"),
   P("table", 0.8, 0.66, 1.1, "စားပွဲဝိုင်း")])
G("Even without fibre cables, human voices always find a way across borders.", "sky", [C("P", 0.42, "wave", 1)],
  [P("cable", 0.5, 0.3, 1.0, "ဖိုင်ဘာကေဘယ်ကြိုး"), P("globe", 0.8, 0.3, 0.9, "နယ်နိမိတ်")])

# ---- Online deception, gossip, education (groups 51-58) ----
G("Offline news carries a dangerous shadow.", "night", [C("P", 0.42, "sad", 1)],
  [P("mask", 0.66, 0.36, 1.1, "အရိပ်မည်း")])
G("Online there is algorithm deception and fake news, but you can cross-check sources and verify photos.", "room",
  [C("P", 0.42, "type", 1)],
  [P("laptop", 0.7, 0.5, 1.0, "အွန်လိုင်းပေါ်မှာဆိုရင်"), P("mask", 0.22, 0.36, 1.0, "သတင်းတုတွေ"),
   P("label", 0.22, 0.22, 1, "သတင်းတုတွေ", "သတင်းတု", 0.22, 0.33)])
G("Without internet, gossip spreads from ear to ear and grows far bigger than the truth.", "kitchen",
  [C("P", 0.42, "point", 1), C("E", 0.66, "stand", -1)],
  [P("bubble", 0.52, 0.26, 1, "ကောလာဟလ", "ကောလာဟလ")])
G("Fake news becomes harder to check: calm and trustworthy, or more confusing?", "studio", [C("P", 0.4, "think", 1)],
  [P("scales", 0.7, 0.36, 1.1, "ပိုပြီး ရှုပ်ထွေး"), P("card", 0.3, 0.2, 1, "သတင်းတု", "သတင်းတုတွေ")])
G("The third strong impact is on education and class inequality.", "room", [C("P", 0.42, "stand", 1)],
  [P("book", 0.22, 0.66, 1.0, "ပညာရေး"), P("family", 0.7, 0.66, 1.1, "လူတန်းစား")])
G("A year without internet stops the paths of young language learners and university students.", "room",
  [C("P", 0.4, "type", 1), C("C", 0.66, "read", -1)],
  [P("laptop", 0.22, 0.5, 1.0, "ဘာသာစကား သင်ယူနေတဲ့"), P("book", 0.82, 0.66, 1.0, "တက္ကသိုလ်")])
G("A year of lost learning can pull a whole generation's dreams backwards.", "sky", [C("C", 0.42, "sad", 1)],
  [P("hourglass", 0.7, 0.66, 1.0, "တစ်နှစ်တာ"), P("card", 0.7, 0.2, 1, "အိပ်မက်တွေ", "အိပ်မက်တွေ")])
G("But honestly, online education was never equal for everyone.", "room",
  [C("P", 0.4, "think", 1), C("C", 0.66, "sad", -1)],
  [P("laptop", 0.22, 0.5, 1.0, "ပညာရေးဆိုတာကလည်း")])

# ---- Inequality (groups 59-64) ----
G("Even when the internet worked, villages without power, families without smartphones and children who could not pay phone bills were left out.",
  "snow", [C("C", 0.4, "sad", 1), C("E", 0.66, "sad", -1)],
  [P("lamp", 0.22, 0.66, 1.1, "လျှပ်စစ်မီး"), P("phone", 0.8, 0.46, 1.0, "စမတ်ဖုန်း")])
G("So the cut does not create new inequality.", "street", [C("P", 0.42, "think", 1)],
  [P("scales", 0.5, 0.36, 1.1, "မညီမျှမှု")])
G("It only exposes a gap that already exists at the bottom of our society.", "street", [C("P", 0.42, "point", 1)],
  [P("map", 0.66, 0.4, 1.0, "ကွာဟချက်ကြီး"), P("pin", 0.8, 0.3, 1.0)])
G("Not everyone suffers equally, even when the whole country is cut off.", "hall", [C("P", 0.42, "sad", 1)],
  [P("crowd", 0.5, 0.66, 1.0, "လူတိုင်း"), P("card", 0.5, 0.2, 1, "တန်းတူ", "တန်းတူ")])
G("Ordinary people are cut off, while the wealthy keep learning through satellite internet and private networks.",
  "night", [C("P", 0.34, "sad", 1), C("M", 0.66, "happy", -1)],
  [P("satellite", 0.66, 0.22, 1.0, "ဂြိုဟ်တု"), P("coin", 0.84, 0.48, 1.0, "ငွေကြေး")])
G("Technology, whether present or gone, can magnify class gaps.", "street", [C("P", 0.42, "think", 1)],
  [P("chartdown", 0.66, 0.34, 1.0, "လူတန်းစား ကွာဟမှု"), P("bulb", 0.26, 0.28, 1.0, "နည်းပညာ")])

# ---- Mental health and daily life (groups 65-68) ----
G("The fourth most important impact is on our mental health and daily social life.", "room", [C("P", 0.42, "sad", 1)],
  [P("heart", 0.66, 0.3, 1.1, "စိတ်ပိုင်းဆိုင်ရာ")])
G("In the first three days without internet, think about what happens inside your head.", "plain",
  [C("P", 0.42, "think", 1)],
  [P("bulb", 0.5, 0.28, 1.1, "ဦးနှောက်")], flash=True)
G("You feel your phone buzzing in your pocket when it is not, and you do not know what to do in the evening.",
  "sunset", [C("P", 0.42, "hold", 1)],
  [P("phone", 0.66, 0.44, 1.1, "ဖုန်းမတုန်ခါဘဲ")])
G("That empty feeling shows how much of our attention and happiness we handed to the internet.", "room",
  [C("P", 0.42, "sad", 1)],
  [P("phone", 0.7, 0.46, 1.0, "အင်တာနက်ဆီ"), P("heart", 0.22, 0.3, 1.0, "ပျော်ရွှင်မှု")])

# ---- Family, neighbours, reading, a year of quiet (groups 69-78) ----
G("But after the first few weeks, an unexpected change begins.", "sky", [C("P", 0.42, "think", 1)],
  [P("calendar", 0.66, 0.3, 1.0, "ရက်သတ္တပတ်")])
G("At dinner tables, instead of staring at phones, family members start talking again.", "kitchen",
  [C("M", 0.26, "happy", 1), C("C", 0.42, "happy", 1), C("D", 0.6, "happy", -1)],
  [P("table", 0.5, 0.66, 1.2, "ညစာ ထမင်းဝိုင်း")])
G("Neighbours gather in front of their houses and chat again.", "snow",
  [C("E", 0.3, "happy", 1), C("F", 0.5, "happy", 1), C("P", 0.72, "wave", -1)],
  [P("house", 0.2, 0.66, 1.1, "အိမ်ရှေ့")])
G("People pick up paper books again, grow trees, and enjoy slow, physical play.", "sky",
  [C("P", 0.42, "read", 1)],
  [P("book", 0.22, 0.66, 1.0, "စက္ကူ စာအုပ်တွေ"), P("plant", 0.7, 0.66, 1.1, "စိုက်ပျိုးတာတွေ")])
G("A year without internet is not a realistic positive picture.", "plain", [C("P", 0.42, "think", 1)],
  [P("calendar", 0.66, 0.3, 1.0, "တစ်နှစ်လုံး")])
G("Turning the phone off for a weekend to rest is a luxury choice.", "sky", [C("P", 0.42, "happy", 1)],
  [P("nosignal", 0.66, 0.42, 1.0, "ဖုန်းပိတ်"), P("label", 0.66, 0.26, 1, "ဖုန်းပိတ်", "ဖုန်းပိတ်", 0.66, 0.36)])
G("But a forced cut for a whole year is isolation from society.", "night", [C("P", 0.42, "sad", 1)],
  [P("nosignal", 0.66, 0.42, 1.1, "အဓမ္မ ဖြတ်တောက်ခံရခြင်း"),
   P("card", 0.25, 0.22, 1, "အထီးကျန်မှု", "အထီးကျန်မှု")])
G("A mother who cannot hear her son's voice from abroad for a year, cannot reach a doctor in an emergency, and loses her job.",
  "room", [C("M", 0.34, "hold", 1), C("D", 0.66, "stand", -1)],
  [P("phone", 0.22, 0.46, 0.9, "မိခင်တစ်ယောက်ရဲ့"), P("hospital", 0.82, 0.66, 1.0, "ဆရာဝန်နဲ့ ချိတ်ဆက်မရတဲ့"),
   P("briefcase", 0.56, 0.66, 0.9, "အလုပ်အကိုင် မရှိတော့တဲ့")])
G("Calm slowly turns into despair and loneliness.", "night", [C("P", 0.42, "sad", 1)],
  [P("hourglass", 0.66, 0.66, 1.0, "နှေးကွေးခြင်း")])
G("Looking at all the views we have discussed, two opposite truths stand side by side.", "plain",
  [C("P", 0.42, "think", 1)],
  [P("scales", 0.5, 0.36, 1.1, "ဆန့်ကျင်ဘက်"), P("card", 0.5, 0.18, 1, "အမှန်တရား", "အမှန်တရား")])

# ---- The two truths and the offline foundations (groups 79-87) ----
G("On one hand, the internet is a right that cannot be refused.", "plain", [C("P", 0.42, "point", 1)],
  [P("phone", 0.66, 0.44, 1.0, "အင်တာနက်ဟာ"), P("card", 0.3, 0.2, 1, "အခွင့်အရေး", "အခွင့်အရေး")])
G("The internet carries modern jobs, education resources, money flows and free access to information.", "street",
  [C("P", 0.42, "happy", 1)],
  [P("briefcase", 0.2, 0.66, 1.0, "ခေတ်မီ အလုပ်အကိုင်တွေ"), P("book", 0.44, 0.66, 1.0, "ပညာရေး အရင်းအမြစ်တွေ"),
   P("coin", 0.7, 0.44, 1.0, "ငွေကြေး လည်ပတ်မှု")])
G("Removing it breaks the steps people have climbed for generations.", "sky", [C("P", 0.42, "sad", 1)],
  [P("steps", 0.66, 0.66, 1.2, "လှေကားထစ်တွေကို")])
G("On the other side, the internet has also become a dependence that quietly swallowed us.", "room",
  [C("P", 0.42, "hold", 1)],
  [P("phone", 0.66, 0.44, 1.0, "မှီခိုမှုတစ်ခုလည်း")])
G("It changed our patience.", "room", [C("P", 0.42, "sad", 1)],
  [P("clock", 0.66, 0.3, 1.0, "စိတ်ရှည်သည်းခံနိုင်စွမ်း")])
G("It weakened family ties in the real world, local economies, and our ability to solve emergencies.", "street",
  [C("P", 0.42, "phone", 1)],
  [P("house", 0.2, 0.66, 1.1, "မိသားစု ဆက်ဆံရေး"), P("tower", 0.8, 0.66, 1.1, "ကြိုးမဲ့")])
G("So to the question of opportunity or dependence, the simple answer is both.", "plain", [C("P", 0.42, "point", 1)],
  [P("scales", 0.5, 0.36, 1.1, "နှစ်ခုစလုံး"), P("card", 0.22, 0.2, 1, "အခွင့်အရေး", "အခွင့်အရေး"),
   P("card", 0.76, 0.2, 1, "မှီခိုမှု", "မှီခိုမှု")])
G("The deeper question is not whether the internet is good or bad.", "plain", [C("P", 0.42, "think", 1)],
  [P("bulb", 0.5, 0.28, 1.1, "မေးခွန်း")])
G("If one day the internet is gone, which offline foundations should we build in advance?", "snow",
  [C("P", 0.42, "carry", 1)],
  [P("shovel", 0.2, 0.66, 1.1, "တည်ဆောက်"), P("house", 0.7, 0.66, 1.1, "အုတ်မြစ်")])

# ---- Back to the quiet morning, the closing question (groups 88-94) ----
G("Now let us go back for a moment to the quiet morning we imagined at the start.", "sky", [C("P", 0.42, "stand", 1)],
  [P("sun", 0.5, 0.26, 1.0, "မနက်ခင်း")])
G("In your bedroom, holding a phone with no signal, you realise this will not come back tomorrow or next month.",
  "bedroom", [C("P", 0.42, "hold", 1)],
  [P("nosignal", 0.66, 0.44, 1.1, "လိုင်းတိုင် လုံးဝ မရှိတော့"), P("calendar", 0.22, 0.3, 1.0, "တစ်နှစ်လုံး")])
G("Looking around after all the screens go dark, what do you do first, and who do you go to first?", "night",
  [C("P", 0.42, "walk", 1), C("F", 0.7, "walk", -1)],
  [P("tv", 0.66, 0.36, 1.1, "ဖန်သားပြင်တွေ")])
G("The answer you feel will tell you clearly what you truly value.", "sunset", [C("P", 0.42, "think", 1)],
  [P("heart", 0.66, 0.3, 1.1, "တန်ဖိုးထား")])
G("In closing, I want to leave you one question to answer yourself.", "plain", [C("P", 0.42, "point", 1)],
  [P("bulb", 0.5, 0.28, 1.1, "မေးခွန်း")], flash=True)
G("If a year without internet comes to our door.", "night", [C("P", 0.42, "stand", 1)],
  [P("closed", 0.66, 0.66, 1.1, "တံခါးဝ")])
G("Will that year destroy the life you built, or help you see again what matters most?", "sunset",
  [C("P", 0.42, "think", 1)],
  [P("house", 0.3, 0.66, 1.1, "ဘဝ"), P("heart", 0.7, 0.3, 1.1, "အရေးကြီးဆုံး")])

if __name__ == "__main__":
    assert len(SHOTS) == 95, f"expected 95 groups, got {len(SHOTS)}"
    for i, s in enumerate(SHOTS):
        s["camera"] = CAMS[i % len(CAMS)]
    with open("examples/burmese-internet/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=2)
    print(len(SHOTS), "shots written")
