import { useMemo } from "react";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { flicker, Glow, Lamp, Mist, useGlow, V, type P3, type SetProps } from "./parts";
import { Log, Shade, useField, useRows, Wood } from "./Mingun";

// A village of Upper Burma about 1917: houses of bamboo matting on posts, thatched, lit by one small
// oil lamp. One unit is one metre. People are outlines without faces, and violence is only ever a
// shadow on the wall.

const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};

/** Bamboo matting: flat strips woven two over, two under. */
const useMat = (repeat: [number, number]) =>
  useMemo(() => paint(512, 512, (g) => {
    const n = 16, s = 512 / n;
    g.fillStyle = "#2A1A0F";
    g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const flat = (x + y) % 4 < 2;
      const v = 0.72 + 0.28 * rnd((flat ? y : x) * 13 + (flat ? 5 : 90)) - 0.16 * rnd(x * 31 + y * 17);
      const shade = flat ? g.createLinearGradient(0, y * s, 0, (y + 1) * s) : g.createLinearGradient(x * s, 0, (x + 1) * s, 0);
      const c = (k: number) => `rgb(${Math.round(182 * v * k)},${Math.round(138 * v * k)},${Math.round(84 * v * k)})`;
      shade.addColorStop(0, c(0.5)); shade.addColorStop(0.25, c(1)); shade.addColorStop(0.7, c(0.92)); shade.addColorStop(1, c(0.42));
      g.fillStyle = shade;
      g.fillRect(x * s + (flat ? 0 : 1.5), y * s + (flat ? 1.5 : 0), s - (flat ? 0 : 3), s - (flat ? 3 : 0));
    }
  }, repeat), []);

const flat = (color: string, rough = 0.95) => <meshStandardMaterial color={color} roughness={rough} side={THREE.DoubleSide} />;

// ---------------------------------------------------------------- people

const BODY = [V(0.19, 0.05), V(0.2, 0.3), V(0.215, 0.62), V(0.2, 0.9), V(0.175, 1.0), V(0.22, 1.24), V(0.215, 1.36), V(0.1, 1.45), V(0.06, 1.5), V(0.055, 1.58)];
type Dress = { skirt: string; top: string; skin?: string };
const MEN: Dress = { skirt: "#2A1712", top: "#3A2217" };
export const MOTHER: Dress = { skirt: "#3A1614", top: "#5C4C3A" };
export const DAUGHTER: Dress = { skirt: "#40280F", top: "#6E5A40" };

const Arm = ({ side, up, out = 0.1, inn = 0, bend = 0.2, color, skin, stick = 0 }: { side: 1 | -1; up: number; out?: number; inn?: number; bend?: number; color: string; skin: string; stick?: number }) => (
  <group position={[side * 0.178, 1.335, 0]} rotation={[-up, 0, side * out]}>
    <mesh position={[0, 0, 0]} scale={[1.05, 1, 1]}><sphereGeometry args={[0.078, 22, 16]} />{flat(color)}</mesh>
    <mesh position={[0, -0.15, 0]}><cylinderGeometry args={[0.076, 0.056, 0.3, 18]} />{flat(color)}</mesh>
    <mesh position={[0, -0.29, 0]}><sphereGeometry args={[0.054, 12, 10]} />{flat(color)}</mesh>
    <group position={[0, -0.29, 0]} rotation={[-bend, 0, -side * inn]}>
      <mesh position={[0, -0.07, 0]}><cylinderGeometry args={[0.055, 0.047, 0.14, 16]} />{flat(color)}</mesh>
      <mesh position={[0, -0.16, 0]}><cylinderGeometry args={[0.04, 0.029, 0.2, 12]} />{flat(skin)}</mesh>
      {/* a hand: palm, fingers together, thumb */}
      <mesh position={[0, -0.29, 0]} scale={[0.75, 1, 0.42]}><sphereGeometry args={[0.052, 14, 12]} />{flat(skin)}</mesh>
      <mesh position={[0, -0.345, 0.006]} rotation={[0.25, 0, 0]} scale={[0.8, 1, 0.4]}><capsuleGeometry args={[0.03, 0.05, 4, 10]} />{flat(skin)}</mesh>
      <mesh position={[-side * 0.036, -0.29, 0.01]} rotation={[0, 0, -side * 0.6]}><capsuleGeometry args={[0.011, 0.045, 4, 8]} />{flat(skin)}</mesh>
      {stick > 0 && <mesh position={[0, -0.32, stick / 2 - 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.016, 0.022, stick, 8]} />{flat("#7A5A34")}</mesh>}
    </group>
  </group>
);

/** A bare foot, heel at the origin, toes along +y, sole towards +z. */
const Foot = ({ skin }: { skin: string }) => {
  const sole = useMemo(() => {
    const o = new THREE.Shape();
    o.moveTo(0, -0.03);
    o.bezierCurveTo(0.024, -0.03, 0.028, -0.004, 0.024, 0.03);
    o.bezierCurveTo(0.019, 0.068, 0.027, 0.098, 0.034, 0.13);
    o.bezierCurveTo(0.037, 0.158, 0.02, 0.168, 0, 0.162);
    o.bezierCurveTo(-0.022, 0.156, -0.036, 0.143, -0.033, 0.112);
    o.bezierCurveTo(-0.03, 0.078, -0.03, 0.045, -0.025, 0.012);
    o.bezierCurveTo(-0.022, -0.012, -0.016, -0.03, 0, -0.03);
    const g = new THREE.ExtrudeGeometry(o, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.017, bevelSize: 0.012, bevelSegments: 7, curveSegments: 22 });
    g.translate(0, 0, -0.012);
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={sole}>{flat(skin, 0.85)}</mesh>
      {/* the instep, rising to the ankle */}
      <mesh position={[0, 0.035, -0.03]} rotation={[0.5, 0, 0]} scale={[0.82, 1.7, 0.85]}><sphereGeometry args={[0.04, 20, 16]} />{flat(skin, 0.85)}</mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.029 - i * 0.0152 - (i ? 0.004 : 0), 0.182 - 0.0009 * i - 0.0017 * i * i, 0.002]} rotation={[0.18, 0, 0.04 * (2 - i)]} scale={[1, 1, 0.9]}><capsuleGeometry args={[i === 0 ? 0.0128 : 0.0082 - 0.0004 * i, i === 0 ? 0.018 : 0.017, 6, 14]} />{flat(skin, 0.85)}</mesh>)}
    </group>
  );
};

/** Someone standing. `up` raises an arm: 0 hangs, 1.5 points ahead, 2.6 is overhead. */
export const Person = ({ at, turn = 0, s = 1, up = [0.12, 0.12], bend = [0.2, 0.2], dress = MEN, bun = "top", lean = 0, stick = 0, shade = true }: { at: P3; turn?: number; s?: number; up?: [number, number]; bend?: [number, number]; dress?: Dress; bun?: "top" | "back" | "none"; lean?: number; stick?: number; shade?: boolean }) => {
  const skin = dress.skin ?? "#3A2216";
  return (
    <group position={at} rotation={[0, turn, 0]} scale={s}>
      <group rotation={[lean, 0, 0]}>
        <mesh scale={[1, 1, 0.68]}><latheGeometry args={[BODY.slice(0, 5), 26]} />{flat(dress.skirt)}</mesh>
        <mesh scale={[1.06, 1, 0.62]}><latheGeometry args={[BODY.slice(4, 8), 26]} />{flat(dress.top)}</mesh>
        <mesh scale={[1, 1, 0.9]}><latheGeometry args={[BODY.slice(7), 16]} />{flat(skin)}</mesh>
        <mesh position={[0, 1.67, 0.01]} scale={[0.84, 1.08, 0.96]}><sphereGeometry args={[0.122, 20, 16]} />{flat(skin)}</mesh>
        <mesh position={[0, 1.7, -0.018]} scale={[0.92, 1.06, 0.98]}><sphereGeometry args={[0.125, 20, 16]} />{flat("#0D0807", 0.7)}</mesh>
        {bun === "top" && (
          <>
            <mesh position={[0, 1.755, -0.005]} rotation={[Math.PI / 2 - 0.12, 0, 0]} scale={[0.94, 1, 1]}><torusGeometry args={[0.108, 0.034, 10, 26]} />{flat("#6B4A34")}</mesh>
            <mesh position={[0.1, 1.79, 0.05]} rotation={[0.3, 0, -0.9]} scale={[0.5, 1, 0.3]}><sphereGeometry args={[0.075, 12, 10]} />{flat("#6B4A34")}</mesh>
            <mesh position={[0, 1.83, -0.015]}><sphereGeometry args={[0.056, 14, 12]} />{flat("#0D0807", 0.7)}</mesh>
          </>
        )}
        {bun === "back" && <mesh position={[0, 1.815, -0.075]} rotation={[-0.55, 0, 0]} scale={[1, 0.72, 1]}><sphereGeometry args={[0.072, 20, 16]} />{flat("#0D0807", 0.7)}</mesh>}
        {[-0.075, 0.075].map((x) => <mesh key={x} position={[x, 0.03, 0.11]} scale={[0.75, 0.5, 2]}><sphereGeometry args={[0.05, 12, 10]} />{flat(skin)}</mesh>)}
        <Arm side={-1} up={up[0]} bend={bend[0]} color={dress.top} skin={skin} />
        <Arm side={1} up={up[1]} bend={bend[1]} color={dress.top} skin={skin} stick={stick} />
      </group>
      {shade && <Shade at={[0, 0.02, 0]} size={1.4} k={0.7} />}
    </group>
  );
};

/** A woman sitting on the floor with her legs folded to one side; `leg` stretches one out, bandaged. `bow` lowers the head. */
export const Sitting = ({ at, turn = 0, dress, bow = 0, leg = false, weep = false, up = [0.5, 0.5], bend = [0.9, 0.9] }: { at: P3; turn?: number; dress: Dress; bow?: number; leg?: boolean; weep?: boolean; up?: [number, number]; bend?: [number, number] }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh position={[0.08, 0.15, 0.12]} scale={[0.46, 0.17, 0.4]}><sphereGeometry args={[1, 26, 16]} />{flat(dress.skirt)}</mesh>
    <mesh position={[0, 0.24, -0.02]} scale={[0.27, 0.24, 0.25]}><sphereGeometry args={[1, 22, 16]} />{flat(dress.skirt)}</mesh>
    {leg && (
      <group position={[-0.14, 0.12, 0.3]} rotation={[0, -0.12, 0]}>
        <mesh position={[0, 0.03, 0.14]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.1, 0.42, 6, 14]} />{flat(dress.skirt)}</mesh>
        <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.052, 0.22, 6, 12]} />{flat("#4A2C1C")}</mesh>
        <mesh position={[0, 0, 0.53]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.067, 0.07, 0.17, 18]} />{flat("#D9CBAE")}</mesh>
        <mesh position={[0.012, 0.063, 0.53]} scale={[1, 0.3, 1.2]}><sphereGeometry args={[0.026, 12, 10]} />{flat("#8A1E12")}</mesh>
<group position={[0, 0.005, 0.68]} rotation={[-0.22, 0, 0.1]} scale={1.15}><Foot skin="#4A2C1C" /></group>
      </group>
    )}
    <group position={[0, -0.62, 0]} rotation={[bow * 0.32, 0, 0]}>
      <mesh scale={[1, 1, 0.62]}><latheGeometry args={[BODY.slice(4, 8), 26]} />{flat(dress.top)}</mesh>
      <mesh scale={[1, 1, 0.9]}><latheGeometry args={[BODY.slice(7), 16]} />{flat("#3A2216")}</mesh>
      <group position={[0, 1.52, 0]} rotation={[bow * 0.75, 0, 0]}>
        <mesh position={[0, 0.15, 0.01]} scale={[0.84, 1.08, 0.96]}><sphereGeometry args={[0.122, 20, 16]} />{flat("#3A2216")}</mesh>
        <mesh position={[0, 0.18, -0.02]} scale={[0.94, 1.06, 1]}><sphereGeometry args={[0.126, 20, 16]} />{flat("#0D0807", 0.7)}</mesh>
        <mesh position={[0, 0.295, -0.075]} rotation={[-0.55, 0, 0]} scale={[1, 0.72, 1]}><sphereGeometry args={[0.074, 20, 16]} />{flat("#0D0807", 0.7)}</mesh>
      </group>
      {/* weeping: both hands over the face */}
      <Arm side={-1} up={weep ? 1.4 : up[0]} bend={weep ? 1.9 : bend[0]} out={weep ? -0.3 : 0.1} inn={weep ? 0.3 : 0} color={dress.top} skin="#3A2216" />
      <Arm side={1} up={weep ? 1.4 : up[1]} bend={weep ? 1.9 : bend[1]} out={weep ? -0.3 : 0.1} inn={weep ? 0.3 : 0} color={dress.top} skin="#3A2216" />
    </group>
    <Shade at={[0.05, 0.015, 0.1]} size={1.7} k={0.75} />
  </group>
);

// ---------------------------------------------------------------- shadows on the wall

type Pose = { x: number; s: number; face?: 1 | -1; a?: number; b?: number; stick?: number; lean?: number; sit?: boolean; bun?: "top" | "back"; cover?: number };

/** One person as a shadow. Angles in radians: 0 hangs down, 1.57 straight ahead, 2.8 overhead. */
const shadowOf = (g: CanvasRenderingContext2D, base: number, { x, s, face = 1, a = 0.1, b = 0.1, stick = 0, lean = 0, sit = false, bun = "top", cover = 0 }: Pose) => {
  g.save();
  g.translate(x, base);
  g.scale(s * face, s);
  g.lineCap = g.lineJoin = "round";
  const hip = sit ? -34 : -96;
  g.beginPath();
  if (sit) g.ellipse(14, -16, 62, 24, 0, 0, 7);
  else { g.moveTo(-27, 0); g.quadraticCurveTo(-32, -50, -22, hip); g.lineTo(20, hip); g.quadraticCurveTo(33, -50, 30, 0); }
  g.fill();
  g.translate(0, hip);
  g.rotate(lean);
  g.beginPath();
  g.moveTo(-21, 8); g.quadraticCurveTo(-24, -30, -29, -56); g.quadraticCurveTo(-22, -70, -6, -72); g.lineTo(8, -72); g.quadraticCurveTo(24, -70, 27, -55); g.quadraticCurveTo(22, -28, 20, 8);
  g.fill();
  g.beginPath(); g.ellipse(2 + cover * 12, -90 + cover * 10, 14.5, 17.5, 0, 0, 7); g.fill();
  g.fillRect(-5 + cover * 6, -80, 13, 14);
  g.beginPath(); if (bun === "top") g.arc(1, -111, 7.5, 0, 7); else g.arc(-13 + cover * 12, -90 + cover * 4, 9, 0, 7); g.fill();
  for (const [k, dx, rod] of [[a, -22, 0], [b, 20, stick]] as const) {
    const el = [dx + Math.sin(k) * 34, -58 + Math.cos(k) * 34];
    const w = k + 0.35;
    const hand = [el[0] + Math.sin(w) * 34, el[1] + Math.cos(w) * 34];
    g.lineWidth = 14; g.beginPath(); g.moveTo(dx, -58); g.lineTo(el[0], el[1]); g.stroke();
    g.lineWidth = 10.5; g.beginPath(); g.moveTo(el[0], el[1]); g.lineTo(hand[0], hand[1]); g.stroke();
    if (rod) { const r = w + 0.75; g.lineWidth = 6; g.beginPath(); g.moveTo(hand[0] - Math.sin(r) * 12, hand[1] - Math.cos(r) * 12); g.lineTo(hand[0] + Math.sin(r) * rod, hand[1] + Math.cos(r) * rod); g.stroke(); }
  }
  g.restore();
};

/** What the lamp throws on the back wall. Drawn afresh for each frame. */
const WallShadows = ({ at, size, draw, k = 0.8, blur = 7 }: { at: P3; size: [number, number]; draw: (g: CanvasRenderingContext2D) => void; k?: number; blur?: number }) => {
  const { c, map } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    return { c, map: new THREE.CanvasTexture(c) };
  }, []);
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 1024, 512);
  g.filter = `blur(${blur}px)`;
  g.fillStyle = g.strokeStyle = "#000";
  draw(g);
  g.filter = "none";
  map.needsUpdate = true;
  return <mesh position={at} renderOrder={3}><planeGeometry args={size} /><meshBasicMaterial map={map} transparent opacity={k} depthWrite={false} fog={false} /></mesh>;
};

/** Darkness that drifts from one body to another: what the healer said he saw. */
const Smoke = ({ from, to, k, t }: { from: P3; to: P3; k: number; t: number }) => {
  const map = useGlow();
  return (
    <>
      {Array.from({ length: 46 }, (_, i) => {
        const q = Math.min(1, Math.max(0, k * 1.7 - (i / 46) * 0.7));
        const e = q * q * (3 - 2 * q);
        const arc = Math.sin(e * Math.PI);
        const [a, r] = [i * 2.4 + t * (0.8 + rnd(i)), 0.1 + 0.2 * rnd(i + 40)];
        const seen = Math.min(1, k * 5) * (1 - ramp(k, 0.86, 0.14));
        return (
          <sprite key={i} renderOrder={6} position={[mix(from[0], to[0], e) + Math.cos(a) * r, mix(from[1], to[1], e) + arc * (0.62 + 0.3 * rnd(i + 9)) + Math.sin(a * 1.3) * r * 0.8, mix(from[2], to[2], e) + 0.2]} scale={[0.5 + 0.5 * rnd(i + 7), 0.5 + 0.5 * rnd(i + 3), 1]}>
            <spriteMaterial map={map} color={i % 6 ? "#010304" : "#3E7C84"} transparent opacity={(i % 6 ? 0.62 : 0.3) * seen} depthWrite={false} fog={false} />
          </sprite>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- inside the house

const [HW, BACK, TALL] = [4.3, -2.6, 2.7];
const DOOR = { x0: -3.35, x1: -2.1, y1: 2.05 };
const WINDOW = { x0: 2.05, x1: 3.25, y0: 0.95, y1: 1.85 };

/** What the sky outside is doing: 0 dusk, 1 night, 2 dawn. */
const Outside = ({ when, dawn }: { when: "dusk" | "night"; dawn: number }) => {
  const map = useMemo(() => {
    const make = (cols: string[]) => paint(64, 256, (g) => { const d = g.createLinearGradient(0, 0, 0, 256); cols.forEach((c, i) => d.addColorStop(i / (cols.length - 1), c)); g.fillStyle = d; g.fillRect(0, 0, 64, 256); });
    return { dusk: make(["#1B1420", "#6A3320", "#E08A3E"]), night: make(["#050D12", "#0D252D", "#1F4C56"]), dawn: make(["#25414C", "#A8765A", "#FFC98A"]) };
  }, []);
  return (
    <group position={[0, 1.6, BACK - 6]}>
      <mesh><planeGeometry args={[26, 9]} /><meshBasicMaterial map={map[when]} fog={false} /></mesh>
      {dawn > 0 && <mesh position={[0, 0, 0.02]}><planeGeometry args={[26, 9]} /><meshBasicMaterial map={map.dawn} transparent opacity={dawn} fog={false} /></mesh>}
      <Toddy at={[-4.4, -4.6, 1.2]} h={6.2} seed={3} t={0} color="#05080A" />
      <Toddy at={[4.9, -4.9, 1]} h={6.6} seed={8} t={0} color="#05080A" />
      <mesh position={[5.6, -1.7, 0.6]}><coneGeometry args={[2.2, 1.6, 4]} /><meshBasicMaterial color="#05080A" fog={false} /></mesh>
    </group>
  );
};

/** The room: matting walls with a door and a window, posts, plank floor, thatch overhead. */
const Room = ({ night, dawn }: { night: "dusk" | "night"; dawn: number }) => {
  const mat = useMat([0.62, 0.62]);
  const side = useMat([4.6, 1.7]);
  const thatch = useRows([34, 22, 12], [112, 82, 46], 26, 0, [3, 2]);
  const back = useMemo(() => {
    const s = new THREE.Shape([V(-HW, 0), V(HW, 0), V(HW, TALL), V(0, TALL + 1.7), V(-HW, TALL)]);
    s.holes.push(new THREE.Path([V(DOOR.x0, 0), V(DOOR.x1, 0), V(DOOR.x1, DOOR.y1), V(DOOR.x0, DOOR.y1)]));
    s.holes.push(new THREE.Path([V(WINDOW.x0, WINDOW.y0), V(WINDOW.x1, WINDOW.y0), V(WINDOW.x1, WINDOW.y1), V(WINDOW.x0, WINDOW.y1)]));
    return new THREE.ShapeGeometry(s);
  }, []);
  const slope = Math.atan2(1.7, HW);
  return (
    <group>
      <Outside when={night} dawn={dawn} />
      <mesh position={[0, 0, BACK]} geometry={back}><meshStandardMaterial map={mat} bumpMap={mat} bumpScale={1.4} roughness={0.95} side={THREE.DoubleSide} /></mesh>
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * HW, TALL / 2, 1]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[7.4, TALL]} /><meshStandardMaterial map={side} color="#B99C78" roughness={0.95} side={THREE.DoubleSide} /></mesh>
          <mesh position={[d * HW / 2, TALL + 0.85, 1]} rotation={[Math.PI / 2, -d * slope, 0]}><planeGeometry args={[Math.hypot(HW, 1.7), 7.6]} /><meshStandardMaterial map={thatch} roughness={1} side={THREE.DoubleSide} /></mesh>
          {[BACK + 0.12, 0.9].map((z) => <Log key={z} a={[d * (HW - 0.1), 0, z]} b={[d * (HW - 0.1), TALL + 0.1, z]} r={0.1} color="#6B4C34" />)}
          <Log a={[d * HW, TALL, 1]} b={[0, TALL + 1.68, 1]} r={0.06} color="#5C412D" />
          <Log a={[d * HW, TALL, BACK + 0.1]} b={[0, TALL + 1.68, BACK + 0.1]} r={0.06} color="#5C412D" />
        </group>
      ))}
      <Log a={[-HW, TALL, BACK + 0.12]} b={[HW, TALL, BACK + 0.12]} r={0.08} color="#6B4C34" />
      <Log a={[-HW, TALL, 0.9]} b={[HW, TALL, 0.9]} r={0.08} color="#5C412D" />
      <Log a={[0.95, 0, BACK + 0.14]} b={[0.95, TALL + 1.3, BACK + 0.14]} r={0.11} color="#77583F" />
      {/* frames of the door and the window, and its shutter held open */}
      {([[DOOR.x0, 0, DOOR.x0, DOOR.y1], [DOOR.x1, 0, DOOR.x1, DOOR.y1], [DOOR.x0 - 0.08, DOOR.y1, DOOR.x1 + 0.08, DOOR.y1], [WINDOW.x0, WINDOW.y0, WINDOW.x0, WINDOW.y1], [WINDOW.x1, WINDOW.y0, WINDOW.x1, WINDOW.y1], [WINDOW.x0 - 0.06, WINDOW.y0, WINDOW.x1 + 0.06, WINDOW.y0], [WINDOW.x0 - 0.06, WINDOW.y1, WINDOW.x1 + 0.06, WINDOW.y1]] as const).map(([a, b, c, d], i) => <Log key={i} a={[a, b, BACK + 0.05]} b={[c, d, BACK + 0.05]} r={0.045} color="#80603F" />)}
      {[0.25, 0.5, 0.75].map((k) => <Log key={k} a={[mix(WINDOW.x0, WINDOW.x1, k), WINDOW.y0, BACK]} b={[mix(WINDOW.x0, WINDOW.x1, k), WINDOW.y1, BACK]} r={0.018} color="#5C412D" />)}
      {Array.from({ length: 25 }, (_, i) => (
        <mesh key={i} position={[(i - 12) * 0.35, -0.03, 1]}><boxGeometry args={[0.335, 0.06, 7.4]} /><Wood color={["#6E4F37", "#614430", "#7A583D"][i % 3]} /></mesh>
      ))}
    </group>
  );
};

/** The household coconut, tied to the main post with red cloth for the guardian spirit of the house. */
const HouseSpirit = ({ t }: { t: number }) => (
  <group position={[0.95, 2.02, BACK + 0.36]} rotation={[0, 0, 0.03 * Math.sin(t * 0.9)]}>
    <mesh scale={[1, 0.92, 1]}><sphereGeometry args={[0.145, 24, 18]} />{flat("#6B4A2A")}</mesh>
    <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.136, 0.03, 10, 30]} />{flat("#B3231A")}</mesh>
    <mesh position={[0.05, -0.17, 0.12]} rotation={[0, 0.3, 0.12]}><planeGeometry args={[0.09, 0.3]} />{flat("#A81F17")}</mesh>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />{flat("#B98A50")}</mesh>
  </group>
);

const POT = [V(0.02, 0), V(0.14, 0.01), V(0.25, 0.12), V(0.27, 0.24), V(0.2, 0.36), V(0.12, 0.42), V(0.115, 0.47), V(0.16, 0.51), V(0.15, 0.52)];
const Things = () => (
  <group>
    {([[3.55, -2.05, 1], [2.95, -2.2, 0.72]] as const).map(([x, z, s]) => (
      <group key={x} position={[x, 0, z]} scale={s}><mesh><latheGeometry args={[POT, 30]} />{flat("#7E3E22")}</mesh><Shade at={[0, 0.01, 0]} size={1.1} k={0.8} /></group>
    ))}
    <group position={[-1.35, 0, -2.1]}>
      <mesh position={[0, 0.13, 0]}><cylinderGeometry args={[0.19, 0.19, 0.24, 30]} />{flat("#6B1710", 0.35)}</mesh>
      <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.15, 0.2, 0.05, 30]} />{flat("#7B1D14", 0.35)}</mesh>
      {[0.08, 0.2].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.191, 0.006, 6, 40]} />{flat("#D49A34", 0.4)}</mesh>)}
      <Shade at={[0, 0.01, 0]} size={0.9} k={0.8} />
    </group>
    <mesh position={[0.35, 0.008, 0.1]} rotation={[-Math.PI / 2, 0, 0.05]}><planeGeometry args={[3.3, 2.1]} />{flat("#8E6B40")}</mesh>
    <mesh position={[0.35, 0.011, 0.1]} rotation={[-Math.PI / 2, 0, 0.05]}><ringGeometry args={[1.02, 1.05, 4, 1, Math.PI / 4]} />{flat("#7B2016")}</mesh>
  </group>
);

/** A saucer of oil with a wick, on a low stand. `lit` falls to 0 when it goes out. */
const OilLamp = ({ at, t, lit = 1, power = 9 }: { at: P3; t: number; lit?: number; power?: number }) => {
  const f = flicker(t) * (1 + 0.05 * Math.sin(t * 5.3));
  return (
    <group position={at}>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.05, 0.13, 0.2, 20]} />{flat("#5C3018")}</mesh>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.13, 0.07, 0.06, 26]} />{flat("#7A4322")}</mesh>
      <Shade at={[0, 0.02, 0]} size={0.7} k={0.6} />
      {lit > 0.01 && (
        <>
          <mesh position={[0, 0.3 + 0.012 * Math.sin(t * 13), 0]} scale={[0.028, 0.075 * f, 0.028]}><sphereGeometry args={[1, 12, 12]} /><meshBasicMaterial color="#FFE2A0" fog={false} /></mesh>
          <Glow at={[0, 0.32, 0.03]} size={1.7 * lit * f} color="#FF9A3C" opacity={0.9 * lit} />
          <pointLight position={[0, 0.62, 0.1]} color="#FF9A45" intensity={power * f * lit} distance={14} decay={1.55} />
        </>
      )}
      {lit < 1 && Array.from({ length: 9 }, (_, i) => { const u = (t * 0.22 + i / 9) % 1; return <Glow key={i} at={[0.05 * Math.sin(u * 9 + i), 0.32 + u * 1.3, 0]} size={0.12 + u * 0.4} color="#8FA8A8" opacity={0.16 * (1 - u) * (1 - lit)} />; })}
    </group>
  );
};

const swing = (t: number, p: number, every = 2.6) => { // slow lift, quick fall
  const u = (((t + p) % every) + every) % every / every;
  return u < 0.68 ? INOUT(u / 0.68) : 1 - INOUT((u - 0.68) / 0.32);
};

/** The outline of a betel leaf, stalk at the bottom. */
const LEAF = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.62);
  s.bezierCurveTo(-0.16, -0.95, -0.72, -0.86, -0.74, -0.3);
  s.bezierCurveTo(-0.76, 0.22, -0.3, 0.52, 0, 1.12);
  s.bezierCurveTo(0.3, 0.52, 0.76, 0.22, 0.74, -0.3);
  s.bezierCurveTo(0.72, -0.86, 0.16, -0.95, 0, -0.62);
  return s;
})();

export const House = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "calm";
  const T = shot.eventAt ?? 1.2;
  const cold = shot.tone === "cold";
  const dawn = state === "morning" ? mix(0.25, 1, ramp(t, 0, dur, (x) => x)) : 0;
  const lit = state === "morning" ? 1 - ramp(t, T, 0.5) : 1;
  const crowd = shot.people !== false;
  const come = (i: number): P3 => { // through the door, one behind another
    const k = ramp(t, T + i * 0.75, 2.4, INOUT);
    const [x, z] = [[-1.55, -0.9], [-2.45, -1.35], [-3.25, -0.6], [-2.95, 0.35]][i];
    return [mix(-2.72, x, Math.max(0, k * 1.6 - 0.6)), mix(-0.5, 0, Math.min(1, k * 2)) + 0.02 * Math.abs(Math.sin(k * 14)) * (k < 1 ? 1 : 0), mix(BACK - 2.4 - i * 0.5, z, k)];
  };
  const point = ramp(t, T, 0.55);
  const weep = 0.55 + 0.14 * Math.sin(t * 3.4);
  const jump = ramp(t, T, 2.6, (x) => x);
  const lampAt: P3 = state === "shadows" ? [0.1, 0, 1.2] : state === "foot" ? [0.2, 0, -0.42] : state === "morning" ? [0.55, 0, 0.75] : [0.62, 0, -1.5];
  return (
    <>
      <color attach="background" args={["#0A0605"]} />
      <fog attach="fog" args={[cold ? "#0B1A1F" : "#1C0D08", 7, 26]} />
      <hemisphereLight args={[cold ? "#5C8E98" : state === "morning" ? "#9FB6BC" : "#C98A5A", "#150A06", state === "morning" ? 0.6 + 1.3 * dawn : cold ? 0.42 : 0.36]} />
      {state === "morning" && <directionalLight position={[3.2, 3.2, -8]} color="#FFC48C" intensity={2.4 * dawn} />}
      {state === "morning" && <pointLight position={[-2.7, 1.5, -1.6]} color="#FFD0A0" intensity={9 * dawn} distance={9} decay={1.5} />}
      {(state === "arrive" || state === "shadows" || state === "jump") && <pointLight position={[-2.8, 1.6, BACK - 1.6]} color="#7FC2CE" intensity={6} distance={9} decay={1.6} />}
      <Room night={(state === "calm" || state === "foot") && !cold ? "dusk" : "night"} dawn={dawn} />
      {state === "foot" && <pointLight position={[-0.2, 0.75, 1.5]} color="#FFB070" intensity={1.1} distance={3.4} decay={1.5} />}
      {/* the open door lights the men's backs, the lamp their faces */}
      {state === "point" && <><pointLight position={[-3.6, 1.9, -2.2]} color="#7FC2CE" intensity={7} distance={6} decay={1.5} /><pointLight position={[-0.9, 0.9, 0.5]} color="#FF9A45" intensity={2.6} distance={5} decay={1.4} /></>}
      <HouseSpirit t={t} />
      <Things />
      <OilLamp at={lampAt} t={t} lit={lit} power={state === "shadows" ? 15 : state === "foot" ? 6 : cold ? 9 : 13} />
      {(state === "calm" || state === "foot") && crowd && (
        <>
          <Sitting at={[1.35, 0, -0.35]} turn={-0.75} dress={DAUGHTER} leg />
          <Sitting at={[-0.45, 0, -0.2]} turn={0.75 + 0.03 * Math.sin(t)} dress={MOTHER} bow={0.35} up={[0.8, 1]} bend={[0.7, 0.5]} />
        </>
      )}
      {state === "arrive" && (
        <>
          {crowd && <Sitting at={[1.75, 0, -0.3]} turn={-1.15} dress={DAUGHTER} leg />}
          {crowd && <Sitting at={[0.35, 0, -0.95]} turn={-1.1} dress={MOTHER} />}
          {[0, 1, 2, 3].map((i) => <Person key={i} at={come(i)} turn={0.75 + i * 0.06} s={i === 3 ? 0.93 : 1.02 - i * 0.02} dress={i === 0 ? { skirt: "#1C1110", top: "#241513" } : i === 3 ? { skirt: "#3C100D", top: "#54201A" } : MEN} bun={i === 3 ? "back" : "top"} up={i === 0 ? [0.12, 0.7] : undefined} stick={i === 0 ? 1.15 : 0} />)}
        </>
      )}
      {(state === "point" || state === "jump") && (
        <>
          <Sitting at={[1.55, 0, -0.55]} turn={-0.85} dress={DAUGHTER} leg bow={0.9} />
          <Sitting at={[0.0, 0, -0.75]} turn={state === "point" ? -0.9 : -0.2} dress={MOTHER} bow={state === "point" ? weep * (1 - 0.7 * point) : 0.7} weep={state === "jump" || point < 0.5} up={[0.9, 1.1]} bend={[1.1, 0.9]} />
          {state === "point" && crowd && (
            <>
              <Person at={[-1.75, 0, -0.55]} turn={1.45} dress={{ skirt: "#1C1110", top: "#241513" }} up={[0.12, 0.2 + 1.25 * point]} bend={[0.2, 0.1]} lean={0.06 * point} />
              <Person at={[-2.75, 0, -1.4]} turn={1.0} s={0.98} />
              <Person at={[-3.4, 0, -0.75]} turn={1.2} s={0.96} />
            </>
          )}
          {state === "jump" && <Smoke from={[1.5, 0.75, -0.6]} to={[0.0, 0.7, -0.8]} k={jump} t={t} />}
        </>
      )}
      {state === "shadows" && (
        <WallShadows
          at={[0.2 + 0.02 * Math.sin(t * 7), 1.62, BACK + 0.2]} size={[7.8, 3.9]} k={0.93} blur={8 + 2 * Math.sin(t * 9)}
          draw={(g) => {
            const base = 470;
            const r = (p: number, every?: number) => 1.1 + 1.75 * swing(t, p, every);
            shadowOf(g, base, { x: 520, s: 1.35, sit: true, bun: "back", a: 2.3, b: 2.2, lean: 0.28, cover: 0.9 });
            shadowOf(g, base, { x: 300, s: 2.0, face: 1, b: r(0), a: 0.5, lean: 0.06 + 0.08 * (1 - swing(t, 0)) });
            shadowOf(g, base, { x: 745, s: 1.95, face: -1, b: r(1.2, 2.9), a: 0.4, lean: 0.06 + 0.08 * (1 - swing(t, 1.2, 2.9)) });
            shadowOf(g, base, { x: 905, s: 1.75, face: -1, a: 0.3, b: 0.9 });
          }}
        />
      )}
      {state === "morning" && (
        <>
          {/* what the night left: the betel leaves of the two tests. The court heard of fists and heels, never of sticks. */}
          {([[-0.9, 0.5, 0.5, 1], [-0.42, 0.98, -0.6, 0.8], [-0.62, 0.72, 2.2, 0.7], [1.9, 0.1, 1.25, 0.9]] as const).map(([x, z, a, k], i) => (
            <mesh key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2 + 0.12, 0.1, a]} scale={0.17 * k}><shapeGeometry args={[LEAF, 24]} />{flat("#4C5A2A")}</mesh>
          ))}
          <mesh position={[0.15, 0.05, -0.45]} rotation={[-0.1, 0.4, 0]} scale={[0.52, 0.05, 0.24]}><sphereGeometry args={[1, 26, 14]} />{flat("#8C7A62")}</mesh>
          <Mist t={t} color="#FFC48C" n={7} y={0.4} spread={3} z0={-1} z1={-2.3} size={2.4} opacity={0.06 * dawn} />
        </>
      )}
      {state !== "morning" && <Mist t={t} color={cold ? "#5C8E98" : "#FF9A4C"} n={6} y={0.7} spread={3.4} z0={-0.8} z1={-2.3} size={2.4} opacity={0.035} />}
    </>
  );
};

// ---------------------------------------------------------------- the village from outside

const useFan = () => useMemo(() => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.strokeStyle = "#fff"; g.lineCap = "round"; g.lineWidth = 6;
  g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 150); g.stroke();
  g.fillStyle = "#fff";
  for (let i = 0; i < 23; i++) {
    const a = -Math.PI / 2 + (i - 11) * 0.135, l = 128 - 0.7 * Math.abs(i - 11) - 14 * rnd(i);
    g.beginPath(); g.moveTo(128, 152);
    g.lineTo(128 + Math.cos(a - 0.05) * l * 0.62, 152 + Math.sin(a - 0.05) * l * 0.62); g.lineTo(128 + Math.cos(a) * l, 152 + Math.sin(a) * l); g.lineTo(128 + Math.cos(a + 0.05) * l * 0.62, 152 + Math.sin(a + 0.05) * l * 0.62);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
}, []);

/** A toddy palm, the tree of dry Upper Burma. */
const Toddy = ({ at, h, seed, color, t }: { at: P3; h: number; seed: number; color: string; t: number }) => {
  const map = useFan();
  const sway = 0.02 * Math.sin(t * 0.8 + seed);
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.15, 0.24, h, 12]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
      <group position={[0, h, 0]} rotation={[0, 0, sway]}>
        {Array.from({ length: 26 }, (_, i) => {
          const a = i * 2.4 + seed, lift = -0.75 + 2.1 * rnd(i + seed * 30);
          return <group key={i} rotation={[0, a, 0]}><group rotation={[0, 0, -Math.PI / 2 + lift]}><mesh position={[0, 0.95, 0]} rotation={[0, 0.9 * rnd(i + 5), 0]}><planeGeometry args={[1.75, 1.9]} /><meshStandardMaterial map={map} alphaTest={0.4} color={color} roughness={1} side={THREE.DoubleSide} /></mesh></group></group>;
        })}
      </group>
    </group>
  );
};

const Hut = ({ at, turn = 0, s = 1, lit = 0, t = 0, seed = 1, inside = false }: { at: P3; turn?: number; s?: number; lit?: number; t?: number; seed?: number; inside?: boolean }) => {
  const mat = useMat([0.5, 0.5]);
  const side = useMat([1.75, 1]);
  const thatch = useRows([30, 20, 11], [104, 78, 44], 22, 0, [2, 2]);
  const gable = useMemo(() => new THREE.ShapeGeometry(new THREE.Shape([V(-2.3, 0), V(2.3, 0), V(2.3, 2), V(0, 3.75), V(-2.3, 2)])), []);
  const tone = ["#A88A64", "#94785A", "#B59468"][seed % 3];
  const pitch = Math.atan2(1.75, 2.3);
  return (
    <group position={at} rotation={[0, turn, 0]} scale={s}>
      {[-2.15, 0, 2.15].map((x) => [-1.7, 1.7].map((z) => <Log key={`${x}${z}`} a={[x, 0, z]} b={[x, 1.65, z]} r={0.1} color="#5E432F" />))}
      <mesh position={[0, 1.62, 0.3]}><boxGeometry args={[4.9, 0.12, 4.5]} /><Wood color="#6A4C35" /></mesh>
      <group position={[0, 1.68, 0]}>
        {[1.75, -1.75].map((z) => <mesh key={z} position={[0, 0, z]} geometry={gable}><meshStandardMaterial map={mat} color={tone} roughness={0.95} side={THREE.DoubleSide} /></mesh>)}
        {[-2.3, 2.3].map((x) => <mesh key={x} position={[x, 1, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.5, 2]} /><meshStandardMaterial map={side} color={tone} roughness={0.95} side={THREE.DoubleSide} /></mesh>)}
        {[-1, 1].map((d) => <mesh key={d} position={[d * 1.42, 2.82, 0]} rotation={[Math.PI / 2, -d * pitch, 0]}><planeGeometry args={[3.75, 4.9]} /><meshStandardMaterial map={thatch} roughness={1} side={THREE.DoubleSide} /></mesh>)}
        <mesh position={[-0.95, 0.86, 1.78]}><planeGeometry args={[0.95, 1.7]} /><meshBasicMaterial color={lit ? "#E88A34" : "#070403"} fog={!lit} /></mesh>
        <mesh position={[1.1, 1.12, 1.78]}><planeGeometry args={[0.85, 0.66]} /><meshBasicMaterial color={lit ? "#E88A34" : "#070403"} fog={!lit} /></mesh>
        {lit > 0 && (
          <>
            {[0.88, 1.1, 1.32].map((x) => <mesh key={x} position={[x, 1.12, 1.8]}><boxGeometry args={[0.03, 0.66, 0.02]} />{flat("#1A0E08")}</mesh>)}
            <Glow at={[-0.95, 0.95, 2]} size={4.2 * flicker(t)} color="#FF9A3C" opacity={0.55 * lit} />
            <Glow at={[1.1, 1.12, 2]} size={2.8 * flicker(t + 3)} color="#FF9A3C" opacity={0.5 * lit} />
            {inside && (
              <WallShadows at={[0.1, 0.86, 1.83]} size={[3.4, 1.7]} k={0.9} blur={5} draw={(g) => {
                g.beginPath(); g.rect(53, 0, 286, 512); g.rect(685, 60, 256, 214); g.clip();
                const m = 0.5 + 0.5 * Math.sin(t * 0.5);
                shadowOf(g, 520, { x: 150 + 60 * m, s: 2.1, face: 1, b: 1.1 + 1.7 * swing(t, 0.4), a: 0.4 });
                shadowOf(g, 560, { x: 790 - 40 * m, s: 2.2, face: -1, b: 1.0 + 1.6 * swing(t, 1.7, 3.1), a: 0.4 });
              }} />
            )}
            <pointLight position={[-0.7, 0.9, 3]} color="#FF9A45" intensity={16 * lit * flicker(t)} distance={14} decay={1.7} />
          </>
        )}
      </group>
      {[-0.32, 0.32].map((x) => <Log key={x} a={[-0.95 + x, 0, 3.5]} b={[-0.95 + x, 1.68, 2.5]} r={0.045} color="#6E5037" />)}
      {[0.35, 0.7, 1.05, 1.4].map((y) => <Log key={y} a={[-1.3, y, 3.5 - y * 0.6]} b={[-0.6, y, 3.5 - y * 0.6]} r={0.035} color="#6E5037" />)}
      <Shade at={[0, 0.03, 0.2]} size={8.5} k={0.75} />
    </group>
  );
};

const useStars = () => useMemo(() => {
  const n = 420, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const [a, y] = [rnd(i + 1) * Math.PI * 2, 14 + 78 * rnd(i + 900) ** 1.2];
    p.set([Math.cos(a) * 140, y, Math.sin(a) * 140], i * 3);
  }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(p, 3));
}, []);

const Dome = ({ cols, k, order }: { cols: string[]; k: number; order: number }) => {
  const map = useMemo(() => paint(1024, 512, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 512);
    cols.forEach((c, i) => d.addColorStop(i / (cols.length - 1), c));
    g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 34; i++) {
      const [x, y, w, h] = [rnd(i + order * 50) * 1024, 512 * (0.42 + 0.5 * rnd(i + 60)), 90 + 260 * rnd(i + 120), 5 + 12 * rnd(i + 180)];
      for (const wrap of [-1024, 0, 1024]) {
        g.save(); g.translate(x + wrap, y); g.scale(w, h);
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        r.addColorStop(0, i % 3 ? "rgba(6,8,12,0.34)" : "rgba(255,210,170,0.13)"); r.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
      }
    }
  }, [3, 1]), []);
  return k <= 0 ? null : <mesh position={[0, 44, 0]} renderOrder={-9 + order}><cylinderGeometry args={[150, 150, 100, 64, 1, true]} /><meshBasicMaterial map={map} side={THREE.BackSide} fog={false} depthWrite={false} transparent opacity={k} /></mesh>;
};

/** state: day, night (one house awake), arrive (people walk in with a torch). `rise` [a, b] runs the night from 10 pm (0) to dawn (1). */
export const Village = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "day";
  const day = state === "day" || state === "arrive";
  const [a, b] = shot.rise ?? [0, 0.12];
  const p = day ? 0 : mix(a, b, t / dur);
  const dawn = day ? 0 : ramp(p, 0.72, 0.28, (x) => x);
  const night = day ? 0 : 1;
  const stars = useStars();
  const ground = useRows([22, 17, 12], [74, 56, 38], 60, 0, [26, 26]);
  const fence = useMemo(() => { const g = new THREE.CylinderGeometry(0.035, 0.04, 1, 6); g.translate(0, 0.5, 0); return g; }, []);
  const stakes = useField(170, (i) => { const row = i % 2; const x = -26 + (i >> 1) * 0.62; return Math.abs(x + 1.6) < 1.5 ? null : { at: [x, 0, row ? 6.7 : -7.5 + 0.3 * Math.sin(i)], s: [1, 0.95 + 0.4 * rnd(i), 1], tilt: 0.16 }; }, fence, "#5A4330");
  const blade = useMemo(() => { const g = new THREE.ConeGeometry(0.03, 0.5, 3); g.translate(0, 0.25, 0); return g; }, []);
  const grass = useField(900, (i) => { const [x, z] = [(rnd(i) - 0.5) * 44, (rnd(i + 1000) - 0.5) * 34 + 1]; return Math.abs(x + 1.6 + z * 0.05) < 1.9 && z > -2 ? null : { at: [x, 0, z], s: [1, 0.4 + 0.9 * rnd(i + 5), 1], tilt: 0.9 }; }, blade, day ? "#4A3C20" : "#22302A");
  const moonA = mix(2.35, 0.55, Math.min(1, p * 1.15));
  const moon: P3 = [Math.cos(moonA) * 78 - 4, Math.sin(moonA) * 44 - 4, -92];
  const fogc = new THREE.Color(day ? "#3A1D10" : "#0B1C23").lerp(new THREE.Color("#5A3524"), dawn);
  const walk = ramp(t, 0, dur, (x) => x);
  return (
    <>
      <color attach="background" args={["#05090C"]} />
      <fog attach="fog" args={[`#${fogc.getHexString()}`, 16, 74]} />
      <hemisphereLight args={[day ? "#D8A070" : "#6FA2B0", "#1A0F0A", day ? 0.85 : mix(0.55, 0.8, dawn)]} />
      {night > 0 && <directionalLight position={[moon[0], Math.max(8, moon[1]), -20]} color="#9CC8D6" intensity={1.5 * (1 - dawn)} />}
      {(day || dawn > 0) && <directionalLight position={[day ? -22 : 24, 9, -34]} color={day ? "#FFB878" : "#FFA868"} intensity={day ? 2.6 : 2.2 * dawn} />}
      <Dome order={1} k={1} cols={day ? ["#160D12", "#4A2320", "#B05A2C", "#F0A050"] : ["#04090D", "#081A22", "#12323C", "#24525C"]} />
      {!day && <Dome order={2} k={dawn} cols={["#1A2C38", "#4E5560", "#B87850", "#FFC080"]} />}
      {!day && <points geometry={stars} renderOrder={-6}><pointsMaterial size={1.6} sizeAttenuation={false} color="#CFE4EA" transparent opacity={0.75 * (1 - dawn)} fog={false} depthWrite={false} /></points>}
      {!day && dawn < 1 && <><Glow at={moon} size={34} color="#8FC0CC" opacity={0.4 * (1 - dawn)} /><mesh position={moon}><circleGeometry args={[2.5, 40]} /><meshBasicMaterial color="#E4F1F2" fog={false} transparent opacity={1 - dawn} /></mesh></>}
      {(day || dawn > 0) && <Glow at={[day ? -26 : 30, day ? 5 : 2 + 4 * dawn, -90]} size={64} color="#FF9A4A" opacity={(day ? 0.6 : 0.6 * dawn)} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[260, 260]} /><meshStandardMaterial map={ground} roughness={1} /></mesh>
      <mesh position={[-1.6, 0.012, 6]} rotation={[-Math.PI / 2, 0, 0.05]}><planeGeometry args={[2.6, 34]} /><meshStandardMaterial map={ground} color="#C8A67C" roughness={1} transparent opacity={0.8} /></mesh>
      <primitive object={stakes} /><primitive object={grass} />
      {[[-26, 6.7], [0.2, 6.7]].map(([x, z], i) => [0.35, 0.78].map((y) => <Log key={`${i}${y}`} a={[x, y, z]} b={[i ? 27 : -3.2, y, z]} r={0.028} color="#5A4330" />))}
      <Hut at={[1.2, 0, -2.4]} turn={-0.16} s={1.12} lit={day ? 0.55 : 1 - 0.85 * dawn} t={t} seed={1} inside={!day && dawn < 0.3 && shot.people !== false} />
      <Hut at={[-9.5, 0, -5.5]} turn={0.42} seed={2} />
      <Hut at={[12, 0, -7]} turn={-0.6} s={1.05} seed={3} />
      <Hut at={[-17.5, 0, -14]} turn={0.7} seed={4} />
      <Hut at={[4.5, 0, -17]} turn={0.1} seed={5} />
      <Hut at={[21, 0, -17]} turn={-0.3} seed={6} />
      {([[-5.2, -9, 9.5, 2], [7.6, -6.5, 11, 5], [-13.5, -3, 8.5, 7], [17, -11, 12, 9], [-22, -8, 10, 11], [10.4, 2.8, 8, 13], [-3, -22, 11, 15], [26, -6, 9, 17]] as const).map(([x, z, h, s]) => <Toddy key={s} at={[x, 0, z]} h={h} seed={s} t={t} color={day ? "#3A2C18" : dawn > 0.5 ? "#26261C" : "#16241F"} />)}
      {([[-7, -34, 7], [16, -38, 8], [-28, -30, 7.5], [34, -30, 7]] as const).map(([x, z, r]) => <mesh key={x} position={[x, 1.5, z]} scale={[r, r * 0.55, 4]}><sphereGeometry args={[1, 18, 12]} />{flat(day ? "#20130C" : "#081113")}</mesh>)}
      {state === "arrive" && [0, 1, 2, 3].map((i) => {
        const z = mix(15.5, 5.2, walk) + i * 1.25 + (i === 2 ? 0.5 : 0);
        return <Person key={i} at={[-1.55 + (i % 2 ? 0.55 : -0.25) + 0.05 * (z - 5), 0.03 * Math.abs(Math.sin(t * 4.4 + i * 1.7)), z]} turn={Math.PI - 0.05} s={i === 3 ? 0.93 : 1} dress={i === 3 ? { skirt: "#3C100D", top: "#54201A" } : MEN} bun={i === 3 ? "back" : "top"} stick={i === 0 ? 1.2 : 0} up={[0.12 + 0.2 * Math.sin(t * 4.4 + i), i === 0 ? 0.6 : 0.12 - 0.2 * Math.sin(t * 4.4 + i)]} />;
      })}
      <Mist t={t} color={day ? "#FFB070" : dawn > 0.4 ? "#FFC8A0" : "#7FB0BC"} n={14} y={0.6} spread={24} z0={0} z1={-32} size={11} opacity={day ? 0.09 : 0.07 + 0.07 * dawn} />
    </>
  );
};

// ---------------------------------------------------------------- the betel leaf

/** An ordinary leaf on lacquer. At `eventAt` it turns from green to red: the healer's proof. */
export const Betel = ({ shot, t }: SetProps) => {
  const k = shot.eventAt === undefined ? 0 : ramp(t, shot.eventAt, 1.1, INOUT);
  const { geo, veins, back } = useMemo(() => {
    const outline = LEAF.getPoints(40);
    // a fan of small triangles, so the leaf can bend
    const rings = 14, pos: number[] = [], uv: number[] = [], idx: number[] = [], n = outline.length;
    for (let r = 0; r <= rings; r++) for (const p of outline) {
      const q = r / rings, x = p.x * q, y = mix(-0.1, p.y, q);
      pos.push(x, y, 0.2 * Math.abs(x) ** 1.3 + 0.1 * Math.sin(y * 2.4) - 0.1 * Math.max(0, y - 0.4) ** 2 + 0.012 * Math.sin(y * 16 + Math.abs(x) * 9));
      uv.push(x / 1.6 + 0.5, (y + 1) / 2.2);
    }
    for (let r = 0; r < rings; r++) for (let i = 0; i < n - 1; i++) { const a = r * n + i, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const draw = (leaf: string, dark: string, vein: string) => paint(1024, 1024, (g) => {
      const base = g.createRadialGradient(512, 560, 60, 512, 560, 620);
      base.addColorStop(0, leaf); base.addColorStop(1, dark);
      g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
      for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${i % 2 ? "255,255,220" : "0,10,0"},${0.05 * rnd(i)})`; g.beginPath(); g.arc(rnd(i + 1) * 1024, rnd(i + 5000) * 1024, 2 + 12 * rnd(i + 9), 0, 7); g.fill(); }
      const X = (x: number) => (x / 1.6 + 0.5) * 1024, Y = (y: number) => (1 - (y + 1) / 2.2) * 1024;
      g.strokeStyle = vein; g.lineCap = "round";
      const line = (w: number, ...p: number[]) => { g.lineWidth = w; g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])); g.stroke(); };
      line(13, 0, -0.62, 0.012, 0.2, 0, 1.12);
      for (const d of [-1, 1]) {
        line(8, 0, -0.6, d * 0.52, -0.55, d * 0.6, 0.02); line(7, 0, -0.58, d * 0.34, -0.2, d * 0.3, 0.5); line(6, 0, -0.62, d * 0.4, -0.86, d * 0.7, -0.45);
        for (let i = 0; i < 26; i++) { const y = -0.52 + i * 0.058; line(1.8, 0, y, d * 0.17, y + 0.1, d * (0.3 + 0.03 * rnd(i)) * (1 - i / 60), y + 0.13 + 0.03 * rnd(i + 9)); }
        for (let i = 0; i < 24; i++) { const y = -0.62 + i * 0.045; line(1.6, d * 0.3, y, d * 0.44, y + 0.03, d * 0.56, y + 0.1 * rnd(i) - 0.02); }
      }
    });
    return { geo, veins: draw("#6FA23A", "#1F4A18", "rgba(206,226,140,0.62)"), back: draw("#D8381C", "#4A0A06", "rgba(255,190,110,0.66)") };
  }, []);
  const turn = 0.25 * Math.sin(t * 0.5);
  return (
    <>
      <color attach="background" args={["#120605"]} />
      <fog attach="fog" args={["#120605", 5, 13]} />
      <hemisphereLight args={["#D9A070", "#1A0806", 0.55]} />
      <directionalLight position={[-3, 4.5, -2.5]} color="#FFE2B8" intensity={2.4} />
      <directionalLight position={[3, 2, 3]} color="#A6D8CE" intensity={0.7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshLambertMaterial color="#1C0604" /></mesh>
      <group position={[0, 0.03, 0]}>
        <mesh><cylinderGeometry args={[1.5, 1.35, 0.07, 80]} />{flat("#5E130C", 0.32)}</mesh>
        {[1.47, 1.18, 1.12].map((r) => <mesh key={r} position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.012, 8, 100]} />{flat("#D9A03A", 0.35)}</mesh>)}
        <Shade at={[0, 0.05, 0]} size={2.4} k={0.75} />
      </group>
      <group position={[0, 0.4 + 0.02 * Math.sin(t * 1.3), 0]} rotation={[-1.3, 0.12 * Math.sin(t * 0.7), turn]} scale={1.12}>
        <mesh geometry={geo}><meshStandardMaterial map={veins} emissive="#2E5A14" emissiveIntensity={0.22} roughness={0.42} side={THREE.DoubleSide} /></mesh>
        {k > 0 && <mesh geometry={geo} position={[0, 0, 0.004]}><meshStandardMaterial map={back} emissive="#C02408" emissiveIntensity={0.5} roughness={0.4} side={THREE.DoubleSide} transparent opacity={k} /></mesh>}
        <Log a={[0, -0.6, 0]} b={[0.05, -1.05, 0.12]} r={0.026} color={k > 0.5 ? "#A83A1C" : "#7E9A44"} />
      </group>
      {k > 0 && <pointLight position={[0, 1, 0.7]} color="#FF3A14" intensity={7 * k} distance={6} decay={1.6} />}
      <pointLight position={[1.5, 1.5, 1.8]} color="#FFD9A8" intensity={7} distance={8} decay={1.8} />
      <Lamp at={[-2.1, 0.7, -2.4]} t={t} power={7} size={1.7} />
      <Glow at={[2.8, 1.8, -6]} size={5} color={k > 0.5 ? "#E0401C" : "#FF9A3C"} opacity={0.3} />
    </>
  );
};
