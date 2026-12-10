import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene } from "../../types";
import { Background } from "../shapes/Background";
import { Prop } from "../shapes/Props";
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

  // Camera move across the whole scene
  const a = scene.camera.amount;
  let camTransform = "";
  switch (scene.camera.move) {
    case "push-in":
      camTransform = `scale(${1 + a * t})`;
      break;
    case "pull-out":
      camTransform = `scale(${1 + a - a * t})`;
      break;
    case "pan-left":
      camTransform = `translateX(${a * 100 * (0.5 - t)}px) scale(1.05)`;
      break;
    case "pan-right":
      camTransform = `translateX(${a * 100 * (t - 0.5)}px) scale(1.05)`;
      break;
    default:
      camTransform = "scale(1)";
  }

  return (
    <AbsoluteFill style={{ opacity, transform: translate }}>
      <AbsoluteFill style={{ transform: camTransform, transformOrigin: "50% 50%" }}>
        <Background kind={scene.background} palette={scene.palette} width={width} height={height} />
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
          {scene.props.map((p, i) => (
            <Prop key={`${p.kind}-${i}`} kind={p.kind} x={p.x * width} y={p.y * height} scale={p.scale} accent={scene.palette.accent} delay={i * 4} />
          ))}
          {scene.characters.map((c) => (
            <StickFigure
              key={c.id}
              x={c.x * width}
              groundY={height * 0.84}
              facing={c.facing}
              pose={c.pose}
              color={scene.background === "night" && c.color === "#1f1f1f" ? "#f4f1e8" : c.color}
              scale={1.6}
            />
          ))}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
