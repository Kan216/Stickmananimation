import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../../types";
import { Background } from "../shapes/Background";
import { Prop, WaveArcs } from "../shapes/Props";
import { Crowd } from "../shapes/Crowd";
import { Ambient } from "../shapes/Ambient";
import { StickFigure } from "./StickFigure";

// One scene: background, props, characters, camera move and the entrance
// transition. Everything is driven by the local frame, so the animation is
// deterministic and renders identically in studio and in the final export.
export const SceneView: React.FC<{ scene: Scene; width: number; height: number; length: number }> = ({ scene, width, height, length }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // progress through THIS scene (its Sequence length), not the whole composition
  const t = Math.min(1, frame / Math.max(1, length));
  const inFrames = Math.max(1, scene.transitionDuration * fps);

  // Entrance transition
  const enter = interpolate(frame, [0, inFrames], [0, 1], { extrapolateRight: "clamp" });
  let opacity = 1;
  let translate = "translate(0px, 0px)";
  if (scene.transitionIn === "fade") opacity = enter;
  if (scene.transitionIn === "slide-left") translate = `translateX(${(1 - enter) * 12}%)`;
  if (scene.transitionIn === "slide-up") translate = `translateY(${(1 - enter) * 12}%)`;
  if (scene.transitionIn === "cut") opacity = 1;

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

  return (
    <AbsoluteFill style={{ opacity, transform: translate }}>
      <AbsoluteFill style={{ transform: camTransform, transformOrigin: "50% 50%" }}>
        <Background kind={scene.background} palette={scene.palette} width={width} height={height} pan={pan} />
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
                {renderContent(scene, width, height, groundY, fps)}
              </g>
            </g>
            {renderContent(scene, width, height, groundY, fps)}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Props and figures for a scene, shared by the scene and its floor reflection.
function renderContent(scene: Scene, width: number, height: number, groundY: number, fps: number) {
  return (
    <>
      {scene.props.map((p, i) =>
        p.kind === "waves" ? (
          <WaveArcs key={`waves-${i}`} x={p.x * width} y={p.y * height} scale={p.scale * 1.6} delay={i * 6} />
        ) : p.kind === "crowd" ? (
          <Crowd key={`crowd-${i}`} x={p.x * width - 150} groundY={groundY} count={4} spacing={120} scale={1.8} />
        ) : (
          <Prop
            key={`${p.kind}-${i}`}
            kind={p.kind}
            x={p.x * width}
            y={p.y * height}
            scale={p.scale * 1.6}
            accent={scene.palette.accent}
            delay={p.at !== undefined ? Math.round(p.at * fps) : i * 4}
            cued={p.at !== undefined}
            groundY={groundY}
          />
        ),
      )}
      {scene.characters.map((c) => (
        <StickFigure
          key={c.id}
          x={c.x * width}
          groundY={groundY}
          facing={c.facing}
          pose={c.pose}
          color={c.color}
          lower={c.lower}
          backpack={c.backpack}
          scale={2.4}
        />
      ))}
    </>
  );
}
