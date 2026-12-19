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
  const haze = kind === "underwater" ? "#1f6f93" : kind === "mars" ? "#e7b6a3" : kind === "space" ? "#0b1026" : kind === "ruins" ? "#e9b98f" : kind === "camp" ? "#1c2540" : kind === "oldtown" ? "#f3e3c3" : kind === "market" ? "#f6e3c0" : kind === "village" ? "#f2b98a" : kind === "powerplant" ? "#dfe8ef" : kind === "warzone" ? "#5a4a48" : kind === "night" ? "#34405f" : kind === "sunset" ? "#f6c99a" : kind === "snow" ? "#e4eef7" : "#e8f3f9";
  // interiors keep their own colours: a haze there would wash out the room
  const INTERIOR = new Set(["room", "hall", "studio", "bedroom", "kitchen", "plain", "nightroom", "office", "hospital", "factory", "classroom", "habitat", "colony", "teashop"]);
  const layer = (factor: number, children: React.ReactNode) => (
    <g transform={`translate(${-pan * factor} 0)`}>
      {children}
      {factor < 0.5 && !INTERIOR.has(kind) && (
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
          <linearGradient id="bg-deep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3fa7c9" />
            <stop offset="55%" stopColor="#1d6b93" />
            <stop offset="100%" stopColor="#123f63" />
          </linearGradient>
          <linearGradient id="bg-mars-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d9a7b4" />
            <stop offset="60%" stopColor="#f0c3b0" />
            <stop offset="100%" stopColor="#f6d6bf" />
          </linearGradient>
          <linearGradient id="bg-space" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#05081a" />
            <stop offset="100%" stopColor="#141d3f" />
          </linearGradient>
          <linearGradient id="bg-oldtown" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bfe0f2" />
            <stop offset="1" stopColor="#f7e6c4" />
          </linearGradient>
          <linearGradient id="bg-war" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b3438" />
            <stop offset="0.6" stopColor="#8a5a44" />
            <stop offset="1" stopColor="#c9773f" />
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
        {kind === "snow" && <Snow W={W} H={H} layer={layer} />}
        {kind === "hall" && <Hall W={W} H={H} layer={layer} />}
        {kind === "studio" && <Studio W={W} H={H} />}
        {kind === "bedroom" && <Bedroom W={W} H={H} layer={layer} />}
        {kind === "nightroom" && <NightRoom W={W} H={H} />}
        {kind === "kitchen" && <Kitchen W={W} H={H} layer={layer} />}
        {kind === "office" && <Office W={W} H={H} layer={layer} />}
        {kind === "hospital" && <Hospital W={W} H={H} layer={layer} />}
        {kind === "factory" && <Factory W={W} H={H} layer={layer} />}
        {kind === "farm" && <Farm W={W} H={H} layer={layer} />}
        {kind === "sea" && <Sea W={W} H={H} layer={layer} />}
        {kind === "underwater" && <Underwater W={W} H={H} layer={layer} />}
        {kind === "habitat" && <Habitat W={W} H={H} layer={layer} />}
        {kind === "classroom" && <Classroom W={W} H={H} layer={layer} />}
        {kind === "mars" && <Mars W={W} H={H} layer={layer} />}
        {kind === "colony" && <Colony W={W} H={H} layer={layer} />}
        {kind === "space" && <Space W={W} H={H} layer={layer} />}
        {kind === "ruins" && <Ruins W={W} H={H} layer={layer} />}
        {kind === "camp" && <Camp W={W} H={H} layer={layer} />}
        {kind === "oldtown" && <OldTown W={W} H={H} layer={layer} />}
        {kind === "warzone" && <WarZone W={W} H={H} layer={layer} />}
        {kind === "market" && <Market W={W} H={H} layer={layer} />}
        {kind === "teashop" && <TeaShop W={W} H={H} layer={layer} />}
        {kind === "village" && <Village W={W} H={H} layer={layer} />}
        {kind === "powerplant" && <PowerPlant W={W} H={H} layer={layer} />}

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

// Snowy village: a row of houses with warm windows, pines, snow on the ground (night-free winter street).
const Snow: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  const houses = Array.from({ length: 9 }, (_, i) => i);
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H * 0.6} fill="#cfe0ee" />
      {layer(0.2, (
        <>
          {houses.map((i) => {
            const x = i * 340 - 200;
            return (
              <g key={i}>
                <rect x={x} y={groundY - 170} width={210} height={170} fill={["#f4efe6", "#dfe8ef", "#e9d9c6"][i % 3]} />
                <polygon points={`${x - 12},${groundY - 170} ${x + 105},${groundY - 252} ${x + 222},${groundY - 170}`} fill="#8c4a3a" />
                <rect x={x + 26} y={groundY - 120} width={40} height={44} fill="#f2c14e" opacity={0.85} />
                <rect x={x + 130} y={groundY - 120} width={40} height={44} fill="#f2c14e" opacity={0.85} />
              </g>
            );
          })}
        </>
      ))}
      {layer(0.55, (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const x = i * 180 - 60;
            return (
              <g key={i}>
                <polygon points={`${x},${groundY - 40} ${x + 34},${groundY - 150} ${x + 68},${groundY - 40}`} fill="#3b6b57" />
                <polygon points={`${x + 10},${groundY - 90} ${x + 34},${groundY - 150} ${x + 58},${groundY - 90}`} fill="#ffffff" opacity={0.9} />
              </g>
            );
          })}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#f5f9fc" />
          <rect x={-W} y={groundY} width={3 * W} height={10} fill="#cfdde9" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={i * 520} y1={groundY + 40} x2={i * 520 + 300} y2={groundY + 40} stroke="#dbe6ef" strokeWidth={6} />
          ))}
        </>
      ))}
    </>
  );
};

// Indoor hall: back wall with a red stage band, bleachers in rows, pennants on a line, a wood floor (no scoreboard text).
const Hall: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#efe6d6" />
      {layer(0.4, (
        <>
          <rect x={W * 0.2} y={H * 0.36} width={W * 0.6} height={H * 0.28} fill="#d1473a" />
          {Array.from({ length: 26 }, (_, i) => (
            <polygon key={i} points={`${i * 90 - 40},${H * 0.12} ${i * 90 + 8},${H * 0.12} ${i * 90 - 16},${H * 0.2}`} fill={["#2b4c8c", "#d1473a", "#f4f4f4"][i % 3]} />
          ))}
        </>
      ))}
      {layer(0.8, (
        <>
          {[0, 1, 2, 3].map((r) => (
            <rect key={r} x={-W * 0.2} y={floorY - 170 - r * 34} width={W * 1.4} height={30} fill={["#8a8f9c", "#6c7384", "#5a6070", "#4c5263"][r]} />
          ))}
          {Array.from({ length: 80 }, (_, i) => (
            <circle key={i} cx={-W * 0.2 + (i * 53) % (W * 1.4)} cy={floorY - 160 - Math.floor(i / 20) * 34} r={6} fill={["#2b4c8c", "#3f9a6b", "#d1473a", "#222"][i % 4]} />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#c98a52" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={i * 300 - 500} y1={floorY} x2={i * 300 - 200} y2={H} stroke="#b07540" strokeWidth={4} />
          ))}
        </>
      ))}
    </>
  );
};

// TV studio: a blue backdrop, a screen frame, a presenter's desk, a LIVE bug and a countdown badge.
const Studio: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const deskY = H * 0.7;
  return (
    <>
      <rect x={0} y={0} width={W} height={H} fill="#1d3360" />
      <rect x={W * 0.12} y={H * 0.14} width={W * 0.76} height={H * 0.44} rx={10} fill="#2b4c8c" stroke="#101c36" strokeWidth={10} />
      <rect x={W * 0.14} y={H * 0.16} width={W * 0.72} height={H * 0.4} rx={6} fill="#163a7a" />
      <rect x={0} y={deskY} width={W} height={H - deskY} fill="#1a2a4c" />
      <rect x={W * 0.2} y={deskY - 12} width={W * 0.6} height={26} rx={6} fill="#f4f4f4" />
      <rect x={W * 0.2} y={deskY + 14} width={W * 0.6} height={H - deskY} fill="#2b4c8c" />
      <rect x={W * 0.04} y={H * 0.05} width={W * 0.1} height={H * 0.06} rx={6} fill="#d1473a" />
      <circle cx={W * 0.05} cy={H * 0.08} r={6} fill="#ffffff" />
      <text x={W * 0.075} y={H * 0.095} fontSize={H * 0.032} fontWeight={700} fill="#ffffff" fontFamily="sans-serif">LIVE</text>
      <circle cx={W * 0.93} cy={H * 0.08} r={H * 0.04} fill="#ffffff" opacity={0.9} />
      <text x={W * 0.93} y={H * 0.095} textAnchor="middle" fontSize={H * 0.045} fontWeight={700} fill="#1d3360" fontFamily="sans-serif">5</text>
    </>
  );
};

// Bedroom at night (tab01): dark wall, a window onto the moon, a rug and a lamp-lit floor. Interior.
const NightRoom: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const floorY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#263466" />
      <rect x={W * 0.1} y={H * 0.14} width={W * 0.24} height={H * 0.34} fill="#0e1636" stroke="#5b6fae" strokeWidth={12} />
      <circle cx={W * 0.22} cy={H * 0.24} r={H * 0.06} fill="#fff4c4" />
      <circle cx={W * 0.22} cy={H * 0.24} r={H * 0.12} fill="url(#bg-glow)" opacity={0.5} />
      <line x1={W * 0.22} y1={H * 0.14} x2={W * 0.22} y2={H * 0.48} stroke="#5b6fae" strokeWidth={6} />
      <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#4a3b5c" />
      <ellipse cx={W * 0.5} cy={floorY + H * 0.05} rx={W * 0.3} ry={H * 0.03} fill="#6b5a86" opacity={0.6} />
    </>
  );
};

// Bedroom: blue wall, a window onto snow, posters, a door, a wood floor. The bed and chair are props.
const Bedroom: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#a9c2e0" />
      {layer(0.35, (
        <>
          <rect x={W * 0.1} y={H * 0.16} width={W * 0.2} height={H * 0.3} fill="#f4f8fb" />
          <rect x={W * 0.12} y={H * 0.18} width={W * 0.16} height={H * 0.26} fill="#7fa8cf" />
          <rect x={W * 0.22} y={H * 0.16} width={W * 0.02} height={H * 0.3} fill="#e8a33d" />
          <rect x={W * 0.55} y={H * 0.14} width={W * 0.12} height={H * 0.2} fill="#e0523a" />
          <circle cx={W * 0.61} cy={H * 0.22} r={H * 0.05} fill="#e8a33d" />
          <rect x={W * 0.78} y={H * 0.2} width={W * 0.1} height={H * 0.4} fill="#eef3f7" />
        </>
      ))}
      {layer(1, (
        <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#b8793f" />
      ))}
    </>
  );
};

// Kitchen: cream wall, cabinets on top, a window, a green and white checker floor (the table and fridge are props).
const Kitchen: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#efe9dc" />
      {layer(0.35, (
        <>
          <rect x={W * 0.05} y={H * 0.12} width={W * 0.26} height={H * 0.12} fill="#f7f2e8" stroke="#d8cfbd" strokeWidth={4} />
          <rect x={W * 0.7} y={H * 0.12} width={W * 0.26} height={H * 0.12} fill="#f7f2e8" stroke="#d8cfbd" strokeWidth={4} />
          <rect x={W * 0.4} y={H * 0.18} width={W * 0.18} height={H * 0.2} fill="#cfe0ee" stroke="#b9c9d6" strokeWidth={6} />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#3f8f5a" />
          {/* checker tiles over the whole floor: 80 px squares in 60 px rows, from the far left to the far right */}
          {Array.from({ length: 72 * 6 }, (_, i) => {
            const col = i % 72, row = Math.floor(i / 72);
            return (col + row) % 2 === 0 ? (
              <rect key={i} x={-W + col * 80} y={floorY + row * 60} width={80} height={60} fill="#f4f4f4" />
            ) : null;
          })}
        </>
      ))}
    </>
  );
};

// Office: grey-blue wall with a row of windows and blinds, a wall clock, two desks with
// monitors and chairs along the back, a filing cabinet and a water cooler, a pale carpet floor.
const Office: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  const desk = (x: number, key: string) => (
    <g key={key}>
      <rect x={x} y={floorY - H * 0.13} width={W * 0.16} height={H * 0.02} fill="#8a6a4a" />
      <rect x={x + W * 0.01} y={floorY - H * 0.11} width={W * 0.012} height={H * 0.11} fill="#6e5238" />
      <rect x={x + W * 0.138} y={floorY - H * 0.11} width={W * 0.012} height={H * 0.11} fill="#6e5238" />
      <rect x={x + W * 0.04} y={floorY - H * 0.25} width={W * 0.08} height={H * 0.1} rx={4} fill="#2e3440" />
      <rect x={x + W * 0.046} y={floorY - H * 0.24} width={W * 0.068} height={H * 0.08} fill="#7fb3e0" />
      <rect x={x + W * 0.075} y={floorY - H * 0.15} width={W * 0.01} height={H * 0.02} fill="#2e3440" />
      <rect x={x + W * 0.05} y={floorY - H * 0.06} width={W * 0.06} height={H * 0.06} rx={6} fill="#3b4a6b" opacity={0.85} />
    </g>
  );
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#dfe4e8" />
      {layer(0.35, (
        <>
          {[0.08, 0.36, 0.64].map((fx, i) => (
            <g key={`w${i}`}>
              <rect x={W * fx} y={H * 0.1} width={W * 0.22} height={H * 0.3} fill="#a9d6ee" stroke="#b8c2cc" strokeWidth={8} />
              {Array.from({ length: 9 }, (_, j) => (
                <rect key={j} x={W * fx} y={H * 0.1 + j * H * 0.026} width={W * 0.22} height={H * 0.012} fill="#f4f6f8" opacity={0.85} />
              ))}
            </g>
          ))}
          <circle cx={W * 0.93} cy={H * 0.18} r={H * 0.05} fill="#fff" stroke="#2e3440" strokeWidth={5} />
          <line x1={W * 0.93} y1={H * 0.18} x2={W * 0.93} y2={H * 0.145} stroke="#2e3440" strokeWidth={4} />
          <line x1={W * 0.93} y1={H * 0.18} x2={W * 0.945} y2={H * 0.19} stroke="#2e3440" strokeWidth={4} />
          <rect x={-W} y={floorY - H * 0.02} width={3 * W} height={H * 0.02} fill="#b8c2cc" />
        </>
      ))}
      {layer(0.6, (
        <>
          {desk(W * 0.02, "d1")}
          {desk(W * 0.78, "d2")}
          <rect x={W * 0.24} y={floorY - H * 0.22} width={W * 0.06} height={H * 0.22} fill="#9aa6b2" />
          {[0, 1, 2].map((j) => <rect key={j} x={W * 0.25} y={floorY - H * 0.2 + j * H * 0.07} width={W * 0.04} height={H * 0.05} fill="#b8c2cc" />)}
          <rect x={W * 0.7} y={floorY - H * 0.14} width={W * 0.035} height={H * 0.14} fill="#c9d2da" />
          <rect x={W * 0.703} y={floorY - H * 0.21} width={W * 0.029} height={H * 0.07} rx={8} fill="#8fc6ea" opacity={0.9} />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#c7ccd3" />
          {Array.from({ length: 20 }, (_, i) => (
            <line key={i} x1={-W + i * W * 0.15} y1={H} x2={W * 0.5 + (i - 10) * W * 0.04} y2={floorY} stroke="#b3b9c2" strokeWidth={2} />
          ))}
        </>
      ))}
    </>
  );
};

// Hospital ward: mint wall with a red-cross sign, a window, a hospital bed with rails,
// a drip stand, a privacy curtain on a rail, and a pale tiled floor.
const Hospital: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#dcefe9" />
      <rect x={-W} y={floorY - H * 0.24} width={3 * W} height={H * 0.24} fill="#c4e2d8" />
      {layer(0.35, (
        <>
          <rect x={W * 0.42} y={H * 0.08} width={W * 0.08} height={H * 0.12} rx={8} fill="#fff" />
          <rect x={W * 0.452} y={H * 0.095} width={W * 0.016} height={H * 0.09} fill="#d1473a" />
          <rect x={W * 0.43} y={H * 0.13} width={W * 0.06} height={H * 0.022} fill="#d1473a" />
          <rect x={W * 0.6} y={H * 0.12} width={W * 0.2} height={H * 0.28} fill="#a9d6ee" stroke="#f4f8fb" strokeWidth={10} />
          <line x1={W * 0.7} y1={H * 0.12} x2={W * 0.7} y2={H * 0.4} stroke="#f4f8fb" strokeWidth={8} />
          <line x1={-W} y1={H * 0.06} x2={W * 0.34} y2={H * 0.06} stroke="#9aa6b2" strokeWidth={6} />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={W * 0.02 + i * W * 0.04} y={H * 0.06} width={W * 0.04} height={floorY - H * 0.08} fill={i % 2 ? "#9fcfe0" : "#b6dbe8"} opacity={0.9} />
          ))}
        </>
      ))}
      {layer(0.6, (
        <>
          <rect x={W * 0.78} y={floorY - H * 0.18} width={W * 0.2} height={H * 0.05} rx={10} fill="#f4f8fb" stroke="#9aa6b2" strokeWidth={4} />
          <rect x={W * 0.78} y={floorY - H * 0.21} width={W * 0.05} height={H * 0.04} rx={10} fill="#ffffff" />
          <rect x={W * 0.775} y={floorY - H * 0.27} width={W * 0.01} height={H * 0.27} fill="#7d8ea0" />
          <rect x={W * 0.975} y={floorY - H * 0.22} width={W * 0.01} height={H * 0.22} fill="#7d8ea0" />
          <rect x={W * 0.79} y={floorY - H * 0.13} width={W * 0.18} height={H * 0.13} fill="#7d8ea0" opacity={0.25} />
          <rect x={W * 0.73} y={floorY - H * 0.4} width={W * 0.006} height={H * 0.4} fill="#7d8ea0" />
          <rect x={W * 0.718} y={floorY - H * 0.4} width={W * 0.03} height={H * 0.008} fill="#7d8ea0" />
          <rect x={W * 0.722} y={floorY - H * 0.39} width={W * 0.022} height={H * 0.06} rx={8} fill="#cfe8f5" stroke="#7d8ea0" strokeWidth={2} />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#eef4f2" />
          {Array.from({ length: 40 }, (_, i) => (
            <line key={i} x1={-W + i * W * 0.075} y1={floorY} x2={-W + i * W * 0.075} y2={H} stroke="#d6e2de" strokeWidth={2} />
          ))}
          <line x1={-W} y1={floorY + H * 0.1} x2={2 * W} y2={floorY + H * 0.1} stroke="#d6e2de" strokeWidth={2} />
        </>
      ))}
    </>
  );
};

// Factory floor: steel wall with tall windows, pipes and a hazard-striped beam, gears,
// a conveyor belt carrying boxes and a jointed robot arm, a concrete floor with a yellow line.
const Factory: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  const gear = (cx: number, cy: number, r: number, key: string) => (
    <g key={key}>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={cx - r * 0.18} y={cy - r * 1.25} width={r * 0.36} height={r * 0.4} fill="#6b7480"
          transform={`rotate(${i * 45} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="#6b7480" />
      <circle cx={cx} cy={cy} r={r * 0.35} fill="#9aa3ad" />
    </g>
  );
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#9aa3ad" />
      {layer(0.3, (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <rect x={-W * 0.2 + i * W * 0.24} y={H * 0.06} width={W * 0.14} height={H * 0.3} fill="#cfe0ee" opacity={0.9} />
              <line x1={-W * 0.2 + i * W * 0.24 + W * 0.07} y1={H * 0.06} x2={-W * 0.2 + i * W * 0.24 + W * 0.07} y2={H * 0.36} stroke="#7d8790" strokeWidth={6} />
            </g>
          ))}
          <rect x={-W} y={H * 0.4} width={3 * W} height={H * 0.035} fill="#f2a33a" />
          {Array.from({ length: 60 }, (_, i) => (
            <polygon key={i} points={`${-W + i * 60},${H * 0.4} ${-W + i * 60 + 30},${H * 0.4} ${-W + i * 60},${H * 0.435}`} fill="#2e3440" />
          ))}
          <rect x={-W} y={H * 0.46} width={3 * W} height={H * 0.02} fill="#7d8790" />
          <rect x={-W} y={H * 0.5} width={3 * W} height={H * 0.012} fill="#b0763a" />
          {gear(W * 0.12, H * 0.58, H * 0.05, "g1")}
          {gear(W * 0.19, H * 0.55, H * 0.03, "g2")}
        </>
      ))}
      {layer(0.65, (
        <>
          <rect x={W * 0.35} y={floorY - H * 0.1} width={W * 0.6} height={H * 0.05} rx={H * 0.025} fill="#3b4048" />
          {Array.from({ length: 12 }, (_, i) => (
            <circle key={i} cx={W * 0.37 + i * W * 0.051} cy={floorY - H * 0.075} r={H * 0.016} fill="#6b7480" />
          ))}
          {[0.4, 0.55, 0.7, 0.85].map((fx, i) => (
            <g key={`b${i}`}>
              <rect x={W * fx} y={floorY - H * 0.17} width={W * 0.06} height={H * 0.07} fill="#c99a5b" />
              <line x1={W * fx} y1={floorY - H * 0.135} x2={W * (fx + 0.06)} y2={floorY - H * 0.135} stroke="#a77b42" strokeWidth={4} />
            </g>
          ))}
          <rect x={W * 0.36} y={floorY - H * 0.05} width={W * 0.02} height={H * 0.05} fill="#3b4048" />
          <rect x={W * 0.92} y={floorY - H * 0.05} width={W * 0.02} height={H * 0.05} fill="#3b4048" />
          {/* robot arm above the belt */}
          <rect x={W * 0.6} y={floorY - H * 0.5} width={W * 0.05} height={H * 0.04} fill="#f2a33a" />
          <rect x={W * 0.618} y={floorY - H * 0.46} width={W * 0.014} height={H * 0.16} fill="#f2a33a" transform={`rotate(-25 ${W * 0.625} ${floorY - H * 0.46})`} />
          <rect x={W * 0.66} y={floorY - H * 0.33} width={W * 0.012} height={H * 0.11} fill="#e0892a" transform={`rotate(20 ${W * 0.666} ${floorY - H * 0.33})`} />
          <circle cx={W * 0.663} cy={floorY - H * 0.33} r={H * 0.018} fill="#3b4048" />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#7d858e" />
          <rect x={-W} y={floorY + H * 0.12} width={3 * W} height={H * 0.012} fill="#f2c14e" />
        </>
      ))}
    </>
  );
};

// Farm: a rice paddy under the sky; far hills, a farmhouse on stilts, terraced green rows with
// water between them, rice seedlings in the near row, and a dirt bund the figure stands on.
const Farm: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-sky-day)" />
      {layer(0.15, (
        <>
          <ellipse cx={W * 0.2} cy={H * 0.5} rx={W * 0.5} ry={H * 0.2} fill="#8fb8a0" />
          <ellipse cx={W * 0.85} cy={H * 0.52} rx={W * 0.55} ry={H * 0.22} fill="#7faa90" />
        </>
      ))}
      {layer(0.35, (
        <>
          <rect x={W * 0.7} y={H * 0.42} width={W * 0.1} height={H * 0.07} fill="#b0763a" />
          <polygon points={`${W * 0.68},${H * 0.43} ${W * 0.75},${H * 0.36} ${W * 0.82},${H * 0.43}`} fill="#7a4c28" />
          {[0.71, 0.74, 0.77, 0.79].map((fx, i) => <rect key={i} x={W * fx} y={H * 0.49} width={W * 0.006} height={H * 0.05} fill="#7a4c28" />)}
          {Array.from({ length: 4 }, (_, i) => (
            <g key={i}>
              <rect x={-W} y={H * (0.54 + i * 0.06)} width={3 * W} height={H * 0.045} fill={i % 2 ? "#8cc26b" : "#7bb35e"} />
              <rect x={-W} y={H * (0.585 + i * 0.06)} width={3 * W} height={H * 0.015} fill="#a9d6ee" opacity={0.8} />
            </g>
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#b98a5a" />
          {Array.from({ length: 50 }, (_, i) => (
            <g key={i}>
              <line x1={-W + i * 60} y1={groundY - 4} x2={-W + i * 60 - 8} y2={groundY - 30} stroke="#5f9e4a" strokeWidth={4} />
              <line x1={-W + i * 60} y1={groundY - 4} x2={-W + i * 60 + 8} y2={groundY - 28} stroke="#6fae5a" strokeWidth={4} />
            </g>
          ))}
        </>
      ))}
    </>
  );
};

// Classroom: cream wall with a green chalkboard (chalk lines and a sum), a world map, a clock,
// rows of small desks, and a wood floor.
const Classroom: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#efe3c8" />
      {layer(0.35, (
        <>
          <rect x={W * 0.18} y={H * 0.1} width={W * 0.5} height={H * 0.3} fill="#2f5d46" stroke="#8a5a33" strokeWidth={12} />
          <path d={`M ${W * 0.22} ${H * 0.18} q ${W * 0.04} ${-H * 0.04} ${W * 0.08} 0 t ${W * 0.08} 0`} stroke="#eaf2ea" strokeWidth={5} fill="none" />
          <line x1={W * 0.22} y1={H * 0.26} x2={W * 0.42} y2={H * 0.26} stroke="#eaf2ea" strokeWidth={4} />
          <line x1={W * 0.22} y1={H * 0.31} x2={W * 0.36} y2={H * 0.31} stroke="#eaf2ea" strokeWidth={4} />
          <text x={W * 0.5} y={H * 0.29} fontSize={H * 0.07} fill="#eaf2ea" fontFamily="sans-serif">2+2</text>
          <rect x={W * 0.18} y={H * 0.4} width={W * 0.5} height={H * 0.015} fill="#8a5a33" />
          <rect x={W * 0.74} y={H * 0.12} width={W * 0.16} height={H * 0.18} fill="#cfe0ee" stroke="#8a5a33" strokeWidth={6} />
          <ellipse cx={W * 0.79} cy={H * 0.2} rx={W * 0.03} ry={H * 0.04} fill="#8cc26b" />
          <ellipse cx={W * 0.85} cy={H * 0.23} rx={W * 0.025} ry={H * 0.035} fill="#8cc26b" />
          <circle cx={W * 0.08} cy={H * 0.18} r={H * 0.05} fill="#fff" stroke="#2e3440" strokeWidth={5} />
          <line x1={W * 0.08} y1={H * 0.18} x2={W * 0.08} y2={H * 0.145} stroke="#2e3440" strokeWidth={4} />
        </>
      ))}
      {layer(0.7, (
        <>
          {[0.05, 0.3, 0.75].map((fx, i) => (
            <g key={i}>
              <rect x={W * fx} y={floorY - H * 0.1} width={W * 0.12} height={H * 0.018} fill="#b0763a" />
              <rect x={W * (fx + 0.01)} y={floorY - H * 0.085} width={W * 0.01} height={H * 0.085} fill="#8a5a33" />
              <rect x={W * (fx + 0.1)} y={floorY - H * 0.085} width={W * 0.01} height={H * 0.085} fill="#8a5a33" />
            </g>
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#d9a77a" />
          {Array.from({ length: 14 }, (_, i) => (
            <line key={i} x1={-W + i * W * 0.3} y1={H} x2={W * 0.5 + (i - 7) * W * 0.05} y2={floorY} stroke="#c4935f" strokeWidth={3} opacity={0.5} />
          ))}
        </>
      ))}
    </>
  );
};

// Sea: open water under the sky seen from a wooden pier; a far island and sailboat on the
// horizon, rows of wave crests getting bigger toward the front, and the pier deck the cast stands on.
const Sea: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  const horizon = H * 0.46;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-sky-day)" />
      <rect x={-W} y={horizon} width={3 * W} height={H - horizon} fill="#2f7fb5" />
      {layer(0.15, (
        <>
          <ellipse cx={W * 0.78} cy={horizon} rx={W * 0.12} ry={H * 0.05} fill="#6f9e7c" />
          <ellipse cx={W * 0.86} cy={horizon} rx={W * 0.07} ry={H * 0.035} fill="#5f8e6c" />
          <rect x={-W} y={horizon} width={3 * W} height={H * 0.02} fill="#5aa0cf" />
        </>
      ))}
      {layer(0.35, (
        <>
          <polygon points={`${W * 0.5},${H * 0.505} ${W * 0.58},${H * 0.505} ${W * 0.565},${H * 0.525} ${W * 0.515},${H * 0.525}`} fill="#f4efe4" />
          <line x1={W * 0.54} y1={H * 0.505} x2={W * 0.54} y2={H * 0.42} stroke="#5e3d27" strokeWidth={3} />
          <polygon points={`${W * 0.542},${H * 0.425} ${W * 0.542},${H * 0.5} ${W * 0.58},${H * 0.5}`} fill="#f2a33a" />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={i} d={`M ${-W + i * 110} ${H * 0.56} q 20 -9 40 0`} stroke="#8cc4e8" strokeWidth={3} fill="none" />
          ))}
        </>
      ))}
      {layer(0.7, (
        <>
          <rect x={-W} y={H * 0.62} width={3 * W} height={groundY - H * 0.62} fill="#2a72a6" />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M ${-W + i * 140 + (i % 2) * 60} ${H * (0.66 + (i % 3) * 0.04)} q 30 -14 60 0`} stroke="#bfe0f5" strokeWidth={4} fill="none" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#a8774c" />
          {Array.from({ length: 40 }, (_, i) => (
            <line key={i} x1={-W + i * 90} y1={groundY} x2={-W + i * 90} y2={H} stroke="#8a5f3a" strokeWidth={3} />
          ))}
          <rect x={-W} y={groundY} width={3 * W} height={H * 0.012} fill="#c69465" />
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={-W + i * 360} y={groundY - H * 0.07} width={W * 0.012} height={H * 0.07} fill="#7a4c28" />
          ))}
        </>
      ))}
    </>
  );
};

// Underwater: deep water fading from teal to navy, light rays from the surface, a far glass-dome
// city glowing on the seabed, rocks and swaying weed in the middle, and a sandy floor with pebbles.
const Underwater: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-deep)" />
      {[0.1, 0.32, 0.55, 0.8].map((fx, i) => (
        <polygon key={i} points={`${W * fx},0 ${W * (fx + 0.08)},0 ${W * (fx + 0.2)},${H * 0.8} ${W * (fx + 0.06)},${H * 0.8}`} fill="#bfefff" opacity={0.1} />
      ))}
      {layer(0.15, (
        <>
          {[0.15, 0.62, 1.1].map((fx, i) => (
            <g key={i}>
              <ellipse cx={W * fx} cy={H * 0.62} rx={W * 0.09} ry={H * 0.11} fill="#7fd3ef" opacity={0.35} />
              {[-0.05, -0.02, 0.01, 0.04].map((dx, j) => (
                <rect key={j} x={W * (fx + dx)} y={H * (0.55 + (j % 2) * 0.03)} width={W * 0.02} height={H * (0.07 - (j % 2) * 0.03)} fill="#f2c14e" opacity={0.55} />
              ))}
              <rect x={W * (fx - 0.1)} y={H * 0.62} width={W * 0.2} height={H * 0.02} fill="#0f3550" opacity={0.5} />
            </g>
          ))}
          <rect x={-W} y={H * 0.63} width={3 * W} height={H * 0.05} fill="#18557a" />
        </>
      ))}
      {layer(0.5, (
        <>
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 300} cy={H * 0.73} rx={W * 0.07} ry={H * 0.06} fill="#2b5f73" />
          ))}
          {Array.from({ length: 18 }, (_, i) => (
            <path key={`w${i}`} d={`M ${-W + i * 200 + 80} ${H * 0.76} q -18 -40 0 -80 q 18 -40 0 -80`} stroke="#3e9a6a" strokeWidth={7} fill="none" strokeLinecap="round" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#d8c08a" />
          <rect x={-W} y={groundY} width={3 * W} height={H * 0.012} fill="#c3a56f" />
          {Array.from({ length: 40 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 95 + (i % 3) * 20} cy={groundY + H * (0.05 + (i % 4) * 0.035)} rx={10 + (i % 3) * 4} ry={5} fill="#b89a64" />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={`b${i}`} cx={-W + i * 260 + 40} cy={H * (0.2 + (i % 5) * 0.1)} r={6 + (i % 3) * 3} fill="none" stroke="#d8f6ff" strokeWidth={2} opacity={0.6} />
          ))}
        </>
      ))}
    </>
  );
};

// Habitat: inside an underwater home; curved steel walls with rivets, a big round window onto the
// blue water with passing fish, a pipe along the ceiling, a lit panel, and a rubber floor.
const Habitat: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  const cx = W * 0.62;
  const cy = H * 0.34;
  const r = H * 0.25;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#c9d3da" />
      {layer(0.35, (
        <>
          <circle cx={cx} cy={cy} r={r + 22} fill="#8a96a1" />
          <circle cx={cx} cy={cy} r={r} fill="url(#bg-deep)" />
          <polygon points={`${cx - r * 0.5},${cy - r} ${cx - r * 0.25},${cy - r} ${cx + r * 0.2},${cy + r} ${cx - r * 0.1},${cy + r}`} fill="#bfefff" opacity={0.15} />
          {[[-0.4, -0.2], [0.2, 0.1], [-0.1, 0.45]].map(([dx, dy], i) => (
            <g key={i} transform={`translate(${cx + r * dx} ${cy + r * dy})`}>
              <ellipse cx={0} cy={0} rx={22} ry={10} fill="#c8d8e4" />
              <polygon points="20,0 34,-9 34,9" fill="#c8d8e4" />
            </g>
          ))}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={`r${i}`} cx={cx + Math.cos(a) * (r + 11)} cy={cy + Math.sin(a) * (r + 11)} r={4} fill="#5d6873" />;
          })}
          <rect x={W * 0.1} y={H * 0.16} width={W * 0.14} height={H * 0.18} rx={8} fill="#2e3440" />
          <rect x={W * 0.115} y={H * 0.18} width={W * 0.11} height={H * 0.03} fill="#4fd1a5" />
          <rect x={W * 0.115} y={H * 0.23} width={W * 0.07} height={H * 0.03} fill="#f2c14e" />
          <rect x={W * 0.115} y={H * 0.28} width={W * 0.09} height={H * 0.03} fill="#4fd1a5" />
        </>
      ))}
      {layer(0.7, (
        <>
          <rect x={-W} y={H * 0.04} width={3 * W} height={H * 0.035} fill="#9aa5ae" />
          {Array.from({ length: 16 }, (_, i) => (
            <rect key={i} x={-W + i * 220} y={H * 0.03} width={W * 0.012} height={H * 0.055} fill="#7a858f" />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={`s${i}`} x={-W + i * 340} y={H * 0.08} width={W * 0.01} height={floorY - H * 0.08} fill="#b3bec6" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#5d6873" />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-W + i * 120} y={floorY} width={4} height={H - floorY} fill="#4b5560" />
          ))}
          <rect x={-W} y={floorY} width={3 * W} height={H * 0.012} fill="#7a858f" />
        </>
      ))}
    </>
  );
};

// Mars: the red desert under a pale pink sky; the Earth as a small blue star high up, far mesas,
// a far glass-dome colony with a landed rocket, rocks and craters near the front, rust-red ground.
const MarsEarth: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r={22} fill="#ffffff" opacity={0.25} />
    <circle cx={x} cy={y} r={9} fill="#5aa9ee" />
    <circle cx={x - 2} cy={y - 2} r={3} fill="#6fc36a" />
  </g>
);
const Mars: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-mars-sky)" />
      {layer(0.05, <MarsEarth x={W * 0.62} y={H * 0.14} />)}
      {layer(0.15, (
        <>
          {[-0.6, -0.1, 0.25, 0.7, 1.2, 1.6].map((fx, i) => (
            <path key={i} d={`M ${W * fx} ${H * 0.58} l ${W * 0.04} ${-H * (0.09 + (i % 2) * 0.04)} h ${W * 0.12} l ${W * 0.05} ${H * (0.09 + (i % 2) * 0.04)} Z`} fill="#c98a73" />
          ))}
          <rect x={-W} y={H * 0.575} width={3 * W} height={H * 0.05} fill="#c47a5e" />
        </>
      ))}
      {layer(0.35, (
        <>
          <path d={`M ${W * 0.06} ${H * 0.64} A ${W * 0.08} ${H * 0.1} 0 0 1 ${W * 0.22} ${H * 0.64} Z`} fill="#cfe9f2" opacity={0.6} />
          {[0.09, 0.12, 0.155, 0.185].map((fx, i) => (
            <rect key={i} x={W * fx} y={H * (0.585 + (i % 2) * 0.02)} width={W * 0.018} height={H * (0.055 - (i % 2) * 0.02)} fill="#e9e4d8" opacity={0.85} />
          ))}
          <path d={`M ${W * 0.06} ${H * 0.64} A ${W * 0.08} ${H * 0.1} 0 0 1 ${W * 0.22} ${H * 0.64}`} fill="none" stroke="#ffffff" strokeWidth={3} />
          <polygon points={`${W * 0.3},${H * 0.64} ${W * 0.305},${H * 0.55} ${W * 0.31},${H * 0.64}`} fill="#e9e4d8" />
          <rect x={-W} y={H * 0.635} width={3 * W} height={groundY - H * 0.635} fill="#b8644a" />
        </>
      ))}
      {layer(0.7, (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 230 + (i % 3) * 40} cy={H * (0.7 + (i % 3) * 0.03)} rx={W * (0.03 + (i % 2) * 0.015)} ry={H * 0.012} fill="#9e5139" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#a9553c" />
          <rect x={-W} y={groundY} width={3 * W} height={H * 0.012} fill="#c46c4f" />
          {Array.from({ length: 22 }, (_, i) => (
            <path key={i} d={`M ${-W + i * 170 + (i % 4) * 30} ${groundY + H * (0.06 + (i % 3) * 0.05)} q 14 -22 30 -6 q 12 -10 18 6 Z`} fill="#7f3b29" />
          ))}
        </>
      ))}
    </>
  );
};

// Colony: inside a Mars dome; a tall curved glass wall looking out on the red desert and the pink sky
// with the Earth as a blue dot, racks of vegetables under purple grow lights, a pressure panel, a metal floor.
const Colony: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const floorY = H * 0.74;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={floorY} fill="#d8d2cc" />
      {layer(0.35, (
        <>
          <path d={`M ${W * 0.3} ${floorY} L ${W * 0.3} ${H * 0.3} Q ${W * 0.62} ${H * -0.08} ${W * 0.94} ${H * 0.3} L ${W * 0.94} ${floorY} Z`} fill="url(#bg-mars-sky)" />
          <rect x={W * 0.3} y={H * 0.54} width={W * 0.64} height={floorY - H * 0.54} fill="#b8644a" />
          <path d={`M ${W * 0.3} ${H * 0.56} l ${W * 0.08} ${-H * 0.06} h ${W * 0.1} l ${W * 0.05} ${H * 0.06} Z`} fill="#c98a73" />
          <path d={`M ${W * 0.7} ${H * 0.56} l ${W * 0.05} ${-H * 0.08} h ${W * 0.08} l ${W * 0.06} ${H * 0.08} Z`} fill="#c98a73" />
          <MarsEarth x={W * 0.74} y={H * 0.2} />
          {[0.46, 0.62, 0.78].map((fx, i) => (
            <line key={i} x1={W * fx} y1={floorY} x2={W * fx} y2={H * (i === 1 ? 0.07 : 0.13)} stroke="#8a96a1" strokeWidth={10} />
          ))}
          <path d={`M ${W * 0.3} ${floorY} L ${W * 0.3} ${H * 0.3} Q ${W * 0.62} ${H * -0.08} ${W * 0.94} ${H * 0.3} L ${W * 0.94} ${floorY}`} fill="none" stroke="#8a96a1" strokeWidth={22} />
          <line x1={W * 0.3} y1={H * 0.42} x2={W * 0.94} y2={H * 0.42} stroke="#8a96a1" strokeWidth={8} />
          <polygon points={`${W * 0.5},${H * 0.12} ${W * 0.55},${H * 0.1} ${W * 0.42},${floorY} ${W * 0.37},${floorY}`} fill="#ffffff" opacity={0.12} />
          <rect x={W * 0.04} y={H * 0.12} width={W * 0.2} height={H * 0.035} rx={6} fill="#5d6873" />
          {[0.07, 0.13, 0.19].map((fx, i) => (
            <g key={i}>
              <rect x={W * (fx - 0.025)} y={H * 0.155} width={W * 0.05} height={H * 0.02} fill="#c77dff" />
              <polygon points={`${W * (fx - 0.025)},${H * 0.175} ${W * (fx + 0.025)},${H * 0.175} ${W * (fx + 0.05)},${H * 0.42} ${W * (fx - 0.05)},${H * 0.42}`} fill="#c77dff" opacity={0.18} />
            </g>
          ))}
          {[0.42, 0.56].map((fy, j) => (
            <g key={j}>
              <rect x={W * 0.02} y={H * fy} width={W * 0.23} height={H * 0.018} fill="#8a96a1" />
              {Array.from({ length: 7 }, (_, i) => (
                <g key={i} transform={`translate(${W * (0.04 + i * 0.03)} ${H * fy})`}>
                  <path d="M 0 0 q -14 -20 -4 -34 q 4 14 4 34 q 2 -24 14 -30 q 2 18 -14 30" fill={i % 2 ? "#4fae78" : "#3e9a6a"} />
                </g>
              ))}
            </g>
          ))}
        </>
      ))}
      {layer(0.7, (
        <>
          <rect x={-W} y={H * 0.02} width={3 * W} height={H * 0.03} fill="#9aa5ae" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={-W + i * 420} y={H * 0.05} width={W * 0.01} height={floorY - H * 0.05} fill="#b9b1aa" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={floorY} width={3 * W} height={H - floorY} fill="#6b6f78" />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-W + i * 120} y={floorY} width={4} height={H - floorY} fill="#585c64" />
          ))}
          <rect x={-W} y={floorY} width={3 * W} height={H * 0.012} fill="#8a8f98" />
        </>
      ))}
    </>
  );
};

// Space: deep navy-black with stars; the blue Earth rising at the lower left, the small red Mars far
// to the right, and a walkway of an orbiting station along the bottom for the cast to stand on.
const Space: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-space)" />
      {layer(0.05, (
        <>
          {Array.from({ length: 90 }, (_, i) => (
            <circle key={i} cx={-W + ((i * 397) % (3 * W))} cy={(i * 211) % (H * 0.78)} r={1 + (i % 3)} fill="#ffffff" opacity={0.4 + (i % 4) * 0.15} />
          ))}
          <circle cx={W * 0.86} cy={H * 0.2} r={26} fill="#c4573a" />
          <circle cx={W * 0.855} cy={H * 0.19} r={8} fill="#a9462f" />
        </>
      ))}
      {layer(0.15, (
        <>
          <circle cx={W * 0.12} cy={H * 0.86} r={H * 0.42} fill="#2f7fb5" />
          <path d={`M ${W * 0.0} ${H * 0.6} q ${W * 0.06} ${-H * 0.06} ${W * 0.12} ${H * 0.02} q ${W * 0.04} ${H * 0.08} ${-W * 0.03} ${H * 0.12} q ${-W * 0.08} ${H * 0.02} ${-W * 0.09} ${-H * 0.14} Z`} fill="#4f9d69" />
          <path d={`M ${W * 0.18} ${H * 0.5} q ${W * 0.06} ${H * 0.02} ${W * 0.07} ${H * 0.1} q ${-W * 0.04} ${H * 0.04} ${-W * 0.07} ${-H * 0.02} Z`} fill="#4f9d69" />
          <circle cx={W * 0.12} cy={H * 0.86} r={H * 0.42 + 10} fill="none" stroke="#8fd0ff" strokeWidth={10} opacity={0.45} />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#3a4152" />
          <rect x={-W} y={groundY} width={3 * W} height={H * 0.014} fill="#9aa5ae" />
          {Array.from({ length: 30 }, (_, i) => (
            <rect key={i} x={-W + i * 120} y={groundY + H * 0.03} width={60} height={H * 0.025} rx={4} fill="#4fd1a5" opacity={0.35} />
          ))}
        </>
      ))}
    </>
  );
};

// Ruins: a dead city seen from a grassy hill at dusk; dark towers with no lit windows, a broken one,
// vines and trees taking the streets back, a cracked road, and the hilltop grass in front.
const Ruins: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-sky-sunset)" />
      {layer(0.15, (
        <>
          {Array.from({ length: 16 }, (_, i) => {
            const h = H * (0.18 + ((i * 37) % 5) * 0.05);
            const x = -W + i * 200 + (i % 3) * 30;
            return (
              <g key={i}>
                <rect x={x} y={H * 0.62 - h} width={W * 0.07} height={h} fill={i % 2 ? "#6e5a63" : "#5d4c57"} />
                {i % 5 === 2 && <polygon points={`${x},${H * 0.62 - h} ${x + W * 0.07},${H * 0.62 - h + 40} ${x + W * 0.07},${H * 0.62 - h - 10}`} fill="#f5a86e" />}
                {Array.from({ length: 3 }, (_, j) => (
                  <rect key={j} x={x + W * 0.012} y={H * 0.62 - h + 20 + j * 46} width={W * 0.045} height={14} fill="#43363f" />
                ))}
              </g>
            );
          })}
          <rect x={-W} y={H * 0.6} width={3 * W} height={H * 0.04} fill="#4e5a3e" />
        </>
      ))}
      {layer(0.4, (
        <>
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i} transform={`translate(${-W + i * 260 + 60} ${H * 0.66})`}>
              <rect x={-6} y={-10} width={12} height={40} fill="#5e4632" />
              <circle cx={0} cy={-34} r={46} fill={i % 2 ? "#5f8a4c" : "#6e9a56"} />
            </g>
          ))}
          <rect x={-W} y={H * 0.68} width={3 * W} height={groundY - H * 0.68} fill="#7f8f5a" />
          <path d={`M ${-W} ${H * 0.74} L ${2 * W} ${H * 0.72}`} stroke="#9a9480" strokeWidth={26} />
          {Array.from({ length: 12 }, (_, i) => (
            <path key={`c${i}`} d={`M ${-W + i * 280} ${H * 0.735} l 30 -8 l 20 10`} stroke="#6b6656" strokeWidth={3} fill="none" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <path d={`M ${-W} ${groundY} Q ${W * 0.5} ${groundY - H * 0.03} ${2 * W} ${groundY} L ${2 * W} ${H} L ${-W} ${H} Z`} fill="#6f8f45" />
          {Array.from({ length: 50 }, (_, i) => (
            <path key={i} d={`M ${-W + i * 62} ${groundY + 6} l 6 -22 l 6 22`} fill="#5b7a36" />
          ))}
        </>
      ))}
    </>
  );
};

// Camp: a clearing by a river at night; stars, a dark tree line, the river with moonlight on it,
// a few tents, and the warm glow of a campfire lighting the ground the cast stands on.
const Camp: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="#1c2540" />
      {layer(0.05, (
        <>
          {Array.from({ length: 70 }, (_, i) => (
            <circle key={i} cx={-W + ((i * 431) % (3 * W))} cy={(i * 173) % (H * 0.5)} r={1 + (i % 3)} fill="#ffffff" opacity={0.35 + (i % 4) * 0.15} />
          ))}
        </>
      ))}
      {layer(0.2, (
        <>
          {Array.from({ length: 30 }, (_, i) => (
            <polygon key={i} points={`${-W + i * 110},${H * 0.6} ${-W + i * 110 + 55},${H * (0.4 + (i % 3) * 0.04)} ${-W + i * 110 + 110},${H * 0.6}`} fill="#16301f" />
          ))}
          <rect x={-W} y={H * 0.6} width={3 * W} height={H * 0.08} fill="#2b4f7a" />
          {Array.from({ length: 20 }, (_, i) => (
            <rect key={`m${i}`} x={-W + i * 170 + (i % 2) * 40} y={H * (0.62 + (i % 3) * 0.018)} width={60} height={4} fill="#9fc3e6" opacity={0.5} />
          ))}
        </>
      ))}
      {layer(0.6, (
        <>
          <rect x={-W} y={H * 0.68} width={3 * W} height={groundY - H * 0.68} fill="#3d4a2c" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${-W + i * 620 + 200} ${H * 0.72})`}>
              <polygon points="-60,0 0,-70 60,0" fill={i % 2 ? "#a9773f" : "#8f6a3e"} />
              <polygon points="-10,0 0,-40 10,0" fill="#2a1d12" />
            </g>
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY} width={3 * W} height={H - groundY} fill="#4a4030" />
          <ellipse cx={W * 0.5} cy={groundY} rx={W * 0.6} ry={H * 0.12} fill="#f2a33a" opacity={0.18} />
          {Array.from({ length: 24 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 140 + (i % 3) * 30} cy={groundY + H * (0.06 + (i % 3) * 0.04)} rx={12} ry={5} fill="#3a3224" />
          ))}
        </>
      ))}
    </>
  );
};

// OldTown: a calm town street around 1940 on a clear morning; a gold pagoda spire and hills far off,
// a row of two-storey colonial shophouses with arched windows, balconies and striped awnings, a lamp
// post and a tram wire, and the paved street the cast walks on.
const OldTown: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  const walls = ["#f1d7a8", "#e9c7c0", "#d9e2c4", "#f3e6cf", "#cfdbe6"];
  const awn = ["#c9573a", "#3f7f6a", "#c99a2e", "#3b6fa8"];
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-oldtown)" />
      {layer(0.1, (
        <>
          <circle cx={W * 0.82} cy={H * 0.16} r={46} fill="#fff3c4" />
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 460} cy={H * 0.5} rx={300} ry={H * 0.16} fill="#a9c6a0" />
          ))}
          <g transform={`translate(${W * 0.62} ${H * 0.42})`}>
            <path d="M -70 0 Q -50 -30 -36 -60 L -14 -150 L 0 -200 L 14 -150 L 36 -60 Q 50 -30 70 0 Z" fill="#e2b33c" />
            <rect x={-90} y={0} width={180} height={18} fill="#d19f2e" />
            <line x1={0} y1={-200} x2={0} y2={-226} stroke="#e2b33c" strokeWidth={5} />
          </g>
        </>
      ))}
      {layer(0.45, (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const x = -W + i * 290;
            const top = H * (0.3 + (i % 3) * 0.03);
            return (
              <g key={i}>
                <rect x={x} y={top} width={280} height={H * 0.68 - top} fill={walls[i % walls.length]} />
                <rect x={x - 6} y={top - 14} width={292} height={16} fill="#b98a5e" />
                {[0, 1, 2].map((j) => (
                  <g key={j}>
                    <path d={`M ${x + 30 + j * 82} ${top + 90} v -40 a 22 22 0 0 1 44 0 v 40 Z`} fill="#5a6f7a" />
                    <rect x={x + 26 + j * 82} y={top + 88} width={52} height={6} fill="#ffffff" opacity={0.8} />
                  </g>
                ))}
                <rect x={x + 10} y={top + 104} width={260} height={8} fill="#8a6a4e" />
                {Array.from({ length: 13 }, (_, k) => (
                  <rect key={k} x={x + 14 + k * 20} y={top + 112} width={4} height={22} fill="#8a6a4e" />
                ))}
                <polygon points={`${x + 6},${H * 0.68 - 120} ${x + 274},${H * 0.68 - 120} ${x + 290},${H * 0.68 - 80} ${x - 10},${H * 0.68 - 80}`} fill={awn[i % awn.length]} />
                {Array.from({ length: 7 }, (_, k) => (
                  <polygon key={k} points={`${x + 6 + k * 40},${H * 0.68 - 120} ${x + 26 + k * 40},${H * 0.68 - 120} ${x + 22 + k * 42},${H * 0.68 - 80} ${x + k * 42},${H * 0.68 - 80}`} fill="#ffffff" opacity={0.35} />
                ))}
                <rect x={x + 30} y={H * 0.68 - 76} width={90} height={76} fill="#6b4a32" />
                <rect x={x + 150} y={H * 0.68 - 70} width={100} height={50} fill="#9fc3e6" opacity={0.8} />
              </g>
            );
          })}
          <line x1={-W} y1={H * 0.2} x2={2 * W} y2={H * 0.22} stroke="#4a4a4a" strokeWidth={2} />
        </>
      ))}
      {layer(0.8, (
        <>
          <rect x={-W} y={H * 0.68} width={3 * W} height={H * 0.04} fill="#c9b79a" />
          <rect x={-W} y={H * 0.715} width={3 * W} height={5} fill="#9a8a70" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`translate(${-W + i * 640 + 120} ${H * 0.715})`}>
              <rect x={-5} y={-230} width={10} height={230} fill="#3f4a44" />
              <path d="M 0 -230 q 30 0 40 20" stroke="#3f4a44" strokeWidth={6} fill="none" />
              <rect x={30} y={-214} width={22} height={28} rx={4} fill="#ffe9a6" stroke="#3f4a44" strokeWidth={4} />
            </g>
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={H * 0.72} width={3 * W} height={H * 0.28} fill="#b5a68e" />
          {Array.from({ length: 40 }, (_, i) => (
            <rect key={i} x={-W + i * 80 + ((i * 3) % 2) * 40} y={groundY + H * (0.03 + (i % 3) * 0.05)} width={56} height={8} rx={3} fill="#a3947c" />
          ))}
          <line x1={-W} y1={H * 0.9} x2={2 * W} y2={H * 0.9} stroke="#8d806b" strokeWidth={6} />
        </>
      ))}
    </>
  );
};

// WarZone: a bombed town street in wartime; a smoky orange-grey sky with searchlight beams, broken
// building shells with fire glowing in the gaps, sandbags and barbed wire, and cratered mud in front.
const WarZone: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-war)" />
      {layer(0.08, (
        <>
          {[-0.4, 0.3, 1.1].map((x, i) => (
            <polygon key={i} points={`${W * x},${H * 0.62} ${W * x - 40 + i * 120},0 ${W * x + 60 + i * 120},0`} fill="#f7ecc4" opacity={0.14} />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={`s${i}`} cx={-W + i * 380} cy={H * (0.18 + (i % 3) * 0.06)} rx={220} ry={60} fill="#2c2628" opacity={0.45} />
          ))}
        </>
      ))}
      {layer(0.3, (
        <>
          {Array.from({ length: 14 }, (_, i) => {
            const x = -W + i * 230;
            const h = H * (0.2 + ((i * 7) % 4) * 0.06);
            const y = H * 0.66 - h;
            return (
              <g key={i}>
                <path d={`M ${x} ${H * 0.66} V ${y + 30} L ${x + 40} ${y} L ${x + 80} ${y + 40} L ${x + 120} ${y + 10} L ${x + 180} ${y + 60} V ${H * 0.66} Z`} fill={i % 2 ? "#3e3537" : "#4a3f40"} />
                {[0, 1].map((j) => (
                  <rect key={j} x={x + 30 + j * 70} y={y + 80} width={34} height={40} fill={(i + j) % 3 === 0 ? "#f2793a" : "#231d1f"} opacity={(i + j) % 3 === 0 ? 0.85 : 1} />
                ))}
              </g>
            );
          })}
          {Array.from({ length: 5 }, (_, i) => (
            <path key={`f${i}`} d={`M ${-W + i * 700 + 300} ${H * 0.66} q -30 -60 0 -100 q 10 40 30 40 q 10 -40 30 -60 q 20 60 -10 120 Z`} fill="#f2793a" opacity={0.85} />
          ))}
        </>
      ))}
      {layer(0.7, (
        <>
          <rect x={-W} y={H * 0.66} width={3 * W} height={groundY - H * 0.66} fill="#5b4a3e" />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`translate(${-W + i * 420 + 80} ${H * 0.72})`}>
              {[0, 1, 2].map((r) => Array.from({ length: 4 - r }, (_, k) => (
                <ellipse key={`${r}-${k}`} cx={k * 34 + r * 17} cy={-r * 16} rx={18} ry={9} fill="#a38b62" stroke="#7a6545" strokeWidth={2} />
              )))}
            </g>
          ))}
          <line x1={-W} y1={H * 0.7} x2={2 * W} y2={H * 0.7} stroke="#2c2628" strokeWidth={2} />
          {Array.from({ length: 30 }, (_, i) => (
            <path key={`w${i}`} d={`M ${-W + i * 110} ${H * 0.7} l 8 -8 m -8 0 l 8 8`} stroke="#2c2628" strokeWidth={2} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={`p${i}`} x={-W + i * 330} y={H * 0.68} width={6} height={30} fill="#3a2d24" />
          ))}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY - 4} width={3 * W} height={H - groundY + 4} fill="#6a5644" />
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 380 + 160} cy={groundY + H * (0.07 + (i % 2) * 0.06)} rx={90} ry={18} fill="#4a3c30" />
          ))}
          {Array.from({ length: 20 }, (_, i) => (
            <rect key={`r${i}`} x={-W + i * 160 + 50} y={groundY + H * (0.03 + (i % 4) * 0.035)} width={22} height={12} fill="#8a7a68" transform={`rotate(${(i * 23) % 40 - 20} ${-W + i * 160 + 61} ${groundY + H * 0.04})`} />
          ))}
        </>
      ))}
    </>
  );
};

// Market: a busy open-air morning market; warm sky, a row of shophouses behind, stalls under big
// striped umbrellas piled with vegetables, fruit and fish, hanging bunches of bananas, and the
// trodden ground of the lane the cast walks on.
const Market: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  const umb = ["#d1473a", "#3f7f6a", "#e2a53c", "#3b6fa8"];
  const goods = ["#4f9d69", "#e2793a", "#d1473a", "#f2c14e", "#7aa64a"];
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-sky-day)" />
      {layer(0.25, (
        <>
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i}>
              <rect x={-W + i * 240} y={H * (0.26 + (i % 3) * 0.03)} width={230} height={H * 0.4} fill={["#f1d7a8", "#e9c7c0", "#d9e2c4", "#cfdbe6"][i % 4]} />
              {[0, 1].map((j) => <rect key={j} x={-W + i * 240 + 40 + j * 90} y={H * (0.32 + (i % 3) * 0.03)} width={50} height={60} fill="#6f8796" />)}
            </g>
          ))}
        </>
      ))}
      {layer(0.6, (
        <>
          {Array.from({ length: 9 }, (_, i) => {
            const x = -W + i * 380 + 100;
            return (
              <g key={i}>
                <line x1={x + 110} y1={H * 0.36} x2={x + 110} y2={H * 0.7} stroke="#6b4a32" strokeWidth={6} />
                <path d={`M ${x - 20} ${H * 0.38} Q ${x + 110} ${H * 0.22} ${x + 240} ${H * 0.38} Z`} fill={umb[i % 4]} />
                {[0, 1, 2].map((k) => <path key={k} d={`M ${x + 110} ${H * 0.29} L ${x + 20 + k * 90} ${H * 0.38}`} stroke="#ffffff" strokeWidth={3} opacity={0.6} />)}
                <rect x={x} y={H * 0.6} width={220} height={H * 0.1} fill="#a8763e" />
                {Array.from({ length: 8 }, (_, k) => (
                  <circle key={k} cx={x + 18 + k * 26} cy={H * 0.6 - 10 - (k % 2) * 10} r={14} fill={goods[(i + k) % goods.length]} />
                ))}
                {i % 2 === 0 && [0, 1, 2].map((k) => <path key={`b${k}`} d={`M ${x + 30 + k * 14} ${H * 0.4} q 6 20 -4 34`} stroke="#f2c94a" strokeWidth={8} strokeLinecap="round" fill="none" />)}
              </g>
            );
          })}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={H * 0.7} width={3 * W} height={H * 0.3} fill="#c9a77a" />
          {Array.from({ length: 30 }, (_, i) => (
            <ellipse key={i} cx={-W + i * 110 + (i % 3) * 20} cy={groundY + H * (0.04 + (i % 3) * 0.05)} rx={18} ry={5} fill="#b18f63" />
          ))}
        </>
      ))}
    </>
  );
};

// TeaShop: a Myanmar teashop inside; a pale green wall with a big clock and a menu board, a counter
// with a tea urn and glass cabinet of snacks, ceiling fans, and low tables with little stools on a tiled floor.
const TeaShop: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="#cfe3cf" />
      <rect x={-W} y={H * 0.5} width={3 * W} height={H * 0.04} fill="#9fbf9f" />
      {layer(0.5, (
        <>
          {[0.08, 0.55].map((x, i) => (
            <g key={i} transform={`translate(${W * x} ${H * 0.04})`}>
              <line x1={0} y1={0} x2={0} y2={40} stroke="#5d6873" strokeWidth={4} />
              <ellipse cx={0} cy={44} rx={70} ry={8} fill="#8a8f98" />
            </g>
          ))}
          <g transform={`translate(${W * 0.12} ${H * 0.18})`}>
            <rect x={0} y={0} width={W * 0.16} height={H * 0.2} fill="#3a4a3a" stroke="#a8763e" strokeWidth={6} />
            {[0, 1, 2, 3].map((k) => <rect key={k} x={16} y={18 + k * 28} width={W * 0.16 - 32} height={8} fill="#e8e4dc" opacity={0.8} />)}
          </g>
          <circle cx={W * 0.42} cy={H * 0.2} r={40} fill="#ffffff" stroke="#6b4a32" strokeWidth={6} />
          <path d={`M ${W * 0.42} ${H * 0.2} v -26 M ${W * 0.42} ${H * 0.2} h 18`} stroke="#2c2628" strokeWidth={4} />
          <rect x={W * 0.6} y={H * 0.42} width={W * 0.38} height={H * 0.28} fill="#a8763e" />
          <rect x={W * 0.62} y={H * 0.3} width={W * 0.16} height={H * 0.12} fill="#e8f3f9" stroke="#8a8f98" strokeWidth={4} opacity={0.9} />
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={W * 0.65 + k * 36} cy={H * 0.38} r={12} fill={k % 2 ? "#e2a53c" : "#c9733a"} />)}
          <rect x={W * 0.84} y={H * 0.26} width={W * 0.07} height={H * 0.16} rx={14} fill="#b5bcc3" stroke="#5d6873" strokeWidth={4} />
          <rect x={W * 0.86} y={H * 0.36} width={10} height={20} fill="#5d6873" />
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={H * 0.7} width={3 * W} height={H * 0.3} fill="#e8dcc6" />
          {Array.from({ length: 30 }, (_, i) => (
            <line key={i} x1={-W + i * 100} y1={H * 0.7} x2={-W + i * 100 - 60} y2={H} stroke="#d4c6aa" strokeWidth={3} />
          ))}
          {[-0.1, 0.18, 0.98].map((x, i) => (
            <g key={`t${i}`} transform={`translate(${W * x} ${groundY - 4})`}>
              <rect x={-70} y={-56} width={140} height={10} fill="#6b4a32" />
              <rect x={-60} y={-46} width={8} height={46} fill="#6b4a32" /><rect x={52} y={-46} width={8} height={46} fill="#6b4a32" />
              {[-100, 100].map((sx) => <g key={sx}><rect x={sx - 18} y={-30} width={36} height={8} fill="#3b6fa8" /><rect x={sx - 14} y={-22} width={6} height={22} fill="#3b6fa8" /><rect x={sx + 8} y={-22} width={6} height={22} fill="#3b6fa8" /></g>)}
            </g>
          ))}
        </>
      ))}
    </>
  );
};

// Village: a Myanmar village at dusk; a warm sky, sugar palms and a far hill, bamboo houses on stilts with
// thatched roofs and one small solar-lit window each, a dirt road and dry grass in front.
const Village: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-sky-sunset)" />
      {layer(0.12, (
        <>
          {Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={-W + i * 520} cy={H * 0.58} rx={360} ry={H * 0.14} fill="#b98a6a" opacity={0.7} />)}
        </>
      ))}
      {layer(0.35, (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const x = -W + i * 270 + 40;
            return (
              <g key={i} transform={`translate(${x} ${H * 0.62})`}>
                <line x1={0} y1={0} x2={(i % 2 ? 8 : -6)} y2={-H * 0.3} stroke="#6b4a32" strokeWidth={7} />
                {[-60, -20, 20, 60, 100, 140].map((a, k) => <path key={k} d={`M ${i % 2 ? 8 : -6} ${-H * 0.3} q ${Math.cos(a * Math.PI / 180) * 40} ${Math.sin(a * Math.PI / 180) * 20 - 10} ${Math.cos(a * Math.PI / 180) * 70} ${Math.sin(a * Math.PI / 180) * 40 + 20}`} stroke="#4f6b3a" strokeWidth={8} fill="none" />)}
              </g>
            );
          })}
        </>
      ))}
      {layer(0.65, (
        <>
          <rect x={-W} y={H * 0.66} width={3 * W} height={groundY - H * 0.66} fill="#b89a6a" />
          {Array.from({ length: 7 }, (_, i) => {
            const x = -W + i * 460 + 60;
            const y = H * 0.68;
            return (
              <g key={i}>
                {[0, 1, 2, 3].map((k) => <rect key={k} x={x + 10 + k * 70} y={y - 60} width={8} height={60} fill="#6b4a32" />)}
                <rect x={x} y={y - 150} width={230} height={92} fill="#d9b47a" />
                {Array.from({ length: 12 }, (_, k) => <line key={k} x1={x + k * 20} y1={y - 150} x2={x + k * 20} y2={y - 58} stroke="#b8925a" strokeWidth={3} />)}
                <polygon points={`${x - 24},${y - 146} ${x + 115},${y - 230} ${x + 254},${y - 146}`} fill="#8a6a3a" />
                <rect x={x + 140} y={y - 128} width={50} height={40} fill={i % 2 ? "#ffe9a6" : "#3a2d24"} />
                <rect x={x + 30} y={y - 128} width={44} height={70} fill="#5e3d27" />
              </g>
            );
          })}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY - 6} width={3 * W} height={H - groundY + 6} fill="#c9a77a" />
          <path d={`M ${-W} ${H * 0.9} Q ${W * 0.5} ${H * 0.86} ${2 * W} ${H * 0.9}`} stroke="#b08a5a" strokeWidth={40} fill="none" />
          {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M ${-W + i * 80} ${groundY + 4} l 5 -18 l 5 18`} fill="#a88a4a" />)}
        </>
      ))}
    </>
  );
};

// PowerPlant: a power station by day; a cooling tower and chimney with steam far off, a row of steel
// pylons carrying power lines across the frame, a fenced substation with transformers, and a gravel yard.
const PowerPlant: React.FC<{ W: number; H: number; layer: LayerFn }> = ({ W, H, layer }) => {
  const groundY = H * 0.8;
  return (
    <>
      <rect x={-W} y={0} width={3 * W} height={H} fill="url(#bg-sky-day)" />
      {layer(0.15, (
        <>
          {[-0.6, 0.3, 1.2].map((x, i) => (
            <g key={i} transform={`translate(${W * x} ${H * 0.62})`}>
              <path d="M -90 0 Q -60 -120 -70 -220 L 70 -220 Q 60 -120 90 0 Z" fill="#c3ccd4" />
              <ellipse cx={0} cy={-250} rx={90} ry={34} fill="#ffffff" opacity={0.8} />
              <ellipse cx={40} cy={-290} rx={70} ry={26} fill="#ffffff" opacity={0.6} />
              <rect x={150} y={-260} width={30} height={260} fill="#9aa5ae" />
              <rect x={150} y={-240} width={30} height={12} fill="#d1473a" />
            </g>
          ))}
          <rect x={-W} y={H * 0.6} width={3 * W} height={H * 0.04} fill="#9fb59a" />
        </>
      ))}
      {layer(0.5, (
        <>
          {Array.from({ length: 6 }, (_, i) => {
            const x = -W + i * 600 + 200;
            return (
              <g key={i} transform={`translate(${x} ${H * 0.7})`}>
                <path d="M -50 0 L -12 -300 L 12 -300 L 50 0 M -40 -80 L 40 -80 M -30 -160 L 30 -160 M -44 -40 L 30 -150 M 44 -40 L -30 -150" stroke="#6f7c87" strokeWidth={5} fill="none" />
                <line x1={-70} y1={-250} x2={70} y2={-250} stroke="#6f7c87" strokeWidth={6} />
                <line x1={-50} y1={-200} x2={50} y2={-200} stroke="#6f7c87" strokeWidth={6} />
              </g>
            );
          })}
          {[-250, -200].map((dy, k) => (
            <path key={k} d={Array.from({ length: 6 }, (_, i) => `${i === 0 ? "M" : "Q"} ${i === 0 ? -W + 130 : -W + i * 600 - 100} ${i === 0 ? H * 0.7 + dy : H * 0.7 + dy + 40} ${i === 0 ? "" : `${-W + i * 600 + 130} ${H * 0.7 + dy}`}`).join(" ")} stroke="#3a3f45" strokeWidth={2} fill="none" />
          ))}
        </>
      ))}
      {layer(0.8, (
        <>
          <rect x={-W} y={H * 0.68} width={3 * W} height={groundY - H * 0.68} fill="#b5b0a4" />
          {Array.from({ length: 8 }, (_, i) => (
            <g key={i} transform={`translate(${-W + i * 400 + 60} ${H * 0.72})`}>
              <rect x={0} y={-70} width={90} height={70} fill="#8a949c" />
              {[0, 1, 2, 3].map((k) => <rect key={k} x={8 + k * 20} y={-66} width={8} height={60} fill="#6f7c87" />)}
              <rect x={20} y={-96} width={14} height={26} fill="#c9a23a" /><rect x={56} y={-96} width={14} height={26} fill="#c9a23a" />
            </g>
          ))}
          <line x1={-W} y1={H * 0.7} x2={2 * W} y2={H * 0.7} stroke="#5d6873" strokeWidth={3} />
          {Array.from({ length: 40 }, (_, i) => <line key={i} x1={-W + i * 80} y1={H * 0.7} x2={-W + i * 80} y2={H * 0.76} stroke="#5d6873" strokeWidth={3} />)}
        </>
      ))}
      {layer(1, (
        <>
          <rect x={-W} y={groundY - 4} width={3 * W} height={H - groundY + 4} fill="#a8a293" />
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-W + i * 77 + (i % 3) * 20} cy={groundY + H * (0.04 + (i % 4) * 0.04)} r={4} fill="#8a8476" />)}
        </>
      ))}
    </>
  );
};
