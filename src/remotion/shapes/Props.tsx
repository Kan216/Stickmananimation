import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Prop library: simple flat vector shapes, each drawn around (0,0) at about
// 120px. Each one pops in with a spring so props feel animated rather than
// placed. Unknown kinds render nothing, so a typo cannot break a render.
const SHAPES: Record<string, (accent: string) => React.ReactNode> = {
  house: () => (
    <>
      <rect x={-55} y={-10} width={110} height={80} fill="#fff" />
      <polygon points="-70,-8 0,-62 70,-8" fill="#d1473a" />
      <rect x={-14} y={30} width={28} height={40} fill="#8a6a4a" />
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
      <rect x={-70} y={-5} width={140} height={5} fill="#ffffff" opacity={0.35} />
      <circle cx={-38} cy={44} r={14} fill="#222" />
      <circle cx={40} cy={44} r={14} fill="#222" />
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
      <circle cx={-18} cy={-6} r={34} fill="#3f8a5c" />
      <circle cx={18} cy={-8} r={36} fill="#4f9d69" />
      <circle cx={0} cy={-30} r={38} fill="#6fb37a" />
    </>
  ),
  book: () => (
    <>
      <rect x={-50} y={-38} width={100} height={76} rx={4} fill="#2f7d4f" />
      <line x1={0} y1={-38} x2={0} y2={38} stroke="#ffffff" strokeWidth={3} />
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

export const Prop: React.FC<{
  kind: string;
  x: number;
  y: number;
  scale: number;
  accent: string;
  delay: number;
}> = ({ kind, x, y, scale, accent, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shape = SHAPES[kind];
  if (!shape) return null;
  const pop = spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 140 } });
  const bob = interpolate(Math.sin((frame / fps) * Math.PI * 1.2 + delay), [-1, 1], [-3, 3]);
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${scale * pop})`} opacity={interpolate(pop, [0, 0.3], [0, 1], { extrapolateRight: "clamp" })}>
      {shape(accent)}
    </g>
  );
};
