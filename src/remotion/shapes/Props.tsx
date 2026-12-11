import { useId } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// One light for the whole scene, from the upper left (see .claude/skills/flat-explainer-art).
// Every prop gets the same treatment: a soft highlight on the lit left side and a shade on
// the right, clipped to the prop's own silhouette, so props read as solid objects.
const LIGHT_SHADE = { lit: 0.16, shadeStop: 0.3 };

// Prop library: simple flat vector shapes, each drawn around (0,0) at about
// 120px. Each one pops in with a spring so props feel animated rather than
// placed. Unknown kinds render nothing, so a typo cannot break a render.
const SHAPES: Record<string, (accent: string) => React.ReactNode> = {
  house: () => (
    <>
      <rect x={30} y={-54} width={14} height={30} fill="#8a4a3a" />
      <rect x={-55} y={-10} width={110} height={80} fill="#fbf4e4" />
      <rect x={-55} y={62} width={110} height={8} fill="#e0cfae" />
      <polygon points="-72,-8 0,-62 72,-8" fill="#d1473a" />
      <polygon points="-72,-8 72,-8 72,-2 -72,-2" fill="#9e3024" />
      <rect x={-42} y={6} width={28} height={26} fill="#9fd3ff" />
      <line x1={-28} y1={6} x2={-28} y2={32} stroke="#ffffff" strokeWidth={3} />
      <line x1={-42} y1={19} x2={-14} y2={19} stroke="#ffffff" strokeWidth={3} />
      <rect x={14} y={6} width={28} height={26} fill="#9fd3ff" />
      <line x1={28} y1={6} x2={28} y2={32} stroke="#ffffff" strokeWidth={3} />
      <line x1={14} y1={19} x2={42} y2={19} stroke="#ffffff" strokeWidth={3} />
      <rect x={-14} y={30} width={28} height={40} fill="#8a6a4a" />
      <circle cx={8} cy={52} r={2.5} fill="#f2c14e" />
    </>
  ),
  coin: (accent) => (
    <>
      <circle r={40} fill={accent} />
      <path d="M -26 -18 A 30 30 0 0 1 -6 -30" stroke="#ffffff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
      <text x={0} y={14} textAnchor="middle" fontSize={44} fontWeight={700} fill="#222" fontFamily="sans-serif">$</text>
    </>
  ),
  phone: () => (
    <>
      <rect x={-34} y={-58} width={68} height={116} rx={12} fill="#222" />
      <rect x={-27} y={-46} width={54} height={92} rx={4} fill="#9fd3ff" />
      <path d="M -20 -40 L -4 -40 L -22 2 L -28 2 Z" fill="#ffffff" opacity={0.55} />
    </>
  ),
  car: () => (
    <>
      <rect x={-70} y={-5} width={140} height={44} rx={10} fill="#3b6fd6" />
      <path d="M -40 -5 L -24 -36 L 28 -36 L 44 -5 Z" fill="#9fd3ff" />
      <path d="M -26 -8 L -14 -32 L -4 -32 L -16 -8 Z" fill="#ffffff" opacity={0.5} />
      <line x1={4} y1={-34} x2={4} y2={-7} stroke="#2a4f9e" strokeWidth={4} />
      <rect x={-70} y={-5} width={140} height={5} fill="#ffffff" opacity={0.35} />
      <rect x={-70} y={28} width={140} height={6} fill="#27509e" />
      <rect x={60} y={6} width={10} height={7} rx={2} fill="#fff6c2" />
      <rect x={-70} y={10} width={9} height={7} rx={2} fill="#ff6b5b" />
      <circle cx={-38} cy={44} r={14} fill="#222" />
      <circle cx={40} cy={44} r={14} fill="#222" />
      <circle cx={-38} cy={44} r={6} fill="#c9d3dc" />
      <circle cx={40} cy={44} r={6} fill="#c9d3dc" />
    </>
  ),
  sun: () => (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={Math.cos(a) * 52} y1={Math.sin(a) * 52} x2={Math.cos(a) * 72} y2={Math.sin(a) * 72} stroke="#f2c14e" strokeWidth={7} strokeLinecap="round" />;
      })}
      <circle r={42} fill="#f2c14e" />
    </>
  ),
  moon: (accent) => <path d="M 0 -45 A 45 45 0 1 0 0 45 A 34 34 0 1 1 0 -45 Z" fill={accent} />,
  heart: () => <path d="M 0 40 C -70 -10 -40 -60 0 -25 C 40 -60 70 -10 0 40 Z" fill="#d1473a" />,
  flame: () => <path d="M 0 -60 C 30 -20 40 10 25 40 C 10 60 -25 60 -35 35 C -45 10 -20 -10 0 -60 Z" fill="#f2723d" />,
  truck: () => (
    <>
      <rect x={-150} y={-70} width={190} height={120} rx={6} fill="#f4f1ea" />
      <rect x={-150} y={20} width={190} height={8} fill="#d8553b" />
      <rect x={44} y={-40} width={70} height={90} rx={10} fill="#d8553b" />
      <rect x={58} y={-28} width={36} height={28} rx={4} fill="#9fd3ff" />
      <circle cx={-100} cy={56} r={24} fill="#222" />
      <circle cx={70} cy={56} r={24} fill="#222" />
    </>
  ),
  plant: () => (
    <>
      <path d="M -40 10 Q -62 -30 -30 -60 Q -20 -30 -8 0 Z" fill="#4f9d69" />
      <path d="M 0 10 Q -6 -50 18 -84 Q 26 -40 10 0 Z" fill="#6fb37a" />
      <path d="M 36 10 Q 62 -26 40 -56 Q 28 -24 22 6 Z" fill="#3f8a5c" />
      <path d="M -36 10 L -28 52 L 28 52 L 36 10 Z" fill="#b5693f" />
      <rect x={-40} y={6} width={80} height={12} rx={4} fill="#c97a4c" />
    </>
  ),
  table: () => (
    <>
      <rect x={-90} y={-6} width={180} height={14} rx={4} fill="#f4e6cc" />
      <rect x={-80} y={-6} width={160} height={3} rx={1.5} fill="#ffffff" opacity={0.8} />
      <rect x={-78} y={8} width={12} height={70} fill="#8a5a33" />
      <rect x={66} y={8} width={12} height={70} fill="#8a5a33" />
    </>
  ),
  chair: () => (
    <>
      <rect x={-34} y={-30} width={68} height={12} rx={5} fill="#2f7d6b" />
      <rect x={-34} y={-86} width={10} height={60} rx={4} fill="#2f7d6b" />
      <rect x={-22} y={-18} width={6} height={60} fill="#6b4a2e" />
      <rect x={24} y={-18} width={6} height={60} fill="#6b4a2e" />
    </>
  ),
  lamp: (accent) => (
    <>
      <line x1={0} y1={-120} x2={0} y2={-30} stroke="#3b2a1f" strokeWidth={3} />
      <circle cx={0} cy={-30} r={70} fill={accent} opacity={0.18} />
      <path d="M -36 -30 L 36 -30 L 22 -4 L -22 -4 Z" fill="#2f7d6b" />
    </>
  ),
  pagoda: () => (
    <>
      <rect x={-70} y={-30} width={140} height={30} fill="#e9a52e" />
      <rect x={-56} y={-62} width={112} height={32} fill="#f2b33d" />
      <rect x={-44} y={-92} width={88} height={30} fill="#f4c24f" />
      <rect x={-30} y={-118} width={60} height={26} fill="#f2b33d" />
      <rect x={-18} y={-140} width={36} height={22} fill="#f4c24f" />
      <polygon points="-6,-140 6,-140 0,-200" fill="#ffd66b" />
      <circle cx={0} cy={-206} r={6} fill="#ffe9a8" />
    </>
  ),
  tree: () => (
    <>
      <rect x={-8} y={20} width={16} height={50} fill="#7a5530" />
      <path d="M -3 26 L -3 66" stroke="#5a3d22" strokeWidth={3} opacity={0.6} />
      <circle cx={-18} cy={-6} r={34} fill="#3f8a5c" />
      <circle cx={18} cy={-8} r={36} fill="#4f9d69" />
      <circle cx={0} cy={-30} r={38} fill="#6fb37a" />
      <circle cx={-10} cy={-44} r={12} fill="#9ad1a0" opacity={0.7} />
      <circle cx={-26} cy={-14} r={8} fill="#6fb37a" opacity={0.6} />
    </>
  ),
  book: () => (
    <>
      <rect x={-50} y={-38} width={100} height={76} rx={4} fill="#2f7d4f" />
      <line x1={0} y1={-38} x2={0} y2={38} stroke="#ffffff" strokeWidth={3} />
    </>
  ),
  // Context props: objects that carry a sentence's meaning on their own.
  clock: () => (
    <>
      <circle r={56} fill="#ffffff" stroke="#2f7d6b" strokeWidth={10} />
      <line x1={0} y1={0} x2={0} y2={-34} stroke="#222222" strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={0} x2={24} y2={10} stroke="#222222" strokeWidth={5} strokeLinecap="round" />
      <circle r={6} fill="#d1473a" />
    </>
  ),
  mask: () => (
    <>
      <path d="M -60 -20 Q 0 -40 60 -20 L 60 20 Q 0 50 -60 20 Z" fill="#bfe3f5" />
      <path d="M -60 -8 Q 0 -28 60 -8" stroke="#ffffff" strokeWidth={4} fill="none" opacity={0.7} />
      <path d="M -60 4 Q 0 -14 60 4" stroke="#ffffff" strokeWidth={3} fill="none" opacity={0.5} />
      <path d="M -60 -20 Q -72 0 -60 20" stroke="#8fb9d0" strokeWidth={4} fill="none" />
      <path d="M 60 -20 Q 72 0 60 20" stroke="#8fb9d0" strokeWidth={4} fill="none" />
    </>
  ),
  globe: () => (
    <>
      <circle r={58} fill="#4f9d69" />
      <path d="M -22 -40 Q -36 -12 -12 8 Q 6 28 -14 46 Q -32 22 -36 -4 Q -40 -30 -22 -40 Z" fill="#8fc08e" />
      <path d="M 20 -36 Q 42 -22 36 4 Q 30 26 46 36 Q 62 10 54 -14 Q 46 -36 20 -36 Z" fill="#8fc08e" />
      <circle r={58} fill="none" stroke="#2f7d6b" strokeWidth={4} />
    </>
  ),
  airplane: () => (
    <>
      <rect x={-70} y={-8} width={140} height={16} rx={8} fill="#f4f1ea" />
      <polygon points="-10,-6 -34,-44 -22,-44 14,-6" fill="#d8d2c4" />
      <polygon points="-10,6 -34,44 -22,44 14,6" fill="#d8d2c4" />
      <polygon points="-62,-6 -74,-30 -66,-30 -50,-6" fill="#d8d2c4" />
      <rect x={-40} y={-3} width={60} height={5} rx={2} fill="#9fd3ff" />
    </>
  ),
  hospital: () => (
    <>
      <rect x={-70} y={-40} width={140} height={120} fill="#ffffff" />
      <rect x={-70} y={-40} width={140} height={10} fill="#e0e0e0" />
      <rect x={-56} y={-22} width={24} height={20} fill="#9fd3ff" />
      <rect x={32} y={-22} width={24} height={20} fill="#9fd3ff" />
      <rect x={-12} y={-20} width={24} height={60} fill="#d1473a" />
      <rect x={-30} y={-2} width={60} height={24} fill="#d1473a" />
      <rect x={-14} y={44} width={28} height={36} fill="#8a6a4a" />
    </>
  ),
  closed: () => (
    <>
      <rect x={-4} y={0} width={8} height={60} fill="#6b4a2e" />
      <rect x={-60} y={-40} width={120} height={46} rx={8} fill="#d1473a" />
      <text x={0} y={-8} textAnchor="middle" fontSize={22} fontWeight={700} fill="#ffffff" fontFamily="sans-serif">CLOSED</text>
    </>
  ),
  bag: () => (
    <>
      <path d="M -28 -20 Q -28 -50 0 -50 Q 28 -50 28 -20" stroke="#8a6a4a" strokeWidth={6} fill="none" />
      <rect x={-40} y={-20} width={80} height={66} rx={6} fill="#e9a52e" />
      <rect x={-40} y={-20} width={80} height={10} fill="#d4891c" />
    </>
  ),
};

export const PROP_KINDS = [...Object.keys(SHAPES), "waves"];

// Sound-wave arcs: thin white arcs that expand and fade out from a point,
// the reference's recurring motif for showing sound travelling through air.
export const WaveArcs: React.FC<{ x: number; y: number; scale: number; delay: number }> = ({ x, y, scale, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const period = fps * 0.9;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 1, 2].map((k) => {
        const t = (((frame - delay - k * (period / 3)) % period) + period) % period / period;
        const r = 30 + t * 110;
        const op = Math.sin(Math.PI * t);
        if (frame - delay - k * (period / 3) < 0) return null;
        return (
          <path
            key={k}
            d={`M ${r * Math.cos(-0.9)} ${r * Math.sin(-0.9)} A ${r} ${r} 0 0 1 ${r * Math.cos(0.9)} ${r * Math.sin(0.9)}`}
            stroke="#ffffff"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
            opacity={op * 0.9}
          />
        );
      })}
    </g>
  );
};

// Props that stand on the floor. BASE is the distance from the shape's origin down to
// the floor, so the prop's bottom sits on the ground line instead of hovering.
export const GROUNDED: Record<string, number> = { house: 80, truck: 50, car: 40, table: 88, lamp: 80, plant: 50, tree: 90, pagoda: 90, chair: 40, hospital: 80, closed: 60, bag: 46 };

// Gravity drop with one damped bounce and a squash on impact. Returns a vertical offset
// (negative = above the floor) and the squash factor for that instant.
function physics(tSec: number, dropPx: number) {
  const T = 0.42; // fall time to the floor, seconds
  if (tSec < 0) return { off: -dropPx, squash: 0 };
  if (tSec < T) {
    const u = tSec / T;
    return { off: -dropPx * (1 - u * u), squash: 0 };
  }
  const tau = tSec - T;
  const amp = dropPx * 0.14 * Math.exp(-tau * 9);
  const bounce = -amp * Math.abs(Math.sin(tau * 13));
  const squash = Math.exp(-tau * 16) * 0.14;
  return { off: bounce, squash };
}

export const Prop: React.FC<{
  kind: string;
  x: number;
  y: number;
  scale: number;
  accent: string;
  delay: number;
  groundY: number;
}> = ({ kind, x, y, scale, accent, delay, groundY }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shape = SHAPES[kind];
  if (!shape) return null;
  const grounded = GROUNDED[kind] !== undefined;
  // floor props rest on the floor line; floating props (sun, moon, hearts) keep their height
  const restY = grounded ? groundY - GROUNDED[kind] * scale : y;
  const drop = grounded ? 150 * scale : 0;
  const tSec = (frame - delay) / fps;
  const ph = grounded ? physics(tSec, drop) : { off: 0, squash: 0 };
  const appear = interpolate(tSec, [0, 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sx = scale * (1 + ph.squash * 0.6);
  const sy = scale * (1 - ph.squash);
  const airborne = Math.min(1, Math.abs(ph.off) / Math.max(1, drop));
  const shadowOp = grounded ? 0.28 * appear * (1 - airborne * 0.6) : 0;
  const shadowW = 70 * scale * (1 - airborne * 0.35);
  // light from the upper left: the cast shadow falls to the right
  const castX = grounded ? x + 18 * scale * (1 - airborne * 0.5) : x;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const clipId = `prop-clip-${uid}`;
  const shadeId = `prop-shade-${uid}`;
  return (
    <>
      {grounded && (
        <ellipse cx={castX} cy={groundY + 2} rx={shadowW} ry={Math.max(3, 9 * scale * (1 - airborne * 0.5))} fill="#000" opacity={shadowOp} />
      )}
      <g transform={`translate(${x} ${restY + ph.off * (grounded ? 1 : 0)}) scale(${sx} ${sy})`} opacity={appear}>
        {kind === "sun" && <circle r={190} fill={`url(#glow-${uid})`} />}
        <defs>
          {kind === "sun" && (
            <radialGradient id={`glow-${uid}`}>
              <stop offset={0.25} stopColor="#fff1b8" stopOpacity={0.55} />
              <stop offset={1} stopColor="#fff1b8" stopOpacity={0} />
            </radialGradient>
          )}
          <clipPath id={clipId}>{shape(accent)}</clipPath>
          <linearGradient id={shadeId} gradientUnits="userSpaceOnUse" x1={-150} y1={0} x2={150} y2={0}>
            <stop offset={0} stopColor="#ffffff" stopOpacity={LIGHT_SHADE.lit} />
            <stop offset={LIGHT_SHADE.shadeStop} stopColor="#ffffff" stopOpacity={0} />
            <stop offset={1} stopColor="#1a1030" stopOpacity={0.3} />
          </linearGradient>
        </defs>
        {shape(accent)}
        <g clipPath={`url(#${clipId})`}>
          <rect x={-170} y={-230} width={340} height={310} fill={`url(#${shadeId})`} />
        </g>
      </g>
    </>
  );
};
