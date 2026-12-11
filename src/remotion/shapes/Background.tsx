import { AbsoluteFill } from "remotion";
import type { BackgroundKind } from "../../types";

// Flat-vector backgrounds in the Burmese storyboard style: warm gradients,
// soft shapes, no outlines on scenery. Each layer has a parallax factor, so
// the camera pan moves near layers more than far ones, and the far layer is
// slightly defocused for depth. Layers are drawn wider than the frame so pans
// never show an edge.
export const Background: React.FC<{
  kind: BackgroundKind;
  palette: { base: string; accent: string };
  width: number;
  height: number;
  pan: number; // camera pan in px (positive = camera moved right)
}> = ({ kind, palette, width: W, height: H, pan }) => {
  // Crisp layers: no blur or vignette, which made the earlier frames look muddy.
  // atmospheric perspective: far layers (factor < 0.5) are veiled with the sky colour so they recede;
  // interiors are left alone, a haze there would wash out the room
  const haze = kind === "night" ? "#34405f" : kind === "sunset" ? "#f6c99a" : "#e8f3f9";
  const layer = (factor: number, children: React.ReactNode) => (
    <g transform={`translate(${-pan * factor} 0)`}>
      {children}
      {factor < 0.5 && kind !== "room" && (
        <rect x={-W} y={-H} width={3 * W} height={3 * H} fill={haze} opacity={0.12 + (0.5 - factor) * 0.2} />
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base, overflow: "hidden" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="bg-sky-day" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a9d6ee" />
            <stop offset="100%" stopColor="#e9f5f9" />
          </linearGradient>
          <linearGradient id="bg-sky-sunset" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e9825e" />
            <stop offset="45%" stopColor="#f5a86e" />
            <stop offset="80%" stopColor="#fbd38f" />
            <stop offset="100%" stopColor="#ffe9b8" />
          </linearGradient>
          <linearGradient id="bg-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f2d2ae" />
            <stop offset="100%" stopColor="#e6b88c" />
          </linearGradient>
          <linearGradient id="bg-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe08a" />
            <stop offset="100%" stopColor="#d9a23a" />
          </linearGradient>
          <radialGradient id="bg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#fff3c4" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="bg-vignette" cx="50%" cy="50%" r="75%">
            <stop offset="60%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.18" />
          </radialGradient>
        </defs>

        {kind === "room" && <Room W={W} H={H} layer={layer} />}
        {(kind === "street" || kind === "night") && <City W={W} H={H} night={kind === "night"} layer={layer} />}
        {kind === "sunset" && <Sunset W={W} H={H} layer={layer} />}
        {kind === "sky" && <Park W={W} H={H} layer={layer} />}

      </svg>
    </AbsoluteFill>
  );
};

type LayerFn = (factor: number, children: React.ReactNode, blur?: number) => React.ReactNode;

// Warm wood interior: panelled wall, a window with sky, framed picture,
// a potted plant and a wooden floor in perspective.
const Room: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      {layer(0.35, (
        <>
          <rect x={-W} y={0} width={W * 3} height={floorY} fill="url(#bg-wood)" />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-W + i * (W * 3 / 30)} y={0} width={3} height={floorY} fill="#d9a77a" opacity={0.35} />
          ))}
          <rect x={W * 0.62} y={H * 0.12} width={W * 0.2} height={H * 0.34} rx={6} fill="#e9d6a8" stroke="#7a4c28" strokeWidth={10} />
          <rect x={W * 0.64} y={H * 0.14} width={W * 0.16} height={H * 0.3} fill="url(#bg-sky-day)" />
          <polygon points={`${W * 0.66},${H * 0.14} ${W * 0.7},${H * 0.14} ${W * 0.66},${H * 0.3} ${W * 0.62},${H * 0.3}`} fill="#ffffff" opacity={0.35} />
          <polygon points={`${W * 0.72},${H * 0.14} ${W * 0.74},${H * 0.14} ${W * 0.7},${H * 0.44} ${W * 0.68},${H * 0.44}`} fill="#ffffff" opacity={0.18} />
          <rect x={W * 0.15} y={H * 0.16} width={W * 0.11} height={H * 0.16} fill="#f2e6c8" stroke="#7a4c28" strokeWidth={8} />
          <circle cx={W * 0.205} cy={H * 0.24} r={H * 0.045} fill="#b9a68a" />
        </>
      ))}
      {layer(0.7, (
        <>
          <rect x={-W} y={floorY - H * 0.05} width={W * 3} height={H * 0.05} fill="#8a5a33" opacity={0.6} />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={W * 3} height={H - floorY} fill="#d9a77a" />
          {/* sunlight from the window falls across the floor, away from the window's left side */}
          <polygon points={`${W * 0.62},${floorY} ${W * 0.82},${floorY} ${W * 0.98},${H} ${W * 0.36},${H}`} fill="#fff3cf" opacity={0.3} />
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={-W + i * W * 0.3} y1={H} x2={W * 0.5 + (i - 7) * W * 0.05} y2={floorY} stroke="#c4935f" strokeWidth={3} opacity={0.5} />
          ))}
        </>
      ))}
    </>
  );
};

// City block: pastel buildings with lit windows, a low sun, a road with a kerb.
const City: React.FC<{ W: number; H: number; night: boolean; layer: LayerFn }> = ({ W, H, night, layer }) => {
  const ground = H * 0.8;
  const colors = night ? ["#2e3260", "#3b3f70", "#25294d"] : ["#e9b872", "#f2c6a0", "#c9d8e8", "#f0d9a8"];
  const windowColor = night ? "#f2c14e" : "#fff4d6";
  const buildings = Array.from({ length: 12 }, (_, i) => ({
    x: -W * 0.3 + i * W * 0.17,
    w: W * (0.11 + ((i * 37) % 7) / 100),
    h: H * (0.32 + ((i * 53) % 22) / 100),
    c: colors[i % colors.length],
  }));
  return (
    <>
      {layer(0.25, (
        <>
          <rect x={-W} y={0} width={W * 3} height={ground} fill={night ? "#1b1f3e" : "url(#bg-sky-day)"} />
          {buildings.map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={ground - b.h} width={b.w} height={b.h} fill={b.c} />
              {/* shade on the side away from the upper-left light, and a lit cornice */}
              <rect x={b.x + b.w * 0.8} y={ground - b.h} width={b.w * 0.2} height={b.h} fill="#1a1030" opacity={night ? 0.25 : 0.12} />
              <rect x={b.x - 4} y={ground - b.h} width={b.w + 8} height={H * 0.012} fill="#ffffff" opacity={night ? 0.15 : 0.4} />
              {Array.from({ length: 8 }, (_, k) => (
                <g key={k}>
                  <rect x={b.x + b.w * 0.18 + (k % 2) * b.w * 0.42} y={ground - b.h + H * 0.04 + Math.floor(k / 2) * H * 0.07} width={b.w * 0.2} height={H * 0.028} rx={2} fill={windowColor} opacity={night ? 0.85 : 0.6} />
                  <rect x={b.x + b.w * 0.18 + (k % 2) * b.w * 0.42} y={ground - b.h + H * 0.04 + Math.floor(k / 2) * H * 0.07 + H * 0.028} width={b.w * 0.2} height={H * 0.004} fill="#000" opacity={0.15} />
                </g>
              ))}
            </g>
          ))}
          {/* atmospheric perspective: far buildings sit under a thin veil of sky colour */}
          {!night && <rect x={-W} y={0} width={W * 3} height={ground} fill="#cfe9f5" opacity={0.22} />}
        </>
      ))}
      {layer(0.6, (
        <>
          <rect x={-W} y={ground - H * 0.02} width={W * 3} height={H * 0.04} fill="#9fb9a0" />
          <circle cx={W * 0.78} cy={ground - H * 0.08} r={H * 0.09} fill="#7fb07a" />
          <circle cx={W * 0.86} cy={ground - H * 0.1} r={H * 0.07} fill="#8fc08e" />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={ground} width={W * 3} height={H - ground} fill={night ? "#4a4d6e" : "#d8c9ae"} />
          <rect x={-W} y={ground} width={W * 3} height={H * 0.012} fill="#b4a082" />
        </>
      ))}
    </>
  );
};

// Dusk over the river: gradient sky, sun glow, a golden pagoda silhouette
// and reflections on the water. The look of the storyboard's sunset scenes.
const Sunset: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const ground = H * 0.8;
  const spire = (cx: number, base: number, scale: number) => (
    <g transform={`translate(${cx} ${base}) scale(${scale})`}>
      <rect x={-40} y={-120} width={80} height={120} fill="#e6a53b" />
      <rect x={-60} y={-160} width={120} height={36} fill="#f0b64a" />
      <rect x={-44} y={-200} width={88} height={34} fill="#f0b64a" />
      <rect x={-26} y={-240} width={52} height={36} fill="#f0b64a" />
      <polygon points="-8,-240 8,-240 0,-330" fill="url(#bg-gold)" />
      <circle cx={0} cy={-340} r={8} fill="#ffe08a" />
    </g>
  );
  return (
    <>
      {layer(0.2, (
        <>
          <rect x={-W} y={0} width={W * 3} height={ground} fill="url(#bg-sky-sunset)" />
          <circle cx={W * 0.25} cy={H * 0.46} r={H * 0.16} fill="url(#bg-glow)" />
          <circle cx={W * 0.25} cy={H * 0.46} r={H * 0.07} fill="#ffe7a8" />
        </>
      ))}
      {layer(0.5, (
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M ${-W * 0.2 + i * W * 0.2} ${ground} q ${W * 0.05} ${-H * (0.05 + (i % 3) * 0.03)} ${W * 0.1} 0 t ${W * 0.1} 0 Z`} fill="#c98b6a" opacity={0.5} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={-W * 0.1 + i * W * 0.13} y={ground - H * (0.1 + ((i * 29) % 7) / 60)} width={W * 0.09} height={H * 0.3} fill="#b9685a" opacity={0.6} />
          ))}
          <g transform={`translate(${W * 0.7} 0)`}>{pagodaShape(ground)}</g>
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={ground} width={W * 3} height={H - ground} fill="#e89c62" />
          {/* water reflection: the pagoda mirrored below the river line, faded */}
          <g transform={`translate(${W * 0.7} 0)`} opacity={0.3}>
            <g transform={`translate(0 ${2 * ground}) scale(1 -1)`}>{pagodaShape(ground)}</g>
          </g>
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x={W * 0.2 + ((i * 97) % 60) * W * 0.012} y={ground + H * 0.03 + i * H * 0.012} width={W * (0.04 + (i % 4) * 0.02)} height={H * 0.004} rx={2} fill="#ffd27a" opacity={0.7} />
          ))}
        </>
      ))}
    </>
  );
};

// Golden Shwedagon-style pagoda: stacked gold tiers with a spire, drawn on the
// ground line at x=0. Used in the sunset scene like the board's Yangon skyline.
function pagodaShape(ground: number) {
  return (
    <g transform={`translate(0 ${ground}) scale(1.6)`}>
      <rect x={-70} y={-30} width={140} height={30} fill="#e9a52e" />
      <rect x={-56} y={-62} width={112} height={32} fill="#f2b33d" />
      <rect x={-44} y={-92} width={88} height={30} fill="#f4c24f" />
      <rect x={-30} y={-118} width={60} height={26} fill="#f2b33d" />
      <rect x={-18} y={-140} width={36} height={22} fill="#f4c24f" />
      <polygon points="-6,-140 6,-140 0,-200" fill="url(#bg-gold)" />
      <circle cx={0} cy={-206} r={6} fill="#ffe9a8" />
    </g>
  );
}

// Open park: sky, soft clouds, rounded trees and a grass lawn.
const Park: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const ground = H * 0.8;
  return (
    <>
      {layer(0.2, (
        <>
          <rect x={-W} y={0} width={W * 3} height={ground} fill="url(#bg-sky-day)" />
          <ellipse cx={W * 0.3} cy={H * 0.2} rx={W * 0.12} ry={H * 0.04} fill="#ffffff" opacity={0.8} />
          <ellipse cx={W * 0.8} cy={H * 0.28} rx={W * 0.1} ry={H * 0.035} fill="#ffffff" opacity={0.7} />
        </>
      ))}
      {layer(0.55, (
        <>
          {[0.1, 0.45, 0.9].map((tx, i) => (
            <g key={i}>
              <rect x={W * tx - 10} y={ground - H * 0.26} width={20} height={H * 0.26} fill="#8a5a33" />
              <circle cx={W * tx} cy={ground - H * 0.32} r={H * 0.14} fill="#6fae6a" />
              <circle cx={W * tx + 40} cy={ground - H * 0.28} r={H * 0.1} fill="#8fc08e" />
            </g>
          ))}
        </>
      ))}
      {layer(1, (
        <rect x={-W} y={ground} width={W * 3} height={H - ground} fill="#8fc08e" />
      ))}
    </>
  );
};
