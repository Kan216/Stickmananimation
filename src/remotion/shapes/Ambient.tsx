import { useCurrentFrame, useVideoConfig } from "remotion";
import type { BackgroundKind } from "../../types";

// Environment animation: slow, background life that keeps a still scene from feeling dead.
// Clouds and birds drift across the sky, leaves fall, stars twinkle with an occasional shooting
// star at night, and dust floats in the room's sunlight. Each scene seeds its own random layout
// from its id, so the layout is the same on every frame and every render.

// Seeded random number generator (mulberry32 style, seeded from a string).
function rng(seed: string) {
  let a = 0;
  for (const c of seed) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Moves a value along a span and wraps it, so clouds and birds re-enter from the other side.
const wrap = (v: number, span: number) => ((v % span) + span) % span;

const LEAF_COLORS = ["#e0913a", "#c8553d", "#8fbf5a", "#f2c14e"];

export const Ambient: React.FC<{ kind: BackgroundKind; seed: string; width: number; height: number }> = ({ kind, seed, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const r = rng(seed); // called in the same order every frame, so positions stay put
  const out: React.ReactNode[] = [];

  if (kind === "sky" || kind === "sunset" || kind === "street") {
    const cloudCount = kind === "street" ? 2 : kind === "sunset" ? 3 : 4;
    const cloudTint = kind === "sunset" ? "#fff1e0" : "#ffffff";
    for (let i = 0; i < cloudCount; i++) {
      const baseX = r() * width;
      const y = (0.07 + r() * 0.2) * height;
      const s = 0.7 + r() * 0.8;
      const speed = 16 + r() * 16;
      const x = wrap(baseX + t * speed, width + 420) - 210;
      out.push(
        <g key={`cloud${i}`} transform={`translate(${x} ${y}) scale(${s})`} opacity={kind === "street" ? 0.7 : 0.9}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill={cloudTint} />
          <ellipse cx={-50} cy={10} rx={60} ry={26} fill={cloudTint} />
          <ellipse cx={55} cy={8} rx={70} ry={30} fill={cloudTint} />
          <ellipse cx={10} cy={-18} rx={50} ry={30} fill={cloudTint} />
        </g>,
      );
    }
  }

  if (kind === "sky" || kind === "sunset" || kind === "street") {
    // two flocks of three birds gliding across, flapping as they go
    for (let f = 0; f < 2; f++) {
      const baseX = r() * width;
      const fy = (0.1 + r() * 0.18) * height;
      const speed = 70 + r() * 40;
      const phase = r() * 10;
      for (let b = 0; b < 3; b++) {
        const ox = -b * 46;
        const oy = (b % 2 === 0 ? 0 : 16) * (b === 0 ? 0 : 1);
        const x = wrap(baseX + t * speed + ox, width + 460) - 230;
        const y = fy + oy + Math.sin(t * 1.5 + phase + b) * 10;
        const flap = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 9 + phase + b * 0.8));
        out.push(
          <path
            key={`bird${f}-${b}`}
            d="M -14 2 Q -7 -7 0 0 Q 7 -7 14 2"
            transform={`translate(${x} ${y}) scale(1.8 ${1.8 * flap})`}
            stroke="#2b3a4a"
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />,
        );
      }
    }
  }

  if (kind === "sky" || kind === "sunset") {
    // leaves drifting down with a side-to-side sway
    for (let i = 0; i < 5; i++) {
      const x0 = r() * width;
      const y0 = r() * height;
      const fall = 40 + r() * 30;
      const sway = 30 + r() * 30;
      const ph = r() * 10;
      const color = LEAF_COLORS[i % LEAF_COLORS.length];
      const y = wrap(y0 + t * fall, height + 60) - 30;
      const x = x0 + Math.sin(t * 1.1 + ph) * sway;
      const rot = t * 70 + ph * 57;
      out.push(
        <ellipse key={`leaf${i}`} cx={x} cy={y} rx={10} ry={5} fill={color} opacity={0.9} transform={`rotate(${rot} ${x} ${y})`} />,
      );
    }
  }

  if (kind === "night") {
    // stars that twinkle, and a shooting star every nine seconds
    for (let i = 0; i < 36; i++) {
      const x = r() * width;
      const y = r() * height * 0.5;
      const size = 1.5 + r() * 2.2;
      const ph = r() * 10;
      const op = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + ph));
      out.push(<circle key={`star${i}`} cx={x} cy={y} r={size} fill="#ffffff" opacity={op} />);
    }
    const shotPhase = r() * 9;
    const w = (t + shotPhase) % 9;
    if (w < 0.9) {
      const p = w / 0.9;
      const x1 = width * 0.85 - p * width * 0.45;
      const y1 = height * 0.12 + p * height * 0.08;
      out.push(
        <line key="shot" x1={x1} y1={y1} x2={x1 + 150} y2={y1 - 42} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" opacity={Math.sin(Math.PI * p)} />,
      );
    }
  }

  if (kind === "room") {
    // dust motes floating up through the sunlight
    for (let i = 0; i < 16; i++) {
      const x0 = (0.3 + r() * 0.65) * width;
      const y0 = r() * height * 0.6;
      const size = 3 + r() * 2.5;
      const ph = r() * 10;
      const x = x0 + Math.sin(t * 0.5 + ph) * 24;
      const y = wrap(y0 - t * 10, height * 0.6) + height * 0.1;
      const op = 0.6 + 0.35 * Math.sin(t * 2 + ph);
      out.push(<circle key={`mote${i}`} cx={x} cy={y} r={size} fill="#fff8e0" opacity={op} />);
    }
  }

  return <g>{out}</g>;
};
