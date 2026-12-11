import { useId } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

// Callouts and depth pieces in the reference style: a dark label pinned to a point of the
// picture with a leader line, a big word card for a key idea, a light beam from a lamp, and
// blurred foreground particles that move faster than the set (depth).

const FONT = '"Noto Sans Myanmar", "Noto Serif Myanmar", "Inter", Helvetica, Arial, sans-serif';
const INK = "#1d2433";

// appears with a springy pop at `delay` (frames) when cued; otherwise it is there from the start
function popAmount(frame: number, fps: number, delay: number, cued: boolean): number {
  if (!cued) return 1;
  if (frame < delay) return 0;
  return spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 180, mass: 0.6 } });
}

// Dark pill label with a leader line to (tx, ty) in frame fractions.
export const Label: React.FC<{
  x: number; y: number; text: string; scale: number; delay: number; cued: boolean;
  tx?: number; ty?: number; W: number; H: number; accent: string;
}> = ({ x, y, text, scale, delay, cued, tx, ty, W, H, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = popAmount(frame, fps, delay, cued);
  if (k <= 0) return null;
  const fontSize = 30 * scale;
  const w = Math.max(96 * scale, text.length * fontSize * 0.62 + 40 * scale);
  const h = fontSize + 18 * scale;
  const hasLeader = tx !== undefined && ty !== undefined;
  return (
    <g opacity={Math.min(1, k)}>
      {hasLeader && (
        <>
          <line x1={x} y1={y} x2={tx! * W} y2={ty! * H} stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={k} />
          <circle cx={tx! * W} cy={ty! * H} r={6} fill={accent} stroke={INK} strokeWidth={2} />
        </>
      )}
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={INK} opacity={0.92} />
        <text x={0} y={fontSize * 0.36} textAnchor="middle" fontSize={fontSize} fontWeight={700} fill="#ffffff" fontFamily={FONT}>
          {text}
        </text>
      </g>
    </g>
  );
};

// Big word card for one key word or number, the way the reference holds on a date or a "SOON" sign.
export const Card: React.FC<{ x: number; y: number; text: string; delay: number; cued: boolean }> = ({ x, y, text, delay, cued }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = popAmount(frame, fps, delay, cued);
  if (k <= 0) return null;
  const fontSize = 96;
  const w = text.length * fontSize * 0.58 + 120;
  const h = fontSize + 96;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k)}>
      <rect x={-w / 2 + 8} y={-h / 2 + 10} width={w} height={h} rx={18} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#fbf4e4" />
      <text x={0} y={fontSize * 0.34} textAnchor="middle" fontSize={fontSize} fontWeight={700} fill={INK} fontFamily={FONT}>
        {text}
      </text>
    </g>
  );
};

// Light cone from a lamp, torch or screen down to the floor line, fading as it falls.
export const Beam: React.FC<{ x: number; y: number; width: number; floorY: number; delay: number; cued: boolean }> = ({ x, y, width, floorY, delay, cued }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = popAmount(frame, fps, delay, cued);
  if (k <= 0) return null;
  const id = useId().replace(/:/g, "");
  const h = Math.max(40, floorY - y);
  return (
    <g opacity={Math.min(1, k) * 0.9}>
      <defs>
        <linearGradient id={`beam-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff1c2" stopOpacity={0.6} />
          <stop offset="100%" stopColor="#fff1c2" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={`${x},${y} ${x - width / 2},${y + h} ${x + width / 2},${y + h}`} fill={`url(#beam-${id})`} />
    </g>
  );
};

// Blurred foreground particles that drift past the camera faster than the set (near plane).
export const Bokeh: React.FC<{ width: number; height: number; pan: number; seed: string }> = ({ width, height, pan, seed }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hash = (n: number) => {
    const v = Math.sin(n * 127.1 + seed.length * 31.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const t = frame / fps;
  return (
    <g transform={`translate(${-pan * 1.8} 0)`}>
      {Array.from({ length: 7 }, (_, i) => {
        const r = 6 + hash(i) * 10;
        const x = ((hash(i + 10) * width * 1.4 + t * (18 + hash(i + 20) * 26)) % (width * 1.4)) - width * 0.2;
        const y = (hash(i + 30) * height + t * (6 + hash(i + 40) * 10)) % height;
        return <circle key={i} cx={x} cy={y} r={r} fill="#ffffff" opacity={0.18} style={{ filter: "blur(3px)" }} />;
      })}
    </g>
  );
};

// Speech bubble: a white rounded box with a tail that points at the speaker (tx, ty in pixels).
export const Bubble: React.FC<{
  x: number; y: number; text: string; scale: number; delay: number; cued: boolean; tx: number; ty: number;
}> = ({ x, y, text, scale, delay, cued, tx, ty }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = popAmount(frame, fps, delay, cued);
  if (k <= 0) return null;
  const fontSize = 30 * scale;
  const w = Math.max(120 * scale, text.length * fontSize * 0.6 + 44 * scale);
  const h = fontSize + 26 * scale;
  // tail: from the bottom edge of the box toward the speaker
  const dx = tx - x, dy = ty - y;
  const len = Math.hypot(dx, dy) || 1;
  const reach = Math.min(1, 300 / len); // the tail reaches toward the speaker, at most 300 px
  const bx = dx * reach, by = dy * reach;
  return (
    <g opacity={Math.min(1, k)}>
      <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d={`M ${-10} ${h / 2 - 2} L ${bx} ${by} L ${10} ${h / 2 - 2} Z`} fill="#ffffff" stroke="#222" strokeWidth={3} strokeLinejoin="round" />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#ffffff" stroke="#222" strokeWidth={3} />
        <text x={0} y={fontSize * 0.36} textAnchor="middle" fontSize={fontSize} fontWeight={700} fill={INK} fontFamily={FONT}>
          {text}
        </text>
      </g>
    </g>
  );
};
