import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../../types";
import { Background } from "../shapes/Background";
import { Prop, WaveArcs } from "../shapes/Props";
import { Crowd } from "../shapes/Crowd";
import { StickFigure } from "./StickFigure";

// One scene: background, props, characters, camera move and the entrance
// transition. Everything is driven by the local frame, so the animation is
// deterministic and renders identically in studio and in the final export.
export const SceneView: React.FC<{ scene: Scene; width: number; height: number }> = ({ scene, width, height }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / Math.max(1, durationInFrames);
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
  let pan = 0;
  let zoom = 1;
  switch (scene.camera.move) {
    case "push-in":
      zoom = 1 + a * t;
      break;
    case "pull-out":
      zoom = 1 + a - a * t;
      break;
    case "pan-left":
      pan = width * a * (0.5 - t) * 2;
      zoom = 1.05;
      break;
    case "pan-right":
      pan = width * a * (t - 0.5) * 2;
      zoom = 1.05;
      break;
    default:
      break;
  }
  const camTransform = `scale(${zoom})`;

  return (
    <AbsoluteFill style={{ opacity, transform: translate }}>
      <AbsoluteFill style={{ transform: camTransform, transformOrigin: "50% 50%" }}>
        <Background kind={scene.background} palette={scene.palette} width={width} height={height} pan={pan} />
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
          <g transform={`translate(${-pan} 0)`}>
            {scene.props.map((p, i) =>
              p.kind === "waves" ? (
                <WaveArcs key={`waves-${i}`} x={p.x * width} y={p.y * height} scale={p.scale * 1.6} delay={i * 6} />
              ) : p.kind === "crowd" ? (
                <Crowd key={`crowd-${i}`} x={p.x * width - 150} groundY={height * 0.84} count={4} spacing={120} scale={1.8} />
              ) : (
                <Prop key={`${p.kind}-${i}`} kind={p.kind} x={p.x * width} y={p.y * height} scale={p.scale * 1.6} accent={scene.palette.accent} delay={i * 4} />
              ),
            )}
            {scene.characters.map((c) => (
              <StickFigure
                key={c.id}
                x={c.x * width}
                groundY={height * 0.84}
                facing={c.facing}
                pose={c.pose}
                color={c.color}
                lower={c.lower}
                backpack={c.backpack}
                scale={2.4}
              />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
