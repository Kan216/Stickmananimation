import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { Glow, Mist, STUPA, V, type P3, type SetProps } from "./parts";
import { Shade, Sky } from "./Mingun";

// Downtown Yangon: the road that runs to the Sule Pagoda, with its concrete and colonial fronts,
// crowds, soldiers and trucks. Used for 1974, 1983 and 2007. People are outlines without faces.

export const flat = (color: string, rough = 0.95) => <meshStandardMaterial color={color} roughness={rough} side={THREE.DoubleSide} />;

// ---------------------------------------------------------------- crowds, drawn in one go

export const bit = (g: THREE.BufferGeometry, color: string, at: P3 = [0, 0, 0], rot: P3 = [0, 0, 0], s: P3 = [1, 1, 1]) => {
  const q = g.index ? g.toNonIndexed() : g;
  q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...s)));
  const c = new THREE.Color(color), n = q.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  q.setAttribute("color", new THREE.BufferAttribute(a, 3));
  q.deleteAttribute("uv");
  return q;
};
export const cyl = (r0: number, r1: number, h: number, n = 12) => new THREE.CylinderGeometry(r0, r1, h, n);
export const ball = (r: number, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b);
export const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
/** An arm from the shoulder: `up` 0 hangs, 1.5 points ahead, 2.8 is overhead. */
const arm = (side: number, up: number, bend: number, color: string, skin: string) => {
  const sh = new THREE.Vector3(side * 0.2, 1.36, 0);
  const d = (a: number) => new THREE.Vector3(side * 0.12, -Math.cos(a), Math.sin(a)).normalize();
  const el = sh.clone().addScaledVector(d(up), 0.28), ha = el.clone().addScaledVector(d(up + bend), 0.27);
  const rod = (p: THREE.Vector3, q: THREE.Vector3, r: number, c: string) => {
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
    const m = p.clone().add(q).multiplyScalar(0.5);
    return bit(new THREE.CapsuleGeometry(r, p.distanceTo(q), 4, 10), c, [m.x, m.y, m.z], [e.x, e.y, e.z]);
  };
  return { sleeve: [rod(sh, el, 0.062, color)], bare: [rod(el, ha, 0.04, skin), bit(ball(0.05, 12, 10), skin, [ha.x, ha.y, ha.z])], ha };
};

type Part = { geo: THREE.BufferGeometry; by?: "a" | "b"; leg?: 1 | -1 };
const SKIN = "#3A2216", HAIR = "#0C0807";
const torso = () => new THREE.LatheGeometry([V(0.19, 0.9), V(0.185, 1.0), V(0.2, 1.15), V(0.235, 1.3), V(0.22, 1.4), V(0.1, 1.46), V(0.06, 1.48)], 20);
const skirt = () => new THREE.LatheGeometry([V(0.23, 0.05), V(0.235, 0.3), V(0.235, 0.62), V(0.2, 0.92), V(0.19, 1.0)], 20);
const head = (hair = true) => [
  bit(cyl(0.052, 0.06, 0.14), SKIN, [0, 1.5, 0]), bit(ball(0.115), SKIN, [0, 1.66, 0.012], [0, 0, 0], [0.84, 1.1, 0.95]),
  ...(hair ? [bit(ball(0.12), HAIR, [0, 1.69, -0.016], [0, 0, 0], [0.92, 1.06, 0.98])] : []),
  ...[-0.08, 0.08].map((x) => bit(ball(0.05, 10, 8), SKIN, [x, 0.035, 0.09], [0, 0, 0], [0.8, 0.5, 1.9])),
];
const civilian = (up: [number, number], bend: [number, number]): Part[] => {
  const [l, r] = [arm(-1, up[0], bend[0], "#FFFFFF", SKIN), arm(1, up[1], bend[1], "#FFFFFF", SKIN)];
  return [
    { by: "b", geo: bit(skirt(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1, 1, 0.68]) },
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1, 1, 0.64]), ...l.sleeve, ...r.sleeve]) },
    { geo: mergeGeometries([...head(), ...l.bare, ...r.bare]) },
  ];
};
const monk = (): Part[] => {
  const [l, r] = [arm(-1, 0.5, 1.1, "#FFFFFF", SKIN), arm(1, 0.5, 1.2, SKIN, SKIN)];
  return [
    { by: "a", geo: mergeGeometries([bit(new THREE.LatheGeometry([V(0.24, 0.12), V(0.27, 0.4), V(0.27, 0.8), V(0.25, 1.1), V(0.265, 1.3), V(0.22, 1.42), V(0.09, 1.47)], 22), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1, 1, 0.72]), ...l.sleeve,
      bit(new THREE.TorusGeometry(0.21, 0.05, 10, 30), "#DDDDDD", [0.02, 1.2, 0], [0.2, 1.35, 0.5], [1.15, 1.2, 0.7])]) },
    { geo: mergeGeometries([...head(false), ...l.bare, ...r.bare, ...r.sleeve, bit(ball(0.118), "#1B110C", [0, 1.68, -0.01], [0, 0, 0], [0.9, 1.04, 0.96])]) },
  ];
};
const leg = (side: 1 | -1): THREE.BufferGeometry => mergeGeometries([
  bit(new THREE.CapsuleGeometry(0.085, 0.62, 4, 10), "#FFFFFF", [side * 0.1, -0.38, 0]), bit(cyl(0.07, 0.075, 0.24), "#2A2A28", [side * 0.1, -0.78, 0]), bit(box(0.1, 0.09, 0.27), "#1E1E1C", [side * 0.1, -0.87, 0.05]),
]);
const rifle = (at: P3, rot: P3) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
  const g = mergeGeometries([bit(cyl(0.011, 0.011, 0.5), "#101010", [0, 0, 0.5], [Math.PI / 2, 0, 0]), bit(box(0.045, 0.075, 0.5), "#161412", [0, 0, 0.06]), bit(box(0.04, 0.1, 0.26), "#1C140E", [0, -0.03, -0.3], [0.12, 0, 0]), bit(box(0.03, 0.2, 0.06), "#101010", [0, -0.13, 0.12], [-0.25, 0, 0])]);
  return g.applyMatrix4(m);
};
const soldier = (aim: boolean): Part[] => {
  const [l, r] = aim ? [arm(-1, 1.25, 0.45, "#FFFFFF", SKIN), arm(1, 0.9, 1.1, "#FFFFFF", SKIN)] : [arm(-1, 0.65, 1.1, "#FFFFFF", SKIN), arm(1, 0.3, 1.2, "#FFFFFF", SKIN)];
  return [
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1.06, 1, 0.78]), ...l.sleeve, ...r.sleeve, bit(box(0.38, 0.2, 0.28), "#B8B8A8", [0, 1.12, 0.01])]) },
    { by: "a", leg: -1, geo: leg(-1) }, { by: "a", leg: 1, geo: leg(1) },
    { geo: mergeGeometries([...head().slice(0, 2), ...l.bare, ...r.bare, bit(new THREE.SphereGeometry(0.155, 20, 10, 0, 7, 0, 1.75), "#1C221A", [0, 1.7, -0.005], [-0.06, 0, 0], [0.95, 0.95, 1.08]),
      aim ? rifle([0.1, 1.36, 0.32], [0, -0.06, 0]) : rifle([0.02, 1.12, 0.24], [-0.5, -0.9, 0.2])]) },
  ];
};
/** A man in shorts and sandals, both hands up with a camera. */
const filming = (): Part[] => {
  const [l, r] = [arm(-1, 1.3, 0.5, "#FFFFFF", SKIN), arm(1, 1.3, 0.5, "#FFFFFF", SKIN)];
  const shin = (side: 1 | -1) => mergeGeometries([bit(new THREE.CapsuleGeometry(0.095, 0.26, 4, 12), "#FFFFFF", [side * 0.1, -0.2, 0]), bit(cyl(0.055, 0.045, 0.44), "#5A3A28", [side * 0.1, -0.6, 0]), bit(box(0.09, 0.05, 0.25), "#3A2A20", [side * 0.1, -0.88, 0.05])]);
  return [
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1, 1, 0.68]), ...l.sleeve, ...r.sleeve]) },
    { by: "b", leg: -1, geo: shin(-1) }, { by: "b", leg: 1, geo: shin(1) },
    { geo: mergeGeometries([...head().slice(0, 3), ...l.bare, ...r.bare]) },
  ];
};
/** A man in a shirt or jacket and long trousers; `up` raises his hands to his mouth. */
const suited = (up: boolean, carry = false): Part[] => {
  const [l, r] = carry ? [arm(-1, 1.3, 0.5, "#FFFFFF", SKIN), arm(1, 1.3, 0.5, "#FFFFFF", SKIN)] : up ? [arm(-1, 1.3, 0.9, "#FFFFFF", SKIN), arm(1, 1.3, 0.9, "#FFFFFF", SKIN)] : [arm(-1, 0.1, 0.15, "#FFFFFF", SKIN), arm(1, 0.1, 0.2, "#FFFFFF", SKIN)];
  return [
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1, 1, 0.68]), ...l.sleeve, ...r.sleeve]) },
    { by: "b", leg: -1, geo: leg(-1) }, { by: "b", leg: 1, geo: leg(1) },
    { geo: mergeGeometries([...head().slice(0, 3), ...l.bare, ...r.bare]) },
  ];
};
/** Hill people of about 1888: a turban, a shoulder bag, a wrapped skirt. `basket` is carried on the back from a strap over the head. */
const hill = (up: [number, number], bend: [number, number], basket: boolean, stick = 0): Part[] => {
  const [l, r] = [arm(-1, up[0], bend[0], "#FFFFFF", SKIN), arm(1, up[1], bend[1], "#FFFFFF", SKIN)];
  const w = new THREE.Vector3(...[r.ha.x, r.ha.y, r.ha.z] as P3);
  return [
    { by: "b", geo: bit(skirt(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1.06, 0.94, 0.76]) },
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1.1, 1, 0.74]), ...l.sleeve, ...r.sleeve]) },
    { geo: mergeGeometries([...head(), ...l.bare, ...r.bare,
      bit(new THREE.TorusGeometry(0.115, 0.05, 10, 24), "#2A2030", [0, 1.755, -0.01], [Math.PI / 2 - 0.1, 0, 0], [1, 1.04, 0.95]), bit(ball(0.11), "#1E1824", [0, 1.79, -0.015], [0, 0, 0], [1, 0.55, 1]),
      bit(box(0.2, 0.22, 0.06), "#6A2A1C", [-0.25, 0.86, 0.02], [0, 0.3, 0]), bit(new THREE.TorusGeometry(0.3, 0.014, 6, 30), "#6A2A1C", [0, 1.14, 0], [0, 0.1, 0.72], [0.72, 1.28, 0.7]),
      ...(basket ? [bit(cyl(0.25, 0.15, 0.56, 16), "#8A6A3C", [0, 1.08, -0.34], [0.1, 0, 0]), ...[0.02, 0.2, 0.34].map((y) => bit(new THREE.TorusGeometry(0.19 + y * 0.17, 0.014, 6, 22), "#4E3A1E", [0, 0.92 + y, -0.34 - 0.05 * y], [Math.PI / 2 + 0.1, 0, 0])),
        ...Array.from({ length: 11 }, (_, i) => bit(ball(0.062, 10, 8), "#A08050", [0.15 * Math.cos(i * 2.4) * Math.sqrt(i / 11), 1.36 + 0.03 * (i % 3), -0.36 + 0.15 * Math.sin(i * 2.4) * Math.sqrt(i / 11)], [i, i, 0], [1.25, 0.9, 1]))] : []),
      ...(stick ? [bit(cyl(0.018, 0.028, stick, 8), "#6A4C2C", [w.x, w.y + stick * 0.3, w.z - stick * 0.16], [-0.55, 0, 0])] : []),
    ]) },
  ];
};
/** A British private of 1888: khaki drill, a cork helmet, a Martini-Henry. */
const longRifle = (at: P3, rot: P3) => {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
  return mergeGeometries([bit(cyl(0.012, 0.014, 0.86), "#15181A", [0, 0.012, 0.42], [Math.PI / 2, 0, 0]), bit(box(0.042, 0.05, 0.62), "#3A2214", [0, -0.012, 0.28]), bit(box(0.05, 0.085, 0.16), "#1A1C1E", [0, -0.005, -0.06]), bit(box(0.042, 0.105, 0.34), "#3A2214", [0, -0.05, -0.29], [0.2, 0, 0]), bit(new THREE.TorusGeometry(0.034, 0.008, 6, 16), "#15181A", [0, -0.07, -0.07], [0, Math.PI / 2, 0])]).applyMatrix4(m);
};
const tommy = (way: "sling" | "aim" | "reach" | "none"): Part[] => {
  const PALE = "#5A3A2A";
  const [l, r] = way === "aim" ? [arm(-1, 1.25, 0.45, "#FFFFFF", PALE), arm(1, 0.9, 1.1, "#FFFFFF", PALE)] : way === "reach" ? [arm(-1, 0.2, 0.5, "#FFFFFF", PALE), arm(1, 1.25, 0.25, "#FFFFFF", PALE)] : [arm(-1, 0.15, 0.3, "#FFFFFF", PALE), arm(1, way === "none" ? 0.15 : 0.5, way === "none" ? 0.3 : 1.7, "#FFFFFF", PALE)];
  return [
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1.06, 1, 0.78]), ...l.sleeve, ...r.sleeve, bit(cyl(0.215, 0.215, 0.06, 20), "#6A5A44", [0, 1.0, 0], [0, 0, 0], [1, 1, 0.78]), bit(new THREE.LatheGeometry([V(0.2, 1.0), V(0.25, 0.86), V(0.255, 0.78)], 20), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1, 1, 0.78])]) },
    { by: "a", leg: -1, geo: leg(-1) }, { by: "a", leg: 1, geo: leg(1) },
    { geo: mergeGeometries([...head().slice(0, 2), ...l.bare, ...r.bare,
      bit(new THREE.LatheGeometry([V(0.215, 1.69), V(0.2, 1.715), V(0.135, 1.735), V(0.132, 1.8), V(0.1, 1.875), V(0.03, 1.91), V(0, 1.915)], 26), "#B8A888", [0, 0, -0.02], [0, 0, 0], [0.92, 1, 1.16]), bit(ball(0.02, 8, 6), "#B8A888", [0, 1.92, -0.02]),
      ...(way === "aim" ? [longRifle([0.1, 1.38, 0.3], [0, -0.06, 0])] : way === "sling" ? [longRifle([0.17, 1.38, -0.02], [-1.25, 0, 0])] : way === "reach" ? [longRifle([-0.24, 0.95, 0.2], [0.5, 0, 0])] : [])]) },
  ];
};
/** A Burma policeman of the 1920s: khaki shirt, shorts, puttees, a round cap. */
const constable = (): Part[] => {
  const [l, r] = [arm(-1, 0.15, 0.3, "#FFFFFF", SKIN), arm(1, 0.15, 0.3, "#FFFFFF", SKIN)];
  const shin = (side: 1 | -1) => mergeGeometries([bit(cyl(0.11, 0.135, 0.42), "#FFFFFF", [side * 0.1, -0.16, 0]), bit(cyl(0.062, 0.05, 0.42), "#6A5A3C", [side * 0.1, -0.62, 0]), bit(box(0.1, 0.09, 0.26), "#16120E", [side * 0.1, -0.87, 0.05])]);
  return [
    { by: "a", geo: mergeGeometries([bit(torso(), "#FFFFFF", [0, 0, 0], [0, 0, 0], [1.02, 1, 0.72]), ...l.sleeve, ...r.sleeve, bit(cyl(0.205, 0.205, 0.06, 20), "#2A1A10", [0, 1.0, 0], [0, 0, 0], [1, 1, 0.76])]) },
    { by: "a", leg: -1, geo: shin(-1) }, { by: "a", leg: 1, geo: shin(1) },
    { geo: mergeGeometries([...head().slice(0, 3), ...l.bare, ...r.bare, bit(cyl(0.135, 0.118, 0.1, 22), "#1E1A16", [0, 1.79, -0.015]), bit(box(0.16, 0.012, 0.1), "#0C0A08", [0, 1.745, 0.13], [0.25, 0, 0])]) },
  ];
};
const KINDS = {
  hill: () => hill([0.35, 0.3], [0.5, 0.5], false), hillload: () => hill([1.1, 1.1], [1.5, 1.5], true), hillstick: () => hill([2.2, 2.5], [0.5, 0.4], false, 1.5), hillback: () => hill([0.9, 1.1], [1.2, 0.3], false),
  tommy: () => tommy("sling"), tommyaim: () => tommy("aim"), tommyreach: () => tommy("reach"), tommybare: () => tommy("none"), constable,
  suit: () => suited(false), band: () => suited(true), carry: () => suited(false, true),
  film: filming,
  walk: () => civilian([0.35, 0.3], [0.4, 0.5]), shout: () => civilian([0.3, 2.5], [0.5, 0.35]), run: () => civilian([0.9, 0.5], [1.3, 1.4]), stand: () => civilian([0.1, 0.1], [0.15, 0.2]),
  both: () => civilian([1.3, 1.3], [0.5, 0.5]), monk, soldier: () => soldier(false), aim: () => soldier(true),
};
/** `bow` bends the upper body at the hips and leaves a longyi standing. */
export type Pose = { at: P3; turn: number; lean?: number; step?: number; s?: number; bow?: number } | null;
/** Many people of one kind. `a` and `b` colour the top and the skirt (or the robe, or the uniform). */
export const Crowd = ({ kind, n, pose, a, b, shade }: { kind: keyof typeof KINDS; n: number; pose: (i: number) => Pose; a: (i: number) => string; b?: (i: number) => string; shade?: boolean }) => {
  const meshes = useMemo(() => KINDS[kind]().map((p) => {
    const m = new THREE.InstancedMesh(p.geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), n);
    if (p.by) for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color((p.by === "a" ? a : b ?? a)(i)));
    m.frustumCulled = false;
    return { m, leg: p.leg, skirt: p.by === "b" && !p.leg };
  }), []);
  const o = new THREE.Object3D(), q = new THREE.Object3D();
  o.add(q);
  const hips = meshes.some((m) => m.leg); // someone in trousers bends at the hips, a longyi leans from the ground
  for (let i = 0; i < n; i++) {
    const p = pose(i);
    for (const { m, leg: l, skirt: still } of meshes) {
      o.position.set(...(p?.at ?? [0, -60, 0]));
      o.rotation.set(0, p?.turn ?? 0, 0);
      o.scale.setScalar(p ? p.s ?? 1 : 0.001);
      const lean = p?.lean ?? 0;
      q.position.set(0, l ? 0.92 : hips ? 0.92 * (1 - Math.cos(lean)) : 0, !l && hips ? -0.92 * Math.sin(lean) : 0);
      q.rotation.set(l ? 0.15 * lean + l * 0.5 * (p?.step ?? 0) : lean, 0, l ? 0 : 0.03 * (p?.step ?? 0));
      if (p?.bow && !l && !still) { const b = lean + p.bow; q.position.set(0, 0.92 * (Math.cos(lean) - Math.cos(b)), 0.92 * (Math.sin(lean) - Math.sin(b))); q.rotation.x = b; }
      o.updateMatrixWorld(true);
      m.setMatrixAt(i, q.matrixWorld);
    }
  }
  for (const { m } of meshes) m.instanceMatrix.needsUpdate = true;
  return <>{meshes.map(({ m }, i) => <primitive key={i} object={m} />)}{shade && Array.from({ length: n }, (_, i) => { const p = pose(i); return p && <Shade key={`s${i}`} at={[p.at[0], Math.max(0, p.at[1]) + 0.03, p.at[2]]} size={1.5} k={0.75} />; })}</>;
};
const pick = (list: string[], seed: number) => (i: number) => list[Math.floor(rnd(i * 3 + seed) * list.length)];
export const SHIRTS = pick(["#B9AE9A", "#8C8474", "#6C7A80", "#9A7A5C", "#C8C0AE", "#5E5246", "#7E5A4A"], 5);
export const LONGYIS = pick(["#3A2A22", "#4A1E18", "#26323A", "#3A3A26", "#52361E", "#2C2030"], 9);
export const ROBES = pick(["#5E3222", "#6A3A24", "#54291C", "#744426"], 3);
export const GREENS = pick(["#3A4430", "#343E2C", "#40492F"], 2);

// ---------------------------------------------------------------- vehicles

const Wheel = ({ at, r = 0.5, w = 0.3, spin = 0 }: { at: P3; r?: number; w?: number; spin?: number }) => (
  <group position={at} rotation={[spin, 0, 0]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, w, 26]} />{flat("#121110")}</mesh><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r * 0.5, r * 0.5, w + 0.03, 12]} />{flat("#4A4A42", 0.6)}</mesh></group>
);
/** An army truck with a canvas back. Nose towards +z. `lights`: how bright the headlamps are. */
export const Truck = ({ at, turn = 0, roll = 0, lights = 1, men = 0, color = "#39422E" }: { at: P3; turn?: number; roll?: number; lights?: number; men?: number; color?: string }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh position={[0, 1.0, 2.55]}><boxGeometry args={[1.7, 0.95, 1.5]} />{flat(color, 0.6)}</mesh>
    <mesh position={[0, 1.55, 1.25]}><boxGeometry args={[2.2, 2.0, 1.5]} />{flat(color, 0.6)}</mesh>
    <mesh position={[0, 2.05, 2.02]} rotation={[-0.06, 0, 0]}><planeGeometry args={[1.86, 0.72]} /><meshStandardMaterial color="#0B1214" roughness={0.12} metalness={0.5} /></mesh>
    <mesh position={[0, 2.05, 2.03]}><boxGeometry args={[0.07, 0.74, 0.03]} />{flat(color, 0.6)}</mesh>
    {[-1, 1].map((d) => <mesh key={d} position={[d * 1.11, 2.0, 1.3]} rotation={[0, d * Math.PI / 2, 0]}><planeGeometry args={[0.9, 0.7]} /><meshStandardMaterial color="#0B1214" roughness={0.15} metalness={0.5} /></mesh>)}
    {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[(i - 3) * 0.15, 1.05, 3.32]}><boxGeometry args={[0.05, 0.62, 0.04]} />{flat("#15170F")}</mesh>)}
    <mesh position={[0, 0.58, 3.42]}><boxGeometry args={[2.25, 0.24, 0.16]} />{flat("#20241A", 0.6)}</mesh>
    {[-1, 1].map((d) => (
      <group key={d} position={[d * 0.72, 1.12, 3.33]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.15, 0.15, 0.06, 22]} /><meshBasicMaterial color={new THREE.Color("#2A2620").lerp(new THREE.Color("#FFE9BE"), lights)} fog={false} /></mesh>
        {lights > 0.03 && <Glow at={[0, 0, 0.15]} size={3.1} color="#FFD79A" opacity={0.75 * lights} />}
      </group>
    ))}
    <mesh position={[0, 1.02, -1.6]}><boxGeometry args={[2.35, 0.2, 4.3]} />{flat("#262C1E")}</mesh>
    <mesh position={[0, 1.45, -1.6]}><boxGeometry args={[2.4, 0.75, 4.3]} />{flat(color)}</mesh>
    {men === 0 ? <mesh position={[0, 1.8, -1.6]} rotation={[Math.PI / 2, 0, 0]} scale={[1.2, 1, 1.28]}><cylinderGeometry args={[1, 1, 4.28, 28, 1, false, Math.PI / 2, Math.PI]} />{flat("#4A4E38")}</mesh>
      : Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, 1.8, -3.6 + i]} scale={[1.2, 1.28, 1]}><torusGeometry args={[1, 0.03, 8, 24, Math.PI]} />{flat("#20241A")}</mesh>)}
    {men > 0 && <Crowd kind="soldier" n={men} a={GREENS} pose={(i) => ({ at: [(i % 2 ? 0.6 : -0.6) + 0.1 * rnd(i), 1.0, 0.1 - Math.floor(i / 2) * 0.66], turn: 0.3 * (rnd(i + 4) - 0.5) })} />}
    {[[-0.98, 2.5], [0.98, 2.5], [-1, -1.6], [1, -1.6], [-1, -2.8], [1, -2.8]].map(([x, z], i) => <Wheel key={i} at={[x, 0.5, z]} spin={roll / 0.5} />)}
    <Shade at={[0, 0.03, -0.3]} size={8} k={0.85} />
  </group>
);

// ---------------------------------------------------------------- the road to the pagoda

/** A street front: storeys of shuttered windows, balconies and stains. */
const useFront = (seed: number, cold: boolean) => useMemo(() => {
  const [W, H] = [1024, 1024];
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const walls = cold ? ["#5E6C6C", "#54605C", "#66706A", "#4E5E62"] : ["#9A7A54", "#8A6442", "#A68A62", "#7E5C42"];
  g.fillStyle = walls[seed % 4]; g.fillRect(0, 0, W, H);
  const floors = 5, cols = 5 + (seed % 3);
  for (let f = 0; f < floors; f++) {
    const y = f * (H / floors), h = H / floors;
    g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, y + h - 16, W, 10);
    g.fillStyle = "rgba(255,240,210,0.16)"; g.fillRect(0, y + h - 22, W, 6);
    for (let i = 0; i < cols; i++) {
      const w = W / cols, x = i * w, k = seed * 50 + f * 9 + i;
      if (f === floors - 1) { // shops
        g.fillStyle = rnd(k) < 0.4 ? "#1A1310" : "#3A3630"; g.fillRect(x + 14, y + 40, w - 28, h - 56);
        g.fillStyle = "rgba(255,255,255,0.05)"; for (let r = 0; r < 12; r++) g.fillRect(x + 14, y + 44 + r * 11, w - 28, 3);
        g.fillStyle = ["#6E2A1C", "#2C4A4A", "#8A6A2A", "#4A3A52"][Math.floor(rnd(k + 3) * 4)]; g.fillRect(x + 10, y + 12, w - 20, 24);
        continue;
      }
      const lit = rnd(k + 7) < 0.13;
      g.fillStyle = lit ? "#FFB65A" : "#14100E"; g.fillRect(x + w * 0.24, y + 34, w * 0.52, h * 0.58);
      g.fillStyle = cold ? "#2E4444" : "#4A3A26";
      g.fillRect(x + w * 0.12, y + 34, w * 0.13, h * 0.58); g.fillRect(x + w * 0.75, y + 34, w * 0.13, h * 0.58);
      g.fillRect(x + w * 0.485, y + 34, w * 0.03, h * 0.58);
      g.fillStyle = "rgba(0,0,0,0.3)"; for (let r = 0; r < 13; r++) { g.fillRect(x + w * 0.12, y + 38 + r * 9, w * 0.13, 3); g.fillRect(x + w * 0.75, y + 38 + r * 9, w * 0.13, 3); }
      if (rnd(k + 11) < 0.6) { g.fillStyle = "rgba(20,14,10,0.75)"; for (let b = 0; b < 15; b++) g.fillRect(x + w * 0.08 + b * w * 0.058, y + h * 0.6, 4, h * 0.3); g.fillRect(x + w * 0.06, y + h * 0.58, w * 0.88, 7); }
    }
  }
  for (let i = 0; i < 46; i++) { const q = g.createLinearGradient(0, 0, 0, H); const a = 0.05 + 0.16 * rnd(i + seed); q.addColorStop(0, `rgba(10,8,6,${a})`); q.addColorStop(1, "rgba(10,8,6,0)"); g.fillStyle = q; g.fillRect(rnd(i * 3 + seed) * W, rnd(i) * 300, 6 + 50 * rnd(i + 90), 300 + 500 * rnd(i + 30)); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}, []);

const useAsphalt = () => useMemo(() => {
  const N = 512, d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { const v = 120 + 110 * rnd(i) * rnd(i + 7) + 20 * Math.sin((i % N) / 41) * Math.sin(Math.floor(i / N) / 57); d.set([v, v, v, 255], i * 4); }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 26); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}, []);

/** The Sule Pagoda: eight sides from the ground to the spire, all gilded. */
export const Sule = ({ at, s, glow = 1, cold = false }: { at: P3; s: number; glow?: number; cold?: boolean }) => (
  <group position={at} scale={s} rotation={[0, Math.PI / 8, 0]}>
    <mesh><latheGeometry args={[STUPA, 8]} /><meshStandardMaterial color={cold ? "#A8924A" : "#E0A02C"} emissive={cold ? "#4A4420" : "#7A4408"} emissiveIntensity={0.55 * glow} metalness={0.45} roughness={0.45} fog={false} flatShading side={THREE.DoubleSide} /></mesh>
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 2.35, 0.5, Math.sin(a) * 2.35]}><coneGeometry args={[0.16, 1, 8]} />{flat(cold ? "#7A7A56" : "#C08828", 0.5)}</mesh>; })}
    <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[3.0, 3.0, 0.5, 8]} />{flat(cold ? "#4E5A54" : "#8A5A34")}</mesh>
  </group>
);

/** The road, its fronts on both sides and the pagoda at the end. */
export const Road = ({ cold, far = 78, glow = 1 }: { cold: boolean; far?: number; glow?: number }) => {
  const fronts = [useFront(0, cold), useFront(1, cold), useFront(2, cold), useFront(3, cold)];
  const grit = useAsphalt();
  return (
    <>
      <color attach="background" args={[cold ? "#071014" : "#120A07"]} />
      <fog attach="fog" args={[cold ? "#1B353C" : "#4A2A1A", 14, far]} />
      <Sky cold={cold} />
      <hemisphereLight args={[cold ? "#9CCAD2" : "#E8B184", "#1A110C", 0.85]} />
      <directionalLight position={[-6, 16, -34]} color={cold ? "#B8DDE2" : "#FFC07A"} intensity={1.3} />
      <directionalLight position={[8, 10, 16]} color={cold ? "#8FB8C0" : "#D9966A"} intensity={cold ? 0.22 : 0.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[60, 130]} /><meshStandardMaterial map={grit} bumpMap={grit} bumpScale={0.6} color={cold ? "#39464A" : "#4E3E34"} roughness={0.8} metalness={0} /></mesh>
      {Array.from({ length: 22 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 18 - i * 4]}><planeGeometry args={[0.16, 2.2]} />{flat("#B8AE98")}</mesh>)}
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * 9.6, 0.1, -25]}><boxGeometry args={[3.4, 0.2, 100]} />{flat(cold ? "#4A5452" : "#6A5442")}</mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const h = 13 + 9 * rnd(i * 2 + (d > 0 ? 9 : 0)), z = 14 - i * 11;
            return (
              <group key={i} position={[d * 15.2, h / 2 + 0.2, z]}>
                <mesh><boxGeometry args={[8, h, 10.6]} />{flat(cold ? "#3A4644" : "#5A4230")}</mesh>
                <mesh position={[-d * 4.02, 0, 0]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[10.6, h]} /><meshStandardMaterial map={fronts[(i + (d > 0 ? 2 : 0)) % 4]} roughness={0.95} emissiveMap={fronts[(i + (d > 0 ? 2 : 0)) % 4]} emissive="#5A4A3A" emissiveIntensity={0.28} /></mesh>
                <mesh position={[-d * 4.3, h / 2, 0]}><boxGeometry args={[0.9, 0.35, 10.8]} />{flat(cold ? "#4A5654" : "#7A5C42")}</mesh>
                <mesh position={[-d * 4.8, -h / 2 + 3.3, 0]} rotation={[0, 0, d * 0.18]}><boxGeometry args={[1.8, 0.06, 9.6]} />{flat(["#4A2A20", "#2C4442", "#5E4A2A"][i % 3])}</mesh>
              </group>
            );
          })}
          {Array.from({ length: 6 }, (_, i) => <group key={i} position={[d * 8.2, 0, 9 - i * 13]}><mesh position={[0, 3.6, 0]}><cylinderGeometry args={[0.06, 0.09, 7.2, 10]} />{flat("#2A2622")}</mesh><mesh position={[-d * 0.7, 7.1, 0]} rotation={[0, 0, d * 1.45]}><cylinderGeometry args={[0.04, 0.04, 1.5, 8]} />{flat("#2A2622")}</mesh></group>)}
          {[0, 1, 2].map((j) => <mesh key={j} position={[d * (7.9 + 0.2 * j), 6.6 - 0.25 * j, -24]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 80, 5]} />{flat("#15110E")}</mesh>)}
        </group>
      ))}
      <Sule at={[0, 0, -66]} s={5.4} cold={cold} glow={glow} />
      <Glow at={[0, 12, -84]} size={80} color={cold ? "#7FB6BE" : "#FFAA4A"} opacity={0.5} />
    </>
  );
};

/** Smoke or tear gas that grows from a point after `s` seconds. */
export const Smoke = ({ at, s, n = 16, reach = 5, color = "#C9BBA8", opacity = 0.26, size = 5 }: { at: P3; s: number; n?: number; reach?: number; color?: string; opacity?: number; size?: number }) => s <= 0 ? null : (
  <>{Array.from({ length: n }, (_, i) => { const a = rnd(i) * 6.28, d = reach * rnd(i + 20) * (1 - Math.exp(-0.7 * s)), z = size * (0.4 + rnd(i + 40)) * (1 - Math.exp(-0.9 * s)); return <Glow key={i} at={[at[0] + Math.cos(a) * d + 0.15 * s, at[1] + z * 0.3 + 0.24 * s * rnd(i + 60), at[2] + Math.sin(a) * d]} size={z} color={color} opacity={opacity * Math.min(1, s * 3) * Math.exp(-0.06 * s)} />; })}</>
);

/** state: crowd (monks and people walk to the pagoda), line (soldiers come on, trucks behind them), trucks (they drive up), run (people run past us from the soldiers; shots at `eventAt`),
 *  range (a soldier behind a man with a camera: how far? `rise` [a, b] moves the soldier from far to one metre), empty. */
export const Street = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "crowd";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const walk = (i: number, v: number) => Math.sin(t * v * 5.2 + i * 2.1);
  const flash = t > T ? [0, 0.34, 0.5].reduce((q, d) => q + (t > T + d ? Math.exp(-22 * (t - T - d)) : 0), 0) : 0;
  const [r0, r1] = shot.rise ?? [1, 1];
  const near = mix(r0, r1, ramp(t, 0.5, dur - 1.4, INOUT));
  return (
    <>
      <Road cold={cold} />
      {state === "crowd" && (
        <>
          <Crowd kind="monk" n={70} a={ROBES} pose={(i) => ({ at: [(i % 7 - 3) * 0.92 + 0.35 * (rnd(i) - 0.5), 0.02 * Math.abs(walk(i, 1)), 4 - Math.floor(i / 7) * 1.5 - 0.62 * t + 0.5 * rnd(i + 9)], turn: Math.PI + 0.2 * (rnd(i + 3) - 0.5), lean: 0.03, step: walk(i, 1), s: 0.95 + 0.09 * rnd(i + 7) })} />
          {(["walk", "shout"] as const).map((k, j) => <Crowd key={k} kind={k} n={80} a={SHIRTS} b={LONGYIS} pose={(i) => { const d = i % 2 ? 1 : -1; return { at: [d * (3.9 + 2.6 * rnd(i + j * 90)), 0.03 * Math.abs(walk(i, 1)), 5 - i * 0.42 - 0.62 * t - j * 0.5], turn: Math.PI + 0.3 * (rnd(i + 5) - 0.5), lean: 0.03, step: walk(i + 50 * j, 1), s: 0.93 + 0.12 * rnd(i + 17) }; }} />)}
        </>
      )}
      {(state === "line" || state === "run" || state === "trucks") && (
        <>
          {state !== "trucks" && <Crowd kind={state === "run" ? "aim" : "soldier"} n={34} a={GREENS} pose={(i) => { const row = Math.floor(i / 17), v = state === "line" ? 0.55 : 0.2; return { at: [(i % 17 - 8) * 0.86, 0, -15 - row * 1.6 + v * t], turn: 0.05 * (rnd(i) - 0.5), lean: state === "run" ? 0.05 : 0.02, step: Math.sin(t * v * 7 + (i % 2) * 0.3), s: 0.98 + 0.05 * rnd(i) }; }} />}
          {[-3.6, 0.4, 4.2].map((x, i) => { const z = state === "trucks" ? -36 - i * 5 + 15 * (1 - Math.exp(-0.5 * t)) + 1.2 * t : -23 - i * 4; return <Truck key={i} at={[x, 0, z]} turn={0.08 * (i - 1)} roll={z} men={state === "trucks" && i < 2 ? 10 : 0} />; })}
          <Mist t={t} color={cold ? "#A9C8CC" : "#E0A870"} n={9} y={1} spread={7} z0={-12} z1={-26} size={9} opacity={0.12} />
        </>
      )}
      {state === "run" && (
        <>
          <Crowd kind="run" n={64} a={SHIRTS} b={LONGYIS} pose={(i) => { const v = 2.6 + 1.5 * rnd(i + 3); const z = -11.5 + 17 * rnd(i) + v * t - 3; const x0 = (rnd(i + 30) - 0.5) * 13, x = x0 + Math.sign(x0 - 1) * 0.42 * Math.max(0, z - 1.5); /* they pass the lens on both sides */ return z > 9 ? null : { at: [x, 0.09 * Math.abs(walk(i, 2.1)), z], turn: 0.5 * (rnd(i + 60) - 0.5), lean: 0.2, step: 1.5 * walk(i, 2.1), s: 0.92 + 0.13 * rnd(i + 8) }; }} />
          {[[-2.6, -14.2], [1.8, -14.2], [4.4, -14.3]].map(([x, z], i) => flash > 0.02 && <Glow key={i} at={[x + 0.1, 1.4, z + 1]} size={2.6 * flash} color="#FFD27A" opacity={Math.min(1, flash)} />)}
          <pointLight position={[0, 2, -12]} color="#FFC37A" intensity={160 * flash} distance={26} decay={1.6} />
          <Smoke at={[-3, 0.2, -8]} s={t + 0.6} n={18} reach={6} color={cold ? "#B8CCCE" : "#D8B890"} opacity={0.2} />
        </>
      )}
      {state === "range" && (() => {
        const z = mix(-21, -1.75, near);
        return (
          <>
            <pointLight position={[-3.4, 3.6, -4]} color={cold ? "#BFE6EE" : "#FFC88A"} intensity={90} distance={16} decay={1.6} /><pointLight position={[3.5, 3, 4]} color={cold ? "#9CC8D0" : "#FFC88A"} intensity={26} distance={12} decay={1.6} />
            <Crowd kind="film" n={1} a={() => "#A39A88"} b={() => "#B8A888"} pose={() => ({ at: [0, 0, 0], turn: 0, lean: 0.03, step: 0.3 })} />
            <group position={[0, 1.36, 0.52]}><mesh><boxGeometry args={[0.1, 0.12, 0.22]} />{flat("#1A1A1C", 0.4)}</mesh><Glow at={[0, 0.05, 0]} size={0.32} color="#FF3A1C" opacity={0.7} /></group>
            <Crowd kind="aim" n={1} a={GREENS} pose={() => ({ at: [0.05, 0, z], turn: 0, lean: 0.03 })} />
            <mesh position={[0, 0.05, (z - 0.1) / 2]}><boxGeometry args={[0.07, 0.03, Math.abs(z) - 0.1]} /><meshBasicMaterial color="#D63A1C" fog={false} /></mesh>
            {[z + 0.1, -0.1].map((q, i) => <mesh key={i} position={[0, 0.05, q]}><boxGeometry args={[0.7, 0.03, 0.05]} /><meshBasicMaterial color="#D63A1C" fog={false} /></mesh>)}
          </>
        );
      })()}
      <Mist t={t} color={cold ? "#9CC4CA" : "#E8A868"} n={10} y={1.2} spread={9} z0={-16} z1={-52} size={16} opacity={0.1} />
    </>
  );
};
