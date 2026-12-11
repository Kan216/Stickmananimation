---
name: character-rig
description: Rules for drawing and animating the flat stick-figure characters in src/remotion/components/StickFigure.tsx (joints, poses, ground contact, expressions, longyi). Use when changing character art, poses or motion.
---

# Character rig rules (StickFigure)

Research basis (sources consulted):
- SVG character rigging with nested groups, walk-cycle timing, opposite-phase legs, knee bend on swing: https://jvinhit.github.io/blog/svg-23-character-rigging/
- Flat characters built from one or two basic shapes: https://design.duolingo.com/illustration/characters
- Expressions: mouths read from the camera, brows carry emotion: https://studio.blender.org/blog/sprite-fright-the-illusion-of-simplicity
- Cute-character proportions (big head, small body): https://design.tutsplus.com/articles/the-elements-of-cute-character-design--vector-3533
- Head-height proportions: https://fiveable.me/2d-animation/unit-13/anatomy-proportion-character-design/study-guide/HvJwwzU8izqaoERJ
- Flat character design workflow: https://www.linearity.io/blog/how-to-draw-a-flat-design-character

## Geometry
- Every segment angle is absolute, in degrees: 0 = straight down, 90 = forward (horizontal), 180 = straight up. Negative = backward.
- Two-segment limbs (thigh + shin, upper arm + forearm). Knees bend backward, elbows forward.
- Shin 0 with thigh 90 = seated on a chair edge. Never use shin 180 for a sitting pose: it points up.
- The hip is solved so the lowest foot touches the ground line. Do not hard-code the hip height.

## Walk
- Legs in opposite phase. The swinging-forward leg bends its knee: `shin = thigh - max(0, thigh) * 0.9`.
- Arms counter-swing to the legs, with a bent elbow.

## Weight and contact (research round 2)
- Contact pose is the key frame: both feet on the floor. Hold it one frame so the foot does not slide.
  Source: https://www.pluralsight.com/blog/tutorials/12-steps-walk-cycle-animation
- On each step the hips dip toward the planted foot and rotate slightly to follow it; the centre of
  gravity moves in an S-curve. Source: https://animost.com/tutorials/tips-for-animating-walk-cycles/
- Bounce height is an emotion lever: smaller for sad, normal for neutral, larger for happy.
- Only the upper body bobs; the lowest foot stays on the ground line. See `motion-physics` for the full rules.

## Look
- Flat, outline-free shapes. Tapered limbs with round joints.
- Sleeves are a darker shade of the shirt so arms read against the torso.
- Plaid longyi: to the ankles standing, to the thighs seated.
- Head is a black disc with white eyes. Brows carry expression; mouth is a short white stroke.
- Expression per pose: smile (walk, point, wave), happy (raised arms), sad (brows slanted up in the middle, downturned mouth), think (one brow raised), neutral (stand, sit).

## Checks before commit
1. `npx tsc --noEmit`.
2. Pose test: temporarily write a single-scene storyboard with one character per pose into `src/remotion/active-storyboard.json`, run `npx remotion still src/remotion/index.ts Explainer out/poses.png --frame=100 --browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, and view the PNG.
3. Restore `active-storyboard.json` from `public/projects/sample/storyboard.json` before committing.
