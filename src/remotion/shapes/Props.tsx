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
  moon: (accent) => <path d="M 0 -45 A 45 45 0 1 0 0 45 A 60 60 0 0 1 0 -45 Z" fill={accent} />,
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
    </>
  ),
  cross: () => (
    <path d="M -36 -36 L 36 36 M 36 -36 L -36 36" stroke="#d1473a" strokeWidth={14} strokeLinecap="round" fill="none" />
  ),
  globe: () => (
    <>
      <circle cx={0} cy={0} r={46} fill="#5aa9e6" />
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
  // ---- kinds from the other lineage (Burmese internet/covid explainer) ----
  // Internet-story props: a phone with no signal, an old radio, a telecom tower, a satellite.
  nosignal: () => (
    <>
      <rect x={-34} y={-58} width={68} height={116} rx={12} fill="#222" />
      <rect x={-27} y={-46} width={54} height={92} rx={4} fill="#d9dde3" />
      <path d="M -18 -22 Q 0 -40 18 -22" fill="none" stroke="#9aa3ad" strokeWidth={4} strokeLinecap="round" />
      <path d="M -10 -12 Q 0 -22 10 -12" fill="none" stroke="#9aa3ad" strokeWidth={4} strokeLinecap="round" />
      <circle cx={0} cy={-2} r={3.5} fill="#9aa3ad" />
      <line x1={-42} y1={-50} x2={42} y2={50} stroke="#e0523a" strokeWidth={8} strokeLinecap="round" />
    </>
  ),
  radio: () => (
    <>
      <line x1={26} y1={-34} x2={52} y2={-86} stroke="#4a4a4a" strokeWidth={3} strokeLinecap="round" />
      <rect x={-58} y={-34} width={116} height={68} rx={8} fill="#8a5a3c" />
      <rect x={-46} y={-22} width={70} height={44} rx={4} fill="#e8d9b5" />
      {[-14, -4, 6, 16].map((y, i) => (
        <line key={`rg${i}`} x1={-40} y1={y} x2={10} y2={y} stroke="#8a5a3c" strokeWidth={3} />
      ))}
      <circle cx={38} cy={-4} r={13} fill="#f2c14e" />
      <circle cx={38} cy={-4} r={4} fill="#5a3a22" />
    </>
  ),
  tower: () => (
    <>
      <polygon points="-34,90 34,90 6,-60 -6,-60" fill="none" stroke="#5b6b7a" strokeWidth={5} />
      <line x1={-20} y1={20} x2={20} y2={20} stroke="#5b6b7a" strokeWidth={4} />
      <line x1={-27} y1={55} x2={27} y2={55} stroke="#5b6b7a" strokeWidth={4} />
      <line x1={-6} y1={-60} x2={6} y2={-60} stroke="#5b6b7a" strokeWidth={5} />
      <line x1={0} y1={-60} x2={0} y2={-86} stroke="#5b6b7a" strokeWidth={4} />
      <circle cx={0} cy={-88} r={4} fill="#e0523a" />
      <path d="M -22 -74 Q 0 -96 22 -74" fill="none" stroke="#e0523a" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <path d="M -34 -84 Q 0 -116 34 -84" fill="none" stroke="#e0523a" strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    </>
  ),
  satellite: () => (
    <>
      <rect x={-70} y={-12} width={28} height={24} rx={3} fill="#2a6fb0" />
      <rect x={42} y={-12} width={28} height={24} rx={3} fill="#2a6fb0" />
      <line x1={-42} y1={0} x2={-20} y2={0} stroke="#9aa3ad" strokeWidth={3} />
      <line x1={20} y1={0} x2={42} y2={0} stroke="#9aa3ad" strokeWidth={3} />
      <rect x={-20} y={-18} width={40} height={36} rx={6} fill="#dfe6ee" />
      <path d="M -26 -36 Q 0 -58 26 -36" fill="none" stroke="#dfe6ee" strokeWidth={6} strokeLinecap="round" />
      <circle cx={0} cy={-34} r={5} fill="#e0523a" />
    </>
  ),
  sofa: () => (
    <>
      <rect x={-72} y={-44} width={144} height={46} rx={12} fill="#3f7f8c" />
      <rect x={-78} y={-18} width={156} height={30} rx={10} fill="#4e95a3" />
      <rect x={-84} y={-24} width={16} height={38} rx={7} fill="#3a7483" />
      <rect x={68} y={-24} width={16} height={38} rx={7} fill="#3a7483" />
      <rect x={-60} y={12} width={8} height={10} fill="#333" />
      <rect x={52} y={12} width={8} height={10} fill="#333" />
    </>
  ),
  battery: () => (
    <>
      <rect x={-44} y={-26} width={88} height={50} rx={6} fill="#2d2d2d" />
      <rect x={-34} y={-34} width={16} height={10} fill="#bbbbbb" />
      <rect x={18} y={-34} width={16} height={10} fill="#bbbbbb" />
      <text x={0} y={7} textAnchor="middle" fontSize={24} fontWeight={700} fill="#f2c14e" fontFamily="sans-serif">12 V</text>
    </>
  ),
  snowpile: () => (
    <>
      <rect x={-110} y={-18} width={70} height={42} rx={8} fill="#cfe1f2" />
      <rect x={-56} y={-40} width={78} height={64} rx={8} fill="#e6f0fa" />
      <rect x={6} y={-24} width={70} height={48} rx={8} fill="#cfe1f2" />
      <rect x={-30} y={-6} width={60} height={30} rx={6} fill="#ffffff" />
    </>
  ),
  shovel: () => (
    <>
      <rect x={-3} y={-74} width={6} height={100} rx={3} fill="#8a6240" />
      <path d="M -16 22 L 16 22 L 13 46 L -13 46 Z" fill="#9aa3ad" />
    </>
  ),
  snowman: () => (
    <>
      <circle cx={0} cy={-26} r={26} fill="#ffffff" />
      <circle cx={0} cy={-64} r={18} fill="#ffffff" />
      <circle cx={0} cy={-90} r={13} fill="#ffffff" />
      <rect x={-14} y={-112} width={28} height={10} fill="#222" />
      <rect x={-10} y={-124} width={20} height={14} fill="#222" />
      <circle cx={-4} cy={-92} r={2} fill="#222" />
      <circle cx={4} cy={-92} r={2} fill="#222" />
      <polygon points="0,-88 14,-84 0,-80" fill="#f08a3a" />
    </>
  ),
  sled: () => (
    <>
      <rect x={-72} y={12} width={144} height={5} rx={2} fill="#6b4a2e" />
      <rect x={-60} y={-8} width={120} height={22} rx={6} fill="#d1473a" />
    </>
  ),
  cable: () => (
    <path d="M -240 0 Q -120 -26 0 0 T 240 0" stroke="#222" strokeWidth={7} fill="none" strokeLinecap="round" />
  ),
  router: () => (
    <>
      <rect x={-50} y={-20} width={100} height={40} rx={8} fill="#f2f2f2" stroke="#bbbbbb" strokeWidth={3} />
      <line x1={-30} y1={-20} x2={-40} y2={-72} stroke="#333" strokeWidth={4} strokeLinecap="round" />
      <line x1={30} y1={-20} x2={40} y2={-72} stroke="#333" strokeWidth={4} strokeLinecap="round" />
      <circle cx={-26} cy={0} r={5} fill="#4caf50" />
      <circle cx={-10} cy={0} r={5} fill="#4caf50" />
      <circle cx={6} cy={0} r={5} fill="#c9d2dc" />
      <circle cx={22} cy={0} r={5} fill="#c9d2dc" />
    </>
  ),
  fridge: () => (
    <>
      <rect x={-46} y={-108} width={92} height={128} rx={8} fill="#f4f7fa" stroke="#c9d2dc" strokeWidth={3} />
      <line x1={-46} y1={-38} x2={46} y2={-38} stroke="#c9d2dc" strokeWidth={3} />
      <rect x={30} y={-90} width={6} height={36} rx={3} fill="#9aa3ad" />
      <rect x={30} y={-44} width={6} height={20} rx={3} fill="#9aa3ad" />
    </>
  ),
  bookshelf: () => (
    <>
      <rect x={-60} y={-112} width={120} height={132} rx={4} fill="#8a5a3c" />
      {[-86, -52, -18, 16].map((yy, i) => (
        <g key={i}>
          <rect x={-52} y={yy} width={104} height={4} fill="#5e3d27" />
          <rect x={-48} y={yy - 26} width={10} height={26} fill={["#d1473a", "#3f7f8c", "#f2c14e", "#3f9a6b"][i]} />
          <rect x={-34} y={yy - 22} width={12} height={22} fill="#2b4c8c" />
          <rect x={-18} y={yy - 26} width={9} height={26} fill="#e8a33d" />
          <rect x={8} y={yy - 24} width={12} height={24} fill="#d1473a" />
        </g>
      ))}
    </>
  ),
  cup: () => (
    <>
      <ellipse cx={0} cy={0} rx={26} ry={5} fill="#e6e0d4" />
      <path d="M -16 -26 L 16 -26 L 13 -2 L -13 -2 Z" fill="#ffffff" stroke="#bbbbbb" strokeWidth={2} />
      <path d="M 14 -20 Q 28 -18 14 -8" stroke="#bbbbbb" strokeWidth={4} fill="none" />
    </>
  ),
  flag: () => (
    <>
      <rect x={-3} y={-100} width={6} height={120} fill="#8a8a8a" />
      <polygon points="3,-100 52,-84 3,-68" fill="#d1473a" />
    </>
  ),
  pole: () => (
    <>
      <rect x={-6} y={-124} width={12} height={144} fill="#5a4632" />
      <rect x={-42} y={-112} width={84} height={8} fill="#5a4632" />
      <line x1={-42} y1={-108} x2={-120} y2={-96} stroke="#333" strokeWidth={2} />
      <line x1={42} y1={-108} x2={120} y2={-96} stroke="#333" strokeWidth={2} />
    </>
  ),
  mic: () => (
    <>
      <rect x={-2} y={-92} width={4} height={92} fill="#333" />
      <circle cx={0} cy={-100} r={12} fill="#222" />
      <ellipse cx={0} cy={0} rx={18} ry={5} fill="#333" />
    </>
  ),
  camera: () => (
    <>
      <line x1={-18} y1={20} x2={-6} y2={-40} stroke="#333" strokeWidth={4} />
      <line x1={18} y1={20} x2={6} y2={-40} stroke="#333" strokeWidth={4} />
      <rect x={-34} y={-72} width={64} height={38} rx={6} fill="#2b2b2b" />
      <circle cx={24} cy={-53} r={11} fill="#4a6fa5" />
    </>
  ),
  steps: () => (
    <>
      <rect x={-70} y={-16} width={140} height={36} fill="#c9a77c" />
      <rect x={-50} y={-40} width={100} height={26} fill="#b58f62" />
      <rect x={-30} y={-62} width={60} height={24} fill="#9c7a52" />
    </>
  ),
  // floating: a map board, a calendar, a dial gauge, a thermometer, a notice board, a map pin
  map: () => (
    <>
      <rect x={-84} y={-64} width={168} height={128} rx={6} fill="#e9dcb8" stroke="#b49a66" strokeWidth={4} />
      <path d="M -62 -30 Q -22 -52 10 -32 Q 42 -12 32 22 Q 2 44 -42 26 Z" fill="#8fc08e" stroke="#5f8f5e" strokeWidth={2} />
      <circle cx={-16} cy={-6} r={5} fill="#e0523a" />
      <circle cx={18} cy={4} r={5} fill="#e0523a" />
      <circle cx={-34} cy={14} r={5} fill="#e0523a" />
      <circle cx={6} cy={20} r={5} fill="#e0523a" />
    </>
  ),
  gauge: () => (
    <>
      <circle r={48} fill="#f4f1ea" stroke="#5b5b5b" strokeWidth={7} />
      {[-120, -60, 0, 60, 120].map((a, i) => (
        <line key={i} x1={0} y1={-40} x2={0} y2={-30} stroke="#333" strokeWidth={3} transform={`rotate(${a})`} />
      ))}
      <line x1={0} y1={0} x2={24} y2={-24} stroke="#d1473a" strokeWidth={4} strokeLinecap="round" />
      <circle r={5} fill="#333" />
    </>
  ),
  thermo: () => (
    <>
      <rect x={-8} y={-70} width={16} height={108} rx={8} fill="#ffffff" stroke="#333" strokeWidth={3} />
      <circle cx={0} cy={44} r={14} fill="#d1473a" stroke="#333" strokeWidth={3} />
      <rect x={-4} y={-30} width={8} height={70} fill="#d1473a" />
    </>
  ),
  board: () => (
    <>
      <rect x={-72} y={-62} width={144} height={108} rx={4} fill="#b9824f" stroke="#8a5a3c" strokeWidth={5} />
      <rect x={-58} y={-48} width={44} height={56} fill="#ffffff" />
      <rect x={-6} y={-48} width={58} height={56} fill="#ffffff" />
      {[-40, -30, -20].map((yy, i) => <rect key={i} x={-52} y={yy} width={32} height={4} fill="#9aa3ad" />)}
      {[-40, -30, -20].map((yy, i) => <rect key={`b${i}`} x={0} y={yy} width={44} height={4} fill="#9aa3ad" />)}
    </>
  ),
  pin: () => (
    <>
      <path d="M 0 30 C -16 8 -22 -6 -22 -18 A 22 22 0 0 1 22 -18 C 22 -6 16 8 0 30 Z" fill="#e0523a" stroke="#ffffff" strokeWidth={3} />
      <circle cx={0} cy={-18} r={7} fill="#ffffff" />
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
  // Narration assets: each one stands for a word the narrator says (see shots.json "props").
  // COVID-19 character: a round body with spikes and a worried face.
  virus: () => (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i * Math.PI * 2) / 14;
        const x1 = Math.cos(a) * 50, y1 = Math.sin(a) * 50, x2 = Math.cos(a) * 84, y2 = Math.sin(a) * 84;
        return [
          <line key={`sp${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#b8405f" strokeWidth={9} strokeLinecap="round" />,
          <circle key={`kn${i}`} cx={x2} cy={y2} r={9} fill="#f49cb2" />,
        ];
      }).flat()}
      <circle r={56} fill="#e0607e" />
      <ellipse cx={-20} cy={-8} rx={10} ry={12} fill="#ffffff" />
      <ellipse cx={20} cy={-8} rx={10} ry={12} fill="#ffffff" />
      <circle cx={-18} cy={-5} r={5} fill="#3a1020" />
      <circle cx={22} cy={-5} r={5} fill="#3a1020" />
      <path d="M -32 -20 L -10 -28" stroke="#3a1020" strokeWidth={4} strokeLinecap="round" />
      <path d="M 32 -20 L 10 -28" stroke="#3a1020" strokeWidth={4} strokeLinecap="round" />
      <path d="M -18 30 Q 0 18 18 30" stroke="#3a1020" strokeWidth={5} fill="none" strokeLinecap="round" />
    </>
  ),
  // Market stall with a striped awning and two empty baskets: trade has stopped.
  stall: () => (
    <>
      <rect x={-70} y={-30} width={8} height={80} fill="#8a5a33" />
      <rect x={62} y={-30} width={8} height={80} fill="#8a5a33" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={`aw${i}`} x={-82 + i * 27.3} y={-62} width={27.3} height={22} fill={i % 2 ? "#ffffff" : "#d1473a"} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={`av${i}`} cx={-82 + i * 27.3 + 13.65} cy={-40} r={13.65} fill={i % 2 ? "#ffffff" : "#d1473a"} />
      ))}
      <rect x={-80} y={0} width={160} height={14} fill="#c98a52" />
      <rect x={-76} y={14} width={152} height={36} fill="#a46a3a" />
      <path d="M -54 0 L -46 -18 L -20 -18 L -12 0 Z" fill="#f4e6cc" stroke="#8a5a33" strokeWidth={3} />
      <path d="M 14 0 L 22 -18 L 48 -18 L 56 0 Z" fill="#f4e6cc" stroke="#8a5a33" strokeWidth={3} />
    </>
  ),
  // Shop with its roller shutter pulled down and a padlock: the business is closed.
  shutter: () => (
    <>
      <rect x={-70} y={-66} width={140} height={126} fill="#e8d9bd" />
      <rect x={-62} y={-58} width={124} height={118} fill="#7b8794" />
      {Array.from({ length: 11 }, (_, i) => (
        <rect key={`sh${i}`} x={-62} y={-58 + i * 10} width={124} height={3} fill="#66707b" />
      ))}
      <rect x={-72} y={-86} width={144} height={20} rx={4} fill="#8a4a3a" />
      <rect x={-14} y={-18} width={28} height={22} rx={3} fill="#f2c14e" />
      <path d="M -8 -18 L -8 -28 Q 0 -38 8 -28 L 8 -18" stroke="#c9a23a" strokeWidth={5} fill="none" />
    </>
  ),
  // Open small shop (restaurant or family business): awning, window, door and an open sign.
  shop: () => (
    <>
      <rect x={-72} y={-66} width={144} height={126} fill="#f2e4c4" />
      <rect x={-82} y={-80} width={164} height={24} rx={4} fill="#4f9d69" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={`ro${i}`} x={-82 + i * 23.4} y={-80} width={11.7} height={24} fill={i % 2 ? "#fbf4e4" : "#4f9d69"} />
      ))}
      <rect x={-50} y={-30} width={40} height={50} fill="#9fd3ff" />
      <line x1={-30} y1={-30} x2={-30} y2={20} stroke="#ffffff" strokeWidth={3} />
      <rect x={10} y={-10} width={36} height={70} fill="#8a5a33" />
      <circle cx={38} cy={28} r={2.5} fill="#f2c14e" />
      <rect x={56} y={-44} width={22} height={16} rx={3} fill="#f2c14e" />
    </>
  ),
  // Container ship with stacked containers on its deck.
  coral: () => (
    <>
      <path d="M 0 0 L 0 -50 M 0 -36 L -26 -66 M -26 -66 L -34 -92 M -26 -66 L -10 -86 M 0 -50 L 18 -84 M 18 -84 L 34 -100 M 18 -84 L 8 -108 M 0 -20 L 30 -44 L 44 -60" stroke="#f07a6a" strokeWidth={10} strokeLinecap="round" fill="none" />
      <circle cx={-34} cy={-92} r={7} fill="#f6a08f" />
      <circle cx={34} cy={-100} r={7} fill="#f6a08f" />
      <circle cx={8} cy={-108} r={7} fill="#f6a08f" />
      <ellipse cx={-50} cy={-8} rx={22} ry={12} fill="#f2a33a" />
      <ellipse cx={52} cy={-8} rx={18} ry={10} fill="#b06fd1" />
    </>
  ),
  seaweed: () => (
    <>
      {[[-20, "#3e9a6a"], [0, "#4fae78"], [22, "#2f8a5a"]].map(([x, c], i) => (
        <path key={i} d={`M ${x} 0 q -16 -30 0 -60 q 16 -30 0 -60 q -12 -24 0 -46`} stroke={c as string} strokeWidth={9} strokeLinecap="round" fill="none" />
      ))}
    </>
  ),
  dome: () => (
    <>
      <path d="M -130 0 A 130 120 0 0 1 130 0 Z" fill="#bfeaf7" opacity={0.55} />
      {[[-90, 60, "#f2c14e"], [-50, 96, "#e9e4d8"], [-8, 70, "#3b6fd6"], [30, 104, "#e9e4d8"], [72, 56, "#f07a6a"]].map(([x, h, c], i) => (
        <g key={i}>
          <rect x={x as number} y={-(h as number)} width={34} height={h as number} fill={c as string} />
          {[0.25, 0.5, 0.75].map((f, j) => <rect key={j} x={(x as number) + 8} y={-(h as number) * f} width={8} height={7} fill="#fff6c8" />)}
        </g>
      ))}
      <path d="M -130 0 A 130 120 0 0 1 130 0" fill="none" stroke="#e8fbff" strokeWidth={6} />
      <path d="M -60 -100 A 130 120 0 0 1 40 -116" fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.7} />
      <rect x={-140} y={-6} width={280} height={14} rx={6} fill="#5d6873" />
    </>
  ),
  rocket: () => (
    <>
      <path d="M -60 40 Q -70 70 -40 110 L -30 110 Q -40 70 -30 40 Z" fill="#f2a33a" />
      <path d="M 60 40 Q 70 70 40 110 L 30 110 Q 40 70 30 40 Z" fill="#f2a33a" />
      <path d="M -26 110 Q 0 190 26 110 Z" fill="#ffb02e" />
      <path d="M -14 110 Q 0 160 14 110 Z" fill="#fff1a8" />
      <path d="M -36 110 L -36 -60 Q 0 -170 36 -60 L 36 110 Z" fill="#eef1f4" />
      <path d="M 10 110 L 10 -110 Q 30 -80 36 -60 L 36 110 Z" fill="#cdd5dc" />
      <path d="M -36 -60 Q 0 -170 36 -60 Q 0 -78 -36 -60 Z" fill="#d1473a" />
      <circle cx={0} cy={-20} r={16} fill="#5aa9ee" stroke="#5d6873" strokeWidth={6} />
      <path d="M -36 50 L -66 104 L -36 96 Z" fill="#d1473a" />
      <path d="M 36 50 L 66 104 L 36 96 Z" fill="#b83a2f" />
      <rect x={-36} y={40} width={72} height={10} fill="#d1473a" />
    </>
  ),
  rover: () => (
    <>
      <rect x={-90} y={-70} width={180} height={44} rx={8} fill="#eef1f4" />
      <rect x={-90} y={-38} width={180} height={12} fill="#cdd5dc" />
      <rect x={-70} y={-110} width={110} height={10} fill="#3b6fd6" />
      <rect x={-70} y={-110} width={110} height={10} fill="none" stroke="#27509e" strokeWidth={3} />
      <line x1={-15} y1={-100} x2={-15} y2={-70} stroke="#5d6873" strokeWidth={5} />
      <line x1={60} y1={-70} x2={70} y2={-120} stroke="#5d6873" strokeWidth={5} />
      <rect x={60} y={-136} width={26} height={18} rx={4} fill="#5d6873" />
      <circle cx={80} cy={-127} r={5} fill="#9fd3ff" />
      {[-66, 0, 66].map((x, i) => (
        <g key={i}>
          <line x1={x} y1={-26} x2={x} y2={-14} stroke="#5d6873" strokeWidth={6} />
          <circle cx={x} cy={-18} r={18} fill="#3a3f4a" />
          <circle cx={x} cy={-18} r={7} fill="#9aa5ae" />
        </g>
      ))}
    </>
  ),
  spacesuit: () => (
    <>
      <rect x={-6} y={-30} width={12} height={30} fill="#5d6873" />
      <rect x={-40} y={-6} width={80} height={10} rx={4} fill="#5d6873" />
      <rect x={-34} y={-160} width={68} height={92} rx={18} fill="#f4f4f0" />
      <rect x={-34} y={-150} width={68} height={10} fill="#f2a33a" />
      <rect x={-14} y={-126} width={28} height={20} rx={4} fill="#9aa5ae" />
      <circle cx={-6} cy={-116} r={3} fill="#d1473a" /><circle cx={6} cy={-116} r={3} fill="#4fd1a5" />
      <rect x={-56} y={-156} width={20} height={70} rx={10} fill="#e6e6e0" />
      <rect x={36} y={-156} width={20} height={70} rx={10} fill="#e6e6e0" />
      <rect x={-30} y={-72} width={26} height={42} rx={8} fill="#e6e6e0" />
      <rect x={4} y={-72} width={26} height={42} rx={8} fill="#e6e6e0" />
      <circle cx={0} cy={-196} r={40} fill="#f4f4f0" />
      <ellipse cx={0} cy={-194} rx={28} ry={24} fill="#f2a33a" />
      <ellipse cx={-9} cy={-202} rx={8} ry={6} fill="#ffe3a8" opacity={0.8} />
    </>
  ),
  redplanet: () => (
    <>
      <circle cx={0} cy={0} r={70} fill="#c4573a" />
      <path d="M -60 -20 Q -20 -36 30 -24 Q 50 -18 66 -26" stroke="#a9462f" strokeWidth={10} fill="none" />
      <path d="M -64 16 Q -10 28 40 14" stroke="#d9785a" strokeWidth={8} fill="none" />
      <circle cx={-24} cy={32} r={10} fill="#a9462f" />
      <circle cx={30} cy={-46} r={7} fill="#a9462f" />
      <ellipse cx={0} cy={-64} rx={22} ry={7} fill="#f4efe4" />
      <circle cx={0} cy={0} r={70} fill="none" stroke="#e7b6a3" strokeWidth={4} opacity={0.6} />
    </>
  ),
  oxygen: () => (
    <>
      <rect x={-34} y={-150} width={68} height={150} rx={30} fill="#5aa9ee" />
      <rect x={-34} y={-110} width={68} height={40} fill="#eef1f4" />
      <text x={0} y={-80} fontSize={30} fontWeight={900} textAnchor="middle" fill="#27509e" fontFamily="sans-serif">O₂</text>
      <rect x={-12} y={-176} width={24} height={28} fill="#9aa5ae" />
      <circle cx={0} cy={-186} r={16} fill="#5d6873" />
      <path d="M 12 -168 q 40 0 40 40" stroke="#5d6873" strokeWidth={6} fill="none" />
    </>
  ),
  eggbasket: () => (
    <>
      {[[-40, -40], [-12, -50], [16, -46], [42, -38], [-26, -26], [4, -28], [30, -24]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={17} ry={22} fill={i % 2 ? "#fbf3e2" : "#f4e1c4"} stroke="#c9b08a" strokeWidth={2} />
      ))}
      <path d="M -76 -26 L 76 -26 L 60 30 L -60 30 Z" fill="#c68b4e" />
      {[-12, 4, 18].map((y, i) => <line key={i} x1={-72 + i * 3} y1={y} x2={72 - i * 3} y2={y} stroke="#9a6a3a" strokeWidth={4} />)}
      <path d="M -70 -26 Q 0 -130 70 -26" stroke="#9a6a3a" strokeWidth={8} fill="none" />
    </>
  ),
  ticket: () => (
    <>
      <path d="M -110 -50 H 110 V -16 A 16 16 0 0 0 110 16 V 50 H -110 V 16 A 16 16 0 0 0 -110 -16 Z" fill="#ffe27a" stroke="#c9a23a" strokeWidth={4} />
      <line x1={50} y1={-46} x2={50} y2={46} stroke="#c9a23a" strokeWidth={4} strokeDasharray="8 7" />
      <circle cx={-56} cy={0} r={26} fill="#c4573a" />
      <path d="M -24 -10 h 56 M -24 10 h 40" stroke="#8a6a1e" strokeWidth={7} strokeLinecap="round" />
      <path d="M 66 14 L 80 -22 L 94 14 Z" fill="#d1473a" />
      <rect x={76} y={14} width={8} height={12} fill="#f2a33a" />
    </>
  ),
  campfire: () => (
    <>
      <circle cx={0} cy={-50} r={90} fill="#ffb02e" opacity={0.15} />
      <path d="M -36 -8 Q -40 -70 -6 -110 Q -12 -70 8 -60 Q 10 -96 30 -120 Q 50 -60 36 -8 Z" fill="#f2793a" />
      <path d="M -20 -8 Q -20 -50 0 -76 Q 4 -46 12 -44 Q 22 -60 24 -70 Q 34 -40 22 -8 Z" fill="#ffc94a" />
      <rect x={-56} y={-14} width={112} height={16} rx={8} fill="#7a4c28" transform="rotate(12)" />
      <rect x={-56} y={-14} width={112} height={16} rx={8} fill="#5e3d27" transform="rotate(-12)" />
      {[-60, -30, 0, 30, 60].map((x, i) => <ellipse key={i} cx={x} cy={2} rx={14} ry={8} fill="#8a8f98" />)}
    </>
  ),
  tent: () => (
    <>
      <polygon points="-120,0 0,-130 120,0" fill="#e08a3a" />
      <polygon points="0,-130 120,0 60,0" fill="#c06f28" />
      <polygon points="-34,0 0,-70 34,0" fill="#3a2516" />
      <line x1={0} y1={-130} x2={0} y2={-150} stroke="#5e3d27" strokeWidth={6} />
      <line x1={-120} y1={0} x2={-150} y2={6} stroke="#cdd5dc" strokeWidth={3} />
      <line x1={120} y1={0} x2={150} y2={6} stroke="#cdd5dc" strokeWidth={3} />
    </>
  ),
  dna: () => (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const y = -100 + i * 25;
        const dx = Math.sin(i * 0.8) * 40;
        return (
          <g key={i}>
            <line x1={-dx} y1={y} x2={dx} y2={y} stroke={i % 2 ? "#f2c14e" : "#4fd1a5"} strokeWidth={6} />
            <circle cx={-dx} cy={y} r={9} fill="#3b6fd6" />
            <circle cx={dx} cy={y} r={9} fill="#d1473a" />
          </g>
        );
      })}
    </>
  ),
  chest: () => (
    <>
      <rect x={-80} y={-60} width={160} height={70} rx={6} fill="#a8692e" />
      <path d="M -80 -60 Q 0 -120 80 -60 Z" fill="#c27c38" />
      {[-60, 60].map((x, i) => <rect key={i} x={x - 6} y={-96} width={12} height={106} fill="#d9a23a" />)}
      <rect x={-80} y={-64} width={160} height={10} fill="#d9a23a" />
      <rect x={-18} y={-58} width={36} height={40} rx={6} fill="#ffd34a" />
      <circle cx={0} cy={-44} r={6} fill="#3a2516" />
      <rect x={-3} y={-42} width={6} height={14} fill="#3a2516" />
      <path d="M -12 -58 Q -12 -84 0 -84 Q 12 -84 12 -58" stroke="#8a8f98" strokeWidth={6} fill="none" />
    </>
  ),
  torch: () => (
    <>
      <circle cx={0} cy={-110} r={50} fill="#ffb02e" opacity={0.18} />
      <rect x={-7} y={-80} width={14} height={110} rx={5} fill="#7a4c28" />
      <rect x={-12} y={-86} width={24} height={14} rx={4} fill="#5d6873" />
      <path d="M -16 -86 Q -20 -130 0 -156 Q 4 -126 12 -122 Q 22 -138 18 -150 Q 30 -110 16 -86 Z" fill="#f2793a" />
      <path d="M -8 -86 Q -8 -112 2 -126 Q 6 -108 10 -86 Z" fill="#ffc94a" />
    </>
  ),
  solar: () => (
    <>
      <rect x={-6} y={-60} width={12} height={60} fill="#5d6873" />
      <g transform="translate(0 -70) skewX(-12)">
        <rect x={-90} y={-50} width={180} height={60} fill="#27509e" stroke="#cdd5dc" strokeWidth={5} />
        {[-45, 0, 45].map((x, i) => <line key={i} x1={x} y1={-50} x2={x} y2={10} stroke="#9fc3e6" strokeWidth={3} />)}
        <line x1={-90} y1={-20} x2={90} y2={-20} stroke="#9fc3e6" strokeWidth={3} />
      </g>
    </>
  ),
  cans: () => (
    <>
      {[[-50, 0, "#d1473a"], [0, 0, "#3b6fd6"], [50, 0, "#4f9d69"], [-25, -62, "#f2c14e"], [25, -62, "#d1473a"]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-22} y={-60} width={44} height={60} rx={4} fill="#cdd5dc" />
          <rect x={-22} y={-46} width={44} height={30} fill={c as string} />
          <rect x={-22} y={-60} width={44} height={5} fill="#9aa5ae" />
        </g>
      ))}
    </>
  ),
  chimp: () => (
    <>
      <ellipse cx={0} cy={-50} rx={36} ry={44} fill="#5e3d27" />
      <path d="M -34 -40 Q -60 -10 -50 0" stroke="#5e3d27" strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d="M 34 -40 Q 60 -10 50 0" stroke="#5e3d27" strokeWidth={16} strokeLinecap="round" fill="none" />
      <path d="M -16 -8 L -20 0 M 16 -8 L 20 0" stroke="#5e3d27" strokeWidth={16} strokeLinecap="round" />
      <circle cx={0} cy={-112} r={32} fill="#5e3d27" />
      <circle cx={-32} cy={-114} r={11} fill="#c9946a" />
      <circle cx={32} cy={-114} r={11} fill="#c9946a" />
      <ellipse cx={0} cy={-104} rx={22} ry={20} fill="#c9946a" />
      <circle cx={-9} cy={-114} r={4} fill="#1a1a1a" />
      <circle cx={9} cy={-114} r={4} fill="#1a1a1a" />
      <path d="M -8 -96 Q 0 -90 8 -96" stroke="#1a1a1a" strokeWidth={3} fill="none" />
    </>
  ),
  radar: () => (
    <>
      <rect x={-40} y={-20} width={80} height={20} fill="#5d6873" />
      <rect x={-8} y={-90} width={16} height={72} fill="#7a8590" />
      <g transform="translate(0 -100) rotate(-25)">
        <path d="M -80 -10 Q 0 50 80 -10 Z" fill="#cdd5dc" stroke="#5d6873" strokeWidth={5} />
        <line x1={0} y1={18} x2={0} y2={-40} stroke="#5d6873" strokeWidth={5} />
        <circle cx={0} cy={-44} r={7} fill="#d1473a" />
      </g>
      {[40, 64, 88].map((r, i) => <path key={i} d={`M ${30 + r * 0.5} ${-150 - r * 0.3} a ${r} ${r} 0 0 1 ${r * 0.5} ${r * 0.6}`} stroke="#4fd1a5" strokeWidth={5} fill="none" opacity={0.8 - i * 0.2} />)}
    </>
  ),
  graves: () => (
    <>
      {[-100, -34, 32, 98].map((x, i) => (
        <g key={i} transform={`translate(${x} ${i % 2 ? -6 : 0})`}>
          <rect x={-6} y={-90} width={12} height={90} fill="#e8e4dc" />
          <rect x={-26} y={-70} width={52} height={12} fill="#e8e4dc" />
          <ellipse cx={0} cy={2} rx={28} ry={6} fill="#5b7a36" />
        </g>
      ))}
    </>
  ),
  warplane: () => (
    <>
      <ellipse cx={0} cy={0} rx={110} ry={20} fill="#6b7a5a" />
      <polygon points="-20,-4 30,-4 10,-80 -10,-80" fill="#5a6849" />
      <polygon points="-20,4 30,4 10,80 -10,80" fill="#5a6849" />
      <polygon points="-110,-4 -80,-4 -96,-40 -110,-40" fill="#5a6849" />
      <circle cx={0} cy={-50} r={10} fill="#ffffff" /><circle cx={0} cy={-50} r={5} fill="#d1473a" />
      <ellipse cx={50} cy={-12} rx={18} ry={9} fill="#9fc3e6" />
      <rect x={108} y={-30} width={6} height={60} rx={3} fill="#2c2628" />
      <circle cx={110} cy={0} r={8} fill="#2c2628" />
    </>
  ),
  cipher: () => (
    <>
      <rect x={-90} y={-90} width={180} height={90} rx={6} fill="#6b4a32" />
      <rect x={-80} y={-84} width={160} height={30} fill="#2c2628" />
      {[-50, -16, 18, 52].map((x, i) => <rect key={i} x={x - 12} y={-104} width={24} height={44} rx={6} fill="#b5bcc3" stroke="#2c2628" strokeWidth={3} />)}
      {Array.from({ length: 18 }, (_, i) => <circle key={`k${i}`} cx={-72 + (i % 9) * 18} cy={-38 + Math.floor(i / 9) * 20} r={7} fill="#e8e4dc" stroke="#2c2628" strokeWidth={2} />)}
    </>
  ),
  vial: () => (
    <>
      <rect x={-22} y={-110} width={44} height={14} rx={4} fill="#d1473a" />
      <rect x={-18} y={-98} width={36} height={98} rx={8} fill="#eaf4fb" stroke="#9fb7c8" strokeWidth={4} />
      <rect x={-14} y={-56} width={28} height={52} rx={6} fill="#f2c14e" />
      <rect x={-18} y={-80} width={36} height={18} fill="#ffffff" />
      <text x={0} y={-66} textAnchor="middle" fontSize={14} fontWeight={700} fill="#3b6fd6">P</text>
    </>
  ),
  newspaper: () => (
    <>
      <rect x={-80} y={-100} width={160} height={110} fill="#f3efe4" stroke="#8a8f98" strokeWidth={3} transform="rotate(-6)" />
      <g transform="rotate(-6)">
        <rect x={-68} y={-88} width={136} height={18} fill="#2c2628" />
        <rect x={-68} y={-62} width={64} height={46} fill="#9aa5ae" />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={6} y={-62 + i * 10} width={62} height={5} fill="#8a8f98" />)}
        {[0, 1, 2].map((i) => <rect key={`b${i}`} x={-68} y={-8 + i * 8} width={136} height={4} fill="#8a8f98" />)}
      </g>
    </>
  ),
  dove: () => (
    <>
      <ellipse cx={0} cy={0} rx={56} ry={24} fill="#ffffff" stroke="#cdd5dc" strokeWidth={3} />
      <circle cx={50} cy={-16} r={18} fill="#ffffff" stroke="#cdd5dc" strokeWidth={3} />
      <polygon points="66,-18 86,-12 66,-8" fill="#f2a33a" />
      <circle cx={54} cy={-20} r={3} fill="#1a1a1a" />
      <path d="M -10 -10 Q -30 -80 30 -90 Q 10 -50 20 -14 Z" fill="#f4f7fa" stroke="#cdd5dc" strokeWidth={3} />
      <polygon points="-50,-4 -90,-24 -84,10" fill="#f4f7fa" stroke="#cdd5dc" strokeWidth={3} />
      <path d="M 82 -10 q 14 10 6 26" stroke="#4f9d69" strokeWidth={4} fill="none" />
      <ellipse cx={92} cy={4} rx={8} ry={4} fill="#4f9d69" /><ellipse cx={86} cy={14} rx={8} ry={4} fill="#4f9d69" />
    </>
  ),
  bomb: () => (
    <>
      <ellipse cx={0} cy={0} rx={34} ry={70} fill="#4a4f55" />
      <polygon points="-30,-50 30,-50 40,-96 -40,-96" fill="#5d6873" />
      <rect x={-34} y={-14} width={68} height={10} fill="#c99a2e" />
      <path d="M 0 70 L 0 84" stroke="#4a4f55" strokeWidth={8} />
    </>
  ),
  atom: () => (
    <>
      {[0, 60, 120].map((r, i) => <ellipse key={i} cx={0} cy={-80} rx={80} ry={28} fill="none" stroke="#3b6fd6" strokeWidth={6} transform={`rotate(${r} 0 -80)`} />)}
      <circle cx={0} cy={-80} r={16} fill="#d1473a" />
      <circle cx={80} cy={-80} r={8} fill="#f2c14e" />
      <circle cx={-40} cy={-150} r={8} fill="#f2c14e" />
    </>
  ),
  siren: () => (
    <>
      <rect x={-8} y={-60} width={16} height={60} fill="#5d6873" />
      <path d="M -60 -70 Q -60 -130 0 -130 Q 60 -130 60 -70 Z" fill="#d1473a" />
      <rect x={-66} y={-74} width={132} height={14} rx={4} fill="#7a8590" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${74 + i * 18} ${-120 + i * 6} q 14 26 0 52`} stroke="#f2c14e" strokeWidth={5} fill="none" />)}
      {[0, 1, 2].map((i) => <path key={`l${i}`} d={`M ${-74 - i * 18} ${-120 + i * 6} q -14 26 0 52`} stroke="#f2c14e" strokeWidth={5} fill="none" />)}
    </>
  ),
  crown: () => (
    <>
      <polygon points="-80,0 -90,-90 -45,-40 0,-110 45,-40 90,-90 80,0" fill="#e2b33c" stroke="#b8862a" strokeWidth={4} />
      <rect x={-84} y={-14} width={168} height={22} rx={4} fill="#c99a2e" />
      {[-50, 0, 50].map((x, i) => <circle key={i} cx={x} cy={-3} r={8} fill={i === 1 ? "#d1473a" : "#3b6fd6"} />)}
    </>
  ),
  tank: () => (
    <>
      <rect x={-110} y={-40} width={220} height={40} rx={20} fill="#3e4636" />
      {[-80, -40, 0, 40, 80].map((x, i) => <circle key={i} cx={x} cy={-20} r={14} fill="#6b7a5a" stroke="#2c2628" strokeWidth={3} />)}
      <rect x={-90} y={-80} width={180} height={42} rx={8} fill="#5a6849" />
      <rect x={-46} y={-118} width={92} height={42} rx={14} fill="#6b7a5a" />
      <rect x={40} y={-104} width={110} height={14} rx={5} fill="#5a6849" />
    </>
  ),
  bowl: () => (
    <>
      {[-20, 0, 20].map((x, i) => <path key={i} d={`M ${x} -70 q -10 -16 0 -32 q 10 -16 0 -32`} stroke="#cdd5dc" strokeWidth={5} fill="none" opacity={0.7} />)}
      <path d="M -70 -50 Q -66 10 0 10 Q 66 10 70 -50 Z" fill="#f4f1ea" stroke="#3b6fa8" strokeWidth={4} />
      <ellipse cx={0} cy={-50} rx={70} ry={14} fill="#e8a64a" />
      {[-30, 0, 26].map((x, i) => <ellipse key={i} cx={x} cy={-52} rx={12} ry={5} fill={i === 1 ? "#4f9d69" : "#f7e6a6"} />)}
      <path d="M -60 -30 Q 0 -20 60 -30" stroke="#3b6fa8" strokeWidth={3} fill="none" />
    </>
  ),
  ricepot: () => (
    <>
      <rect x={-70} y={-80} width={140} height={80} rx={18} fill="#cdd5dc" stroke="#8a8f98" strokeWidth={4} />
      <ellipse cx={0} cy={-80} rx={74} ry={14} fill="#b5bcc3" />
      <rect x={-12} y={-102} width={24} height={14} rx={6} fill="#5d6873" />
      <rect x={-96} y={-62} width={26} height={10} rx={5} fill="#5d6873" /><rect x={70} y={-62} width={26} height={10} rx={5} fill="#5d6873" />
      <rect x={-40} y={-40} width={80} height={14} rx={4} fill="#3b6fa8" />
    </>
  ),
  teacup: () => (
    <>
      {[-10, 10].map((x, i) => <path key={i} d={`M ${x} -70 q -8 -14 0 -28 q 8 -14 0 -28`} stroke="#cdd5dc" strokeWidth={4} fill="none" opacity={0.7} />)}
      <ellipse cx={0} cy={4} rx={60} ry={10} fill="#e8e4dc" stroke="#8a8f98" strokeWidth={3} />
      <path d="M -36 -60 L -28 0 L 28 0 L 36 -60 Z" fill="#ffffff" stroke="#8a8f98" strokeWidth={3} />
      <path d="M -33 -40 L -29 -4 L 29 -4 L 33 -40 Z" fill="#c98a4a" />
      <path d="M 34 -48 q 26 0 22 20 q -4 14 -24 10" stroke="#8a8f98" strokeWidth={6} fill="none" />
    </>
  ),
  plate: () => (
    <>
      <ellipse cx={0} cy={0} rx={90} ry={22} fill="#f4f1ea" stroke="#8a8f98" strokeWidth={4} />
      <ellipse cx={-20} cy={-10} rx={40} ry={14} fill="#ffffff" />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={-44 + (i % 5) * 12} cy={-14 + Math.floor(i / 5) * 8} rx={6} ry={3} fill="#efe9dc" />)}
      <ellipse cx={34} cy={-10} rx={30} ry={11} fill="#c9573a" />
      <ellipse cx={30} cy={-12} rx={10} ry={4} fill="#4f9d69" />
    </>
  ),
  cell: () => (
    <>
      <ellipse cx={0} cy={-70} rx={90} ry={66} fill="#f6c3c8" stroke="#d1737f" strokeWidth={6} />
      <circle cx={-10} cy={-76} r={24} fill="#9c4a8a" />
      {[[-56, -50], [40, -100], [50, -40]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={20} ry={9} fill="#e2793a" transform={`rotate(${i * 40} ${x} ${y})`} />)}
      <path d="M 52 -118 l -14 26 h 14 l -10 24" stroke="#f2c14e" strokeWidth={6} fill="none" />
    </>
  ),
  sheaf: () => (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i - 4) * 7;
        return <g key={i} transform={`rotate(${a} 0 -40)`}><line x1={0} y1={0} x2={0} y2={-150} stroke="#c9a23a" strokeWidth={4} />{[0, 1, 2, 3].map((k) => <ellipse key={k} cx={k % 2 ? 6 : -6} cy={-120 - k * 10} rx={5} ry={9} fill="#e2b33c" />)}</g>;
      })}
      <rect x={-22} y={-56} width={44} height={14} rx={4} fill="#8a5a2e" />
    </>
  ),
  tablet: () => (
    <>
      <path d="M -60 -120 Q -66 -60 -58 0 L 58 4 Q 66 -60 60 -118 Z" fill="#c9a27a" stroke="#8a6a4e" strokeWidth={4} />
      {Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, c) => (
        <path key={`${r}-${c}`} d={`M ${-44 + c * 20} ${-104 + r * 18} l 8 4 l -8 4`} stroke="#6b4a32" strokeWidth={3} fill="none" />
      )))}
    </>
  ),
  almsbowl: () => (
    <>
      <path d="M -60 -50 Q -60 6 0 6 Q 60 6 60 -50 Z" fill="#2c2628" />
      <ellipse cx={0} cy={-50} rx={60} ry={12} fill="#4a3f40" />
      <path d="M -50 -90 Q 0 -120 50 -90 L 44 -56 Q 0 -70 -44 -56 Z" fill="#2c2628" />
      <circle cx={0} cy={-108} r={8} fill="#c99a2e" />
      <rect x={-70} y={-4} width={140} height={10} rx={5} fill="#b0702e" />
    </>
  ),
  cake: () => (
    <>
      <rect x={-80} y={-60} width={160} height={60} rx={8} fill="#f6d6c8" />
      <rect x={-56} y={-110} width={112} height={50} rx={8} fill="#fbe7de" />
      <path d="M -80 -50 q 20 14 40 0 q 20 14 40 0 q 20 14 40 0 q 20 14 40 0" stroke="#ffffff" strokeWidth={6} fill="none" />
      {[-30, 0, 30].map((x, i) => <g key={i}><rect x={x - 4} y={-140} width={8} height={30} fill={["#3b6fa8", "#d1473a", "#4f9d69"][i]} /><path d={`M ${x} -150 q -6 -8 0 -16 q 6 8 0 16`} fill="#f2a33a" /></g>)}
      <ellipse cx={0} cy={2} rx={96} ry={10} fill="#cdd5dc" />
    </>
  ),
  stove: () => (
    <>
      <rect x={-90} y={-60} width={180} height={60} rx={6} fill="#5d6873" />
      <rect x={-90} y={-66} width={180} height={10} fill="#8a8f98" />
      {[-44, 44].map((x, i) => <g key={i}><ellipse cx={x} cy={-70} rx={30} ry={8} fill="#2c2628" /><ellipse cx={x} cy={-72} rx={20} ry={5} fill="#3b6fd6" opacity={i ? 0.25 : 0.15} /></g>)}
      {[-50, 0, 50].map((x, i) => <circle key={`k${i}`} cx={x} cy={-30} r={9} fill="#cdd5dc" />)}
    </>
  ),
  lowtable: () => (
    <>
      <ellipse cx={0} cy={-40} rx={130} ry={24} fill="#8a5a2e" />
      <rect x={-130} y={-40} width={260} height={12} fill="#6b4a32" />
      <rect x={-90} y={-30} width={14} height={30} fill="#6b4a32" /><rect x={76} y={-30} width={14} height={30} fill="#6b4a32" />
      {[-70, 0, 70].map((x, i) => <g key={i}><ellipse cx={x} cy={-48} rx={26} ry={7} fill="#f4f1ea" /><ellipse cx={x} cy={-50} rx={16} ry={4} fill={["#c9573a", "#4f9d69", "#e2a53c"][i]} /></g>)}
    </>
  ),
  veg: () => (
    <>
      <path d="M -80 -60 L -64 0 L 64 0 L 80 -60 Z" fill="#b0803e" />
      {[0, 1, 2].map((k) => <line key={k} x1={-74} y1={-44 + k * 16} x2={74} y2={-44 + k * 16} stroke="#8a5a2e" strokeWidth={3} />)}
      <circle cx={-44} cy={-70} r={20} fill="#d1473a" /><circle cx={-10} cy={-74} r={22} fill="#7aa64a" />
      <path d="M 20 -64 L 60 -100" stroke="#e2793a" strokeWidth={14} strokeLinecap="round" /><path d="M 60 -100 l 10 -16 M 60 -100 l 16 -6" stroke="#4f9d69" strokeWidth={5} />
      <ellipse cx={40} cy={-66} rx={20} ry={12} fill="#9c5aa8" />
    </>
  ),
  fan: () => (
    <>
      <rect x={-40} y={-8} width={80} height={10} rx={5} fill="#5d6873" />
      <rect x={-6} y={-110} width={12} height={104} fill="#8a949c" />
      <circle cx={0} cy={-140} r={56} fill="#e8f3f9" stroke="#8a949c" strokeWidth={5} />
      {[0, 120, 240].map((a, i) => <ellipse key={i} cx={0} cy={-170} rx={14} ry={30} fill="#9fc3e6" transform={`rotate(${a} 0 -140)`} />)}
      <circle cx={0} cy={-140} r={10} fill="#5d6873" />
    </>
  ),
  candle: () => (
    <>
      <circle cx={0} cy={-90} r={40} fill="#ffcf5a" opacity={0.25} />
      <rect x={-14} y={-70} width={28} height={70} rx={4} fill="#f4f1ea" />
      <line x1={0} y1={-70} x2={0} y2={-80} stroke="#2c2628" strokeWidth={3} />
      <path d="M 0 -108 Q -10 -90 0 -80 Q 10 -90 0 -108 Z" fill="#f2a33a" />
      <ellipse cx={0} cy={2} rx={28} ry={7} fill="#c99a2e" />
    </>
  ),
  generator: () => (
    <>
      <rect x={-90} y={-90} width={180} height={84} rx={8} fill="#e2a53c" />
      <rect x={-90} y={-98} width={180} height={14} rx={6} fill="#2c2628" />
      <circle cx={-40} cy={-48} r={26} fill="#5d6873" /><circle cx={-40} cy={-48} r={14} fill="#2c2628" />
      <rect x={10} y={-70} width={60} height={30} rx={4} fill="#2c2628" />
      {[-70, 70].map((x) => <circle key={x} cx={x} cy={0} r={10} fill="#2c2628" />)}
      {[0, 1].map((k) => <ellipse key={k} cx={100 + k * 20} cy={-110 - k * 24} rx={14 + k * 6} ry={9 + k * 4} fill="#9aa5ae" opacity={0.6} />)}
    </>
  ),
  plug: () => (
    <>
      <rect x={-46} y={-46} width={92} height={92} rx={12} fill="#f4f1ea" stroke="#b5bcc3" strokeWidth={5} />
      <circle cx={-16} cy={-6} r={8} fill="#2c2628" /><circle cx={16} cy={-6} r={8} fill="#2c2628" />
      <rect x={-5} y={14} width={10} height={14} rx={3} fill="#2c2628" />
      <path d="M 60 -40 l -18 34 h 18 l -14 32" stroke="#f2c14e" strokeWidth={7} fill="none" strokeLinecap="round" />
    </>
  ),
  pylon: () => (
    <>
      <path d="M -60 0 L -14 -240 L 14 -240 L 60 0 M -44 -80 L 44 -80 M -30 -160 L 30 -160 M -52 -40 L 34 -150 M 52 -40 L -34 -150" stroke="#6f7c87" strokeWidth={7} fill="none" />
      <line x1={-80} y1={-210} x2={80} y2={-210} stroke="#6f7c87" strokeWidth={7} />
      <line x1={-60} y1={-180} x2={60} y2={-180} stroke="#6f7c87" strokeWidth={7} />
      {[-80, 80, -60, 60].map((x, i) => <rect key={i} x={x - 4} y={(i < 2 ? -210 : -180)} width={8} height={18} fill="#c9a23a" />)}
    </>
  ),
  dam: () => (
    <>
      <path d="M -140 0 L -120 -120 L 120 -120 L 140 0 Z" fill="#b5bcc3" stroke="#8a949c" strokeWidth={4} />
      <rect x={-140} y={-170} width={280} height={50} fill="#3b6fa8" opacity={0.8} />
      {[-70, 0, 70].map((x, i) => <g key={i}><rect x={x - 16} y={-110} width={32} height={30} fill="#6f7c87" /><path d={`M ${x - 12} -80 q 0 40 -6 80 M ${x + 12} -80 q 0 40 6 80`} stroke="#9fc3e6" strokeWidth={8} fill="none" /></g>)}
    </>
  ),
  aircon: () => (
    <>
      <rect x={-100} y={-40} width={200} height={70} rx={14} fill="#f4f1ea" stroke="#b5bcc3" strokeWidth={5} />
      {[0, 1, 2].map((k) => <line key={k} x1={-84} y1={14 + k * 6} x2={84} y2={14 + k * 6} stroke="#b5bcc3" strokeWidth={3} />)}
      <circle cx={80} cy={-20} r={5} fill="#4fd1a5" />
      {[0, 1, 2].map((k) => <path key={`w${k}`} d={`M ${-60 + k * 50} 44 q 10 16 0 32 q -10 16 0 32`} stroke="#9fc3e6" strokeWidth={5} fill="none" />)}
    </>
  ),
  wifi: () => (
    <>
      {[30, 60, 90].map((r, i) => <path key={i} d={`M ${-r} ${-r * 0.4} A ${r * 1.2} ${r * 1.2} 0 0 1 ${r} ${-r * 0.4}`} stroke="#3b6fd6" strokeWidth={12} fill="none" strokeLinecap="round" transform="translate(0 -20)" />)}
      <circle cx={0} cy={0} r={12} fill="#3b6fd6" />
    </>
  ),
  meter: () => (
    <>
      <rect x={-56} y={-80} width={112} height={140} rx={10} fill="#e8e4dc" stroke="#8a949c" strokeWidth={5} />
      <circle cx={0} cy={-30} r={34} fill="#ffffff" stroke="#5d6873" strokeWidth={4} />
      <line x1={0} y1={-30} x2={20} y2={-50} stroke="#d1473a" strokeWidth={4} />
      <rect x={-40} y={18} width={80} height={24} fill="#2c2628" />
      {[0, 1, 2, 3].map((k) => <text key={k} x={-30 + k * 20} y={36} fontSize={16} fill="#4fd1a5" fontFamily="monospace">{(k * 3 + 2) % 10}</text>)}
    </>
  ),
  submarine: () => (
    <>
      <ellipse cx={0} cy={0} rx={110} ry={38} fill="#f2c14e" />
      <rect x={-24} y={-66} width={52} height={34} rx={10} fill="#e0a92e" />
      <line x1={10} y1={-66} x2={10} y2={-90} stroke="#5d6873" strokeWidth={5} />
      <line x1={10} y1={-90} x2={26} y2={-90} stroke="#5d6873" strokeWidth={5} />
      {[-50, -10, 30].map((x, i) => (
        <circle key={i} cx={x} cy={-2} r={12} fill="#9fd3ff" stroke="#8a6a1e" strokeWidth={4} />
      ))}
      <polygon points="-108,0 -136,-26 -136,26" fill="#d18e1f" />
    </>
  ),
  ship: () => (
    <>
      <path d="M -120 6 L 120 6 L 96 38 L -96 38 Z" fill="#27509e" />
      <rect x={-120} y={6} width={240} height={5} fill="#d1473a" />
      <rect x={-120} y={-10} width={240} height={16} fill="#8a8f98" />
      {[["#d1473a", -112], ["#3b6fd6", -84], ["#f2c14e", -56], ["#4f9d69", -28], ["#3b6fd6", 0]].map(([c, x], i) => (
        <rect key={`c1${i}`} x={x as number} y={-26} width={26} height={16} fill={c as string} />
      ))}
      {[["#e9a52e", -98], ["#d1473a", -70], ["#3b6fd6", -42], ["#f2c14e", -14]].map(([c, x], i) => (
        <rect key={`c2${i}`} x={x as number} y={-42} width={26} height={16} fill={c as string} />
      ))}
      <rect x={40} y={-60} width={44} height={50} fill="#f4f1ea" />
      <rect x={46} y={-52} width={10} height={8} fill="#9fd3ff" />
      <rect x={62} y={-52} width={10} height={8} fill="#9fd3ff" />
    </>
  ),
  laptop: () => (
    <>
      <rect x={-64} y={-54} width={128} height={86} rx={6} fill="#222" />
      <rect x={-56} y={-46} width={112} height={70} rx={3} fill="#9fd3ff" />
      <rect x={-40} y={-36} width={30} height={20} rx={3} fill="#4f9d69" />
      <rect x={-4} y={-36} width={30} height={20} rx={3} fill="#f2c14e" />
      <rect x={32} y={-36} width={16} height={20} rx={3} fill="#d1473a" />
      <rect x={-40} y={-10} width={88} height={22} rx={3} fill="#ffffff" opacity={0.7} />
      <polygon points="-92,32 92,32 104,44 -104,44" fill="#c9ced6" />
    </>
  ),
  // Video call window: two tiles and a red hang-up button.
  videocall: () => (
    <>
      <rect x={-96} y={-64} width={192} height={128} rx={12} fill="#2b2f3a" />
      <rect x={-86} y={-54} width={84} height={100} rx={8} fill="#6b8fd6" />
      <rect x={2} y={-54} width={84} height={100} rx={8} fill="#d8a06b" />
      <circle cx={-44} cy={-14} r={18} fill="#f2dca6" />
      <path d="M -68 46 Q -44 6 -20 46 Z" fill="#3b4a6b" />
      <circle cx={44} cy={-14} r={18} fill="#f2dca6" />
      <path d="M 20 46 Q 44 6 68 46 Z" fill="#8a4a3a" />
      <circle cx={0} cy={54} r={8} fill="#d1473a" />
    </>
  ),
  // Shopping cart with a parcel in it: online shopping.
  cart: () => (
    <>
      <path d="M -64 -44 L 66 -44 L 48 6 L -46 6 Z" fill="#3b6fd6" />
      <path d="M -64 -44 L -84 -64" stroke="#444" strokeWidth={8} strokeLinecap="round" fill="none" />
      <rect x={-30} y={-72} width={46} height={30} rx={4} fill="#e0b07a" />
      <line x1={-30} y1={-62} x2={16} y2={-62} stroke="#c49460" strokeWidth={3} />
      <rect x={-50} y={6} width={92} height={8} rx={3} fill="#444" />
      <circle cx={-26} cy={34} r={12} fill="#222" />
      <circle cx={34} cy={34} r={12} fill="#222" />
    </>
  ),
  parcel: () => (
    <>
      <rect x={-54} y={-40} width={108} height={80} rx={4} fill="#e0b07a" />
      <rect x={-54} y={-40} width={108} height={14} fill="#c99660" />
      <rect x={-10} y={-40} width={20} height={80} fill="#f2d59b" />
      <rect x={-40} y={-4} width={30} height={22} rx={2} fill="#ffffff" />
      <line x1={-34} y1={4} x2={-16} y2={4} stroke="#999" strokeWidth={3} />
    </>
  ),
  // Price tag with an up arrow: prices are rising.
  tag: () => (
    <>
      <path d="M -70 -34 L 24 -34 L 70 0 L 24 34 L -70 34 Z" fill="#f2c14e" />
      <circle cx={-48} cy={0} r={9} fill="#ffffff" />
      <polygon points="0,-24 18,-4 8,-4 8,18 -8,18 -8,-4 -18,-4" fill="#d1473a" />
    </>
  ),
  chartup: () => (
    <>
      <polyline points="-72,-64 -72,62 72,62" fill="none" stroke="#222" strokeWidth={6} strokeLinejoin="round" />
      <polyline points="-58,30 -22,8 4,22 34,-14 60,-34" fill="none" stroke="#4f9d69" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="66,-40 57.9,-21.1 45.7,-36.9" fill="#4f9d69" />
    </>
  ),
  // Graduation cap: study and learning.
  gradcap: () => (
    <>
      <path d="M -44 -6 L -44 22 Q 0 46 44 22 L 44 -6 L 0 12 Z" fill="#333a44" />
      <polygon points="-84,-14 0,-46 84,-14 0,18" fill="#1f242b" />
      <line x1={60} y1={-10} x2={60} y2={30} stroke="#f2c14e" strokeWidth={4} />
      <circle cx={60} cy={34} r={7} fill="#f2c14e" />
    </>
  ),
  // Memorial candles with flames: lives lost.
  candles: () =>
    [[-48, 44], [0, 62], [48, 36]].flatMap(([cx, h], i) => {
      const top = 60 - h;
      return [
        <rect key={`cb${i}`} x={cx - 8} y={top} width={16} height={h} fill="#fbf4e4" />,
        <line key={`cw${i}`} x1={cx} y1={top} x2={cx} y2={top - 6} stroke="#333" strokeWidth={2} />,
        <path key={`cf${i}`} d={`M ${cx} ${top - 34} C ${cx + 10} ${top - 24} ${cx + 10} ${top - 12} ${cx} ${top - 10} C ${cx - 10} ${top - 12} ${cx - 10} ${top - 24} ${cx} ${top - 34} Z`} fill="#f2723d" />,
        <path key={`ci${i}`} d={`M ${cx} ${top - 24} C ${cx + 5} ${top - 18} ${cx + 5} ${top - 12} ${cx} ${top - 11} C ${cx - 5} ${top - 12} ${cx - 5} ${top - 18} ${cx} ${top - 24} Z`} fill="#ffd66b" />,
      ];
    }),
  // Soap bar with bubbles: handwashing and hygiene.
  soap: () => (
    <>
      <rect x={-56} y={-14} width={112} height={50} rx={14} fill="#5fb0dc" stroke="#2f7fb0" strokeWidth={3} />
      <rect x={-48} y={-12} width={96} height={10} rx={5} fill="#ffffff" opacity={0.55} />
      <circle cx={-40} cy={-44} r={16} fill="#ffffff" opacity={0.75} stroke="#cfe9f5" strokeWidth={3} />
      <circle cx={-2} cy={-62} r={22} fill="#ffffff" opacity={0.75} stroke="#cfe9f5" strokeWidth={3} />
      <circle cx={34} cy={-38} r={14} fill="#ffffff" opacity={0.75} stroke="#cfe9f5" strokeWidth={3} />
      <circle cx={14} cy={-84} r={10} fill="#ffffff" opacity={0.75} stroke="#cfe9f5" strokeWidth={3} />
    </>
  ),
  suitcase: () => (
    <>
      <path d="M -22 -40 Q -22 -58 0 -58 Q 22 -58 22 -40" stroke="#444" strokeWidth={6} fill="none" />
      <rect x={-60} y={-40} width={120} height={80} rx={10} fill="#3b6fd6" />
      <rect x={-60} y={-22} width={120} height={8} fill="#2a4f9e" />
      <rect x={-60} y={22} width={120} height={8} fill="#2a4f9e" />
      <rect x={-14} y={-8} width={28} height={20} rx={3} fill="#f2c14e" />
    </>
  ),
  briefcase: () => (
    <>
      <path d="M -20 -26 L -20 -42 L 20 -42 L 20 -26" stroke="#5a3d22" strokeWidth={7} fill="none" strokeLinejoin="round" />
      <rect x={-54} y={-26} width={108} height={66} rx={8} fill="#8a5a33" />
      <rect x={-54} y={-4} width={108} height={6} fill="#6b4a2e" />
      <rect x={-10} y={-8} width={20} height={16} rx={3} fill="#f2c14e" />
    </>
  ),
  // Office desk with a monitor on it.
  desk: () => (
    <>
      <rect x={-40} y={-110} width={80} height={56} rx={4} fill="#222" />
      <rect x={-34} y={-104} width={68} height={42} fill="#9fd3ff" />
      <rect x={-6} y={-54} width={12} height={16} fill="#444" />
      <rect x={-90} y={-38} width={180} height={14} rx={4} fill="#f4e6cc" />
      <rect x={-78} y={-24} width={12} height={84} fill="#8a5a33" />
      <rect x={66} y={-24} width={12} height={84} fill="#8a5a33" />
    </>
  ),
  // Thought cloud with a star: a dream.
  dream: () => (
    <>
      <circle cx={-34} cy={6} r={30} fill="#ffffff" />
      <circle cx={-6} cy={-20} r={38} fill="#ffffff" />
      <circle cx={34} cy={-14} r={34} fill="#ffffff" />
      <circle cx={50} cy={14} r={24} fill="#ffffff" />
      <circle cx={18} cy={28} r={28} fill="#ffffff" />
      <circle cx={-22} cy={26} r={22} fill="#ffffff" />
      <polygon points="0,-18 4.7,-6.5 17.1,-5.6 7.6,2.5 10.6,14.6 0,8 -10.6,14.6 -7.6,2.5 -17.1,-5.6 -4.7,-6.5" fill="#f2c14e" />
    </>
  ),
  hourglass: () => (
    <>
      <rect x={-44} y={-60} width={88} height={10} rx={3} fill="#8a5a33" />
      <rect x={-44} y={50} width={88} height={10} rx={3} fill="#8a5a33" />
      <path d="M -34 -50 L 34 -50 L 6 0 L 34 50 L -34 50 L -6 0 Z" fill="#d9f0ff" opacity={0.8} stroke="#8fb9d0" strokeWidth={3} />

    </>
  ),
  // A family: two adults and a child standing together.
  family: () => (
    <>
      <circle cx={-48} cy={-46} r={15} fill="#f2dca6" />
      <rect x={-62} y={-28} width={28} height={88} rx={12} fill="#d1473a" />
      <circle cx={30} cy={-46} r={15} fill="#f2dca6" />
      <rect x={16} y={-28} width={28} height={88} rx={12} fill="#3b6fd6" />
      <circle cx={-14} cy={-14} r={11} fill="#f2dca6" />
      <rect x={-24} y={0} width={20} height={60} rx={9} fill="#4f9d69" />
    </>
  ),
  // ---- tab01 (sleep episode): assets drawn for this script's sentences ----
  brain: () => (
    <>
      <path d="M -58 -4 C -68 -34 -30 -52 -8 -38 C 0 -58 36 -58 42 -30 C 66 -26 68 14 48 22 C 56 46 26 62 6 50 C -6 66 -40 64 -48 44 C -70 40 -70 10 -58 -4 Z" fill="#f2a7b8" stroke="#b5557a" strokeWidth={4} />
      <path d="M -30 -20 Q -20 -6 -30 8 M 0 -28 Q 10 -12 0 4 M 28 -20 Q 18 -4 30 10 M -20 26 Q -10 36 -20 46" stroke="#b5557a" strokeWidth={4} fill="none" strokeLinecap="round" />
    </>
  ),
  zzz: () => (
    <>
      <text x={-44} y={14} fontSize={34} fontWeight={700} fill="#3a3f7a" fontFamily="sans-serif">z</text>
      <text x={-14} y={-14} fontSize={46} fontWeight={700} fill="#3a3f7a" fontFamily="sans-serif">z</text>
      <text x={16} y={-50} fontSize={60} fontWeight={700} fill="#3a3f7a" fontFamily="sans-serif">Z</text>
    </>
  ),
  dolphin: () => (
    <>
      <path d="M -62 4 Q -52 -30 -6 -28 Q 34 -26 52 -6 L 76 -12 Q 68 6 52 8 Q 30 26 -14 24 Q -48 24 -62 4 Z" fill="#7d9bb8" />
      <path d="M -62 4 L -88 -12 Q -84 4 -90 16 Z" fill="#6a88a6" />
      <path d="M -8 -27 Q 6 -50 18 -32 Z" fill="#6a88a6" />
      <circle cx={24} cy={-4} r={4} fill="#1d2a3a" />
      <path d="M -54 8 Q -30 22 -14 24" stroke="#e8f0f7" strokeWidth={4} fill="none" />
    </>
  ),
  tiger: () => (
    <>
      <ellipse cx={0} cy={-6} rx={58} ry={30} fill="#e98b2b" />
      <circle cx={-52} cy={-22} r={22} fill="#e98b2b" />
      {[-30, -12, 6, 24].map((x, i) => (
        <path key={`tg${i}`} d={`M ${x} -34 L ${x + 8} -10 L ${x - 2} -10 Z`} fill="#2b1d12" />
      ))}
      <path d="M -66 -36 L -58 -50 L -50 -36 Z" fill="#2b1d12" />
      <rect x={-40} y={18} width={12} height={34} fill="#e98b2b" />
      <rect x={-14} y={18} width={12} height={34} fill="#e98b2b" />
      <rect x={26} y={18} width={12} height={34} fill="#e98b2b" />
      <rect x={46} y={18} width={12} height={34} fill="#e98b2b" />
      <path d="M 56 -6 Q 84 -26 74 -54" stroke="#e98b2b" strokeWidth={9} fill="none" strokeLinecap="round" />
    </>
  ),
  factory: () => (
    <>
      <path d="M -66 52 L -66 -14 L -36 -34 L -36 -14 L -6 -34 L -6 -14 L 24 -34 L 24 -14 L 54 -34 L 54 52 Z" fill="#8b97a6" />
      <rect x={-46} y={-70} width={16} height={58} fill="#6e7986" />
      <rect x={28} y={-80} width={16} height={68} fill="#6e7986" />
      <circle cx={-38} cy={-84} r={10} fill="#d9dde3" />
      <circle cx={-28} cy={-100} r={13} fill="#e6e9ee" />
      <circle cx={36} cy={-94} r={11} fill="#d9dde3" />
      <rect x={-12} y={14} width={24} height={38} fill="#4d5866" />
      <rect x={-56} y={6} width={22} height={18} fill="#f2c14e" />
      <rect x={30} y={6} width={22} height={18} fill="#f2c14e" />
    </>
  ),
  train: () => (
    <>
      <rect x={-70} y={-30} width={116} height={60} rx={8} fill="#2f7d6b" />
      <rect x={40} y={-10} width={34} height={40} rx={4} fill="#2f7d6b" />
      <rect x={20} y={-44} width={12} height={16} fill="#3a3f47" />
      <rect x={-60} y={-22} width={28} height={20} fill="#bfe3f5" />
      <rect x={-26} y={-22} width={28} height={20} fill="#bfe3f5" />
      <rect x={6} y={-22} width={28} height={20} fill="#bfe3f5" />
      <rect x={-70} y={10} width={150} height={10} fill="#3a3f47" />
      <circle cx={-40} cy={36} r={12} fill="#2b2f36" />
      <circle cx={0} cy={36} r={12} fill="#2b2f36" />
      <circle cx={50} cy={36} r={12} fill="#2b2f36" />
    </>
  ),
  curtain: () => (
    <>
      <rect x={-70} y={-62} width={140} height={8} rx={4} fill="#8a6a4a" />
      <path d="M -66 -54 Q -54 0 -66 60 L -28 60 Q -40 0 -28 -54 Z" fill="#d1473a" />
      <path d="M 66 -54 Q 54 0 66 60 L 28 60 Q 40 0 28 -54 Z" fill="#d1473a" />
      <path d="M -20 -54 Q -10 0 -20 60 L 20 60 Q 10 0 20 -54 Z" fill="#f2c9cf" opacity={0.6} />
    </>
  ),
  robot: () => (
    <>
      <line x1={0} y1={-44} x2={0} y2={-64} stroke="#555" strokeWidth={5} />
      <circle cx={0} cy={-68} r={7} fill="#f2c14e" />
      <rect x={-40} y={-44} width={80} height={60} rx={10} fill="#9fb3c8" />
      <rect x={-28} y={-30} width={22} height={14} rx={3} fill="#2b3a4a" />
      <rect x={6} y={-30} width={22} height={14} rx={3} fill="#2b3a4a" />
      <rect x={-22} y={0} width={44} height={6} fill="#2b3a4a" />
      <rect x={-30} y={16} width={60} height={46} rx={8} fill="#7f94aa" />
      <rect x={-24} y={62} width={18} height={12} fill="#55657a" />
      <rect x={6} y={62} width={18} height={12} fill="#55657a" />
    </>
  ),
  mat: () => (
    <>
      <rect x={-74} y={-6} width={148} height={16} rx={6} fill="#c9a86a" />
      <rect x={-74} y={-6} width={148} height={5} fill="#e0c28f" />
    </>
  ),
  pill: () => (
    <g transform="rotate(-25)">
      <rect x={-40} y={-20} width={40} height={40} rx={20} fill="#e85d75" />
      <rect x={0} y={-20} width={40} height={40} rx={20} fill="#ffffff" />
    </g>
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
export const GROUNDED: Record<string, number> = { house: 80, truck: 50, car: 40, table: 88, lamp: 80, plant: 50, tree: 90, pagoda: 90, chair: 40, dog: 50, cat: 48, cow: 52, pig: 48, chicken: 38, goat: 48, horse: 60, elephant: 56, turtle: 28, bed: 32, cage: 50, tv: 48, wall: 50, tiger: 52, factory: 70, train: 46, robot: 74, mat: 10, hospital: 80, family: 60, stall: 50, bag: 46, desk: 60, briefcase: 40, sofa: 22, whale: 28, tower: 90, lotus: 30, suitcase: 40, shutter: 60, pole: 80, ship: 30, shop: 60, shovel: 46, laptop: 44, fridge: 20, flame: 80, cart: 46, parcel: 40, bookshelf: 20, coral: 0, seaweed: 0, dome: 8, rocket: 110, rover: 0, spacesuit: 4, oxygen: 0, flag: 20, snowpile: 24, mirror: 66, plastic: 46, campfire: 4, tent: 6, chest: 10, torch: 30, solar: 0, cans: 0, chimp: 0, radar: 20, graves: 4, tank: 0, siren: 0, cipher: 0, ricepot: 0, stove: 0, lowtable: 0, veg: 0, sheaf: 40, tablet: 0, cake: 0, fan: 0, candle: 0, generator: 0, pylon: 0, dam: 0 };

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

// animated parts of a few props: the clock hands turn (time passing), the globe's land turns past the front
const ClockHands: React.FC<{ t: number }> = ({ t }) => {
  const minute = (t * 150) % 360; // a fast turn: time passing in the story
  const hour = (t * 12.5) % 360;
  return (
    <>
      <line x1={0} y1={0} x2={0} y2={-28} stroke="#222" strokeWidth={5} strokeLinecap="round" transform={`rotate(${minute})`} />
      <line x1={0} y1={0} x2={20} y2={8} stroke="#222" strokeWidth={5} strokeLinecap="round" transform={`rotate(${hour})`} />
    </>
  );
};

const GlobeLand: React.FC<{ t: number }> = ({ t }) => (
  <>
    {[0, 2.1, 4.2].map((k, i) => {
      const th = t * 0.7 + k;
      const x = 40 * Math.sin(th);
      const front = 0.5 + 0.5 * Math.cos(th);
      return (
        <ellipse key={i} cx={x} cy={i === 1 ? 12 : -6 + i * 4} rx={14 - i * 2} ry={10 - i} fill="#6fb37a" opacity={front} />
      );
    })}
  </>
);

// hourglass sand drains from the top into the bottom and is turned over, over a 6-second cycle
const HourglassSand: React.FC<{ t: number }> = ({ t }) => {
  const p = (t % 6) / 6; // 0 at the start of a cycle, 1 when the top is empty
  const top = Math.max(0.04, 1 - p);
  const bottom = Math.max(0.04, p);
  return (
    <>
      <polygon points="-18,-50 18,-50 0,-30" fill="#f2c14e" transform={`translate(0 -50) scale(1 ${top}) translate(0 50)`} />
      <polygon points="-24,50 24,50 0,22" fill="#f2c14e" transform={`translate(0 50) scale(1 ${bottom}) translate(0 -50)`} />
    </>
  );
};

export const Prop: React.FC<{
  kind: string;
  x: number;
  y: number;
  scale: number;
  accent: string;
  delay: number;
  groundY: number;
  cued?: boolean; // placed by a narration cue: pops in at `delay` instead of being there from the start
}> = ({ kind, x, y, scale, accent, delay, groundY, cued = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shape = SHAPES[kind];
  if (!shape) return null;
  const grounded = GROUNDED[kind] !== undefined;
  // floor props rest on the floor line; floating props (sun, moon, hearts) keep their height
  const restY = grounded ? groundY - GROUNDED[kind] * scale : y;
  // floor props no longer fall from above: they enter in place (scale and fade), see `appear` and `pop`
  const drop = 0;
  const tSec = (frame - delay) / fps;
  const ph = grounded ? physics(tSec, drop) : { off: 0, squash: 0 };
  // a cued floating prop pops in with a springy overshoot; the COVID character wobbles while it is on screen
  const pop = cued && !grounded ? (tSec < 0 ? 0 : spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 200, mass: 0.6 } })) : 1;
  // the COVID character wobbles; trees and plants sway a little in a breeze
  // idle life for every prop: each one has its own phase, so nothing moves in lockstep
  const phase = (x * 12.9898 + scale * 78.233) % (Math.PI * 2);
  const life = tSec > 0 ? Math.min(1, tSec / 0.6) : 0; // motion eases in after the prop appears
  const floatY = grounded ? 0 : Math.sin(tSec * 1.1 + phase) * 6 * scale * life;
  const breathe = 1 + Math.sin(tSec * 1.6 + phase) * 0.012 * life;
  const idleTilt = Math.sin(tSec * 0.9 + phase) * 0.8 * life;
  const wobble = (kind === "virus" ? Math.sin(tSec * 3) * 6 : kind === "tree" || kind === "plant" ? Math.sin(tSec * 1.2) * 1.2 : 0) + idleTilt;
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
      <g transform={`translate(${x} ${restY + ph.off * (grounded ? 1 : 0) + floatY}) rotate(${wobble}) scale(${sx * pop * breathe} ${sy * pop * breathe})`} opacity={appear}>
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
        {kind === "clock" && <ClockHands t={tSec} />}
        {kind === "globe" && <GlobeLand t={tSec} />}
        {kind === "hourglass" && <HourglassSand t={tSec} />}
        <g clipPath={`url(#${clipId})`}>
          <rect x={-170} y={-230} width={340} height={310} fill={`url(#${shadeId})`} />
        </g>
      </g>
    </>
  );
};
