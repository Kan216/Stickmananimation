#!/usr/bin/env python3
"""Narration script -> shot plan (shots.json): new scene assets for every sentence, taken from its own words.

Why this exists: script_to_mp4.py used to write a default plan with no props and cycling settings, so the
picture had nothing to do with the narration. This generator reads each sentence and writes:
  - a setting (bg) from the place words in the sentence (room, street, sky, night, sunset),
  - up to two props, each with a cue: the exact Burmese word that makes it pop in when it is spoken,
  - a label that quotes one of those cue words (every third matched sentence),
  - a cast and pose from the sentence's mood and action (question, negation, motion, pointing, ...),
  - a second character for sentences about "they" / "people",
  - a camera move that never repeats more than twice in a row.
It also checks the plan against the other episodes in examples/*/shots.json, so no scene is a copy of an
earlier one: a clashing setting and prop set is moved to another setting.

A generated plan is a starting point. Read the plan_report.txt it writes, and fix any sentence whose
picture does not match its meaning by editing that entry in shots.json (the builder reads shots.json).

Usage (from the repo root):
  python3 examples/pipeline/plan_shots.py examples/<name>/script-my.txt --out examples/<name>/shots.json
Also used by script_to_mp4.py when an episode has no shots.json yet.
"""
import argparse, glob, json, re, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPLIT = r'(?<=[။?!])\s+|(?<=\.\.\.)\s+'
CAMS = ["push-in", "static", "pan-right", "pull-out", "pan-left"]
# settings the renderer draws as scenery (Background.tsx); other names would only show a flat colour
DRAWN_BGS = ["room", "street", "sky", "sunset", "night"]

# Burmese word -> prop kind. Ordered: the first word found in a sentence is preferred. Words are chosen so
# that they are not common particles (e.g. "ကြောင်း" contains "ကြောင်", so cat is left out).
PROP_WORDS = [
    ("ဆိုင်ပိတ်", "shutter"), ("ဆေးရုံ", "hospital"), ("ဆရာဝန်", "cross"), ("ဆေး", "cross"),
    ("အိမ်", "house"), ("ကား", "car"), ("ဖုန်း", "phone"), ("ကွန်ပျူတာ", "laptop"),
    ("ရုပ်သံ", "tv"), ("တီဗီ", "tv"), ("စာအုပ်", "book"), ("ကျောင်း", "book"),
    ("သစ်ပင်", "tree"), ("အပင်", "plant"), ("ပန်း", "plant"), ("စားပွဲ", "table"),
    ("ကုလားထိုင်", "chair"), ("အိပ်ရာ", "bed"), ("နာရီ", "clock"), ("ပိုက်ဆံ", "coin"),
    ("ငွေ", "coin"), ("ချစ်", "heart"), ("နှလုံး", "heart"), ("မီး", "flame"),
    ("ကမ္ဘာ", "globe"), ("နေရောင်", "sun"), ("လရောင်", "moon"), ("မြေပုံ", "map"),
    ("ဈေး", "stall"), ("အိတ်", "bag"), ("သင်္ဘော", "ship"), ("လေယာဉ်", "airplane"),
    ("မိသားစု", "family"), ("မိဘ", "family"), ("ရုံး", "desk"), ("နှင်း", "snowpile"),
    ("ခွေး", "dog"), ("ငှက်", "bird"), ("နွား", "cow"), ("ဝက်", "pig"),
    ("ကြက်", "chicken"), ("မြင်း", "horse"), ("ပျား", "bee"),
    ("ဆိတ်", "goat"), ("အသံ", "waves"), 
]

# Burmese place words -> setting. Checked in order; the first match wins.
BG_WORDS = [
    ("ညနေ", "sunset"), ("ဆည်းဆာ", "sunset"), ("နေဝင်", "sunset"),
    ("ညဘက်", "night"), ("ညအချိန်", "night"), ("ကြယ်", "night"), ("လရောင်", "night"),
    ("သစ်ပင်", "sky"), ("ဥယျာဉ်", "sky"), ("မြစ်", "sky"), ("ပင်လယ်", "sky"), ("တောင်", "sky"),
    ("ကောင်းကင်", "sky"), ("မြက်", "sky"), ("ပန်း", "sky"),
    ("ဈေး", "street"), ("လမ်း", "street"), ("ကား", "street"), ("မြို့", "street"), ("ဆိုင်", "street"),
    ("အိမ်", "room"), ("အခန်း", "room"), ("ဧည့်ခန်း", "room"), ("စားပွဲ", "room"), ("အိပ်ရာ", "room"),
    ("ရုံး", "room"), ("ကျောင်း", "room"),
]

# Words that set the pose. First match wins; the default alternates stand and think.
POSE_WORDS = [
    ("sad", ["ဝမ်းနည်", "ငို", "နာကျင်", "ပျောက်", "ပြဿနာ", "ကြေကွဲ"]),
    ("happy", ["ပျော်", "ရွှင်", "ကျေနပ်", "ဝမ်းသာ", "အောင်မြင်"]),
    ("walk", ["သွား", "လျှောက်", "ပြန်", "ထွက်", "ရောက်"]),
    ("point", ["ကြည့်", "ညွှန်", "တွေ့", "မြင်"]),
    ("sit", ["နားနေ", "ထိုင်", "စောင့်"]),
]
PEOPLE_WORDS = ["သူတို့", "လူတွေ", "ပြည်သူ", "အတူ", "မိတ်ဆွေ", "ကျွန်တော်တို့", "ကျွန်ုပ်တို့"]
GROUNDED_FALLBACK_Y, AIR_Y = 0.66, 0.3


def load_kinds():
    """Prop kinds and which of them stand on the floor, read from the renderer (same source as the lint)."""
    src = (ROOT / "src/remotion/shapes/Props.tsx").read_text(encoding="utf-8")
    kinds = set(re.findall(r'^  ([a-z]+): \(', src, re.M)) | {"waves"}
    block = src[src.index("export const GROUNDED"):]
    grounded = set(re.findall(r'([a-z]+): \d+', block[:block.index("};")]))
    return kinds, grounded


def sentences(text):
    """Same split as align_sentences.py: paragraphs by blank lines, sentences after ။ ? ! and '...'."""
    out = []
    paras = [p.strip() for p in re.split(r"\n\s*\n", text) if p.strip()]
    for pi, p in enumerate(paras):
        for s in [x.strip() for x in re.split(SPLIT, p) if x.strip()]:
            out.append((pi, s))
    return out


def has(word, sent):
    """A word counts only at its start: not inside a longer word ("ကား" is not in "စကား")."""
    return re.search(r"(?<![\u1000-\u109F])" + re.escape(word), sent) is not None


def find_first(sent, table):
    for word, value in table:
        if has(word, sent):
            return word, value
    return None, None


def pose_for(sent):
    if sent.rstrip().endswith("?") or "..." in sent or sent.endswith("…"):
        return "think"
    for pose, words in POSE_WORDS:
        if any(has(w, sent) for w in words):
            return pose
    return None


# Particles and function words: never a word card on their own.
STOP_CHUNKS = {"ခင်ဗျား", "ကျွန်တော်", "ကျွန်တော်တို့", "ကျွန်ုပ်တို့", "ဒါပေမယ့်", "ဒါမှမဟုတ်", "ဒါကြောင့်",
               "ဒီတော့", "အဲဒီ", "ဒီ", "ဒါ", "ဟာ", "ဖြစ်", "ပါ", "တယ်", "မယ်", "သည်", "ကို", "က", "မှာ", "နဲ့",
               "တော့", "ပြီး", "ရဲ့", "ထဲ", "တဲ့", "သူ", "သူတို့", "ဘာ", "ဘယ်", "ပြီ", "ရှိ", "မှ", "ဖို့", "ဖြစ်တယ်",
               "ပေမယ့်", "လို့", "လည်း", "တစ်", "ဘယ်လို", "ဘာကြောင့်"}
CHUNK_PUNCT = " \t။၊,.?!…\"'()[]"


def pick_card(sent, avoid=()):
    """The longest phrase of the sentence that is not a particle: a word card quoting the narration."""
    best, best_len = None, 0
    for raw in re.split(r"[\s။၊,?!…]+|\.{2,}", sent):
        chunk = raw.strip(CHUNK_PUNCT)
        if not (3 <= len(chunk) <= 14) or chunk in STOP_CHUNKS or chunk in avoid:
            continue
        if chunk.startswith(("ဒါ", "ဒီ", "အဲဒီ")) and len(chunk) < 6:
            continue
        if len(chunk) > best_len and chunk in sent:
            best, best_len = chunk, len(chunk)
    return best


def generate(text, episode_dir_names=None, kinds=None, grounded=None):
    kinds, grounded = (kinds, grounded) if kinds else load_kinds()
    sents = sentences(text)
    other = load_other_plans(exclude=episode_dir_names)
    shots = []
    recent_props, recent_bg, recent_pose, recent_cards = [], [], [], []
    filler_i = 0
    FILLERS = ["lamp", "plant", "book", "chair", "table", "bulb", "bag", "tree"]
    for i, (para, sent) in enumerate(sents):
        # --- setting
        word_bg, bg = find_first(sent, BG_WORDS)
        if bg is None:
            bg = DRAWN_BGS[(para + i) % len(DRAWN_BGS)]  # no place word: rotate through the drawn settings
        # never three settings in a row, and no copy of another episode's setting + prop set
        if len(recent_bg) >= 2 and recent_bg[-1] == recent_bg[-2] == bg:
            bg = next(b for b in DRAWN_BGS if b != bg)

        # --- props: up to two, each cued to its own word, never a kind used in the last six shots
        props, used_words = [], []
        for word, kind in PROP_WORDS:
            if len(props) == 2:
                break
            if has(word, sent) and kind in kinds and kind not in recent_props[-6:] and word not in used_words:
                props.append((word, kind))
                used_words.append(word)
        empty_run = 0
        for prev in reversed(shots[-2:]):
            if prev["props"]:
                break
            empty_run += 1
        if not props and empty_run == 2:  # two bare scenes in a row: a neutral object, rotated
            for _ in range(len(FILLERS)):
                kind = FILLERS[filler_i % len(FILLERS)]
                filler_i += 1
                if kind not in recent_props[-4:]:
                    props.append((None, kind))
                    break

        # --- placement: props on the right, a second prop on the left; airborne ones high
        prop_entries = []
        for k, (word, kind) in enumerate(props):
            x = 0.72 if k == 0 else 0.22
            y = GROUNDED_FALLBACK_Y if kind in grounded else AIR_Y
            entry = {"kind": kind, "x": x, "y": y, "scale": 1.0}
            if word is not None:
                entry["cue"] = word
            prop_entries.append(entry)
            recent_props.append(kind)
        # every scene gets a word card: the most telling phrase of its own sentence, shown when it is spoken
        card = pick_card(sent, avoid=set(recent_cards[-8:]) | set(w for w, _ in props))
        if card:
            prop_entries.append({"kind": "label", "x": 0.5, "y": 0.2, "scale": 1, "text": card, "cue": card})
            recent_cards.append(card)
        else:
            recent_cards.append(None)

        # --- cast and pose
        cast = [{"who": "P", "x": 0.42, "pose": None, "facing": 1}]
        if any(has(w, sent) for w in PEOPLE_WORDS):
            cast.append({"who": "F", "x": 0.64, "pose": None, "facing": -1})
        pose = pose_for(sent) or ("think" if i % 2 else "stand")
        if recent_pose and recent_pose[-1] == pose:
            pose = "stand" if pose != "stand" else "think"
        recent_pose.append(pose)
        for c in cast:
            c["pose"] = pose if c["who"] == "P" else ("stand" if pose in ("sad", "think") else "point")
        recent_bg.append(bg)

        shot = {"meaning": f"{i} {sent}", "bg": bg, "characters": cast, "props": prop_entries,
                "flash": False}
        # a setting plus prop set that another episode already uses is a copy: move the setting
        objects = tuple(sorted(p["kind"] for p in prop_entries if p["kind"] != "label"))  # word cards are not objects
        sig = (bg, objects)
        if objects and sig in other:
            alt = next((b for b in DRAWN_BGS if b != bg and (b, sig[1]) not in other), None)
            if alt:
                shot["bg"] = alt
                recent_bg[-1] = alt
        shots.append(shot)

    # cameras: cycle, and never the same move three times in a row
    for i, s in enumerate(shots):
        cam = CAMS[i % len(CAMS)]
        if i >= 2 and shots[i - 1]["camera"] == shots[i - 2]["camera"] == cam:
            cam = next(c for c in CAMS if c != cam)
        s["camera"] = cam
    # no more than two settings in a row (the builder counts the same way)
    for i in range(2, len(shots)):
        if shots[i]["bg"] == shots[i - 1]["bg"] == shots[i - 2]["bg"]:
            shots[i]["bg"] = next(b for b in DRAWN_BGS if b not in (shots[i]["bg"], shots[i - 1]["bg"]))
    return shots


def load_other_plans(exclude=None):
    """(bg, prop kinds) signatures of the other episodes' shots, to keep every scene new."""
    sigs = set()
    for path in glob.glob(str(ROOT / "examples" / "*" / "shots.json")):
        name = Path(path).parent.name
        if exclude and name in exclude:
            continue
        try:
            for s in json.loads(Path(path).read_text(encoding="utf-8")):
                sigs.add((s.get("bg"), tuple(sorted(p.get("kind") for p in s.get("props", []) if p.get("kind") != "label"))))
        except (ValueError, TypeError, AttributeError):
            continue
    return sigs


def report(shots, path):
    bgs = Counter(s["bg"] for s in shots)
    kinds = Counter(p["kind"] for s in shots for p in s["props"])
    unmatched = [s["meaning"] for s in shots if not any("cue" in p for p in s["props"])]
    lines = [f"sentences: {len(shots)}", f"settings: {dict(bgs)}", f"props: {dict(kinds)}",
             f"sentences with no cued prop: {len(unmatched)} (the picture uses a neutral object or none)"]
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", type=Path)
    ap.add_argument("--out", type=Path, help="shots.json to write (default: next to the script)")
    args = ap.parse_args()
    script = args.script.resolve()
    out = (args.out or script.parent / "shots.json").resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    shots = generate(script.read_text(encoding="utf-8"), episode_dir_names={script.parent.name})
    out.write_text(json.dumps(shots, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(shots)} shots to {out}")
    print(report(shots, out.parent / "plan_report.txt"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
