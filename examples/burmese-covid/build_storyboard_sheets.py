#!/usr/bin/env python3
"""Contact sheets for the storyboard review: one card per scene with its still, timing,
the shot (setting, prop, pose, camera), the English meaning and the Burmese narration.

Inputs:  out/storyboard/scene-XXX.png (from storyboard_stills.mjs), active-storyboard.json, shots.json
Outputs: out/storyboard/sheet-1.png ... sheet-5.png (9 scenes per sheet)
Run from the repo root: python3 examples/burmese-covid/build_storyboard_sheets.py
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path.cwd()
OUT = ROOT / "out/storyboard"
SB = json.loads((ROOT / "src/remotion/active-storyboard.json").read_text(encoding="utf-8"))
SHOTS = json.loads((ROOT / "examples/burmese-covid/shots.json").read_text(encoding="utf-8"))

FONT_EN = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_MY = "/usr/share/fonts/truetype/noto/NotoSansMyanmar-Regular.ttf"
FONT_MY_BOLD = "/usr/share/fonts/truetype/noto/NotoSansMyanmar-Bold.ttf"
RAQM = getattr(ImageFont.Layout, "RAQM", ImageFont.Layout.BASIC)

def font(path, size, layout=None):
    return ImageFont.truetype(path, size, layout_engine=layout if layout is not None else RAQM)

F_LABEL = font(FONT_EN, 22)
F_EN = font(FONT_EN, 20)
F_MY = font(FONT_MY, 20)
F_MY_B = font(FONT_MY_BOLD, 22)
F_HEAD = font(FONT_EN, 30)

THUMB_W, THUMB_H = 640, 360
COLS, ROWS = 3, 3
PAD, GAP = 30, 24
CARD_H = THUMB_H + 168

def wrap(draw, text, fnt, width, max_lines):
    """Greedy wrap that also works for Burmese, which has few spaces: it breaks at spaces when it
    can and falls back to breaking inside a run of characters."""
    words = text.split(" ")
    lines, cur = [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if draw.textlength(trial, font=fnt) <= width:
            cur = trial
            continue
        if cur:
            lines.append(cur)
        # a single word longer than the line: break it by characters
        chunk = ""
        for ch in w:
            if draw.textlength(chunk + ch, font=fnt) <= width:
                chunk += ch
            else:
                lines.append(chunk)
                chunk = ch
        cur = chunk
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = lines[-1].rstrip() + "…"
    return lines


def is_latin(word):
    return any(c.isascii() and c.isalpha() for c in word)

def draw_mixed(draw, x, y, text, width, max_lines, line_h):
    """Draw Burmese and English words with the font for each script (the Burmese font has no
    Latin glyphs, so English words would otherwise show as empty boxes)."""
    space = draw.textlength(" ", font=F_MY)
    words = [w for w in text.split(" ") if w]
    lines, cur, cur_w = [], [], 0.0
    for w in words:
        f = F_EN if is_latin(w) else F_MY
        ww = draw.textlength(w, font=f)
        if cur and cur_w + space + ww > width:
            lines.append(cur); cur, cur_w = [], 0.0
        cur.append((w, f, ww))
        cur_w += (space if len(cur) > 1 else 0) + ww
    if cur:
        lines.append(cur)
    lines = lines[:max_lines]
    for li, line in enumerate(lines):
        cx = x
        for wi, (w, f, ww) in enumerate(line):
            draw.text((cx, y + li * line_h), w, font=f, fill=(10, 10, 10))
            cx += ww + space
    return y + len(lines) * line_h

def card(draw, sheet, idx, x, y):
    sc = SB["scenes"][idx]
    shot = SHOTS[idx]
    still = OUT / f"scene-{idx + 1:03d}.png"
    img = Image.open(still).convert("RGB").resize((THUMB_W, THUMB_H), Image.LANCZOS)
    sheet.paste(img, (x, y))
    draw.rectangle([x, y, x + THUMB_W - 1, y + THUMB_H - 1], outline=(60, 60, 60), width=2)
    ty = y + THUMB_H + 10
    length = sc["end"] - sc["start"]
    kinds = "+".join(p["kind"] for p in sc["props"]) or "no props"
    label = f"S{idx + 1:02d}  {sc['start']:.1f}s   {sc['background']} · {kinds} · {shot['camera']}"
    draw.text((x, ty), label, font=F_LABEL, fill=(20, 20, 20))
    ty += 30
    for line in wrap(draw, "Meaning: " + shot["meaning"], F_EN, THUMB_W, 2):
        draw.text((x, ty), line, font=F_EN, fill=(60, 60, 60))
        ty += 26
    ty += 4
    draw_mixed(draw, x, ty, sc["narration"], THUMB_W, 2, 30)

def main():
    total = len(SB["scenes"])
    per_sheet = COLS * ROWS
    sheets = (total + per_sheet - 1) // per_sheet
    W = PAD * 2 + COLS * THUMB_W + (COLS - 1) * GAP
    for s in range(sheets):
        first = s * per_sheet
        last = min(total, first + per_sheet)
        rows = (last - first + COLS - 1) // COLS
        H = 90 + rows * CARD_H + (rows - 1) * GAP + PAD
        sheet = Image.new("RGB", (W, H), (248, 246, 240))
        draw = ImageDraw.Draw(sheet)
        draw.text((PAD, 24), f"Storyboard {s + 1}/{sheets} · scenes {first + 1}–{last} of {total} · {SB['durationSec']}s video", font=F_HEAD, fill=(20, 20, 20))
        for k, idx in enumerate(range(first, last)):
            r, c = divmod(k, COLS)
            x = PAD + c * (THUMB_W + GAP)
            y = 90 + r * (CARD_H + GAP)
            card(draw, sheet, idx, x, y)
        out = OUT / f"sheet-{s + 1}.png"
        sheet.save(out)
        print(out)

if __name__ == "__main__":
    main()
