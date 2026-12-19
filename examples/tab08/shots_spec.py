# Shot plan for tab08 (if World War II had never happened): one entry per script sentence (87, in
# order), plus beats for every group longer than about 7 s. Sentences come from scripts/queue/tab08.txt
# (narration out/tab08/narration.wav, 588.9 s), split like align_sentences.py.
#
# Each entry is one scene: a setting (`bg`), the figure doing what the sentence says (`characters`),
# props tied to its words (`props`), and movers in outdoor scenes. Settings drawn for this episode:
# oldtown (a calm 1940 town street with colonial shophouses and a gold pagoda spire) and warzone (a
# bombed street with smoke, searchlights, sandbags and craters); props drawn for it: radar, graves,
# warplane, cipher (a code machine), vial (penicillin), newspaper, dove, bomb, atom, siren, crown, tank.
#
# Cast: P = the viewer (yellow top); F = a second person (green top, red cap).
# Run from the repo root:  python3 examples/tab08/shots_spec.py   (writes examples/tab08/shots.json)
import json

N_SENTENCES = 87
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


# ---- P0 (0-3): a peaceful morning ----
G("0 Around 1940, one morning, a peaceful small town in Europe...", "oldtown",
  [C("P", 0.24, "walk", 1, None, 0.40)], [P("bird", 0.70, 0.26, 0.6), P("tree", 0.88, 0.66, 0.8), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("1 or imagine you are walking on a calm street in Yangon or Mandalay.", "oldtown",
  [C("P", 0.30, "happy", 1)], [P("cart", 0.60, 0.66, 0.6), P("pagoda", 0.84, 0.66, 0.8), M("passbike", 0.98, 0.04)])
G("2 No air-raid sirens at midnight, no families trembling in shelters, no buildings collapsing in smoke...", "night",
  [C("P", 0.40, "think", 1)], [P("siren", 0.64, 0.66, 0.8), P("cross", 0.86, 0.30, 0.6)])
G("3 and not one grave of twenty-year-olds in rows to the horizon.", "farm",
  [C("P", 0.30, "sad", 1)], [P("graves", 0.60, 0.66, 1.0), P("graves", 0.84, 0.66, 0.8)])

# ---- P1 (4-7): the real war ----
G("4 In real history WWII across Europe, Asia and the Pacific killed seventy to eighty-five million people...", "warzone",
  [C("P", 0.30, "sad", 1)], [P("warplane", 0.66, 0.26, 0.8), P("graves", 0.84, 0.66, 0.8)])
G("5 Nearly three percent of the world's people vanished in battles, famine and mass killing.", "plain",
  [C("P", 0.40, "stand", 1)], [P("crowd", 0.62, 0.66, 0.6), P("chartdown", 0.86, 0.30, 0.7)])
G("6 Now let's erase that nightmare from the pages of history...", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("cross", 0.82, 0.30, 0.6)])
G("7 What would happen if WWII had never happened at all?", "oldtown",
  [C("P", 0.30, "think", 1)], [P("dove", 0.64, 0.28, 0.8), P("globe", 0.86, 0.36, 0.6)])

# ---- P2 (8-10): good news? ----
G("8 At first, the cruellest war in history not happening seems pure good news.", "sky",
  [C("P", 0.40, "happy", 1)], [P("dove", 0.64, 0.28, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("9 But when you look at how every foundation of the modern world rose from that war's ashes...", "ruins",
  [C("P", 0.30, "point", 1)], [P("tower", 0.62, 0.66, 0.9), P("flame", 0.84, 0.66, 0.7)])
G("10 a hard question appears: how would politics, technology and our societies look today?", "classroom",
  [C("P", 0.40, "hold", 1)], [P("globe", 0.62, 0.36, 0.8), P("laptop", 0.84, 0.66, 0.6)])

# ---- P3 (11-13): stepping in ----
G("11 Today let's step together into that war-free timeline.", "oldtown",
  [C("P", 0.24, "walk", 1, None, 0.42)], [P("dove", 0.70, 0.28, 0.7), M("passwalker", 0.98, 0.06)])
G("12 Not to say wars are good...", "plain",
  [C("P", 0.40, "stand", 1)], [P("cross", 0.62, 0.30, 0.8), P("tank", 0.82, 0.66, 0.7)])
G("13 but to understand how human tragedies and turns of history are linked.", "classroom",
  [C("P", 0.40, "point", 1)], [P("book", 0.60, 0.46, 0.8), P("hourglass", 0.82, 0.34, 0.8)])

# ---- P4 (14-18): the roots ----
G("14 To imagine it, we must go back to the 1920s and 1930s.", "street",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("calendar", 0.66, 0.30, 0.8), P("radio", 0.86, 0.40, 0.6), M("passcar", 0.98, 0.04)])
G("15 This war did not suddenly fall out of the sky...", "sky",
  [C("P", 0.40, "think", 1)], [P("warplane", 0.66, 0.26, 0.8), P("bomb", 0.84, 0.36, 0.6)])
G("16 It was born from Versailles, the 1929 crash, extremism and militarism, and the League's failure.", "office",
  [C("P", 0.40, "read", 1)], [P("newspaper", 0.62, 0.40, 0.9), P("chartdown", 0.84, 0.30, 0.7)])
G("17 If leaders had solved the crisis together and stopped aggression early...", "hall",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.40, 0.8), P("dove", 0.86, 0.28, 0.6)])
G("18 more than seventy million lives would go on.", "farm",
  [C("P", 0.30, "happy", 1)], [P("family", 0.62, 0.66, 0.8), P("heart", 0.84, 0.30, 0.6)])

# ---- P5 (19-22): lives and lineages ----
G("19 First, think about survival and the economy.", "classroom",
  [C("P", 0.40, "think", 1)], [P("board", 0.66, 0.32, 0.9), P("coin", 0.86, 0.36, 0.6)])
G("20 Imagine a whole young generation across Europe, Russia, China, Japan and Southeast Asia living to old age...", "oldtown",
  [C("P", 0.24, "walk", 1, None, 0.40)], [P("family", 0.64, 0.66, 0.8), P("bird", 0.84, 0.26, 0.6)])
G("21 How many of them would become doctors, poets, engineers, mothers and fathers?", "hospital",
  [C("P", 0.40, "think", 1)], [P("gradcap", 0.62, 0.34, 0.8), P("book", 0.82, 0.42, 0.7)])
G("22 Their hundreds of millions of descendants would fill the world map with different family lines.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.62, 0.30, 0.8), P("crowd", 0.72, 0.66, 0.6)])

# ---- P6 (23-25): cities left standing ----
G("23 From the side of cities and the economy too, the difference is striking.", "street",
  [C("P", 0.30, "stand", 1)], [P("tower", 0.62, 0.66, 0.9), P("chartup", 0.84, 0.30, 0.7), M("passcar", 0.98, 0.04)])
G("24 Berlin, Warsaw, London, Tokyo, Nanjing, Manila and Mandalay would not be bombed...", "oldtown",
  [C("P", 0.30, "happy", 1)], [P("house", 0.62, 0.66, 0.8), P("pagoda", 0.84, 0.66, 0.7)])
G("25 Old libraries, palaces, temples, bridges and factories would stand, and cities would keep growing instead of clearing rubble.", "hall",
  [C("P", 0.40, "point", 1)], [P("bookshelf", 0.62, 0.66, 0.8), P("pagoda", 0.84, 0.66, 0.7)])

# ---- P7 (26-30): the war economy ----
G("26 But economic history has a strange other side.", "office",
  [C("P", 0.40, "think", 1)], [P("chartup", 0.62, 0.30, 0.8), P("chartdown", 0.84, 0.30, 0.7)])
G("27 Economists point out...", "classroom",
  [C("P", 0.40, "read", 1)], [P("chartdown", 0.62, 0.30, 0.8), P("book", 0.84, 0.46, 0.6)])
G("28 America and world industry escaped the 1930s depression partly through huge war production...", "factory",
  [C("P", 0.40, "point", 1)], [P("tank", 0.64, 0.66, 0.8), P("bomb", 0.86, 0.40, 0.6)])
G("29 and while men went to war, women went into the factories and social roles changed.", "factory",
  [C("F", 0.40, "carry", 1)], [P("parcel", 0.62, 0.66, 0.8), P("truck", 0.84, 0.66, 0.6)])
G("30 Without the war, recovery could be slower and old social structures could last longer.", "oldtown",
  [C("P", 0.30, "think", 1)], [P("hourglass", 0.62, 0.34, 0.8), P("chartdown", 0.84, 0.30, 0.7)])

# ---- P8 (31-33): technology ----
G("31 Second: technology arriving late.", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("hourglass", 0.86, 0.34, 0.6)])
G("32 A paradox: much technology, from the phone in your hand to the jet in the sky, leapt ahead because of WWII...", "sky",
  [C("P", 0.40, "phone", 1)], [P("airplane", 0.66, 0.26, 0.9), P("satellite", 0.86, 0.24, 0.6)])
G("33 Radar was rushed to spot enemy planes, penicillin was mass-produced for the wounded, and jets and rockets jumped two decades.", "night",
  [C("P", 0.30, "point", 1)], [P("radar", 0.62, 0.66, 0.9), P("warplane", 0.84, 0.26, 0.6)])

# ---- P9 (34-36): computers and the atom ----
G("34 Look at the history of computers and space...", "office",
  [C("P", 0.40, "point", 1)], [P("laptop", 0.62, 0.66, 0.8), P("rocket", 0.84, 0.66, 0.6)])
G("35 Code-breaking machines by mathematicians like Alan Turing and electronic computers became the ancestors of today's internet.", "classroom",
  [C("P", 0.40, "think", 1)], [P("cipher", 0.62, 0.52, 0.9), P("laptop", 0.84, 0.66, 0.6)])
G("36 Atomic energy, only theory in a lab in 1938, became a real bomb within a few years through the Manhattan Project.", "plain",
  [C("P", 0.40, "point", 1)], [P("atom", 0.62, 0.40, 0.9), P("bomb", 0.84, 0.40, 0.6)])

# ---- P10 (37-41): they'd come anyway, later ----
G("37 But without the war, would those inventions never appear? No...", "classroom",
  [C("P", 0.40, "think", 1)], [P("bulb", 0.62, 0.28, 0.9), P("cross", 0.84, 0.30, 0.6)])
G("38 Fleming found penicillin in 1928, and Turing wrote his computer theory in 1936.", "hospital",
  [C("P", 0.40, "hold", 1)], [P("vial", 0.62, 0.40, 0.9), P("calendar", 0.84, 0.30, 0.6)])
G("39 Ideas for the jet engine existed before the war too.", "sky",
  [C("P", 0.40, "point", 1)], [P("airplane", 0.66, 0.26, 0.9), P("bulb", 0.86, 0.30, 0.6), M("passpigeon", 0.95, 0.10, 0.20, 0.6)])
G("40 Without the war, they would still come through peaceful trade and science, but...", "street",
  [C("P", 0.30, "walk", 1, None, 0.44)], [P("truck", 0.66, 0.66, 0.8), P("book", 0.86, 0.42, 0.6)])
G("41 without emergency war budgets, they could arrive twenty or thirty years later.", "office",
  [C("P", 0.40, "sad", 1)], [P("coin", 0.62, 0.36, 0.8), P("hourglass", 0.84, 0.34, 0.7)])

# ---- P11 (42-45): a great benefit ----
G("42 Yet that delay brings one big benefit...", "sky",
  [C("P", 0.40, "happy", 1)], [P("dove", 0.64, 0.28, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("43 Without WWII, the atomic bombing of Hiroshima and Nagasaki in 1945 would not happen...", "warzone",
  [C("P", 0.30, "sad", 1)], [P("bomb", 0.62, 0.36, 0.8), P("cross", 0.84, 0.30, 0.7)])
G("44 and humanity might get more time to grow wise before ever using nuclear weapons in war.", "plain",
  [C("P", 0.40, "think", 1)], [P("atom", 0.62, 0.40, 0.8), P("hourglass", 0.84, 0.34, 0.7)])
G("45 So was faster technology worth the millions of lives it cost?", "farm",
  [C("P", 0.30, "stand", 1)], [P("scales", 0.62, 0.40, 0.8), P("graves", 0.84, 0.66, 0.7)])

# ---- P12 (46-48): the colonial world ----
G("46 Third: colonialism and the fate of Asia and Africa, Myanmar included.", "classroom",
  [C("P", 0.40, "point", 1)], [P("map", 0.64, 0.34, 0.9), P("crown", 0.86, 0.34, 0.6)])
G("47 In 1939 a few European empires, Britain, France, the Netherlands, ruled most of Asia and Africa as colonies.", "office",
  [C("P", 0.40, "point", 1)], [P("map", 0.62, 0.34, 0.9), P("flag", 0.84, 0.66, 1.2)])
G("48 Back then those empires looked unbeatable.", "hall",
  [C("P", 0.40, "stand", 1)], [P("crown", 0.62, 0.34, 0.9), P("tank", 0.84, 0.66, 0.7)])

# ---- P13 (49-52): the spell breaks ----
G("49 But WWII broke that belief overnight...", "warzone",
  [C("P", 0.30, "point", 1)], [P("crown", 0.62, 0.34, 0.8), P("flame", 0.84, 0.66, 0.8)])
G("50 In 1941-42 Japan's army quickly drove out the Western colonial forces, and Asians saw Europeans could lose...", "sky",
  [C("P", 0.40, "point", 1)], [P("warplane", 0.66, 0.26, 0.8), P("map", 0.86, 0.36, 0.6)])
G("51 By 1945 Britain and France were worn out and could not hold distant colonies by force.", "office",
  [C("P", 0.40, "sad", 1)], [P("chartdown", 0.62, 0.30, 0.8), P("coin", 0.84, 0.36, 0.6)])
G("52 So within a few years India, Myanmar, Indonesia and many African countries won independence.", "oldtown",
  [C("P", 0.30, "happy", 1)], [P("flag", 0.66, 0.66, 1.2), P("family", 0.86, 0.66, 0.6)])

# ---- P14 (53-57): empires that stay ----
G("53 If WWII had not happened, what then?", "plain",
  [C("P", 0.40, "think", 1)], [P("globe", 0.64, 0.34, 0.8), P("hourglass", 0.84, 0.34, 0.6)])
G("54 Britain and France would keep their full military and money power through the 1940s and 1950s...", "hall",
  [C("P", 0.40, "point", 1)], [P("crown", 0.62, 0.34, 0.9), P("coin", 0.84, 0.36, 0.6)])
G("55 Independence movements would keep pushing, but...", "street",
  [C("P", 0.30, "wave", 1)], [P("crowd", 0.62, 0.66, 0.6), P("flag", 0.86, 0.66, 1.2)])
G("56 strong empires would not let go easily, and independence could come decades later...", "office",
  [C("P", 0.40, "sad", 1)], [P("crown", 0.62, 0.34, 0.8), P("hourglass", 0.84, 0.34, 0.7)])
G("57 Some countries could stay under colonial rule into the 1970s or 1980s.", "classroom",
  [C("P", 0.40, "point", 1)], [P("calendar", 0.62, 0.30, 0.9), P("crown", 0.84, 0.34, 0.6)])

# ---- P15 (58-60): Myanmar ----
G("58 Here we need to look closely at Myanmar's own history.", "oldtown",
  [C("P", 0.30, "stand", 1)], [P("pagoda", 0.62, 0.66, 0.9), P("book", 0.84, 0.42, 0.6)])
G("59 Before the war Myanmar already had the GCBA, the Thakins, student strikes and the oilfield strikes of the 1300 revolution...", "street",
  [C("P", 0.30, "point", 1)], [P("crowd", 0.62, 0.66, 0.6), P("flag", 0.86, 0.66, 1.2)])
G("60 The war brought the Thirty Comrades, bombing from Yangon to Mandalay, the Death Railway, the anti-fascist revolution, and independence on 4 January 1948.", "camp",
  [C("P", 0.30, "stand", 1)], [P("crowd", 0.66, 0.66, 0.6), P("campfire", 0.90, 0.66, 0.6)])

# ---- P16 (61-62): a different Myanmar ----
G("61 Without WWII, Myanmar's cities, palaces and heritage would escape the bombs, and tens of thousands would be spared...", "sunset",
  [C("P", 0.30, "happy", 1)], [P("pagoda", 0.62, 0.66, 0.9), P("house", 0.84, 0.66, 0.7)])
G("62 But British rule could last longer, so the year of independence, the politics and ethnic unity could all take another road.", "office",
  [C("P", 0.40, "think", 1)], [P("crown", 0.62, 0.34, 0.8), P("calendar", 0.84, 0.30, 0.6)])

# ---- P17 (63-66): the world order ----
G("63 No United Nations in 1945, and the 1948 human rights declaration would hardly come in the same form.", "hall",
  [C("P", 0.40, "point", 1)], [P("globe", 0.62, 0.36, 0.8), P("book", 0.84, 0.42, 0.6)])
G("64 And the Cold War between America and the Soviets would not happen as we know it...", "plain",
  [C("P", 0.40, "think", 1)], [P("flag", 0.62, 0.66, 1.2), P("rocket", 0.84, 0.66, 0.6)])
G("65 But no war alone would not make human ego and power struggles disappear...", "hall",
  [C("P", 0.40, "sad", 1)], [P("crown", 0.62, 0.34, 0.8), P("scales", 0.84, 0.40, 0.6)])
G("66 No one can promise that another great conflict would not break out in the 1950s.", "warzone",
  [C("P", 0.30, "think", 1)], [P("tank", 0.62, 0.66, 0.7), P("calendar", 0.84, 0.30, 0.6)])

# ---- P18 (67-70): humility ----
G("67 Imagining this teaches us humility about history.", "classroom",
  [C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("hourglass", 0.84, 0.34, 0.6)])
G("68 History isn't a maths problem that works out when you change one number...", "classroom",
  [C("P", 0.40, "point", 1)], [P("board", 0.66, 0.32, 0.9), P("cross", 0.86, 0.30, 0.6)])
G("69 Avoiding one tragic war can create new hard questions and challenges...", "plain",
  [C("P", 0.40, "think", 1)], [P("brain", 0.62, 0.30, 0.8), P("globe", 0.84, 0.36, 0.6)])
G("70 and human wisdom often learns the value of peace only after great suffering.", "sunset",
  [C("P", 0.30, "sad", 1)], [P("dove", 0.62, 0.28, 0.8), P("graves", 0.84, 0.66, 0.7)])

# ---- P19 (71-72): a warning bell ----
G("71 The terrible memory of WWII is still a moral warning bell for humanity.", "hall",
  [C("P", 0.40, "stand", 1)], [P("candles", 0.62, 0.46, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("72 History has painfully shown how racial hatred, dictatorship and lack of compassion become a hell if not stopped in time.", "warzone",
  [C("P", 0.30, "sad", 1)], [P("flame", 0.62, 0.66, 0.8), P("chain", 0.84, 0.36, 0.6)])

# ---- P20-21 (73-75): the two sides ----
G("73 Summing up both sides we have looked at...", "classroom",
  [C("P", 0.40, "point", 1)], [P("scales", 0.64, 0.40, 0.9), P("board", 0.86, 0.32, 0.6)])
G("74 On one side: seventy million lives, heritage kept, no atomic disaster, peaceful progress.", "farm",
  [C("P", 0.30, "happy", 1)], [P("family", 0.62, 0.66, 0.8), P("heart", 0.84, 0.30, 0.6)])
G("75 On the other: computers, radar, jets and medicine decades late, slower decolonisation, a different shape for world peace bodies.", "office",
  [C("P", 0.40, "think", 1)], [P("laptop", 0.62, 0.66, 0.8), P("radar", 0.84, 0.66, 0.7)])

# ---- P22 (76-80): both ----
G("76 So the answer is both.", "plain",
  [C("P", 0.40, "think", 1)], [P("scales", 0.64, 0.40, 0.9), P("heart", 0.84, 0.30, 0.6)])
G("77 This question is not at all saying war is good...", "warzone",
  [C("P", 0.30, "stand", 1)], [P("cross", 0.62, 0.30, 0.8), P("tank", 0.82, 0.66, 0.7)])
G("78 No heart longs for progress built on the bodies of seventy million people.", "farm",
  [C("P", 0.30, "sad", 1)], [P("graves", 0.62, 0.66, 0.9), P("heart", 0.84, 0.30, 0.6)])
G("79 What we should really learn from history is...", "classroom",
  [C("P", 0.40, "think", 1)], [P("book", 0.62, 0.42, 0.8), P("brain", 0.84, 0.30, 0.6)])
G("80 why, though we can build empathy, justice and science in peacetime, we only remember to change after disasters.", "oldtown",
  [C("P", 0.30, "point", 1)], [P("dove", 0.62, 0.28, 0.8), P("bulb", 0.84, 0.28, 0.6)])

# ---- P23 (81-83): back to the street ----
G("81 Well...", "sunset",
  [C("P", 0.30, "stand", 1)], [P("tree", 0.62, 0.66, 0.8), P("sun", 0.84, 0.20, 0.8)])
G("82 Now let's go back to the peaceful 1940s street in Mandalay and Yangon where you walked at the start.", "oldtown",
  [C("P", 0.24, "walk", 1, None, 0.44)], [P("pagoda", 0.80, 0.66, 0.8), M("passbike", 0.98, 0.04)])
G("83 Picture again that quiet world going on naturally, with no fire of war.", "sky",
  [C("P", 0.40, "think", 1)], [P("tree", 0.62, 0.66, 0.9), P("dove", 0.84, 0.28, 0.6)])

# ---- P24 (84-86): a question for you ----
G("84 Before we return to our real world, I want to leave you one question...", "room",
  [C("P", 0.40, "point", 1)], [P("bulb", 0.62, 0.28, 0.8), P("clock", 0.84, 0.30, 0.6)])
G("85 If WWII had never happened, what do you think Myanmar would look like today...", "oldtown",
  [C("P", 0.30, "think", 1)], [P("pagoda", 0.62, 0.66, 0.9), P("globe", 0.84, 0.30, 0.6)])
G("86 And what does that thought warn us to protect before peace is lost?", "sunset",
  [C("P", 0.30, "stand", 1)], [P("dove", 0.62, 0.28, 0.8), P("heart", 0.84, 0.30, 0.6)])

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
    2: [R(2, camera="pan-right"),
        B([C("P", 0.30, "sad", 1)], [P("family", 0.62, 0.66, 0.8), P("flame", 0.84, 0.66, 0.7)], "warzone", "push-in")],
    4: [R(4, camera="push-in"),
        B([C("P", 0.40, "point", 1)], [P("map", 0.64, 0.34, 0.9), P("chartdown", 0.86, 0.30, 0.6)], "classroom", "pan-left")],
    5: [R(5, camera="push-in"),
        B([C("P", 0.30, "think", 1)], [P("tank", 0.64, 0.66, 0.8), P("flame", 0.88, 0.66, 0.6)], "warzone", "pan-right")],
    9: [R(9, camera="push-in"),
        B([C("P", 0.30, "think", 1)], [P("tower", 0.62, 0.66, 0.9), P("phone", 0.84, 0.40, 0.6), M("passcar", 0.98, 0.04)], "street", "pan-left")],
    10: [R(10, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("crowd", 0.62, 0.66, 0.6), P("mic", 0.86, 0.40, 0.6)], "hall", "pan-right")],
    16: [R(16, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("flag", 0.62, 0.66, 1.2), P("tank", 0.84, 0.66, 0.7)], "warzone", "pan-left")],
    17: [R(17, camera="push-in"), R(18, camera="pan-right")],
    20: [R(20, camera="pan-right"),
         B([C("P", 0.40, "stretch", 1)], [P("family", 0.62, 0.66, 0.8), P("tree", 0.84, 0.66, 0.9)], "farm", "push-in")],
    25: [R(25, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.44)], [P("factory", 0.66, 0.66, 0.8), P("tower", 0.88, 0.66, 0.7), M("passcar", 0.98, 0.04)], "street", "pan-right")],
    27: [R(27, camera="push-in"), R(28, camera="pan-right"),
         B([C("P", 0.40, "stand", 1)], [P("parcel", 0.62, 0.66, 0.8), P("truck", 0.84, 0.66, 0.6)], "factory", "pull-out")],
    32: [R(32, camera="push-in"),
         B([C("P", 0.30, "point", 1)], [P("radar", 0.62, 0.66, 0.9), P("warplane", 0.84, 0.26, 0.6)], "warzone", "pan-left")],
    33: [R(33, camera="push-in"),
         B([C("P", 0.40, "hold", 1)], [P("vial", 0.62, 0.40, 0.9), P("pill", 0.84, 0.40, 0.6)], "hospital", "pan-right"),
         B([C("P", 0.30, "point", 1)], [P("rocket", 0.66, 0.66, 0.8), P("airplane", 0.86, 0.24, 0.6)], "sky", "pull-out")],
    35: [R(35, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("laptop", 0.62, 0.66, 0.8), P("router", 0.84, 0.40, 0.6)], "room", "pan-left")],
    36: [R(36, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("flame", 0.62, 0.66, 0.8), P("bomb", 0.84, 0.36, 0.6)], "warzone", "pan-right")],
    38: [R(38, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("laptop", 0.84, 0.66, 0.6)], "classroom", "pan-left")],
    40: [R(40, camera="pan-right"),
         B([C("P", 0.40, "think", 1)], [P("vial", 0.62, 0.40, 0.8), P("book", 0.84, 0.42, 0.6)], "hospital", "push-in")],
    47: [R(47, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("crown", 0.62, 0.34, 0.8), P("flag", 0.84, 0.66, 1.2)], "oldtown", "pan-right")],
    50: [R(50, camera="push-in"),
         B([C("P", 0.30, "stand", 1)], [P("tank", 0.62, 0.66, 0.8), P("flag", 0.86, 0.66, 1.2)], "warzone", "pan-left"),
         B([C("P", 0.30, "think", 1)], [P("crowd", 0.62, 0.66, 0.6), P("crown", 0.86, 0.30, 0.5)], "oldtown", "pull-out")],
    51: [R(51, camera="push-in"),
         B([C("P", 0.40, "think", 1)], [P("crown", 0.62, 0.34, 0.8), P("map", 0.84, 0.34, 0.6)], "hall", "pan-right")],
    53: [R(53, camera="push-in"), R(54, camera="pan-right")],
    56: [R(56, camera="push-in"),
         B([C("P", 0.30, "stand", 1)], [P("chain", 0.62, 0.36, 0.8), P("flag", 0.84, 0.66, 1.2)], "oldtown", "pan-left")],
    59: [R(59, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("board", 0.82, 0.32, 0.7)], "classroom", "pan-right")],
    60: [R(60, camera="push-in"),
         B([C("P", 0.30, "sad", 1)], [P("warplane", 0.62, 0.26, 0.8), P("flame", 0.84, 0.66, 0.7)], "warzone", "pan-left"),
         B([C("P", 0.30, "sad", 1)], [P("train", 0.66, 0.66, 0.8), P("graves", 0.88, 0.66, 0.6)], "farm", "pan-right"),
         B([C("P", 0.30, "happy", 1)], [P("flag", 0.62, 0.66, 1.2), P("calendar", 0.84, 0.30, 0.6)], "oldtown", "pull-out")],
    61: [R(61, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.44)], [P("family", 0.66, 0.66, 0.7), P("shop", 0.88, 0.66, 0.6), M("passcar", 0.98, 0.04)], "street", "pan-left")],
    62: [R(62, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("map", 0.62, 0.34, 0.8), P("flag", 0.84, 0.66, 1.2)], "hall", "pan-right"),
         B([C("P", 0.30, "stand", 1)], [P("crowd", 0.62, 0.66, 0.6), P("scales", 0.86, 0.40, 0.6)], "oldtown", "pull-out")],
    63: [R(63, camera="push-in"),
         B([C("P", 0.40, "read", 1)], [P("book", 0.60, 0.46, 0.8), P("scales", 0.84, 0.40, 0.6)], "classroom", "pan-left")],
    72: [R(72, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("crowd", 0.62, 0.66, 0.6), P("mic", 0.86, 0.40, 0.6)], "hall", "pan-right")],
    74: [R(74, camera="push-in"),
         B([C("P", 0.30, "walk", 1, None, 0.44)], [P("pagoda", 0.66, 0.66, 0.8), P("house", 0.88, 0.66, 0.6)], "oldtown", "pan-left"),
         B([C("P", 0.40, "stretch", 1)], [P("dove", 0.62, 0.28, 0.8), P("sun", 0.84, 0.20, 0.7)], "sky", "pull-out")],
    75: [R(75, camera="push-in"),
         B([C("P", 0.40, "point", 1)], [P("airplane", 0.66, 0.26, 0.9), P("rocket", 0.86, 0.66, 0.6)], "sky", "pan-right"),
         B([C("P", 0.40, "sad", 1)], [P("map", 0.62, 0.34, 0.8), P("crown", 0.84, 0.34, 0.6)], "classroom", "pan-left"),
         B([C("P", 0.40, "point", 1)], [P("globe", 0.62, 0.36, 0.8), P("dove", 0.84, 0.28, 0.6)], "hall", "pull-out")],
    76: [R(76, camera="push-in"), R(77, camera="pan-right")],
    79: [R(79, camera="push-in"), R(80, camera="pan-right"),
         B([C("P", 0.40, "hold", 1)], [P("vial", 0.62, 0.40, 0.8), P("heart", 0.84, 0.30, 0.6)], "hospital", "pull-out")],
    81: [R(81, camera="push-in"), R(82, camera="pan-right"),
         B([C("P", 0.30, "wave", 1)], [P("cart", 0.62, 0.66, 0.6), P("bird", 0.84, 0.26, 0.6)], "oldtown", "pull-out")],
    85: [R(85, camera="push-in"),
         B([C("P", 0.30, "happy", 1)], [P("tower", 0.62, 0.66, 0.9), P("pagoda", 0.84, 0.66, 0.6)], "street", "pan-left")],
}


GROUNDED_KINDS = {"bed", "cage", "chair", "sofa", "family", "dome", "coral", "seaweed", "laptop", "suitcase", "robot", "factory", "rocket", "rover", "spacesuit", "oxygen", "plant", "tree", "flag", "wall", "suitcase", "briefcase", "parcel", "tower", "shop", "crowd", "snowpile", "flame", "mirror", "plastic", "campfire", "tent", "chest", "torch", "solar", "cans", "chimp", "house", "factory", "car", "tv", "pagoda", "candles", "bookshelf", "cart", "bag", "tiger", "radar", "graves", "tank", "siren", "cipher"}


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
    with open("examples/tab08/shots.json", "w", encoding="utf-8") as f:
        json.dump(SHOTS, f, ensure_ascii=False, indent=1)
    print(f"wrote {len(SHOTS)} shots to examples/tab08/shots.json")
