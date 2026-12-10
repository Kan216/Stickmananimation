import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Pose } from "../../types";

// Character rig in the reference style: a solid black round head with white
// eyes, a flat-coloured clothed torso, thin limbs, black hands and shoes, and
// a soft ground shadow. Drawn in local units with the origin at the ground
// point under the hip, +x = forward. Limb angles are measured from straight
// down (0 = hanging, 90 = forward, 180 = up). Per-frame motion (walk cycle,
// breathing, wave) is layered on the pose so nothing freezes.
const L = { head: 22, neck: 8, torso: 54, arm: 50, leg: 78 };
const PANTS = "#3a4256";
const SKIN = "#141414";

interface Angles {
  armF: number; armB: number; legF: number; legB: number; bob: number; headTilt: number;
}

function poseAngles(pose: Pose, f: number, fps: number): Angles {
  const s = (rate: number, amp: number) => Math.sin((f / fps) * rate * Math.PI * 2) * amp;
  switch (pose) {
    case "walk":
      return { armF: s(1.1, 26), armB: -s(1.1, 26), legF: s(1.1, 24), legB: -s(1.1, 24), bob: Math.abs(s(2.2, 3)), headTilt: 0 };
    case "point":
      return { armF: 96 + s(0.3, 3), armB: 16, legF: 8, legB: -8, bob: s(0.5, 1), headTilt: -4 };
    case "think":
      return { armF: 130, armB: 12, legF: 6, legB: -6, bob: s(0.4, 1), headTilt: 10 };
    case "wave":
      return { armF: 158 + s(1.4, 14), armB: 14, legF: 8, legB: -8, bob: s(0.5, 1), headTilt: -6 };
    case "sad":
      return { armF: 22, armB: -22, legF: 4, legB: -4, bob: 0, headTilt: 20 };
    case "happy":
      return { armF: 150 + s(1.6, 12), armB: -150 - s(1.6, 12), legF: 14, legB: -14, bob: Math.abs(s(1.6, 8)), headTilt: 0 };
    case "sit":
      return { armF: 40, armB: 40, legF: 90, legB: 86, bob: 0, headTilt: 0 };
    default:
      return { armF: 12 + s(0.4, 2), armB: -12 - s(0.4, 2), legF: 6, legB: -6, bob: s(0.5, 1), headTilt: 0 };
  }
}

const vec = (len: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: Math.sin(r) * len, y: Math.cos(r) * len };
};

export const StickFigure: React.FC<{
  x: number; // frame pixels
  groundY: number; // frame pixels
  facing: 1 | -1;
  pose: Pose;
  color: string; // clothing colour
  scale: number;
}> = ({ x, groundY, facing, pose, color, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = poseAngles(pose, frame, fps);

  const hipY = -L.leg - a.bob;
  const shoulderY = hipY - L.torso;
  const neckY = shoulderY - L.neck;
  const headY = neckY - L.head;
  const tilt = a.headTilt;

  const armF = vec(L.arm, a.armF);
  const armB = vec(L.arm, a.armB);
  const legF = vec(L.leg, a.legF);
  const legB = vec(L.leg, a.legB);

  const limb = (color: string, width: number, opacity = 1) => ({
    stroke: color,
    strokeWidth: width,
    strokeLinecap: "round" as const,
    fill: "none",
    opacity,
  });

  const shadowRx = 34 + a.bob * 0.5;

  return (
    <g transform={`translate(${x} ${groundY}) scale(${facing * scale} ${scale})`}>
      <ellipse cx={0} cy={0} rx={shadowRx} ry={6} fill="rgba(0,0,0,0.22)" />

      {/* far limbs, slightly darker so they read as behind the body */}
      <path d={`M 0 ${hipY} l ${legB.x} ${legB.y}`} {...limb("#2a3040", 12, 0.85)} />
      <path d={`M 0 ${shoulderY + 4} l ${armB.x} ${armB.y}`} {...limb("#141414", 15, 0.8)} />
      <path d={`M 0 ${shoulderY + 4} l ${armB.x} ${armB.y}`} {...limb(shade(color), 10)} />
      <circle cx={armB.x} cy={shoulderY + 4 + armB.y} r={6} fill={SKIN} />

      {/* torso: tapered clothing shape */}
      <path
        d={`M -15 ${shoulderY} L 15 ${shoulderY} L 12 ${hipY + 6} L -12 ${hipY + 6} Z`}
        fill={color}
        stroke={shade(color)}
        strokeWidth={2}
        strokeLinejoin="round"
      />

      {/* near legs and feet */}
      <path d={`M 0 ${hipY} l ${legF.x} ${legF.y}`} {...limb(PANTS, 12)} />
      <ellipse cx={legF.x + 6} cy={legF.y + 2} rx={9} ry={4.5} fill="#151515" />
      <ellipse cx={legB.x + 6} cy={legB.y + 2} rx={9} ry={4.5} fill="#151515" opacity={0.7} />

      {/* near arm and hand */}
      <path d={`M 0 ${shoulderY + 4} l ${armF.x} ${armF.y}`} {...limb("#141414", 15)} />
      <path d={`M 0 ${shoulderY + 4} l ${armF.x} ${armF.y}`} {...limb(lighten(color), 10)} />
      <circle cx={armF.x} cy={shoulderY + 4 + armF.y} r={6} fill={SKIN} />

      {/* head: black disc, white eyes with pupils looking forward */}
      <g transform={`translate(0 ${headY}) rotate(${tilt})`}>
        <circle cx={0} cy={0} r={L.head} fill={SKIN} />
        <circle cx={2} cy={-3} r={6} fill="#ffffff" />
        <circle cx={10} cy={-3} r={6} fill="#ffffff" />
        <circle cx={3.6} cy={-2.5} r={2.6} fill="#111" />
        <circle cx={11.6} cy={-2.5} r={2.6} fill="#111" />
      </g>
      <g transform={`translate(0 ${neckY})`}>
        <rect x={-4} y={-2} width={8} height={L.neck + 2} fill={SKIN} />
      </g>
    </g>
  );
};

// Lighter variant of a hex colour, so sleeves stand off from the torso.
function lighten(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.round(c + (255 - c) * 0.35);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Darker variant of a hex colour, for seams and far limbs.
function shade(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.round(((n >> 16) & 255) * 0.7);
  const g = Math.round(((n >> 8) & 255) * 0.7);
  const b = Math.round((n & 255) * 0.7);
  return `rgb(${r},${g},${b})`;
}
