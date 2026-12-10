---
name: thumbnail-design
description: Rules and workflow for YouTube thumbnails of the Burmese explainer videos (1280x720, PIL + Burmese shaping). Use when designing, reviewing or rebuilding a thumbnail, choosing its text, arrows, colours or layout.
---

# Thumbnail design rules

Research notes and sources: `docs/thumbnail-research.md`. Build recipe: `examples/burmese-covid/build_thumbnail.py`.

## Hard specs
- 1280x720, 16:9, under 2 MB as PNG/JPG.
- Keep text and faces out of the bottom-right corner (duration badge).
- Keep the important content inside the centre ~1100x620 (edges can be cropped on mobile).
- Check the final image at phone size (about 320 px wide) and in greyscale.

## Hierarchy (one focal point)
1. Subject: one character, large, facing the viewer or the text.
2. Hook text: 2-4 Burmese words, heavy weight, black outline and drop shadow.
3. Concept icon (optional): one simple symbol, e.g. a virus crossed out for "if COVID had not happened".
- Use at most one arrow or circle. Arrows must start at the text and end on the subject, never float.
- Avoid pure red as the main accent: it can look like YouTube's progress bar or the subscribe button.

## Colour
- Yellow or white text with a black outline on a dark or saturated background.
- Put a warm glow behind the subject to separate it from the background.
- Contrast ratio at least 4.5:1 between text and background (7:1 is safer).

## Burmese text (critical)
- Draw Burmese with PIL + Raqm (`ImageFont.Layout.RAQM`). ffmpeg `drawtext` breaks the medial marks (ြ, ျ, ့, ို), so the text looks wrong.
- Check `PIL.features.check('raqm')` returns True before building.
- Use the script's exact wording (`examples/burmese-covid/script-my.txt`). Do not invent headline phrases.
- Stroke width about 12-18 px at 120-140 pt for 1280x720.

## Workflow
1. Read the script and choose the single hook line (2-4 words) from it.
2. Grab a clean frame or render a close-up of the character (Remotion still, `--frame=N`).
3. Build the background, glow, subject panel (edges feathered with a radial mask), icon and text with PIL.
4. View the PNG at full size and at phone size. Fix overlap between text and subject.
5. Save to `out/thumbnail-*.png` and send. Do not commit generated images.

## Anti-patterns seen in this project
- Square photo panel with hard edges: feather it into the background.
- Arrow floating above the head, pointing at nothing: remove or anchor it.
- Subtitle card or other scene UI leaking into the crop: crop above it.
- ffmpeg `drawtext` for Burmese: broken glyphs.
- Banner text that repeats the title: cut it.
