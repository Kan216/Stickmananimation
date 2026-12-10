import { AbsoluteFill } from "remotion";
import type { BackgroundKind } from "../../types";

// Flat-colour backgrounds with a few shapes, in the style of a 2D explainer:
// one ground line, one or two structural shapes, no photographic texture.
export const Background: React.FC<{
  kind: BackgroundKind;
  palette: { base: string; accent: string };
  width: number;
  height: number;
}> = ({ kind, palette, width, height }) => {
  const ground = height * 0.84;
  const stars = kind === "night"
    ? Array.from({ length: 40 }, (_, i) => ({ x: ((i * 7919) % 100) / 100 * width, y: ((i * 104729) % 60) / 100 * height }))
    : [];

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", inset: 0 }}>
        {kind === "night" && stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={2.5} fill={palette.accent} opacity={0.7} />)}

        {kind === "room" && (
          <>
            <rect x={width * 0.66} y={height * 0.15} width={width * 0.2} height={height * 0.3} fill="#bfe3f5" stroke="#8a6a4a" strokeWidth={12} />
            <line x1={width * 0.76} y1={height * 0.15} x2={width * 0.76} y2={height * 0.45} stroke="#8a6a4a" strokeWidth={8} />
          </>
        )}

        {kind === "street" && (
          <>
            <rect x={0} y={ground} width={width} height={height - ground} fill="#4a4f57" />
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x={i * (width / 12) + 20} y={ground + (height - ground) * 0.5} width={width / 30} height={8} fill={palette.accent} />
            ))}
          </>
        )}

        <rect x={0} y={ground} width={width} height={height - ground} fill={kind === "street" ? "#4a4f57" : palette.accent} opacity={kind === "street" ? 0 : 0.18} />
        <line x1={0} y1={ground} x2={width} y2={ground} stroke={kind === "street" ? "#2b2e33" : palette.accent} strokeWidth={6} opacity={0.6} />
      </svg>
    </AbsoluteFill>
  );
};
