---
name: flat-explainer-art
description: Art direction for the flat-vector explainer look (backgrounds, sets, props, character colour, light, depth and composition) so the video reads as a designed piece instead of primitive shapes. Use when designing or changing any visual in src/remotion, including backgrounds, props and characters.
---

# Flat explainer art direction

Goal: clean, layered flat vector art that feels designed. Not a child's drawing made of
circles on a line. Each scene has a light source, a depth order, a limited palette and a
clear focal point.

## Research basis
- Flat characters can skip modelling. Depth comes from colour and value, not outlines: darker
  shades for far limbs and parts further from the viewer. Gradient fills are an optional
  upgrade. Source: https://www.linearity.io/blog/how-to-draw-a-flat-design-character and
  https://www.linearity.io/academy/tutorials/illustration/how-to-draw-flat-characters.md
- One light direction for the whole scene. With one sun, shade everything in one direction.
  Source: https://kenney.nl/knowledge-base/learning/improving-2d-vector-art
- Rim light separates characters from the background. Source:
  https://studio.blender.org/blog/wing-it-from-concept-to-render/
- Fixing the light position before painting keeps shadows consistent. Source:
  https://www.skillshare.com/en/classes/how-to-shade-a-character/1253505075
- Fake light and shadow is often clearer than physically correct shadows, which can hide a
  character. Source: https://tips.clip-studio.com/en-us/articles/941
- Kurzgesagt-style explainers use flat vector with rich, bold colour and minimal detail, and the
  narration sets the timing. Sources: https://artsatmichigan.umich.edu/ink/2019/09/27/simple-bright-beautiful-the-work-of-kurzgesagt
  and https://kurzgesagt.org/youtube/

## Gaps (to research next)
- No source gave exact explainer rules for shadow opacity, palette size, or camera standards.
  Treat the numbers below as starting values to test on stills, not as sourced facts.

## Rules

### Light and shadow
- One light direction per scene, from the sun or lamp. Upper-left by default.
- Cast shadows: one soft shape per object, on the side away from the light, at 20 to 30 percent
  darker than the base colour. No second shadow source.
- Rim light: a thin lighter edge on the side facing the light, on characters only.

### Depth
- Three planes minimum: far background (lighter, lower contrast, less detail), mid ground
  (sets and props), foreground (the character and key props, highest contrast).
- Atmospheric perspective: far layers shift toward the sky colour.
- Parallax: far layers move less in camera moves than near layers.

### Palette
- Per scene: 1 base colour, 1 accent, 1 neutral, plus a darker and a lighter shade of the base.
  Keep at most 5 hues in a scene.
- Character: black head, cream shirt, plaid green longyi, brown bag. The character colours do
  not change per scene, so the figure always reads.

### Shape language
- Use layered shapes, not single primitives: a building has windows, a roof edge, a shadow
  band and a base. A tree has a trunk, two crowns and a highlight.
- Corners: round for people and plants, sharp for buildings. Do not mix them on one object.
- Line weight: none. Edges come from colour contrast only.

### Composition
- Rule of thirds: put the character's head near a third line.
- Keep the floor line at 74 to 80 percent of the frame height. Keep the sky for 40 percent of
  the frame where props and text go.
- Never put a key prop in the bottom 10 percent, where the caption card sits.

### Props
- Each prop has a base shape, a highlight and a shadow. Scale props to the character:
  a chair is about half the figure's head-to-hip height, a car about the figure's height at the
  roof.
- Airborne props (sun, moon, hearts) sit high in the sky with a soft glow, not on the floor.

## Checks before commit
1. Still of each background at the middle frame: one light direction, three planes, no
   outlines.
2. Character reads against every background (rim light, colour contrast).
3. No prop is in the caption zone. No airborne prop is at floor height.
