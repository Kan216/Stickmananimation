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
  // --- animals and story props for the animal-talk episode (drawn facing right, feet near y=+50) ---
  dog: () => (
    <>
      <rect x={-42} y={22} width={8} height={28} fill="#8a5a36" />
      <rect x={-28} y={22} width={8} height={28} fill="#8a5a36" />
      <rect x={16} y={22} width={8} height={28} fill="#8a5a36" />
      <rect x={30} y={22} width={8} height={28} fill="#8a5a36" />
      <rect x={-46} y={-16} width={84} height={42} rx={18} fill="#c98a52" />
      <path d="M -46 -8 Q -66 -30 -58 -46" stroke="#c98a52" strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle cx={40} cy={-24} r={22} fill="#c98a52" />
      <ellipse cx={30} cy={-44} rx={8} ry={14} fill="#8a5a36" />
      <ellipse cx={56} cy={-14} rx={12} ry={9} fill="#dcae7e" />
      <circle cx={62} cy={-16} r={3} fill="#2b2b2b" />
      <circle cx={46} cy={-30} r={3} fill="#2b2b2b" />
    </>
  ),
  cat: () => (
    <>
      <rect x={-28} y={14} width={7} height={34} fill="#6a6a74" />
      <rect x={20} y={14} width={7} height={34} fill="#6a6a74" />
      <ellipse cx={0} cy={0} rx={38} ry={22} fill="#7d7d86" />
      <path d="M -36 -4 Q -62 -20 -50 -42" stroke="#7d7d86" strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={36} cy={-18} r={18} fill="#7d7d86" />
      <polygon points="24,-30 29,-50 38,-32" fill="#7d7d86" />
      <polygon points="38,-32 47,-50 50,-28" fill="#7d7d86" />
      <circle cx={40} cy={-20} r={2.5} fill="#f2c14e" />
      <circle cx={50} cy={-20} r={2.5} fill="#f2c14e" />
    </>
  ),
  bird: () => (
    <>
      <polygon points="-28,-2 -52,-14 -50,8" fill="#2b6fae" />
      <ellipse cx={0} cy={0} rx={30} ry={20} fill="#3d8fd1" />
      <path d="M -10 -4 Q 0 -26 18 -6 Z" fill="#2b6fae" />
      <circle cx={26} cy={-16} r={14} fill="#3d8fd1" />
      <polygon points="38,-18 52,-12 38,-10" fill="#f2a33d" />
      <circle cx={30} cy={-20} r={2.5} fill="#222" />
    </>
  ),
  cow: () => (
    <>
      <rect x={-44} y={26} width={9} height={26} fill="#e6dfcc" />
      <rect x={30} y={26} width={9} height={26} fill="#e6dfcc" />
      <rect x={-56} y={-28} width={104} height={56} rx={16} fill="#f5f1e6" />
      <ellipse cx={-20} cy={-10} rx={14} ry={10} fill="#3a3a3a" />
      <ellipse cx={18} cy={-2} rx={12} ry={9} fill="#3a3a3a" />
      <rect x={46} y={-44} width={34} height={34} rx={8} fill="#f5f1e6" />
      <rect x={70} y={-16} width={12} height={10} rx={4} fill="#f4a6a0" />
      <circle cx={58} cy={-32} r={3} fill="#222" />
    </>
  ),
  pig: () => (
    <>
      <rect x={-30} y={18} width={10} height={28} fill="#e5857c" />
      <rect x={18} y={18} width={10} height={28} fill="#e5857c" />
      <path d="M -46 -6 Q -60 -14 -54 -24" stroke="#e5857c" strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={0} rx={46} ry={30} fill="#f2a7a0" />
      <polygon points="20,-26 30,-46 38,-22" fill="#e5857c" />
      <ellipse cx={50} cy={-4} rx={12} ry={9} fill="#e5857c" />
      <circle cx={52} cy={-4} r={1.6} fill="#8a3a35" />
      <circle cx={47} cy={-4} r={1.6} fill="#8a3a35" />
      <circle cx={32} cy={-12} r={3} fill="#222" />
    </>
  ),
  chicken: () => (
    <>
      <line x1={-6} y1={18} x2={-6} y2={38} stroke="#f2a33d" strokeWidth={3} />
      <line x1={8} y1={18} x2={8} y2={38} stroke="#f2a33d" strokeWidth={3} />
      <polygon points="-26,-6 -48,-22 -40,4" fill="#e0d6bd" />
      <ellipse cx={0} cy={0} rx={28} ry={22} fill="#f5f1e6" />
      <circle cx={26} cy={-20} r={14} fill="#f5f1e6" />
      <polygon points="20,-34 26,-50 32,-34" fill="#d1473a" />
      <polygon points="38,-22 50,-18 38,-14" fill="#f2a33d" />
      <circle cx={36} cy={-10} r={4} fill="#d1473a" />
      <circle cx={30} cy={-22} r={2.5} fill="#222" />
    </>
  ),
  goat: () => (
    <>
      <rect x={-26} y={18} width={7} height={30} fill="#c9b994" />
      <rect x={18} y={18} width={7} height={30} fill="#c9b994" />
      <ellipse cx={0} cy={0} rx={36} ry={22} fill="#d9cba8" />
      <ellipse cx={40} cy={-22} rx={14} ry={16} fill="#d9cba8" />
      <path d="M 36 -36 Q 30 -58 42 -56" stroke="#8a7a5a" strokeWidth={4} fill="none" />
      <polygon points="44,-6 50,-6 46,10" fill="#b8a880" />
      <circle cx={44} cy={-26} r={2.5} fill="#222" />
    </>
  ),
  horse: () => (
    <>
      <rect x={-40} y={14} width={9} height={46} fill="#6b4a2e" />
      <rect x={-24} y={14} width={9} height={46} fill="#6b4a2e" />
      <rect x={18} y={14} width={9} height={46} fill="#6b4a2e" />
      <rect x={32} y={14} width={9} height={46} fill="#6b4a2e" />
      <path d="M -50 -18 Q -72 -8 -64 22" stroke="#3a2a1f" strokeWidth={5} fill="none" />
      <rect x={-50} y={-24} width={96} height={40} rx={14} fill="#8a5a36" />
      <polygon points="30,-24 50,-66 66,-60 52,-16" fill="#8a5a36" />
      <ellipse cx={62} cy={-62} rx={16} ry={11} fill="#8a5a36" />
      <path d="M 34 -28 L 46 -66" stroke="#3a2a1f" strokeWidth={6} />
      <circle cx={68} cy={-64} r={2.5} fill="#222" />
    </>
  ),
  elephant: () => (
    <>
      <rect x={-40} y={24} width={14} height={32} fill="#7d8691" />
      <rect x={-14} y={24} width={14} height={32} fill="#7d8691" />
      <rect x={14} y={24} width={14} height={32} fill="#7d8691" />
      <rect x={36} y={24} width={14} height={32} fill="#7d8691" />
      <ellipse cx={0} cy={0} rx={52} ry={34} fill="#9aa3ad" />
      <path d="M 70 -6 Q 92 10 80 40" stroke="#9aa3ad" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={52} cy={-18} r={26} fill="#9aa3ad" />
      <ellipse cx={40} cy={-10} rx={20} ry={28} fill="#7d8691" />
      <line x1={66} y1={-4} x2={76} y2={8} stroke="#f5f1e6" strokeWidth={3} />
      <circle cx={58} cy={-26} r={3} fill="#222" />
    </>
  ),
  whale: () => (
    <>
      <polygon points="58,0 82,-22 80,20" fill="#3f6fa8" />
      <ellipse cx={0} cy={0} rx={62} ry={28} fill="#3f6fa8" />
      <ellipse cx={6} cy={10} rx={44} ry={12} fill="#a9c8e6" />
      <polygon points="-4,-24 8,-44 16,-22" fill="#3f6fa8" />
      <circle cx={-36} cy={-6} r={3} fill="#222" />
    </>
  ),
  fish: () => (
    <>
      <polygon points="32,0 56,-18 56,18" fill="#f2943d" />
      <ellipse cx={0} cy={0} rx={34} ry={20} fill="#f2943d" />
      <path d="M -4 -18 Q 2 0 -4 18" stroke="#ffd27a" strokeWidth={4} fill="none" />
      <circle cx={-18} cy={-4} r={4} fill="#ffffff" />
      <circle cx={-17} cy={-4} r={2} fill="#222" />
    </>
  ),
  turtle: () => (
    <>
      <ellipse cx={-22} cy={24} rx={8} ry={6} fill="#9ccc65" />
      <ellipse cx={22} cy={24} rx={8} ry={6} fill="#9ccc65" />
      <ellipse cx={0} cy={4} rx={40} ry={24} fill="#4f9d69" />
      <circle cx={-12} cy={0} r={6} fill="#3f8a5c" />
      <circle cx={12} cy={6} r={5} fill="#3f8a5c" />
      <circle cx={0} cy={-6} r={5} fill="#3f8a5c" />
      <circle cx={46} cy={-4} r={12} fill="#9ccc65" />
    </>
  ),
  bee: () => (
    <>
      <ellipse cx={-4} cy={-22} rx={12} ry={8} fill="#ffffff" opacity={0.8} />
      <ellipse cx={0} cy={0} rx={22} ry={16} fill="#f2c14e" />
      <rect x={-8} y={-16} width={6} height={32} fill="#222" />
      <rect x={4} y={-16} width={6} height={32} fill="#222" />
      <circle cx={24} cy={-2} r={6} fill="#f2c14e" />
    </>
  ),
  bed: () => (
    <>
      <rect x={-56} y={16} width={8} height={16} fill="#6b4a2e" />
      <rect x={48} y={16} width={8} height={16} fill="#6b4a2e" />
      <rect x={-60} y={-10} width={120} height={26} fill="#8a6a4a" />
      <rect x={-56} y={-22} width={112} height={16} rx={6} fill="#fbf4e4" />
      <rect x={-52} y={-36} width={34} height={16} rx={6} fill="#ffffff" />
      <rect x={-10} y={-26} width={62} height={20} fill="#3f8a5c" />
    </>
  ),
  bulb: () => (
    <>
      <circle cx={0} cy={-10} r={46} fill="#ffd66b" opacity={0.2} />
      <circle cx={0} cy={-10} r={26} fill="#ffe9a8" />
      <rect x={-12} y={14} width={24} height={12} fill="#9aa3ad" />
    </>
  ),
  cage: () => (
    <>
      <path d="M -20 -50 Q 0 -72 20 -50" stroke="#6b5a4a" strokeWidth={5} fill="none" />
      <rect x={-50} y={-50} width={100} height={100} fill="none" stroke="#6b5a4a" strokeWidth={5} />
      <line x1={-25} y1={-50} x2={-25} y2={50} stroke="#6b5a4a" strokeWidth={3} />
      <line x1={0} y1={-50} x2={0} y2={50} stroke="#6b5a4a" strokeWidth={3} />
      <line x1={25} y1={-50} x2={25} y2={50} stroke="#6b5a4a" strokeWidth={3} />
    </>
  ),
  calendar: () => (
    <>
      <rect x={-46} y={-46} width={92} height={92} rx={6} fill="#ffffff" stroke="#8a8a8a" strokeWidth={2} />
      <rect x={-46} y={-46} width={92} height={24} rx={6} fill="#d1473a" />
      <rect x={-28} y={-56} width={6} height={18} fill="#5a5a5a" />
      <rect x={22} y={-56} width={6} height={18} fill="#5a5a5a" />
      <rect x={-34} y={-10} width={14} height={12} fill="#c9c3b5" />
      <rect x={-10} y={-10} width={14} height={12} fill="#c9c3b5" />
      <rect x={14} y={-10} width={14} height={12} fill="#c9c3b5" />
      <rect x={-34} y={12} width={14} height={12} fill="#c9c3b5" />
      <rect x={-10} y={12} width={14} height={12} fill="#d1473a" />
    </>
  ),
  chain: () => (
    <>
      <ellipse cx={-36} cy={0} rx={14} ry={9} fill="none" stroke="#7d8691" strokeWidth={5} />
      <ellipse cx={-12} cy={0} rx={14} ry={9} fill="none" stroke="#7d8691" strokeWidth={5} />
      <ellipse cx={12} cy={0} rx={14} ry={9} fill="none" stroke="#7d8691" strokeWidth={5} />
      <ellipse cx={36} cy={0} rx={14} ry={9} fill="none" stroke="#7d8691" strokeWidth={5} />
    </>
  ),
  chart: () => (
    <>
      <line x1={-54} y1={40} x2={56} y2={40} stroke="#333" strokeWidth={3} />
      <rect x={-44} y={-10} width={18} height={50} fill="#3f8a5c" />
      <rect x={-18} y={-36} width={18} height={76} fill="#6fb37a" />
      <rect x={8} y={-20} width={18} height={60} fill="#3f8a5c" />
      <rect x={34} y={-50} width={18} height={90} fill="#d1473a" />
    </>
  ),
  chartdown: () => (
    <>
      <line x1={-56} y1={-46} x2={-56} y2={46} stroke="#333" strokeWidth={3} />
      <line x1={-56} y1={46} x2={56} y2={46} stroke="#333" strokeWidth={3} />
      <polyline points="-50,-30 -18,-6 6,-18 50,36" stroke="#d1473a" strokeWidth={6} fill="none" strokeLinejoin="round" />
      <polygon points="50,36 30,30 44,16" fill="#d1473a" />
    </>
  ),
  clock: () => (
    <>
      <circle cx={0} cy={0} r={46} fill="#ffffff" stroke="#333" strokeWidth={5} />
      <line x1={0} y1={0} x2={0} y2={-28} stroke="#222" strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={20} y2={8} stroke="#222" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  cross: () => (
    <path d="M -36 -36 L 36 36 M 36 -36 L -36 36" stroke="#d1473a" strokeWidth={14} strokeLinecap="round" fill="none" />
  ),
  globe: () => (
    <>
      <circle cx={0} cy={0} r={46} fill="#5aa9e6" />
      <ellipse cx={-10} cy={-6} rx={18} ry={12} fill="#6fb37a" />
      <ellipse cx={18} cy={12} rx={12} ry={9} fill="#6fb37a" />
      <ellipse cx={0} cy={0} rx={46} ry={14} fill="none" stroke="#cfe9ff" strokeWidth={2} />
    </>
  ),
  leaf: () => (
    <>
      <path d="M -40 20 Q -40 -40 40 -40 Q 40 20 -40 20 Z" fill="#6fb37a" />
      <line x1={-40} y1={20} x2={30} y2={-24} stroke="#3f8a5c" strokeWidth={3} />
    </>
  ),
  lotus: () => (
    <>
      <path d="M -40 10 Q -30 -40 0 -30 Q 30 -40 40 10 Q 0 24 -40 10 Z" fill="#f7b6c8" />
      <path d="M -18 6 Q 0 -22 18 6 Q 0 14 -18 6 Z" fill="#fde2ea" />
    </>
  ),
  mirror: () => (
    <>
      <rect x={-6} y={56} width={12} height={10} fill="#6b5a4a" />
      <rect x={-40} y={-56} width={80} height={112} rx={10} fill="#8a6a4a" />
      <rect x={-30} y={-46} width={60} height={92} rx={6} fill="#cfe9ff" />
      <line x1={-18} y1={-30} x2={-4} y2={-10} stroke="#ffffff" strokeWidth={4} />
    </>
  ),
  plastic: () => (
    <>
      <path d="M -14 -30 Q 0 -52 14 -30" stroke="#9fc3dd" strokeWidth={4} fill="none" />
      <path d="M -34 -30 L 34 -30 L 40 40 Q 0 52 -40 40 Z" fill="#e8f4ff" opacity={0.85} stroke="#9fc3dd" strokeWidth={2} />
    </>
  ),
  scales: () => (
    <>
      <rect x={-20} y={40} width={40} height={8} fill="#6b5a4a" />
      <line x1={0} y1={-50} x2={0} y2={40} stroke="#6b5a4a" strokeWidth={5} />
      <line x1={-50} y1={-30} x2={50} y2={-30} stroke="#6b5a4a" strokeWidth={5} />
      <path d="M -66 -6 L -38 -6 L -52 16 Z" fill="#c9a24a" />
      <path d="M 38 -6 L 66 -6 L 52 16 Z" fill="#c9a24a" />
    </>
  ),
  tv: () => (
    <>
      <rect x={-8} y={32} width={16} height={10} fill="#222" />
      <rect x={-26} y={42} width={52} height={6} fill="#222" />
      <rect x={-56} y={-40} width={112} height={72} rx={8} fill="#2b2b2b" />
      <rect x={-48} y={-32} width={96} height={56} fill="#3f6fa8" />
    </>
  ),
  wall: () => (
    <>
      <rect x={-60} y={-50} width={120} height={100} fill="#b9b2a6" />
      <line x1={-60} y1={-25} x2={60} y2={-25} stroke="#8f887d" strokeWidth={2} />
      <line x1={-60} y1={0} x2={60} y2={0} stroke="#8f887d" strokeWidth={2} />
      <line x1={-60} y1={25} x2={60} y2={25} stroke="#8f887d" strokeWidth={2} />
      <line x1={-20} y1={-50} x2={-20} y2={0} stroke="#8f887d" strokeWidth={2} />
      <line x1={20} y1={0} x2={20} y2={50} stroke="#8f887d" strokeWidth={2} />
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
export const GROUNDED: Record<string, number> = { house: 80, truck: 50, car: 40, table: 88, lamp: 80, plant: 50, tree: 90, pagoda: 90, chair: 40, dog: 50, cat: 48, cow: 52, pig: 48, chicken: 38, goat: 48, horse: 60, elephant: 56, turtle: 28, bed: 32, cage: 50, tv: 48, wall: 50 };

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
