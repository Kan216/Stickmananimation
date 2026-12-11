import React from "react";
import { AbsoluteFill } from "remotion";
import { StickFigure } from "./components/StickFigure";
import { staticFile } from "remotion";
// Animal-talk episode thumbnail (copy of ThumbnailV2 with its own hook and icon).

// Thumbnail for the animal-talk episode, from ThumbnailV2. Render: npx remotion still src/remotion/index.ts ThumbnailAnimals out/thumbnail-animals.png
// Thumbnail v2, following the reference set: bright saturated background with a
// light grid floor, a huge outlined hook, a bold badge pill, one large character
// and a single icon. Render as a still:
//   npx remotion still src/remotion/index.ts ThumbnailV2 out/thumbnail-v2.png

const FONT = '"NotoMyanmarBlack", "Noto Sans Myanmar", sans-serif';
// Burmese needs its own font file: the render machine has no Myanmar font installed.
const FONT_FACE = `@font-face { font-family: "NotoMyanmarBlack"; src: url("${staticFile("fonts/NotoSansMyanmar-Black.ttf")}") format("truetype"); }`;

// Stacked-shadow outline (clean edges) plus a hard drop shadow.
const OUTLINE = (() => {
  const s: string[] = [];
  for (let k = 0; k < 24; k++) {
    const a = (k * Math.PI) / 12;
    s.push(`${(Math.cos(a) * 10).toFixed(1)}px ${(Math.sin(a) * 10).toFixed(1)}px 0 #000`);
  }
  return [...s, "14px 16px 0 #000"].join(", ");
})();

const hook = (color: string): React.CSSProperties => ({
  fontFamily: FONT,
  fontWeight: 900,
  fontSize: 128,
  lineHeight: 1.02,
  color,
  textShadow: OUTLINE,
  whiteSpace: "nowrap",
});

const Virus: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <svg width={r * 2.4} height={r * 2.4} viewBox="-60 -60 120 120" style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2 }}>
    {Array.from({ length: 12 }, (_, k) => {
      const a = (k * Math.PI) / 6;
      return <line key={k} x1={Math.cos(a) * 34} y1={Math.sin(a) * 34} x2={Math.cos(a) * 52} y2={Math.sin(a) * 52} stroke="#3dff6b" strokeWidth={9} strokeLinecap="round" />;
    })}
    <circle r={34} fill="#3dff6b" stroke="#000" strokeWidth={6} />
    <line x1={-46} y1={-46} x2={46} y2={46} stroke="#000" strokeWidth={24} strokeLinecap="round" />
    <line x1={-46} y1={-46} x2={46} y2={46} stroke="#ff2d2d" strokeWidth={13} strokeLinecap="round" />
    <line x1={46} y1={-46} x2={-46} y2={46} stroke="#000" strokeWidth={24} strokeLinecap="round" />
    <line x1={46} y1={-46} x2={-46} y2={46} stroke="#ff2d2d" strokeWidth={13} strokeLinecap="round" />
  </svg>
);

export const ThumbnailAnimals: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden", background: "radial-gradient(ellipse at 70% 40%, #3f8bff 0%, #1456e6 45%, #0a2aa6 100%)" }}>
    <style>{FONT_FACE}</style>
    {/* light grid floor in perspective, like the reference thumbnails */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 260,
        background:
          "repeating-linear-gradient(90deg, rgba(120,210,255,0.35) 0 2px, transparent 2px 80px), repeating-linear-gradient(0deg, rgba(120,210,255,0.35) 0 2px, transparent 2px 60px)",
        transform: "perspective(400px) rotateX(58deg)",
        transformOrigin: "bottom",
        opacity: 0.7,
      }}
    />

    {/* the character: big, cream shirt so it pops on the blue */}
    <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
      <StickFigure x={1000} groundY={700} facing={-1} pose="point" color="#ffe27a" backpack scale={3.5} />
    </svg>

    {/* red badge pill */}
    <div
      style={{
        position: "absolute",
        left: 60,
        top: 26,
        transform: "rotate(-4deg)",
        background: "#ff2d2d",
        border: "7px solid #000",
        borderRadius: 40,
        padding: "8px 34px 14px",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 60,
        color: "#fff",
        boxShadow: "8px 10px 0 #000",
      }}
    >
      WHAT IF...?
    </div>

    {/* hook: two lines, 2-4 words */}
    <div style={{ position: "absolute", left: 52, top: 198 }}>
      <div style={hook("#ffffff")}>တိရစ္ဆာန်တွေ</div>
      <div style={hook("#ffe400")}>စကားပြောရင်</div>
    </div>

    <svg width={170} height={150} viewBox="0 0 170 150" style={{ position: "absolute", left: 70, top: 540 }}>
      <ellipse cx={85} cy={62} rx={80} ry={54} fill="#ffffff" stroke="#000" strokeWidth={8} />
      <polygon points="40,104 34,140 74,110" fill="#ffffff" stroke="#000" strokeWidth={8} strokeLinejoin="round" />
      <circle cx={52} cy={62} r={9} fill="#000" />
      <circle cx={85} cy={62} r={9} fill="#000" />
      <circle cx={118} cy={62} r={9} fill="#000" />
    </svg>
  </AbsoluteFill>
);
