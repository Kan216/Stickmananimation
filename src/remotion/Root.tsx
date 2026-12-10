import { Composition, type CalculateMetadataFunction } from "remotion";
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

export const RemotionRoot = () => (
  <Composition
    id="Explainer"
    component={Explainer}
    durationInFrames={Math.ceil((demo as Storyboard).durationSec * (demo as Storyboard).fps)}
    fps={(demo as Storyboard).fps}
    width={(demo as Storyboard).width}
    height={(demo as Storyboard).height}
    defaultProps={{ storyboard: demo as Storyboard }}
    calculateMetadata={calculateMetadata}
  />
);
