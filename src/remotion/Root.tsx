import { Composition, type CalculateMetadataFunction } from "remotion";
import { Explainer, type ExplainerProps } from "./Explainer";
import { Thumbnail } from "./Thumbnail";
import { ThumbnailV2 } from "./ThumbnailV2";
import { ThumbFigure, type ThumbExpression } from "./ThumbFigure";
import { ThumbnailAnimals } from "./ThumbnailAnimals";
// The pipeline writes the storyboard being rendered to active-storyboard.json.
// Remotion does not reliably pass --props into compositions in this version, so
// the composition reads the file directly.
import demo from "./active-storyboard.json";
import type { Storyboard } from "../types";

// Duration, fps and size all come from the storyboard, so the composition
// always matches the audio it was generated from.
const calculateMetadata: CalculateMetadataFunction<ExplainerProps> = ({ props }) => {
  const sb = props.storyboard; // --props (CLI) arrives here and wins over the demo default
  return {
    durationInFrames: Math.max(1, Math.ceil(sb.durationSec * sb.fps)),
    fps: sb.fps,
    width: sb.width,
    height: sb.height,
    props,
  };
};

const storyboard: Storyboard = demo as Storyboard;

export const RemotionRoot = () => (
  <>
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
  <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
  <Composition id="ThumbnailV2" component={ThumbnailV2} durationInFrames={1} fps={30} width={1280} height={720} />
  {(["shock", "smug", "angry", "worried", "happy"] as ThumbExpression[]).map((expression) => (
    <Composition
      key={expression}
      id={`ThumbFig-${expression}`}
      component={ThumbFigure}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
      defaultProps={{ expression }}
    />
  ))}
  <Composition id="ThumbnailAnimals" component={ThumbnailAnimals} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
