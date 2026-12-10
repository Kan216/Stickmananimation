import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Pose } from "../../types";

// Stick figure rig, drawn in local units with its origin at the ground point
// under the hip. Each limb is one segment whose angle is measured from
// straight down (0 = hanging, 90 = pointing forward, 180 = straight up).
// Poses set base angles, and per-frame motion (walk cycle, breathing, wave)
// is layered on top so the figure is never frozen.
const LIMB = { arm: 58, leg: 84, torso: 62, neck: 22, head: 24 };

interface Angles {
  armF: number; armB: number; legF: number; legB: number; bob: number; headTilt: number;
}

function poseAngles(pose: Pose, f: number, fps: number): Angles {
  const s = (rate: number, amp: number) => Math.sin((f / fps) * rate * Math.PI * 2) * amp;
  switch (pose) {
    case "walk":
      return { armF: s(1.1, 28), armB: -s(1.1, 28), legF: s(1.1, 26), legB: -s(1.1, 26), bob: Math.abs(s(2.2, 4)), headTilt: 0 };
    case "point":
      return { armF: 92 + s(0.3, 3), armB: 18, legF: 8, legB: -8, bob: s(0.5, 1.5), headTilt: -4 };
    case "think":
      return { armF: 128, armB: 14, legF: 6, legB: -6, bob: s(0.4, 1), headTilt: 10 };
    case "wave":
      return { armF: 160 + s(1.4, 16), armB: 16, legF: 8, legB: -8, bob: s(0.5, 1.5), headTilt: -6 };
    case "sad":
      return { armF: 24, armB: -24, legF: 4, legB: -4, bob: 0, headTilt: 22 };
    case "happy":
      return { armF: 150 + s(1.6, 12), armB: -150 - s(1.6, 12), legF: 14, legB: -14, bob: Math.abs(s(1.6, 10)), headTilt: 0 };
    case "sit":
      return { armF: 30, armB: 30, legF: 92, legB: 88, bob: 0, headTilt: 0 };
    default:
      return { armF: 14 + s(0.4, 2), armB: -14 - s(0.4, 2), legF: 7, legB: -7, bob: s(0.5, 1.5), headTilt: 0 };
  }
}

// Offset of a limb of length len at angle deg, in local SVG coordinates.
const vec = (len: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: Math.sin(r) * len, y: Math.cos(r) * len };
};

export const StickFigure: React.FC<{
  x: number; // frame pixels
  groundY: number; // frame pixels
  facing: 1 | -1;
  pose: Pose;
  color: string;
  scale: number;
}> = ({ x, groundY, facing, pose, color, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = poseAngles(pose, frame, fps);

  const hipY = -LIMB.leg * 0.92 - a.bob; // local; ground is y = 0
  const neckY = hipY - LIMB.torso;
  const shoulderY = neckY + LIMB.neck * 0.4;
  const headY = neckY - LIMB.neck - LIMB.head * 0.3;
  const tilt = Math.sin((a.headTilt * Math.PI) / 180) * 4;

  const armF = vec(LIMB.arm, a.armF);
  const armB = vec(LIMB.arm, a.armB);
  const legF = vec(LIMB.leg, a.legF);
  const legB = vec(LIMB.leg, a.legB);

  const stroke = {
    stroke: color,
    strokeWidth: 9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };

  return (
    <g transform={`translate(${x} ${groundY}) scale(${facing * scale} ${scale})`}>
      {/* far limbs first, so the torso overlaps them */}
      <path d={`M 0 ${hipY} l ${legB.x} ${legB.y}`} {...stroke} opacity={0.55} />
      <path d={`M 0 ${shoulderY} l ${armB.x} ${armB.y}`} {...stroke} opacity={0.55} />
      <path d={`M 0 ${hipY} L 0 ${neckY}`} {...stroke} />
      <path d={`M 0 ${hipY} l ${legF.x} ${legF.y}`} {...stroke} />
      <path d={`M 0 ${shoulderY} l ${armF.x} ${armF.y}`} {...stroke} />
      <circle cx={tilt} cy={headY} r={LIMB.head} fill={color} />
    </g>
  );
};
