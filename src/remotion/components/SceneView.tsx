import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../../types";
import { Background } from "../shapes/Background";
import { Prop, WaveArcs } from "../shapes/Props";
import { Crowd } from "../shapes/Crowd";
import { Ambient } from "../shapes/Ambient";
import { Mover, MOVER_KINDS } from "../shapes/Movers";
import { Beam, Bokeh, Bubble, Card, Label } from "../shapes/Callouts";
import { StickFigure } from "./StickFigure";

// One scene: background, props, characters, camera move and the entrance
// transition. Everything is driven by the local frame, so the animation is
// deterministic and renders identically in studio and in the final export.
//
// Style (from the reference study, see .claude/skills/flat-explainer-art):
// - one warm light from the upper left, the right side in shade (a light pass over the set);
// - far layers hazed toward the sky colour (in Background.tsx), near layers blurred particles;
// - a thin light rim on the figures' lit side, so they separate from the set;
// - hard cuts by default; a fade through black at chapter breaks; a white flash on a reveal.
export const SceneView: React.FC<{
  scene: Scene;
  width: number;
  height: number;
  length: number;
  // set when the next scene fades in from black: this scene fades out to black before it starts
  fadeOut?: { endFrame: number; frames: number };
}> = ({ scene, width, height, length, fadeOut }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // progress through THIS scene (its Sequence length), not the whole composition
  const t = Math.min(1, frame / Math.max(1, length));
  const inFrames = Math.max(1, scene.transitionDuration * fps);

  // Entrance transition
  const enter = interpolate(frame, [0, inFrames], [0, 1], { extrapolateRight: "clamp" });
  let opacity = 1;
  let translate = "translate(0px, 0px)";
  if (scene.transitionIn === "fade" || scene.transitionIn === "black") opacity = enter;
  if (scene.transitionIn === "slide-left") translate = `translateX(${(1 - enter) * 12}%)`;
  if (scene.transitionIn === "slide-up") translate = `translateY(${(1 - enter) * 12}%)`;
  if (scene.transitionIn === "cut") opacity = 1;
  if (fadeOut) {
    opacity *= interpolate(frame, [fadeOut.endFrame - fadeOut.frames, fadeOut.endFrame], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  // a soft flash decays over 0.3 s from the moment the scene opens
  const flash = scene.transitionIn === "flash" ? 0.6 * (1 - interpolate(frame, [0, 0.3 * fps], [0, 1], { extrapolateRight: "clamp" })) : 0;

  // Camera move across the whole scene. "pan" is in pixels and drives the
  // parallax layers; the zoom moves stay centred.
  const a = scene.camera.amount;
  // eased progress (smooth start and stop) plus a slow handheld drift so the camera never looks frozen
  const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const drift = Math.sin((frame / fps) * 0.9) * 6;
  let pan = drift;
  let zoom = 1;
  switch (scene.camera.move) {
    case "push-in":
      zoom = 1 + a * e;
      break;
    case "pull-out":
      zoom = 1 + a - a * e;
      break;
    case "pan-left":
      pan += width * a * (0.5 - e) * 2;
      zoom = 1.05;
      break;
    case "pan-right":
      pan += width * a * (e - 0.5) * 2;
      zoom = 1.05;
      break;
    default:
      break;
  }
  const camTransform = `scale(${zoom})`;
  // each set has its own floor line; figures and floor props stand exactly on it
  const groundY = height * (scene.background === "room" ? 0.74 : 0.8);
  // one light, upper left: warm light on the left, shade on the right (stronger at night)
  const night = scene.background === "night";
  const lightPass = `radial-gradient(ellipse 85% 75% at 14% -8%, rgba(255,222,160,${night ? 0.34 : 0.16}), rgba(255,222,160,0) 62%), linear-gradient(to right, rgba(12,16,30,0) 40%, rgba(12,16,30,${night ? 0.3 : 0.16}) 100%)`;

  return (
    <AbsoluteFill style={{ opacity, transform: translate }}>
      <AbsoluteFill style={{ transform: camTransform, transformOrigin: "50% 50%" }}>
        <Background kind={scene.background} palette={scene.palette} width={width} height={height} pan={pan} />
        <AbsoluteFill style={{ pointerEvents: "none", background: lightPass }} />
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id={`fade-${scene.id}`} gradientUnits="userSpaceOnUse" x1={0} y1={groundY} x2={0} y2={groundY + height * 0.22}>
              <stop offset="0%" stopColor="#fff" stopOpacity="1" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id={`refl-${scene.id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={height}>
              <rect x={0} y={groundY} width={width} height={height - groundY} fill={`url(#fade-${scene.id})`} />
            </mask>
          </defs>
          <g transform={`translate(${-pan} 0)`}>
            {/* environment life behind the props: clouds, birds, leaves, stars, dust */}
            <Ambient kind={scene.background} seed={scene.id} width={width} height={height} />
            {/* glossy-floor reflection: the same props and figures mirrored below the ground line, fading out */}
            <g mask={`url(#refl-${scene.id})`}>
              <g transform={`translate(0 ${2 * groundY}) scale(1 -1)`} opacity={0.32}>
                {renderContent(scene, width, height, groundY, fps, true, frame)}
              </g>
            </g>
            {renderContent(scene, width, height, groundY, fps, false, frame)}
          </g>
          {/* near plane: a few blurred particles drifting past faster than the set */}
          <Bokeh width={width} height={height} pan={pan} seed={scene.id} />
        </svg>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ pointerEvents: "none", background: "#fff8e6", opacity: flash }} />}
    </AbsoluteFill>
  );
};

// Props and figures for a scene, shared by the scene and its floor reflection.
// Callouts (labels, bubbles, cards) are not mirrored: only the set and the cast are.
function renderContent(scene: Scene, width: number, height: number, groundY: number, fps: number, mirror = false, frame = 0) {
  const sceneFrames = Math.max(1, (scene.end - scene.start) * fps);
  return (
    <>
      {scene.props.map((p, i) => {
        const delay = p.at !== undefined ? Math.round(p.at * fps) : i * 4;
        const cued = p.at !== undefined;
        if (mirror && (p.kind === "label" || p.kind === "card" || p.kind === "bubble" || MOVER_KINDS.includes(p.kind))) return null;
        if (MOVER_KINDS.includes(p.kind)) {
          // a passer-by crosses from its x to its tx (default: a step to the other side) over the whole scene
          const prog = Math.min(1, Math.max(0, frame / sceneFrames));
          const end = p.tx ?? (p.x < 0.5 ? p.x + 0.8 : p.x - 0.8);
          const xf = p.x + (end - p.x) * prog;
          return (
            <Mover key={`${p.kind}-${i}`} kind={p.kind} x={xf * width} y={p.y * height} facing={end >= p.x ? 1 : -1} scale={p.scale * 1.4} />
          );
        }
        switch (p.kind) {
          case "waves":
            return <WaveArcs key={`waves-${i}`} x={p.x * width} y={p.y * height} scale={p.scale * 1.6} delay={i * 6} />;
          case "crowd":
            return <Crowd key={`crowd-${i}`} x={p.x * width - 150} groundY={groundY} count={4} spacing={120} scale={1.8} />;
          case "label":
            return (
              <Label key={`label-${i}`} x={p.x * width} y={p.y * height} text={p.text ?? ""} scale={p.scale} delay={delay} cued={cued}
                tx={p.tx} ty={p.ty} W={width} H={height} accent={scene.palette.accent} />
            );
          case "card":
            return <Card key={`card-${i}`} x={p.x * width} y={p.y * height} text={p.text ?? ""} delay={delay} cued={cued} />;
          case "bubble":
            return <Bubble key={`bubble-${i}`} x={p.x * width} y={p.y * height} text={p.text ?? ""} scale={p.scale} delay={delay} cued={cued} />;
          case "beam":
            return <Beam key={`beam-${i}`} x={p.x * width} y={p.y * height} width={p.scale * 260} floorY={groundY} delay={delay} cued={cued} />;
          default:
            return (
              <Prop
                key={`${p.kind}-${i}`}
                kind={p.kind}
                x={p.x * width}
                y={p.y * height}
                scale={p.scale * 1.6}
                accent={scene.palette.accent}
                delay={delay}
                cued={cued}
                groundY={groundY}
              />
            );
        }
      })}
      {/* rim light: a pale copy of each figure offset to the lit (upper-left) side, showing behind its edge */}
      <g style={{ filter: "drop-shadow(-2.5px -2px 0px rgba(255,238,200,0.55))" }}>
        {scene.characters.map((c) => {
          // a figure with a walkTo target walks there over the scene (ease in and out), facing the way it goes
          const prog = Math.min(1, Math.max(0, frame / sceneFrames));
          const e = prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;
          const walking = c.walkTo !== undefined && c.walkTo !== c.x;
          const xFrac = walking ? c.x + (c.walkTo! - c.x) * e : c.x;
          const moving = walking && prog < 1;
          const facing = walking ? (c.walkTo! < c.x ? -1 : 1) : c.facing;
          return (
          <StickFigure
            key={c.id}
            x={xFrac * width}
            groundY={c.y !== undefined ? c.y * height : groundY}
            facing={facing}
            pose={moving ? "walk" : c.pose}
            color={c.color}
            lower={c.lower}
            backpack={c.backpack}
            hat={c.hat}
            hatColor={c.hatColor}
            scale={2.4 * (c.size ?? 1)}
          />
          );
        })}
      </g>
    </>
  );
}
