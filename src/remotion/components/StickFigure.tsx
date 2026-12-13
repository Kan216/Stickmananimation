import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Pose } from "../../types";

// Character rig for the Burmese storyboard style.
//
// Rules (from character-rig design notes, see .claude/skills/character-rig/SKILL.md):
//  - Every limb has two segments with a real joint: shoulder->elbow->hand and
//    hip->knee->foot. Knees bend backward, elbows bend forward.
//  - Feet are kept on the ground: the rig lowers or raises the hip so the lowest
//    foot touches the ground line, instead of letting feet float or sink.
//  - Expression is part of the pose: brows and mouth change per pose, and the
//    eyes stay in the middle of the head so they do not float when the head tilts.
//  - Big round black head, small body, long plaid longyi to the ankles.
//
// Local units: origin on the ground under the hip, +x forward, y down.
// Angles are measured from straight down: 0 = hanging, 90 = forward, 180 = up.

const L = { head: 24, neck: 8, torso: 52, upperArm: 26, foreArm: 24, thigh: 40, shin: 38 };
const SKIN = "#141414";
const LEG = "#2a2f3c";
const PLAID = "#2f6b4f";
const PLAID_LINE = "#8fc08e";
const BACKPACK = "#8a6240";

// Pose-driven expressions (the video) plus close-up faces for thumbnails.
type Expression = "smile" | "happy" | "sad" | "think" | "neutral" | "shock" | "smug" | "angry" | "worried" | "sleepy";

interface Rig {
  armF: number; foreF: number; armB: number; foreB: number; // absolute angles of each segment
  thighF: number; shinF: number; thighB: number; shinB: number;
  bob: number; headTilt: number; expression: Expression;
}

const sin = (f: number, fps: number, rate: number, amp: number) => Math.sin((f / fps) * rate * Math.PI * 2) * amp;

function rigFor(pose: Pose, f: number, fps: number): Rig {
  switch (pose) {
    case "walk": {
      // Legs swing in opposite phase. A leg swinging forward bends its knee so the foot clears the ground;
      // the trailing leg is straight. Arms counter-swing with a bent elbow.
      const t = sin(f, fps, 1.1, 1);
      const thighF = 16 * t;
      const thighB = -16 * t;
      return {
        armF: -20 * t + 4, foreF: -20 * t + 26,
        armB: 20 * t - 4, foreB: 20 * t + 26,
        // Swinging-forward leg: knee flexes so the shin folds back and the foot clears the ground.
        // Push-off leg: a slight extra flex as the heel lifts.
        thighF, shinF: thighF - Math.max(0, thighF) * 1.3 - 4,
        thighB, shinB: thighB - Math.max(0, -thighB) * 0.3,
        bob: Math.abs(sin(f, fps, 2.2, 3)), headTilt: 0, expression: "smile",
      };
    }
    case "point":
      return {
        armF: 92, foreF: 92, armB: 16, foreB: 24,
        thighF: 6, shinF: 4, thighB: -6, shinB: -4,
        bob: sin(f, fps, 0.5, 1), headTilt: -4, expression: "smile",
      };
    case "think":
      return {
        armF: 124, foreF: 160, armB: 12, foreB: 18,
        thighF: 6, shinF: 4, thighB: -6, shinB: -4,
        bob: sin(f, fps, 0.4, 1), headTilt: 10, expression: "think",
      };
    case "wave":
      return {
        armF: 150 + sin(f, fps, 1.4, 14), foreF: 172 + sin(f, fps, 1.4, 10),
        armB: 14, foreB: 22,
        thighF: 6, shinF: 4, thighB: -6, shinB: -4,
        bob: sin(f, fps, 0.5, 1), headTilt: -6, expression: "smile",
      };
    case "sad":
      return {
        armF: 18, foreF: 26, armB: -18, foreB: -26,
        thighF: 3, shinF: 2, thighB: -3, shinB: -2,
        bob: 0, headTilt: 18, expression: "sad",
      };
    case "happy":
      return {
        armF: 156 + sin(f, fps, 1.6, 10), foreF: 170 + sin(f, fps, 1.6, 8),
        armB: -156 - sin(f, fps, 1.6, 10), foreB: -170 - sin(f, fps, 1.6, 8),
        thighF: 12, shinF: 10, thighB: -12, shinB: -10,
        bob: Math.abs(sin(f, fps, 1.6, 8)), headTilt: 0, expression: "happy",
      };
    case "sit":
      // Thigh forward (90 = horizontal), shin hanging straight down (0 = down): sitting on a chair edge.
      return {
        armF: 40, foreF: 60, armB: 40, foreB: 60,
        thighF: 90, shinF: 0, thighB: 88, shinB: 2,
        bob: 0, headTilt: 0, expression: "neutral",
      };
    case "phone":
      // one hand up to the ear, the other arm hanging
      return {
        armF: 150, foreF: 168, armB: -12, foreB: -10,
        thighF: 5, shinF: 3, thighB: -5, shinB: -3,
        bob: sin(f, fps, 0.5, 1), headTilt: 8, expression: "neutral",
      };
    case "hold":
      // a phone held out in front at chest height, looking at it
      return {
        armF: 92, foreF: 136, armB: 70, foreB: 120,
        thighF: 5, shinF: 3, thighB: -5, shinB: -3,
        bob: sin(f, fps, 0.5, 1), headTilt: 6, expression: "think",
      };
    case "type":
      // both hands forward at the desk or a laptop
      return {
        armF: 80, foreF: 104, armB: 80, foreB: 104,
        thighF: 6, shinF: 4, thighB: -6, shinB: -4,
        bob: sin(f, fps, 2.5, 1), headTilt: 8, expression: "neutral",
      };
    case "carry":
      // both arms forward holding something at the waist
      return {
        armF: 62, foreF: 96, armB: 62, foreB: 96,
        thighF: 6, shinF: 4, thighB: -6, shinB: -4,
        bob: sin(f, fps, 0.6, 1), headTilt: 0, expression: "neutral",
      };
    case "read":
      // holding a book or paper up at the chest
      return {
        armF: 70, foreF: 130, armB: 66, foreB: 124,
        thighF: 6, shinF: 4, thighB: -6, shinB: -4,
        bob: sin(f, fps, 0.4, 1), headTilt: 10, expression: "neutral",
      };
    case "sleep":
      // lying with heavy eyelids: the same body as lie, with a sleepy face
      return {
        armF: 8, foreF: 12, armB: -8, foreB: -12,
        thighF: 2, shinF: 0, thighB: -2, shinB: 0,
        bob: 0, headTilt: 0, expression: "sleepy",
      };
    case "wide":
      // sitting up, wide awake: upright on the bed edge, eyes open
      return {
        armF: 40, foreF: 60, armB: 40, foreB: 60,
        thighF: 90, shinF: 0, thighB: 88, shinB: 2,
        bob: 0, headTilt: -4, expression: "shock",
      };
    case "glance":
      // sitting, head turned toward something at the side
      return {
        armF: 40, foreF: 60, armB: 40, foreB: 60,
        thighF: 90, shinF: 0, thighB: 88, shinB: 2,
        bob: 0, headTilt: 26, expression: "neutral",
      };
    case "stretch":
      // both arms raised slowly, body rising with a long breath
      return {
        armF: 168 + sin(f, fps, 0.5, 6), foreF: 178, armB: -168 - sin(f, fps, 0.5, 6), foreB: -178,
        thighF: 4, shinF: 2, thighB: -4, shinB: -2,
        bob: Math.abs(sin(f, fps, 0.5, 3)), headTilt: -8, expression: "happy",
      };
    case "lie":
      // lying flat: the body is drawn standing and rotated down onto the ground by the caller
      return {
        armF: 8, foreF: 12, armB: -8, foreB: -12,
        thighF: 2, shinF: 0, thighB: -2, shinB: 0,
        bob: 0, headTilt: 0, expression: "sad",
      };
    default:
      // Standing: small breathing motion, arms relaxed with a slight elbow bend.
      return {
        armF: 12 + sin(f, fps, 0.4, 2), foreF: 22 + sin(f, fps, 0.4, 2),
        armB: -12 - sin(f, fps, 0.4, 2), foreB: -10,
        thighF: 5, shinF: 3, thighB: -5, shinB: -3,
        bob: sin(f, fps, 0.5, 1), headTilt: 0, expression: "neutral",
      };
  }
}

// Point at distance len from (x, y), in direction deg (0 = straight down).
const at = (x: number, y: number, len: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: x + Math.sin(r) * len, y: y + Math.cos(r) * len };
};

// A slim tapered limb drawn as a filled shape, with round joints.
function limb(a: { x: number; y: number }, b: { x: number; y: number }, w0: number, w1: number, fill: string, opacity = 1) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const pts = [
    [a.x + (nx * w0) / 2, a.y + (ny * w0) / 2], [b.x + (nx * w1) / 2, b.y + (ny * w1) / 2],
    [b.x - (nx * w1) / 2, b.y - (ny * w1) / 2], [a.x - (nx * w0) / 2, a.y - (ny * w0) / 2],
  ];
  return (
    <g opacity={opacity}>
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={fill} />
      <circle cx={a.x} cy={a.y} r={w0 / 2} fill={fill} />
      <circle cx={b.x} cy={b.y} r={w1 / 2} fill={fill} />
    </g>
  );
}

// Brows and mouth for each expression, drawn in head-local coordinates.
function Face({ expression }: { expression: Expression }) {
  const brows: Record<Expression, [string, string]> = {
    neutral: ["M -3 -13 L 7 -13", "M 9 -13 L 19 -13"],
    smile: ["M -3 -14 Q 2 -17 7 -14", "M 9 -14 Q 14 -17 19 -14"],
    happy: ["M -3 -16 Q 2 -20 7 -16", "M 9 -16 Q 14 -20 19 -16"],
    sad: ["M -3 -10 L 7 -15", "M 9 -15 L 19 -10"],
    think: ["M -3 -13 L 7 -13", "M 9 -17 L 19 -19"],
    shock: ["M -3 -18 Q 2 -22 7 -18", "M 9 -18 Q 14 -22 19 -18"],
    smug: ["M -3 -12 L 7 -12", "M 9 -17 Q 14 -19 19 -15"],
    angry: ["M -3 -16 L 7 -10", "M 9 -10 L 19 -16"],
    worried: ["M -3 -11 L 7 -16", "M 9 -16 L 19 -11"],
    sleepy: ["M -3 -11 L 7 -12", "M 9 -12 L 19 -11"],
  };
  const mouth: Record<Expression, string> = {
    neutral: "M 5 9 L 11 9",
    smile: "M 4 8 Q 8 12 12 8",
    happy: "M 2 7 Q 8 15 14 7",
    sad: "M 4 12 Q 8 7 12 12",
    think: "M 5 10 L 11 10",
    shock: "M 6.5 9 m -2.5 0 a 2.5 3 0 1 0 5 0 a 2.5 3 0 1 0 -5 0",
    smug: "M 4 9 Q 9 12 13 7",
    angry: "M 4 11 Q 8 8 12 11",
    worried: "M 4 11 Q 6 8 8 10.5 T 12 10",
    sleepy: "M 6 10 Q 8 9 10 10",
  };
  const [bl, br] = brows[expression];
  const stroke = { stroke: "#ffffff", strokeWidth: 2.2, strokeLinecap: "round" as const, fill: "none" };
  return (
    <>
      <path d={bl} {...stroke} />
      <path d={br} {...stroke} />
      <path d={mouth[expression]} {...stroke} />
    </>
  );
}

// Eyes for each expression. The default matches the original eyes exactly; "shock" widens them,
// "smug" drops heavy lids over them.
function Eyes({ expression }: { expression: Expression }) {
  if (expression === "shock") {
    return (
      <>
        <circle cx={2} cy={-3} r={7} fill="#ffffff" />
        <circle cx={10} cy={-3} r={7} fill="#ffffff" />
        <circle cx={2.4} cy={-2.6} r={2} fill="#111" />
        <circle cx={10.4} cy={-2.6} r={2} fill="#111" />
      </>
    );
  }
  if (expression === "smug") {
    return (
      <>
        <circle cx={2} cy={-3} r={5.8} fill="#ffffff" />
        <circle cx={10} cy={-3} r={5.8} fill="#ffffff" />
        <circle cx={3.6} cy={-1.4} r={2.5} fill="#111" />
        <circle cx={11.6} cy={-1.4} r={2.5} fill="#111" />
        <rect x={-5} y={-10} width={24} height={6.6} fill={SKIN} />
      </>
    );
  }
  return (
    <>
      <circle cx={2} cy={-3} r={5.8} fill="#ffffff" />
      <circle cx={10} cy={-3} r={5.8} fill="#ffffff" />
      <circle cx={3.2} cy={-2.5} r={2.5} fill="#111" />
      <circle cx={11.2} cy={-2.5} r={2.5} fill="#111" />
    </>
  );
}

export const StickFigure: React.FC<{
  x: number; // frame pixels
  groundY: number; // frame pixels
  facing: 1 | -1;
  pose: Pose;
  color: string; // shirt colour
  lower?: string; // longyi base colour; defaults to the plaid green
  backpack?: boolean;
  hat?: "none" | "cap" | "helmet";
  hatColor?: string;
  scale: number;
  expression?: Expression; // overrides the expression the pose would give (thumbnails use this)
}> = ({ x, groundY, facing, pose, color, lower, backpack, hat = "none", hatColor = "#d1473a", scale, expression }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = rigFor(pose, frame, fps);
  const expr = expression ?? r.expression;

  // Hip is at the origin while we work out the legs; then we lift it so the lowest foot is on the ground.
  const kneeF = at(0, 0, L.thigh, r.thighF);
  const footF = at(kneeF.x, kneeF.y, L.shin, r.shinF);
  const kneeB = at(0, 0, L.thigh, r.thighB);
  const footB = at(kneeB.x, kneeB.y, L.shin, r.shinB);
  const lowest = Math.max(footF.y, footB.y);
  // Feet stay planted on the ground line; the bob moves only the upper body, like a real walker's torso.
  const lying = pose === "lie" || pose === "sleep";
  // a lying figure rests with its hip on the ground line; it is rotated flat below
  const hipY = lying ? 0 : -lowest;
  const seated = pose === "sit";

  const shoulder = { x: 0, y: hipY - L.torso - r.bob };
  const neckY = shoulder.y - L.neck;
  const headY = neckY - L.head;
  const hip = { x: 0, y: hipY };
  const kF = { x: kneeF.x, y: hipY + kneeF.y };
  const fF = { x: footF.x, y: hipY + footF.y };
  const kB = { x: kneeB.x, y: hipY + kneeB.y };
  const fB = { x: footB.x, y: hipY + footB.y };
  const elbowF = at(shoulder.x, shoulder.y + 4, L.upperArm, r.armF);
  const handF = at(elbowF.x, elbowF.y, L.foreArm, r.foreF);
  const elbowB = at(shoulder.x, shoulder.y + 4, L.upperArm, r.armB);
  const handB = at(elbowB.x, elbowB.y, L.foreArm, r.foreB);

  const shadowRx = 34 + r.bob * 0.5;
  const longyiBase = lower ?? PLAID;
  // Longyi reaches the ankles when standing, and covers only the thighs when seated.
  const hemY = seated ? hipY + 16 : hipY + 62;

  return (
    <g transform={`translate(${x} ${groundY}) scale(${facing * scale} ${scale})`}>
      <ellipse cx={0} cy={0} rx={shadowRx} ry={6} fill="rgba(0,0,0,0.16)" />
      <g transform={lying ? "rotate(-90)" : undefined}>

      {backpack && <rect x={-30} y={shoulder.y + 4} width={22} height={L.torso * 0.85} rx={8} fill={BACKPACK} />}

      {seated && (
        <g>
          <rect x={-22} y={hipY + 7} width={72} height={7} rx={3} fill="#8a6240" />
          <rect x={-16} y={hipY + 14} width={6} height={Math.max(0, -(hipY + 14))} fill="#6b4a2e" />
          <rect x={44} y={hipY + 14} width={6} height={Math.max(0, -(hipY + 14))} fill="#6b4a2e" />
        </g>
      )}

      {/* far leg and arm, a little darker so they sit behind the body */}
      {limb(hip, kB, 11, 9, shade(LEG))}
      {limb(kB, fB, 9, 7, shade(LEG))}
      <ellipse cx={fB.x + 4} cy={fB.y - 2.5} rx={8} ry={4} fill="#101010" />
      {limb(shoulder, elbowB, 9, 7, shade(color), 0.85)}
      {limb(elbowB, handB, 7, 6, shade(color), 0.85)}
      <circle cx={handB.x} cy={handB.y} r={4.5} fill={SKIN} opacity={0.8} />

      {/* shirt */}
      {/* shirt: rounded shoulders, tapered waist, small collar */}
      <path d={`M -13 ${shoulder.y + 4} Q -15 ${shoulder.y - 1} -8 ${shoulder.y} L 8 ${shoulder.y} Q 15 ${shoulder.y - 1} 13 ${shoulder.y + 4} L 12 ${hipY - 2} Q 0 ${hipY + 3} -12 ${hipY - 2} Z`} fill={color} />
      <path d={`M 9 ${shoulder.y + 3} Q 15 ${shoulder.y} 13 ${shoulder.y + 4} L 12 ${hipY - 2} Q 8 ${hipY} 8 ${hipY - 4} Z`} fill={shade(color)} opacity={0.35} />
      <path d={`M -6 ${shoulder.y} L 0 ${shoulder.y + 7} L 6 ${shoulder.y} Z`} fill={shade(color)} />
      <path d={`M -11 ${shoulder.y + 3} L -11 ${hipY}`} stroke="#ffffff" strokeWidth={2} strokeLinecap="round" opacity={0.35} />

      {/* near leg sits UNDER the longyi: the cloth covers it from waist to ankle */}
      {limb(hip, kF, 11, 9, LEG)}
      {limb(kF, fF, 9, 7, LEG)}
      <ellipse cx={fF.x + 4} cy={fF.y - 2.5} rx={9} ry={4} fill="#151515" />

      {/* longyi: plaid wrap from the waist down to the ankles (or thighs when seated) */}
      <path d={`M -14 ${hipY - 2} L 14 ${hipY - 2} L 19 ${hemY} L -19 ${hemY} Z`} fill={longyiBase} />
      {seated && <>{limb(hip, kF, 30, 26, longyiBase)}</>}
      {[-10, -2, 6, 14].map((px, i) => (
        <line key={i} x1={px} y1={hipY - 2} x2={px * 1.2} y2={hemY} stroke={PLAID_LINE} strokeWidth={1.6} opacity={0.6} />
      ))}
      {[hipY + 7, hipY + 14].map((py, i) => (
        <line key={i} x1={-19} y1={py} x2={19} y2={py + 2} stroke={PLAID_LINE} strokeWidth={1.4} opacity={0.45} />
      ))}


      {/* near arm: upper arm, elbow, forearm, hand */}
      {limb(shoulder, elbowF, 10, 8, shade(color))}
      {limb(elbowF, handF, 8, 7, lighten(color))}
      <circle cx={handF.x} cy={handF.y} r={4.8} fill={SKIN} />

      {/* head: round black disc, eyes in the middle of the head, expression on the face */}
      <g transform={`translate(0 ${headY}) rotate(${r.headTilt})`}>
        <circle cx={0} cy={0} r={L.head} fill={SKIN} />
        <path d={`M ${-L.head * 0.7} ${-L.head * 0.2} A ${L.head * 0.85} ${L.head * 0.85} 0 0 1 ${-L.head * 0.2} ${-L.head * 0.85}`} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.3} />
        <Eyes expression={expr} />
        <Face expression={expr} />
        {hat === "cap" && (
          <g>
            <path d={`M ${-L.head * 0.95} -4 A ${L.head * 0.98} ${L.head * 0.98} 0 0 1 ${L.head * 0.95} -4 Z`} fill={hatColor} />
            <path d={`M 4 -8 L ${L.head * 1.5} -6 L ${L.head * 1.5} -2 L 4 -2 Z`} fill={shade(hatColor)} />
          </g>
        )}
        {hat === "helmet" && (
          <g>
            <path d={`M ${-L.head * 1.02} -2 A ${L.head * 1.04} ${L.head * 1.04} 0 0 1 ${L.head * 1.02} -2 Z`} fill={hatColor} />
            <path d={`M -2 -4 L ${L.head * 1.3} -4 L ${L.head * 1.3} 0 L -2 0 Z`} fill={shade(hatColor)} opacity={0.6} />
          </g>
        )}
      </g>
      <g transform={`translate(0 ${neckY})`}>
        <rect x={-4} y={-2} width={8} height={L.neck + 2} fill={SKIN} />
      </g>
      </g>
    </g>
  );
};

// Darker variant of a hex colour, for soft shadow edges and far limbs.
function shade(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.round(c * 0.8);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

// Lighter variant of a hex colour, so the near sleeve stands out from the shirt.
function lighten(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const f = (c: number) => Math.round(c + (255 - c) * 0.3);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
