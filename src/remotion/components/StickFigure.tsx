import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Pose } from "../../types";

// Character rig in the Burmese storyboard style: a solid black round head with
// white eyes, a cream shirt, a green plaid longyi (sarong) over thin dark legs,
// black hands and feet, an optional backpack, and a soft ground shadow.
// Drawn in local units, origin at the ground point under the hip, +x = forward.
// Limb angles are measured from straight down (0 = hanging, 90 = forward,
// 180 = up). Per-frame motion (walk cycle, breathing, wave) is layered on top.
const L = { head: 22, neck: 8, torso: 54, arm: 50, leg: 78 };
const SKIN = "#141414";
const LEG = "#2a2f3c";
const PLAID = "#2f6b4f";
const PLAID_LINE = "#8fc08e";
const BACKPACK = "#8a6240";
const SLEEVE_FAR = "#d9c08f";

interface Angles {
  armF: number; armB: number; legF: number; legB: number; bob: number; headTilt: number;
}

function poseAngles(pose: Pose, f: number, fps: number): Angles {
  const s = (rate: number, amp: number) => Math.sin((f / fps) * rate * Math.PI * 2) * amp;
  switch (pose) {
    case "walk":
      return { armF: s(1.1, 26), armB: -s(1.1, 26), legF: s(1.1, 22), legB: -s(1.1, 22), bob: Math.abs(s(2.2, 3)), headTilt: 0 };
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


// A slim tapered limb as a filled shape (no outline): wide at the joint,
// narrower at the far end, with round ends. Clean, like the reference.
function limb(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, fill: string, opacity = 1) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const p = [
    [x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2],
    [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2],
  ];
  return (
    <g opacity={opacity}>
      <polygon points={p.map((q) => q.join(",")).join(" ")} fill={fill} />
      <circle cx={x0} cy={y0} r={w0 / 2} fill={fill} />
      <circle cx={x1} cy={y1} r={w1 / 2} fill={fill} />
    </g>
  );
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
  color: string; // shirt colour
  lower?: string; // longyi base colour; defaults to the plaid green
  backpack?: boolean;
  scale: number;
}> = ({ x, groundY, facing, pose, color, lower, backpack, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = poseAngles(pose, frame, fps);

  // A seated figure lowers the hip so the legs stretch out near the ground.
  const seat = pose === "sit" ? L.leg * 0.5 : 0;
  const hipY = -L.leg + seat - a.bob;
  const shoulderY = hipY - L.torso;
  const neckY = shoulderY - L.neck;
  const headY = neckY - L.head;

  const armF = vec(L.arm, a.armF);
  const armB = vec(L.arm, a.armB);
  const legF = vec(L.leg, a.legF);
  const legB = vec(L.leg, a.legB);

  const shadowRx = 34 + a.bob * 0.5;
  const longyiBase = lower ?? PLAID;
  // Longyi reaches the ankles when standing, and covers only the thighs when seated.
  const hemY = pose === "sit" ? hipY + 16 : hipY + L.leg * 0.84;

  return (
    <g transform={`translate(${x} ${groundY}) scale(${facing * scale} ${scale})`}>
      <ellipse cx={0} cy={0} rx={shadowRx} ry={6} fill="rgba(0,0,0,0.16)" />

      {/* backpack sits behind the body */}
      {backpack && <rect x={-30} y={shoulderY + 4} width={22} height={L.torso * 0.85} rx={8} fill={BACKPACK} />}

      {/* far limbs, a touch darker so they sit behind the body */}
      {limb(0, hipY, legB.x, hipY + legB.y, 7, 5, LEG, 0.55)}
      {limb(0, shoulderY + 4, armB.x, shoulderY + 4 + armB.y, 11, 8, shade(color), 0.85)}
      <circle cx={armB.x} cy={shoulderY + 4 + armB.y} r={4.5} fill={SKIN} opacity={0.8} />

      {/* shirt: clean flat shape, one soft shadow edge */}
      <path d={`M -15 ${shoulderY} L 15 ${shoulderY} L 13 ${hipY + 4} L -13 ${hipY + 4} Z`} fill={color} />
      <path d={`M 9 ${shoulderY + 2} L 15 ${shoulderY} L 13 ${hipY + 4} L 8 ${hipY + 4} Z`} fill={shade(color)} opacity={0.35} />
      <path d={`M -11 ${shoulderY + 3} L -11 ${hipY}`} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" opacity={0.35} />

      {/* longyi: plaid wrap from the waist to above the knees */}
      <path d={`M -14 ${hipY - 2} L 14 ${hipY - 2} L 19 ${hemY} L -19 ${hemY} Z`} fill={longyiBase} />
      {[-10, -2, 6, 14].map((px, i) => (
        <line key={i} x1={px} y1={hipY - 2} x2={px * 1.2} y2={hemY} stroke={PLAID_LINE} strokeWidth={1.6} opacity={0.6} />
      ))}
      {[hipY + 7, hipY + 14].map((py, i) => (
        <line key={i} x1={-19} y1={py} x2={19} y2={py + 2} stroke={PLAID_LINE} strokeWidth={1.4} opacity={0.45} />
      ))}

      {/* near legs and shoes, below the longyi hem */}
      {pose === "sit" ? (
        <>
          {/* seated: thigh forward, shin down to the ground, shoe at the foot */}
          {limb(0, hipY, L.leg * 0.85, hipY, 7, 6, LEG)}
          {limb(L.leg * 0.85, hipY, L.leg * 0.85, 0, 6, 5, LEG)}
          <ellipse cx={L.leg * 0.85 + 7} cy={1} rx={9} ry={4} fill="#151515" />
        </>
      ) : (
        <>
          {limb(0, hipY, legF.x, hipY + legF.y, 7, 5, LEG)}
          <ellipse cx={legF.x + 5} cy={legF.y + 2} rx={8} ry={4} fill="#151515" />
          <ellipse cx={legB.x + 5} cy={hipY + legB.y + 2} rx={8} ry={4} fill="#151515" opacity={0.55} />
        </>
      )}

      {/* near arm: same shirt colour, lighter tone so it reads against the torso */}
      {limb(0, shoulderY + 4, armF.x, shoulderY + 4 + armF.y, 12, 9, shade(color))}
      <circle cx={armF.x} cy={shoulderY + 4 + armF.y} r={4.5} fill={SKIN} />

      {/* head: black disc, white eyes with pupils looking forward */}
      <g transform={`translate(0 ${headY}) rotate(${a.headTilt})`}>
        <circle cx={0} cy={0} r={L.head} fill={SKIN} />
        <path d={`M ${-L.head * 0.7} ${-L.head * 0.2} A ${L.head * 0.85} ${L.head * 0.85} 0 0 1 ${-L.head * 0.2} ${-L.head * 0.85}`} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.3} />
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

// Darker variant of a hex colour, for soft shadow edges.
function shade(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.round(c * 0.8);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Lighter variant of a hex colour, so sleeves stand off from the shirt.
function lighten(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.round(c + (255 - c) * 0.3);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
