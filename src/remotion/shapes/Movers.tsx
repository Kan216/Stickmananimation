import { useCurrentFrame, useVideoConfig } from "remotion";

// Moving cast: small figures and vehicles that cross the frame while the narration plays, the way
// the reference street shots keep something alive in the background. Each one is drawn at its own
// origin on the ground line (x = centre, y = the line it stands on; the pigeon's y is its height)
// and the scene moves it along its path (SceneView.tsx). Wheels, legs and wings are animated here.
export const MOVER_KINDS = ["passcar", "passbike", "passpigeon", "passwalker"];

const INK = "#1f1f1f";

export const Mover: React.FC<{ kind: string; x: number; y: number; facing: 1 | -1; scale: number }> = ({
  kind,
  x,
  y,
  facing,
  scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <g transform={`translate(${x} ${y}) scale(${facing * scale} ${scale})`}>
      {kind === "passcar" && <Car t={t} />}
      {kind === "passbike" && <Bike t={t} />}
      {kind === "passpigeon" && <Pigeon t={t} />}
      {kind === "passwalker" && <Walker t={t} />}
    </g>
  );
};

const Wheel: React.FC<{ cx: number; cy: number; r: number; t: number; speed: number }> = ({ cx, cy, r, t, speed }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${(t * speed * 180) / Math.PI})`}>
    <circle r={r} fill="#222" />
    <circle r={r * 0.45} fill="#9aa3ad" />
    <line x1={-r * 0.8} y1={0} x2={r * 0.8} y2={0} stroke="#cfd6de" strokeWidth={r * 0.14} />
    <line x1={0} y1={-r * 0.8} x2={0} y2={r * 0.8} stroke="#cfd6de" strokeWidth={r * 0.14} />
  </g>
);

const Car: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={-120} y={-112} width={240} height={68} rx={18} fill="#d8c29a" stroke={INK} strokeWidth={3} />
    <path d="M-62 -112 L-36 -150 L44 -150 L84 -112 Z" fill="#d8c29a" stroke={INK} strokeWidth={3} />
    <path d="M-50 -114 L-30 -144 L-4 -144 L-4 -114 Z" fill="#6f8fa3" />
    <path d="M4 -114 L4 -144 L40 -144 L70 -114 Z" fill="#6f8fa3" />
    <rect x={-124} y={-72} width={10} height={10} fill="#ffe27a" />
    <Wheel cx={-70} cy={-40} r={30} t={t} speed={9} />
    <Wheel cx={70} cy={-40} r={30} t={t} speed={9} />
  </g>
);

const Bike: React.FC<{ t: number }> = ({ t }) => {
  const bob = Math.sin(t * 9) * 2;
  return (
    <g>
      <Wheel cx={-70} cy={-36} r={36} t={t} speed={10} />
      <Wheel cx={70} cy={-36} r={36} t={t} speed={10} />
      <path d={`M-70 -36 L-6 -70 L70 -36 M-6 -70 L-20 -106 M-26 -110 L-4 -110 M-6 -70 L24 -76`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={-4} y1={-104 + bob} x2={-6} y2={-70 + bob} stroke="#e7b93c" strokeWidth={10} strokeLinecap="round" />
      <circle cx={-2} cy={-150 + bob} r={16} fill={INK} />
      <path d={`M-18 ${-152 + bob} A17 17 0 0 1 14 ${-156 + bob} L14 ${-150 + bob} L-18 ${-146 + bob} Z`} fill="#f2c230" />
      <line x1={-6} y1={-104 + bob} x2={20} y2={-110 + bob} stroke="#e7b93c" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

const Pigeon: React.FC<{ t: number }> = ({ t }) => {
  const flap = Math.sin(t * 22) * 34;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={30} ry={16} fill="#8e98a8" stroke={INK} strokeWidth={2} />
      <circle cx={26} cy={-8} r={11} fill="#7d8798" stroke={INK} strokeWidth={2} />
      <path d="M32 -8 L44 -4 L32 -2 Z" fill="#e0b04a" />
      <path d={`M-6 -4 L-30 ${-22 + flap} L-14 -2 Z`} fill="#6e7888" stroke={INK} strokeWidth={2} />
      <path d="M-22 6 L-30 16 M-12 6 L-16 16" stroke="#e0b04a" strokeWidth={3} />
    </g>
  );
};

const Walker: React.FC<{ t: number }> = ({ t }) => {
  const s = Math.sin(t * 6);
  const legA = s * 0.45;
  const legB = -s * 0.45;
  const hipY = -66;
  return (
    <g>
      {/* dog on a lead, a little behind and lower than the walker */}
      <g transform="translate(-72 0)">
        <ellipse cx={0} cy={-34} rx={34} ry={15} fill="#5a3b22" />
        <circle cx={34} cy={-46} r={13} fill="#5a3b22" />
        <path d="M-22 -22 L-26 0" stroke="#5a3b22" strokeWidth={6} strokeLinecap="round" transform={`rotate(${-s * 12} -22 -22)`} />
        <path d="M14 -22 L12 0" stroke="#5a3b22" strokeWidth={6} strokeLinecap="round" transform={`rotate(${s * 12} 14 -22)`} />
        <path d="M-12 -22 L-16 0" stroke="#5a3b22" strokeWidth={6} strokeLinecap="round" transform={`rotate(${s * 12} -12 -22)`} />
        <path d="M4 -22 L0 0" stroke="#5a3b22" strokeWidth={6} strokeLinecap="round" transform={`rotate(${-s * 12} 4 -22)`} />
      </g>
      <line x1={0} y1={-100} x2={-42} y2={-60} stroke={INK} strokeWidth={3} />
      {/* walker: thick limbs so the figure reads as a person at full frame size */}
      <line x1={0} y1={hipY} x2={Math.sin(legA) * 42} y2={Math.cos(legA) * 62 - 4} stroke="#2c3e50" strokeWidth={14} strokeLinecap="round" />
      <line x1={0} y1={hipY} x2={Math.sin(legB) * 42} y2={Math.cos(legB) * 62 - 4} stroke="#2c3e50" strokeWidth={14} strokeLinecap="round" />
      <path d={`M-14 ${-120} Q0 ${-132} 14 ${-120} L14 ${hipY + 6} L-14 ${hipY + 6} Z`} fill="#f2c230" stroke={INK} strokeWidth={2} />
      <line x1={6} y1={-112} x2={Math.sin(-legA) * 30 + 24} y2={-92 + Math.cos(legA) * 4} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={0} cy={-150} r={20} fill={INK} />
    </g>
  );
};
