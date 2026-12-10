import { Composition, getInputProps, type CalculateMetadataFunction } from "remotion";
import { Explainer, type ExplainerProps } from "./Explainer";
import demo from "./demo-storyboard.json";
import type { Storyboard } from "../types";

// Duration, fps and size all come from the storyboard, so the composition
// always matches the audio it was generated from.
const calculateMetadata: CalculateMetadataFunction<ExplainerProps> = ({ props }) => {
  const sb = props.storyboard;
  return {
    durationInFrames: Math.max(1, Math.ceil(sb.durationSec * sb.fps)),
    fps: sb.fps,
    width: sb.width,
    height: sb.height,
    props,
  };
};

// Props passed with --props (CLI render and still) take priority over the
// bundled demo, so the storyboard you render is always the one you built.
const inputStoryboard = (getInputProps() as Partial<ExplainerProps>).storyboard;
const storyboard: Storyboard = inputStoryboard ?? (demo as Storyboard);

export const RemotionRoot = () => (
  <Composition
    id="Explainer"
    component={Explainer}
    durationInFrames={Math.ceil(storyboard.durationSec * storyboard.fps)}
    fps={storyboard.fps}
    width={storyboard.width}
    height={storyboard.height}
    defaultProps={{ storyboard }}
    calculateMetadata={calculateMetadata}
  />
);
