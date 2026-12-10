import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Storyboard } from "../types";
import { SceneView } from "./components/SceneView";
import { Subtitles } from "./components/Subtitles";

// Remotion requires composition props to be Record<string, unknown>-compatible.
export type ExplainerProps = { storyboard: Storyboard } & Record<string, unknown>;

// Each scene is a Sequence placed at its audio timestamp. An incoming scene
// with a transition overlaps the tail of the previous one, so the outgoing
// scene stays on screen underneath while the new one fades or slides in.
export const Explainer: React.FC<ExplainerProps> = ({ storyboard: sb }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const toFrames = (sec: number) => Math.round(sec * fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {sb.scenes.map((scene, i) => {
        const next = sb.scenes[i + 1];
        const from = toFrames(scene.start);
        const overlap = next ? toFrames(next.transitionDuration) : 0;
        const length = Math.max(1, toFrames(scene.end) - from + overlap);
        return (
          <Sequence key={scene.id} from={from} durationInFrames={length} layout="none">
            <AbsoluteFill style={{ zIndex: i }}>
              <SceneView scene={scene} width={sb.width} height={sb.height} length={length} />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      <Subtitles segments={sb.segments} />

      {/* letterbox bars, as in the reference */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: sb.height * (sb.letterbox ?? 0.058), background: "#000", zIndex: 2000 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: sb.height * (sb.letterbox ?? 0.058), background: "#000", zIndex: 2000 }} />

      <Audio src={staticFile(sb.audioSrc)} />
      {sb.musicSrc && <Audio src={staticFile(sb.musicSrc)} volume={sb.musicVolume} loop />}
    </AbsoluteFill>
  );
};
