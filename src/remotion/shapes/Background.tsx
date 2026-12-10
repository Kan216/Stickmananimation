import { AbsoluteFill } from "remotion";
import type { BackgroundKind } from "../../types";

// Layered flat-vector backgrounds in the reference style. Each layer has a
// parallax factor: far layers move less than near ones when the camera pans,
// and the far layer is slightly defocused, which gives depth without 3D.
// Layers are drawn wider than the frame so pans never show an edge.
export const Background: React.FC<{
  kind: BackgroundKind;
  palette: { base: string; accent: string };
  width: number;
  height: number;
  pan: number; // camera pan in px (positive = camera moved right)
}> = ({ kind, palette, width: W, height: H, pan }) => {
  const layer = (factor: number, children: React.ReactNode, blur = 0) => (
    <g transform={`translate(${-pan * factor} 0)`} style={blur ? { filter: `blur(${blur}px)` } : undefined}>
      {children}
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="bg-vignette" cx="50%" cy="50%" r="72%">
            <stop offset="55%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.38" />
          </radialGradient>
          <radialGradient id="bg-lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffe9a8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {kind === "room" && <Room W={W} H={H} palette={palette} layer={layer} />}
        {(kind === "street" || kind === "night") && (
          <Street W={W} H={H} palette={palette} night={kind === "night"} layer={layer} />
        )}
        {kind === "sky" && <Sky W={W} H={H} palette={palette} layer={layer} />}

        <rect x={0} y={0} width={W} height={H} fill="url(#bg-vignette)" />
      </svg>
    </AbsoluteFill>
  );
};

type LayerFn = (factor: number, children: React.ReactNode, blur?: number) => React.ReactNode;

const Room: React.FC<{ W: number; H: number; palette: { base: string; accent: string }; layer: LayerFn }> = ({ W, H, palette, layer }) => {
  const horizon = H * 0.6;
  const ground = H * 0.84;
  const lamps = [0.22, 0.5, 0.8];
  return (
    <>
      {/* far wall, defocused: lamps, clock, board, framed picture */}
      {layer(0.3, (
        <>
          <rect x={-W} y={0} width={W * 3} height={horizon} fill={palette.base} />
          <rect x={-W} y={horizon - H * 0.14} width={W * 3} height={H * 0.14} fill={palette.accent} />
          <rect x={W * 0.08} y={H * 0.17} width={W * 0.12} height={H * 0.2} fill="#3f7fa6" stroke="#6b4a2e" strokeWidth={8} />
          <circle cx={W * 0.13} cy={H * 0.25} r={H * 0.045} fill="#f2c14e" />
          <rect x={W * 0.42} y={H * 0.12} width={W * 0.06} height={H * 0.06} fill="#1e1e1e" />
          <text x={W * 0.45} y={H * 0.165} textAnchor="middle" fontSize={H * 0.04} fontFamily="monospace" fill="#ff6b5b">9:14</text>
          <rect x={W * 0.6} y={H * 0.13} width={W * 0.22} height={H * 0.2} fill="#2b3a36" stroke="#6b4a2e" strokeWidth={8} />
          {[0.2, 0.25, 0.3].map((yy, i) => (
            <line key={i} x1={W * 0.64} y1={H * yy} x2={W * (0.78 - i * 0.03)} y2={H * yy} stroke="#cfe8de" strokeWidth={4} opacity={0.6} />
          ))}
        </>
      ), 2)}

      {/* mid: hanging lamps with glow, counter */}
      {layer(0.65, (
        <>
          {lamps.map((lx, i) => (
            <g key={i}>
              <line x1={W * lx} y1={0} x2={W * lx} y2={H * 0.08} stroke="#3b2a1f" strokeWidth={3} />
              <circle cx={W * lx} cy={H * 0.2} r={H * 0.11} fill="url(#bg-lamp)" />
              <path d={`M ${W * lx - 46} ${H * 0.12} A 46 46 0 0 1 ${W * lx + 46} ${H * 0.12} Z`} fill={palette.accent} />
            </g>
          ))}
          <rect x={-W * 0.3} y={horizon - H * 0.08} width={W * 1.9} height={H * 0.03} rx={3} fill="#f4e7d3" />
          <rect x={-W * 0.3} y={horizon - H * 0.05} width={W * 1.9} height={H * 0.14} fill="#8b5e3c" />
        </>
      ))}

      {/* near: perspective floor */}
      {layer(1, (
        <>
          <polygon points={`${-W * 0.6},${H} ${W * 1.6},${H} ${W * 1.15},${horizon + H * 0.09} ${-W * 0.15},${horizon + H * 0.09}`} fill="#a86443" />
          <polygon points={`${W * 0.2},${H} ${W * 0.9},${H} ${W * 0.78},${horizon + H * 0.09} ${W * 0.36},${horizon + H * 0.09}`} fill="#94563a" opacity={0.5} />
          <line x1={-W} y1={ground} x2={W * 2} y2={ground} stroke="#7a4a31" strokeWidth={0} />
        </>
      ))}
    </>
  );
};

const Street: React.FC<{ W: number; H: number; palette: { base: string; accent: string }; night: boolean; layer: LayerFn }> = ({ W, H, palette, night, layer }) => {
  const ground = H * 0.84;
  const buildingColors = night ? ["#1f2540", "#2c3457", "#3a2f4d"] : ["#e0865c", "#7f8fb8", "#b9a6d6", "#d9826b"];
  const windowColor = night ? "#f2c14e" : "#f7e6a0";
  const buildings = Array.from({ length: 9 }, (_, i) => ({
    x: -W * 0.4 + i * W * 0.22,
    w: W * (0.2 + ((i * 37) % 10) / 100),
    h: H * (0.42 + ((i * 53) % 25) / 100),
    c: buildingColors[i % buildingColors.length],
  }));
  return (
    <>
      {layer(0.25, (
        <>
          {buildings.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={H * 0.6 - b.h} width={b.w} height={b.h} fill={b.c} />
              {Array.from({ length: 6 }, (_, k) => (
                <rect key={k} x={b.x + b.w * 0.15 + (k % 3) * b.w * 0.28} y={H * 0.6 - b.h + H * 0.05 + Math.floor(k / 3) * H * 0.08} width={b.w * 0.14} height={H * 0.03} fill={windowColor} opacity={night ? 0.9 : 0.55} />
              ))}
            </g>
          ))}
        </>
      ), 2)}

      {layer(0.6, (
        <>
          <rect x={-W} y={H * 0.6} width={W * 3} height={H * 0.2} fill="#6e6f9a" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-W * 0.2 + i * W * 0.2} y={H * 0.7} width={W * 0.06} height={H * 0.012} fill="#e9e6f5" opacity={0.6} />
          ))}
          <rect x={-W} y={H * 0.78} width={W * 3} height={H * 0.04} fill={palette.accent} opacity={night ? 0.55 : 1} />
        </>
      ))}

      {layer(1, (
        <>
          <rect x={-W} y={ground} width={W * 3} height={H - ground} fill={night ? "#4d4a63" : "#e8d2b0"} />
          <rect x={-W} y={ground - H * 0.012} width={W * 3} height={H * 0.012} fill="#b09877" />
          <line x1={W * 0.88} y1={H * 0.12} x2={W * 0.88} y2={ground} stroke="#2b2f3a" strokeWidth={12} />
          <circle cx={W * 0.88} cy={H * 0.1} r={H * 0.03} fill={night ? "#f2c14e" : "#2b2f3a"} />
        </>
      ))}
    </>
  );
};

const Sky: React.FC<{ W: number; H: number; palette: { base: string; accent: string }; layer: LayerFn }> = ({ W, H, palette, layer }) => {
  const ground = H * 0.84;
  return (
    <>
      {layer(0.3, <ellipse cx={W * 0.3} cy={H * 0.45} rx={W * 0.18} ry={H * 0.07} fill="#ffffff" opacity={0.7} />, 1.5)}
      {layer(1, (
        <>
          <rect x={-W} y={ground} width={W * 3} height={H - ground} fill={palette.accent} />
          <rect x={-W} y={ground - H * 0.01} width={W * 3} height={H * 0.01} fill="#4f8a4c" />
        </>
      ))}
    </>
  );
};
