import React from "react";
import { AbsoluteFill } from "remotion";
import { StickFigure } from "./components/StickFigure";

// 1280x720 YouTube thumbnail. Rendered as a single still:
//   npx remotion still src/remotion/index.ts Thumbnail out/thumbnail-render.png
// Text is drawn by Chrome, which shapes Burmese correctly (ffmpeg drawtext does not).

const FONT = '"Noto Sans Myanmar", "Noto Serif Myanmar", sans-serif';

// Outline built from stacked shadows (clean edges), plus a hard drop shadow.
const OUTLINE = (() => {
  const shadows: string[] = [];
  for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12;
    shadows.push(`${(Math.cos(a) * 9).toFixed(1)}px ${(Math.sin(a) * 9).toFixed(1)}px 0 #000`);
  }
  return [...shadows, "12px 14px 0 #000"].join(", ");
})();

const titleStyle = (color: string): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 900,
  fontSize: 150,
  lineHeight: 1.08,
  color,
  textShadow: OUTLINE,
});

// Crossed-out virus: the COVID idea in one symbol.
const Virus: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <svg
    width={r * 2.4}
    height={r * 2.4}
    viewBox="-60 -60 120 120"
    style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2 }}
  >
    {Array.from({ length: 12 }, (_, k) => {
      const a = (k * Math.PI) / 6;
      return (
        <line
          key={k}
          x1={Math.cos(a) * 34}
          y1={Math.sin(a) * 34}
          x2={Math.cos(a) * 52}
          y2={Math.sin(a) * 52}
          stroke="#2bd94f"
          strokeWidth={9}
          strokeLinecap="round"
        />
      );
    })}
    <circle r={34} fill="#2bd94f" stroke="#111" strokeWidth={5} />
    <line x1={-46} y1={-46} x2={46} y2={46} stroke="#111" strokeWidth={22} strokeLinecap="round" />
    <line x1={-46} y1={-46} x2={46} y2={46} stroke="#ff2d2d" strokeWidth={12} strokeLinecap="round" />
    <line x1={46} y1={-46} x2={-46} y2={46} stroke="#111" strokeWidth={22} strokeLinecap="round" />
    <line x1={46} y1={-46} x2={-46} y2={46} stroke="#ff2d2d" strokeWidth={12} strokeLinecap="round" />
  </svg>
);

export const Thumbnail: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "linear-gradient(160deg, #ffe14d 0%, #ffb300 48%, #ff6a00 100%)",
      overflow: "hidden",
    }}
  >
    {/* soft light behind the character */}
    <div
      style={{
        position: "absolute",
        left: 470,
        top: -40,
        width: 800,
        height: 800,
        borderRadius: "50%",
        background: "radial-gradient(circle, #fff9d6 0%, rgba(255,249,214,0) 68%)",
      }}
    />

    {/* the character, large, pointing at the title */}
    <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
      <StickFigure x={960} groundY={694} facing={-1} pose="point" color="#9fc4d8" backpack scale={3.4} />
    </svg>

    {/* hook text, two lines, 2-4 words */}
    <div style={{ position: "absolute", left: 56, top: 60 }}>
      <div style={titleStyle("#ffffff")}>ကိုဗစ်သာ</div>
      <div style={titleStyle("#e10600")}>မဖြစ်ခဲ့ရင်?</div>
    </div>

    <Virus x={170} y={560} r={62} />
  </AbsoluteFill>
);
