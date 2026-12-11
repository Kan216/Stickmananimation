import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Storyboard } from "../types";
import { SceneView } from "./components/SceneView";
import { Subtitles } from "./components/Subtitles";

// Remotion requires composition props to be Record<string, unknown>-compatible.
export type ExplainerProps = { storyboard: Storyboard } & Record<string, unknown>;

// Sound effect levels (the narration itself is about -19 dB on average).
const SFX_POP = 0.3;
const SFX_WHOOSH = 0.3;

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
        // keep the outgoing scene on screen until the next one has faded in, so the pause between
        // paragraphs is a crossfade rather than a black flash
        const shown = next ? Math.max(length, toFrames(next.start) + overlap - from) : length;
        return (
          <Sequence key={scene.id} from={from} durationInFrames={shown} layout="none">
            <AbsoluteFill style={{ zIndex: i }}>
              <SceneView
                scene={scene}
                width={sb.width}
                height={sb.height}
                length={length}
                // a chapter break: this scene fades to black, the next one fades up from it
                fadeOut={next && next.transitionIn === "black" ? { endFrame: toFrames(next.start) - from, frames: Math.max(1, toFrames(next.transitionDuration)) } : undefined}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}

      {/* sound effects, made in code by examples/burmese-covid/make_sound.py:
          a pop when a prop springs in on its word, a whoosh when a scene opens on a camera pan */}
      {sb.scenes.flatMap((scene) => {
        const from = toFrames(scene.start);
        const pops = scene.props
          .filter((p) => p.at !== undefined)
          .map((p, j) => (
            <Sequence key={`pop-${scene.id}-${j}`} from={from + toFrames(p.at ?? 0)} durationInFrames={Math.round(fps * 0.5)} layout="none">
              <Audio src={staticFile("sfx/pop.wav")} volume={SFX_POP} />
            </Sequence>
          ));
        const panning = scene.camera.move === "pan-left" || scene.camera.move === "pan-right";
        const whoosh = panning
          ? [
              <Sequence key={`whoosh-${scene.id}`} from={from} durationInFrames={Math.round(fps * 1.2)} layout="none">
                <Audio src={staticFile("sfx/whoosh.wav")} volume={SFX_WHOOSH} />
              </Sequence>,
            ]
          : [];
        return [...whoosh, ...pops];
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
