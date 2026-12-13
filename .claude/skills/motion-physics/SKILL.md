---
name: motion-physics
description: Rules that make the explainer's objects and characters feel heavy and grounded instead of floating - gravity, ground contact, weight shift, squash and stretch, anticipation, follow-through and easing. Use when changing how props, characters or camera move in src/remotion.
---

# Motion physics rules

Goal: every object has weight, sits on a surface or in the air on purpose, and moves with
anticipation and settle. Floating and weightless motion comes from missing contact, missing
settle and linear or symmetric easing.

## Research basis
- Animation walk contact and weight: the contact pose is the most important frame, the only one
  with both feet on the floor. Hold the planted foot one extra frame so it does not slide.
  Source: https://www.pluralsight.com/blog/tutorials/12-steps-walk-cycle-animation
- Hips dip onto the contact foot to take weight and rotate slightly toward it; the centre of
  gravity travels in a gentle S-curve between feet; torso moves vertically. Source:
  https://animost.com/tutorials/tips-for-animating-walk-cycles/ and
  https://soma.sbcc.edu/users/Ajarabo/Animation/walking.htm
- Bounce is an emotional lever: a smaller up-down height reads as sad or tired; exaggerate it
  only for stylised motion. Same sources.
- Twelve principles (Thomas and Johnston, The Illusion of Life), via secondary guides:
  squash and stretch (volume stays constant), anticipation, follow-through and overlapping
  action, secondary action. Sources: https://www.creativebloq.com/advice/understand-the-12-principles-of-animation
  and https://people.wku.edu/joon.sung/edu/anim/3d/theory/principles.html
- Easing: ease-out suits responsive UI; ease-in and ease-in-out feel sluggish unless short; a
  spring gives overshoot and settle, and lower damping gives more bounce. Sources:
  https://web.dev/articles/the-basics-of-easing and https://m1.material.io:443/motion/duration-easing.html

## Rules

### 1. Ground contact (floor props and characters)
- Every grounded object has a base offset (`GROUNDED` in `shapes/Props.tsx`). Its base sits on
  the scene's ground line, which is `height * 0.74` in rooms and `height * 0.8` elsewhere.
- Every grounded object casts a contact shadow at the ground line.
- Characters: the lowest foot is on the ground line every frame. Only the upper body bobs.
- Airborne objects (sun, moon, heart, coin) never use the ground line. Keep them in the sky,
  roughly y 0.22 to 0.34 of the frame height.

### 2. Gravity arrival (props)
- Falling props accelerate under gravity (quadratic), hit the floor, squash for a few frames
  and settle with one damped bounce. A prop must not hover before it lands.
- Keep the bounce small: 4 to 8 percent of prop height. A large bounce reads as rubber.

### 3. Weight shift (characters)
- On each step, the hips dip toward the planted foot by a few pixels and the torso leans a
  couple of degrees toward it.
- Use an S-curve for the centre-of-gravity path, not a straight line.
- Hold the contact pose for one frame so the foot does not slide.

### 4. Squash and stretch (cartoon objects, not realistic ones)
- Stretch in the direction of motion, squash on impact. Keep the area constant
  (width up, height down by a matching amount).
- Use it on landing props, the character's head on a jump, and the sun or heart on pop-in.

### 5. Anticipation and follow-through
- Before a big action (a jump, a point, a turn), move a few frames in the opposite direction.
- After an action stops, let loose parts keep moving and settle: the backpack strap, the
  longyi hem, a prop that lands. Use a short spring for the settle.

### 6. Easing
- Prop pop-ins and camera pushes use ease-out, with a short ease-in only at the start.
- Use springs (overshoot then settle) for objects that land or pop. Use low damping for
  playful pop-ins, high damping for camera moves.
- Avoid linear motion for anything that should look physical.

### 7. Camera
- A camera move has a start and an end ease, so it does not look like a slide.
- Vary the move per scene (push-in, pull-out, pan) so the eye has a reason to follow.

### 8. Real-world physics for movers (passers-by, vehicles, animals)
- Wheels turn at the speed the vehicle travels: angular speed = travel speed / wheel radius. A car that
  crosses the frame with still wheels, or spinning faster than it moves, looks fake.
- Feet stay on the ground line while the body moves; a walker's legs swing about the hip and the feet
  do not slide. A dog on a lead follows the walker, a little behind and lower, not pinned to the frame.
- Depth sets the size and speed: a mover on the far layer is smaller and slower than one on the near
  layer; the camera pan moves the far layer less than the near layer (parallax).
- Light falls on movers the same way as on the set: lit from the upper left, shade on the right.
- A flying bird or pigeon flaps with a rhythm and holds its height; it does not drop or rise without a reason.
- A mover that appears or leaves does so at the edge of the frame or behind another object, never in the middle.

## Checks before commit
1. Every grounded prop sits on the floor line in a still (scene at its middle frame).
2. Every airborne prop is above the ground line in the storyboard and the render.
3. The figure's lowest foot is on the floor line in walk, sit and stand poses.
4. Run `python3 examples/burmese-covid/lint_storyboard.py` and fix any reported errors.
