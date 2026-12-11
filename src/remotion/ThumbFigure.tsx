import React from "react";
import { AbsoluteFill } from "remotion";
import { StickFigure } from "./components/StickFigure";

// Close-up figure for the thumbnail, drawn on a transparent background so the thumbnail
// builder can place it over its own background and text. One composition per expression
// (see Root.tsx). Render a still with alpha:
//   npx remotion still src/remotion/index.ts ThumbFig-shock out/figs/shock.png --image-format=png
// The figure is 1280x720; examples/burmese-internet/build_thumbnail.py crops it to its own bounds.
export type ThumbExpression = "shock" | "smug" | "angry" | "worried" | "happy";

export const ThumbFigure: React.FC<{ expression: ThumbExpression }> = ({ expression }) => (
  <AbsoluteFill style={{ background: "transparent" }}>
    {/* the figure is SVG; it needs an <svg> parent, as in ThumbnailV2 */}
    <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
      {/* close-up: scale 6.9 puts the head near the top of the frame; the feet fall below it */}
      <StickFigure
        x={640}
        groundY={1348}
        facing={1}
        pose="hold"
        color="#f2c14e"
        backpack
        scale={6.9}
        expression={expression}
      />
    </svg>
  </AbsoluteFill>
);
