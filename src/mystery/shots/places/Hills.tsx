import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { flicker, Glow, Lamp, Mist, type P3, type SetProps } from "./parts";
import { Evening, Log, Shade, useField, useRows, Wood } from "./Mingun";
import { Hut } from "./Village";
import { ball, bit, box, Crowd, cyl, flat } from "./Yangon";

// The Ruby Mines hills in 1888: a mule track in the mist, the hill station of Bernardmyo, a deserted
// village, a ravine, and the soldiers' cemetery as it is now. Nobody is ever shown hurt: a shot is a
// flash and birds going up, and what was hidden is only leaves.

const at = (list: string[]) => (i: number) => list[i % list.length];
const KHAKI = at(["#8A7A5C", "#7E7052", "#948464"]);
const HILL_TOP = at(["#2C3A4C", "#3A2A3C", "#2E3E3A"]);
const HILL_SKIRT = at(["#3A2430", "#22303E", "#40302A"]);
const face = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

/** Many copies of one shape that carries its own colours. */
export const useMany = (n: number, geo: () => THREE.BufferGeometry, place: (i: number) => { at: P3; s?: number | P3; turn?: number; tilt?: number } | null) =>
  useMemo(() => {
    const m = new THREE.InstancedMesh(geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const p = place(i);
      o.position.set(...(p?.at ?? [0, -80, 0]));
      const s = p?.s ?? 1;
      o.scale.set(...(typeof s === "number" ? [s, s, s] as P3 : s));
      o.rotation.set((rnd(i + 70) - 0.5) * (p?.tilt ?? 0), p?.turn ?? rnd(i + 30) * 6.28, (rnd(i + 50) - 0.5) * (p?.tilt ?? 0));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    return m;
  }, []);

/** Mountain after mountain, each paler than the one before. */
export const Ridges = ({ cold, n = 5, z0 = -46, step = 13, y = -4, h = 11, gap = 0 }: { cold: boolean; n?: number; z0?: number; step?: number; y?: number; h?: number; gap?: number }) => {
  const shapes = useMemo(() => Array.from({ length: n }, (_, k) => {
    const s = new THREE.Shape();
    s.moveTo(-160, -30);
    for (let i = 0; i <= 160; i++) {
      const x = -160 + i * 2;
      const u = x * 0.02 + k * 7.3;
      const peak = 0.5 + 0.5 * Math.sin(u * 1.3 + k) * Math.cos(u * 0.47 + k * 2) + 0.24 * Math.sin(u * 3.7 + k * 5) + 0.09 * Math.sin(u * 9.1) + 0.05 * (rnd(i + k * 200) - 0.5);
      const open = gap ? 1 - 0.75 * Math.exp(-((x / 26) ** 2)) * gap : 1;
      s.lineTo(x, (h + k * 3.4) * Math.max(0.05, peak) * open + k * 2.2);
    }
    s.lineTo(160, -30);
    return new THREE.ShapeGeometry(s);
  }), []);
  const [near, far] = [new THREE.Color(cold ? "#0B1A1E" : "#22120C"), new THREE.Color(cold ? "#4F7F88" : "#B86E3A")];
  return <>{shapes.map((g, k) => <mesh key={k} geometry={g} position={[0, y, z0 - k * step]} renderOrder={-4}><meshBasicMaterial color={near.clone().lerp(far, (k + 0.6) / (n + 0.8))} fog={false} side={THREE.DoubleSide} /></mesh>)}</>;
};

/** A spray of leaves: small blades thrown about a middle point, darker below. */
const spray = (n: number, at: P3, r: P3, size: number, tones: string[], seed: number) => {
  const pos = new Float32Array(n * 9), col = new Float32Array(n * 9), nor = new Float32Array(n * 9);
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const u = 2 * rnd(i * 3 + seed) - 1, th = 6.28 * rnd(i * 3 + seed + 1), q = (0.55 + 0.45 * rnd(i * 3 + seed + 2)) * 1, w = Math.sqrt(1 - u * u);
    const d = new THREE.Vector3(w * Math.cos(th), u, w * Math.sin(th));
    const p = new THREE.Vector3(at[0] + d.x * r[0] * q, at[1] + d.y * r[1] * q, at[2] + d.z * r[2] * q);
    e.set(rnd(i + seed + 7) * 6.28, rnd(i + seed + 17) * 6.28, rnd(i + seed + 27) * 6.28);
    const k = size * (0.6 + 0.8 * rnd(i + seed + 37));
    a.set(-0.5 * k, 0, 0).applyEuler(e).add(p); b.set(0.5 * k, 0.16 * k, 0).applyEuler(e).add(p); c.set(0.06 * k, 0.6 * k, 0.2 * k).applyEuler(e).add(p);
    const t = new THREE.Color(tones[i % tones.length]).multiplyScalar(0.3 + 0.4 * (u * 0.5 + 0.5) + 0.25 * rnd(i + seed));
    [a, b, c].forEach((v, m) => { pos.set([v.x, v.y, v.z], i * 9 + m * 3); col.set([t.r, t.g, t.b], i * 9 + m * 3); nor.set([d.x, d.y + 0.3, d.z], i * 9 + m * 3); });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};
const TREE = (tone: string[]) => () => mergeGeometries([
  bit(cyl(0.05, 0.17, 4.6, 8), "#1E150F", [0, 2.3, 0], [0.03, 0, 0.04]),
  ...Array.from({ length: 7 }, (_, i) => { const a = i * 2.4, l = 1.2 + 0.7 * rnd(i); return bit(cyl(0.018, 0.055, l, 5), "#1E150F", [0.42 * l * Math.cos(a), 2.9 + 0.3 * i, 0.42 * l * Math.sin(a)], [0.85 * Math.sin(a), 0, -0.85 * Math.cos(a)]); }),
  ...Array.from({ length: 11 }, (_, i) => spray(190, [1.9 * (rnd(i) - 0.5) * 1.5, 3.3 + 2.7 * rnd(i + 9), 1.9 * (rnd(i + 20) - 0.5) * 1.5], [0.95 + 0.4 * rnd(i + 3), 0.5, 0.95], 0.2, tone, i * 300)),
]);
const PINE = () => mergeGeometries([bit(cyl(0.06, 0.16, 7, 8), "#17110D", [0, 3.5, 0]), ...Array.from({ length: 8 }, (_, i) => bit(new THREE.ConeGeometry(1.5 - i * 0.16, 1.25, 9), i % 2 ? "#14211B" : "#1A2A21", [0.05 * Math.sin(i), 2 + i * 0.74, 0], [0.05 * Math.sin(i * 2), i, 0]))]);
const FERN = () => mergeGeometries(Array.from({ length: 15 }, (_, i) => bit(new THREE.ConeGeometry(0.034, 0.62 + 0.3 * rnd(i), 3), ["#33402A", "#465232", "#2A3624"][i % 3], [0.16 * Math.cos(i * 0.9), 0.26, 0.16 * Math.sin(i * 0.9)], [(0.4 + 0.6 * rnd(i + 5)) * Math.sin(i * 0.9), 0, -(0.4 + 0.6 * rnd(i + 5)) * Math.cos(i * 0.9)])));

const useLeafShape = () => useMemo(() => {
  const g = new THREE.PlaneGeometry(1, 2.6, 8, 16);
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  const [a, b] = [new THREE.Color("#4E6A34"), new THREE.Color("#8C9A58")];
  for (let i = 0; i < p.count; i++) {
    const v = (p.getY(i) + 1.3) / 2.6, x = p.getX(i);
    const w = 0.56 * Math.sin(Math.PI * Math.min(1, 0.08 + v * 0.92)) ** 0.55 * (1 - 0.25 * v);
    p.setXYZ(i, x * 2 * w * (1 - 0.06 * Math.abs(Math.sin(v * 46))), p.getY(i) + 1.3, -0.55 * v * v + 0.12 * Math.abs(x * 2) ** 1.4);
    const k = a.clone().lerp(b, Math.abs(x) < 0.07 ? 1 : 0.3 * rnd(Math.round(v * 40)));
    c.set([k.r, k.g, k.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}, []);
const LeafMat = ({ dim = 1 }: { dim?: number }) => <meshStandardMaterial vertexColors roughness={0.7} side={THREE.DoubleSide} color={new THREE.Color(dim, dim, dim)} />;
const Banana = ({ at: p, t, seed = 1, s = 1, dim = 1 }: { at: P3; t: number; seed?: number; s?: number; dim?: number }) => {
  const leaf = useLeafShape();
  return (
    <group position={p} scale={s} rotation={[0, seed, 0]}>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.1, 0.17, 1.8, 12]} />{flat("#4A4A2A")}</mesh>
      {Array.from({ length: 8 }, (_, i) => <group key={i} position={[0, 1.7, 0]} rotation={[0, i * 2.4, 0]}><mesh geometry={leaf} rotation={[0.35 + 0.75 * rnd(i + seed * 9) + 0.03 * Math.sin(t * 1.3 + i), 0, 0]} scale={[0.85, 0.95, 1]}><LeafMat dim={dim} /></mesh></group>)}
    </group>
  );
};

/** Birds that leave the trees `s` seconds after a noise. */
export const Birds = ({ s, at: p = [0, 4, -14] as P3, n = 26, color = "#0B0A0A" }: { s: number; at?: P3; n?: number; color?: string }) => s <= 0 ? null : (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = rnd(i) * 6.28, v = 2.4 + 3.4 * rnd(i + 20), flap = Math.sin(s * (13 + 4 * rnd(i)) + i);
      return (
        <group key={i} position={[p[0] + 3 * (rnd(i + 8) - 0.5) + Math.cos(a) * v * s, p[1] + (1.6 + 1.5 * rnd(i + 40)) * s + 0.3 * Math.sin(s * 3 + i), p[2] + Math.sin(a) * v * s * 0.6]} rotation={[0, -a, 0]} scale={0.62 + 0.5 * rnd(i + 5)}>
          {[-1, 1].map((d) => <mesh key={d} position={[0, 0.05, d * 0.2]} rotation={[d * 0.9 * flap, 0, 0]}><boxGeometry args={[0.17, 0.012, 0.44]} /><meshBasicMaterial color={color} /></mesh>)}
          <mesh scale={[2.4, 0.8, 0.8]}><sphereGeometry args={[0.06, 8, 6]} /><meshBasicMaterial color={color} /></mesh>
        </group>
      );
    })}
  </>
);

export const Beast = ({ at: p, turn = 0, t, horns = false, pack = false, color = "#2A1E16", s = 1, walk = true }: { at: P3; turn?: number; t: number; horns?: boolean; pack?: boolean; color?: string; s?: number; walk?: boolean }) => (
  <group position={p} rotation={[0, turn, 0]} scale={s}>
    <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 1.12]}><capsuleGeometry args={[0.3, 0.86, 8, 18]} />{flat(color)}</mesh>
    {horns && <mesh position={[0, 1.36, 0.42]} scale={[0.8, 1, 1.3]}><sphereGeometry args={[0.17, 14, 10]} />{flat(color)}</mesh>}
    <group position={[0, 1.18, 0.66]} rotation={[horns ? 0.1 : -0.5 + 0.05 * Math.sin(t * 2.2), 0, 0]}>
      <mesh position={[0, horns ? 0.05 : 0.26, horns ? 0.22 : 0.05]} rotation={[horns ? 1.25 : 0.25, 0, 0]}><capsuleGeometry args={[0.14, 0.44, 6, 14]} />{flat(color)}</mesh>
      <group position={[0, horns ? 0.12 : 0.56, horns ? 0.5 : 0.2]} rotation={[horns ? 0.62 : 0.35, 0, 0]} scale={horns ? 1.15 : 1}>
        <mesh position={[0, -0.02, 0.13]} rotation={[Math.PI / 2 + 0.2, 0, 0]}><capsuleGeometry args={[0.1, 0.27, 6, 14]} />{flat(color)}</mesh>
        {[-1, 1].map((d) => horns
          ? <mesh key={d} position={[d * 0.06, 0.27, 0]} rotation={[-0.5, 0, 0]} scale={[d, 1, 1]}><torusGeometry args={[0.19, 0.022, 8, 18, 1.5]} />{flat("#B8A888", 0.6)}</mesh>
          : <mesh key={d} position={[d * 0.07, 0.2, 0]} rotation={[-0.2, 0, -d * 0.25]}><coneGeometry args={[0.042, 0.27, 8]} />{flat(color)}</mesh>)}
      </group>
    </group>
    {[[-0.17, 0.5, 0], [0.17, 0.5, Math.PI], [-0.17, -0.5, Math.PI], [0.17, -0.5, 0]].map(([x, z, q], i) => <group key={i} position={[x, 0.9, z]} rotation={[walk ? 0.34 * Math.sin(t * 4.2 + q) : 0, 0, 0]}><mesh position={[0, -0.44, 0]}><cylinderGeometry args={[0.085, 0.045, 0.92, 10]} />{flat(color)}</mesh></group>)}
    <mesh position={[0, 0.82, -0.78]} rotation={[0.16 + 0.1 * Math.sin(t * 1.7), 0, 0.1 * Math.sin(t * 2.3)]}><cylinderGeometry args={[0.025, 0.045, 0.66, 8]} />{flat("#120C08")}</mesh>
    {pack && <>{[-1, 1].map((d) => <mesh key={d} position={[d * 0.4, 1.12, -0.05]} rotation={[0, 0, d * 0.14]}><boxGeometry args={[0.3, 0.56, 0.74]} />{flat(d > 0 ? "#6E5A3A" : "#5A4A34")}</mesh>)}<mesh position={[0, 1.42, -0.05]}><boxGeometry args={[0.72, 0.18, 0.66]} />{flat("#7A6646")}</mesh></>}
    <Shade at={[0, 0.02, 0]} size={2.2} k={0.7} />
  </group>
);

// ---------------------------------------------------------------- the track

const px = (z: number) => 1.5 * Math.sin(z * 0.1) - 0.4;
const py = (z: number) => 0.045 * (6 - z) + 0.22 * Math.sin(z * 0.31);
/** The ground beside the track: a bank on the left, a drop on the right. */
const ground = (x: number, z: number) => {
  const d = x - px(z), y = py(z), lump = 0.35 * Math.sin(x * 0.9 + z * 0.5) + 0.22 * Math.sin(x * 2.1 - z * 1.3);
  if (d < -1) return y + Math.min(9, (-d - 1) * 0.62) + lump * Math.min(1, (-d - 1) * 0.6);
  if (d > 1.05) return y - Math.min(16, (d - 1.05) * 0.66) + lump * Math.min(1, (d - 1.05) * 0.6);
  return y + 0.05 * Math.sin(x * 5 + z * 3);
};
const Potato = ({ at: p, i }: { at: P3; i: number }) => <mesh position={p} rotation={[i, i * 1.7, 0]} scale={[1.25, 0.86, 1]}><sphereGeometry args={[0.062 + 0.02 * rnd(i + 4), 14, 10]} />{flat(["#A88A58", "#967A4C", "#B49664"][i % 3], 0.9)}</mesh>;
const Basket = () => {
  const weave = useRows([70, 50, 26], [176, 138, 82], 18, 22, [2, 1]);
  return (
    <group>
      <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.28, 0.17, 0.54, 26, 1, true]} /><meshStandardMaterial map={weave} bumpMap={weave} bumpScale={2} roughness={0.95} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.17, 24]} />{flat("#5A4222")}</mesh>
      {[0.03, 0.54].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[y > 0.1 ? 0.28 : 0.172, 0.02, 8, 30]} />{flat("#7A5C32")}</mesh>)}
    </group>
  );
};

/** state: walk (mother, daughter, son with baskets), empty, soldier (one man waits in the mist), meet (over his shoulder), reach (a hand held out at `eventAt`), stick (raised at `eventAt`),
 *  shot (a flash at `eventAt`, birds), flee (the boy runs for the trees), basket (potatoes on the ground; it falls at `eventAt`), mules, patrol, pair (two soldiers walk back), rifle (a rifle pushed under leaves at `eventAt`). */
export const HillPath = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "walk";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99, s = t - T;
  const earth = useRows([34, 26, 18], [92, 72, 48], 60, 0, [10, 22]);
  const land = useMemo(() => {
    const g = new THREE.PlaneGeometry(46, 74, 150, 220).rotateX(-Math.PI / 2).translate(0, 0, -26);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    const [dirt, moss] = [new THREE.Color("#B49A74"), new THREE.Color("#4A5638")];
    for (let i = 0; i < p.count; i++) {
      const [x, z] = [p.getX(i), p.getZ(i)], d = Math.abs(x - px(z));
      p.setY(i, ground(x, z));
      const k = dirt.clone().lerp(moss, Math.min(1, Math.max(0, (d - 0.72 + 0.3 * (rnd(i) - 0.5)) * 2.4)));
      c.set([k.r, k.g, k.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const off = (i: number, lo: number, far: number) => { const z = 7 - 50 * rnd(i + 11) ** 1.3, side = rnd(i + 77) < 0.5 ? -1 : 1; return [px(z) + side * (lo + far * rnd(i + 5) ** 1.5), z] as const; };
  const ferns = useMany(1100, FERN, (i) => { const [x, z] = off(i, 1.15, 9); return { at: [x, ground(x, z) - 0.05, z], s: 0.35 + 0.6 * rnd(i + 2), tilt: 0.4 }; });
  const trees = useMany(64, TREE(["#1E2A1C", "#26331F", "#18231A"]), (i) => { const [x, z] = off(i * 3 + 1, 4.2, 15); return z > -2 ? null : { at: [x, ground(x, z) - 0.4, z], s: [0.9 + 0.5 * rnd(i), 1.1 + 0.9 * rnd(i + 3), 0.9 + 0.5 * rnd(i)] }; });
  const pines = useMany(22, PINE, (i) => { const [x, z] = off(i * 5 + 2, 6, 15); return z > -6 ? null : { at: [x, ground(x, z) - 0.4, z], s: 0.8 + 0.6 * rnd(i) }; });
  const leaf = useLeafShape();
  const on = (z: number, d = 0): P3 => [px(z) + d, py(z), z];
  const go = (i: number, z0: number, v: number, gap: number, d = 0) => { const z = z0 + v * t - i * gap; return { at: on(z, d), turn: Math.atan2(px(z + 0.5) - px(z), 0.5), step: 1.1 * Math.sin(t * 4.6 + i * 1.9), lean: 0.09 + 0.02 * Math.sin(t * 9.2 + i) }; };
  const hush = state === "basket" || state === "rifle";
  const warmth = cold ? "#A9C8CC" : "#FFC48A";
  const raise = ramp(t, T, 0.35);
  return (
    <>
      <hemisphereLight args={[cold ? "#8FC0C8" : "#E0A878", "#1A120C", 0.75]} />
      <Evening cold={cold} near={7} far={50} sun={[-7, 12, -80]} hills={false} size={84} />
      <Ridges cold={cold} y={-7} z0={-58} h={12} gap={0.6} />
      <directionalLight position={[5, 7, 9]} color={warmth} intensity={cold ? 0.35 : 0.5} />
      <mesh geometry={land}><meshStandardMaterial map={earth} vertexColors roughness={1} /></mesh>
      <primitive object={ferns} /><primitive object={trees} /><primitive object={pines} />
      {state === "walk" && <><Crowd kind="hillload" n={2} a={HILL_TOP} b={HILL_SKIRT} shade pose={(i) => ({ ...go(i, -8.5, 0.85, 1.7, i ? -0.75 : 0.6), lean: 0.16 })} /><Crowd kind="hill" n={1} a={at(["#3E3A30"])} b={at(["#2A2420"])} shade pose={() => ({ ...go(1, -8.5, 0.85, 0.9, -0.1), s: 0.82 })} /></>}
      {(state === "soldier" || state === "patrol") && <Crowd kind="tommy" n={state === "patrol" ? 6 : 1} a={KHAKI} shade pose={(i) => state === "patrol" ? go(i, -7, 0.95, 1.7, i % 2 ? 0.3 : -0.3) : { at: on(-9, 0.1), turn: 0.1, lean: 0.02 }} />}
      {state === "meet" && <>
        <Crowd kind="tommy" n={1} a={KHAKI} pose={() => ({ at: on(1.4, 0.75), turn: Math.PI + 0.12, lean: 0.03 + 0.01 * Math.sin(t) })} />
        <Crowd kind="hillload" n={2} a={HILL_TOP} b={HILL_SKIRT} shade pose={(i) => { const z = -5.4 - i * 1.1 + 0.9 * Math.min(1, t / 1.6); return { at: on(z, i ? 0.45 : -0.3), turn: 0, lean: 0.14, step: t < 1.6 ? Math.sin(t * 5 + i) : 0 }; }} />
        <Crowd kind="hill" n={1} a={at(["#3E3A30"])} b={at(["#2A2420"])} shade pose={() => ({ at: on(-7.3, -0.1), turn: 0, s: 0.82 })} />
      </>}
      {state === "reach" && <>
        <Crowd kind="tommyreach" n={1} a={KHAKI} shade pose={() => { const x = mix(1.5, 0.78, ramp(t, T - 0.5, 0.9, INOUT)); return { at: on(-3.4, x), turn: -Math.PI / 2, lean: 0.1, step: 0 }; }} />
        <Crowd kind="hillback" n={1} a={at(["#5A3038"])} b={at(["#2A2A3A"])} shade pose={() => ({ at: on(-3.4, -0.35 - 0.16 * ramp(t, T + 0.2, 0.5)), turn: Math.PI / 2, lean: -0.1 * ramp(t, T + 0.2, 0.5) })} />
        <Crowd kind="hill" n={1} a={HILL_TOP} b={HILL_SKIRT} shade pose={() => ({ at: on(-6.4, -0.6), turn: 0.2 })} />
      </>}
      {state === "stick" && <>
        <Crowd kind="tommy" n={1} a={KHAKI} shade pose={() => ({ at: on(-3.6, 1.15 + 0.22 * ramp(t, T + 0.25, 0.3)), turn: -Math.PI / 2, lean: -0.12 * raise })} />
        {t < T ? <Crowd kind="hillback" n={1} a={HILL_TOP} b={HILL_SKIRT} shade pose={() => ({ at: on(-3.6, -0.75), turn: Math.PI / 2, lean: 0.05 })} />
          : <Crowd kind="hillstick" n={1} a={HILL_TOP} b={HILL_SKIRT} shade pose={() => ({ at: on(-3.6, -0.75 + 0.55 * raise), turn: Math.PI / 2, lean: -0.1 + 0.36 * ramp(t, T + 0.15, 0.25) })} />}
        <Crowd kind="hill" n={1} a={at(["#5A3038"])} b={at(["#2A2A3A"])} shade pose={() => ({ at: on(-5.6, -0.9), turn: 0.7 })} />
      </>}
      {state === "shot" && <>
        <Crowd kind="tommyaim" n={1} a={KHAKI} shade pose={() => ({ at: on(-4.5, 0.7), turn: -Math.PI / 2 - 0.35, lean: 0.06 - 0.16 * Math.exp(-5 * Math.max(0, s)) * (s > 0 ? 1 : 0) })} />
        {s > 0 && <><Glow at={[px(-4.5) - 0.45, py(-4.5) + 1.45, -4.9]} size={14 * Math.min(1, s * 20)} color="#FFE6BE" opacity={Math.exp(-5 * s)} /><pointLight position={[px(-4.5) - 0.6, py(-4.5) + 1.5, -4.6]} color="#FFD09A" intensity={320 * Math.exp(-7 * s)} distance={30} decay={1.5} />
          {Array.from({ length: 9 }, (_, i) => <Glow key={i} at={[px(-4.5) - 0.6 - (0.5 + 0.16 * i) * (1 - Math.exp(-2 * s)) * 1.6, py(-4.5) + 1.45 + 0.1 * i * s * 0.6, -4.9]} size={0.5 + 1.5 * (1 - Math.exp(-s))} color={cold ? "#B8D0D2" : "#E8C8A0"} opacity={0.24 * Math.exp(-0.6 * s)} />)}</>}
        <Birds s={s} at={[-3, 5.4, -15]} />
      </>}
      {state === "flee" && <Crowd kind="run" n={1} a={at(["#4A4436"])} b={at(["#2A2420"])} shade pose={() => { const z = -1.5 - 2.5 * t, x = px(z) - 0.2 - Math.max(0, t - 1.2) * 1.5; return { at: [x, ground(x, z) + 0.06 * Math.abs(Math.sin(t * 9)), z], turn: Math.PI + (t > 1.2 ? 0.55 : 0), lean: 0.3, step: 1.2 * Math.sin(t * 9), s: 0.82 }; }} />}
      {state === "mules" && <>{[0, 1, 2, 3, 4].map((i) => { const z = -2.5 + 0.8 * t - i * 3.1; return <Beast key={i} at={on(z)} turn={Math.atan2(px(z + 0.5) - px(z), 0.5)} t={t + i * 0.7} pack color={["#2C2018", "#3A2A1E", "#241A14"][i % 3]} />; })}<Crowd kind="walk" n={2} a={at(["#5A4A3A", "#44505A"])} b={at(["#2A1E18", "#22262E"])} shade pose={(i) => go(0, i ? -7.3 : -0.9, 0.8, 0, i ? 0.7 : -0.6)} /></>}
      {state === "pair" && <><Crowd kind="tommy" n={1} a={KHAKI} shade pose={() => { const z = -3 - 0.95 * t; return { at: on(z, -0.4), turn: Math.PI, lean: 0.1, step: 1.1 * Math.sin(t * 5) }; }} /><Crowd kind="tommybare" n={1} a={KHAKI} shade pose={() => { const z = -3.2 - 0.95 * t; return { at: on(z, 0.45), turn: Math.PI, lean: 0.12, step: 1.1 * Math.sin(t * 5 + 1) }; }} /></>}
      {state === "basket" && (() => {
        const k = T > 50 ? 1 : ramp(t, T, 0.5, (x) => x * x);
        return (
          <group position={on(0, -0.1)}>
            <group position={[-0.16, 0.02 + 0.2 * k, 0]} rotation={[0, 0.5, -1.42 * k]}><Basket /></group>
            {Array.from({ length: 26 }, (_, i) => { const r = T > 50 ? 1 : ramp(t, T + 0.25 + 0.012 * i, 1.1 + 0.5 * rnd(i)); const [x1, z1] = [0.3 + 0.95 * rnd(i + 3) + 0.25 * (i % 3), -0.5 + 1.1 * rnd(i + 31)]; return <Potato key={i} i={i} at={[mix(-0.16 + 0.1 * Math.cos(i * 2.4), x1, r), mix(0.5, 0.065, Math.min(1, r * 1.6)), mix(0.1 * Math.sin(i * 2.4), z1, r)]} />; })}
            <Shade at={[0.2, 0.06, 0]} size={2.6} k={0.6} />
          </group>
        );
      })()}
      {state === "rifle" && (() => {
        const k = ramp(t, T, 1.1, INOUT);
        return (
          <group position={[px(0) - 1.7, ground(px(0) - 1.7, 0) + 0.12, 0]}>
            <group position={[mix(1.1, 0, k), mix(0.35, 0.1, k), 0.1]} rotation={[0, 1.35, mix(0.25, 0.1, k)]} scale={1.15}>
              <mesh position={[0, 0.03, 0.55]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.014, 0.018, 1.1, 14]} /><meshStandardMaterial color="#5A6468" metalness={0.8} roughness={0.35} /></mesh>
              <mesh position={[0, 0, 0.32]}><boxGeometry args={[0.055, 0.06, 0.8]} /><Wood color="#7A4826" /></mesh><mesh position={[0, 0.01, -0.13]}><boxGeometry args={[0.06, 0.1, 0.2]} /><meshStandardMaterial color="#4A5256" metalness={0.8} roughness={0.4} /></mesh>
              <mesh position={[0, -0.05, -0.43]} rotation={[0.2, 0, 0]}><boxGeometry args={[0.055, 0.13, 0.44]} /><Wood color="#7A4826" /></mesh>
            </group>
            {Array.from({ length: 7 }, (_, i) => { const q = ramp(t, T + 0.9 + i * 0.2, 0.55); return q > 0.01 && <mesh key={i} geometry={leaf} position={[-0.75 + i * 0.22, mix(1.1, 0.2 + 0.02 * i, q), 0.9 - 0.14 * (i % 3)]} rotation={[-1.5 + 0.2 * rnd(i), 0.5 * (rnd(i + 4) - 0.5), 0.9 * (rnd(i + 9) - 0.5)]} scale={[0.52, 0.3, 0.2]}><LeafMat dim={0.45} /></mesh>; })}
          </group>
        );
      })()}
      {hush && <pointLight position={[px(0) - 0.6, 2, 1.6]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={9} distance={8} decay={1.5} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={16} y={1.3} spread={17} z0={-5} z1={-40} size={14} opacity={hush ? 0.1 : 0.17} />
    </>
  );
};

// ---------------------------------------------------------------- the hill station

const Barrack = ({ at: p, turn = 0, len = 13, lit = 0, t = 0, bare = false }: { at: P3; turn?: number; len?: number; lit?: number; t?: number; bare?: boolean }) => {
  const thatch = useRows([34, 24, 14], [112, 86, 50], 20, 0, [6, 2]);
  const mat = useRows([54, 38, 22], [140, 106, 66], 44, 30, [4, 1]);
  const posts = Math.round(len / 1.6);
  return (
    <group position={p} rotation={[0, turn, 0]}>
      {Array.from({ length: posts + 1 }, (_, i) => [-2.9, 2.9].map((z) => bare && rnd(i * 7 + z) < 0.35 ? null : <Log key={`${i}${z}`} a={[-len / 2 + (i * len) / posts, 0, z]} b={[-len / 2 + (i * len) / posts, bare ? 1.2 + 1.4 * rnd(i + z) : 2.5, z]} r={0.08} color="#4E3826" />))}
      <mesh position={[0, 0.35, 0]}><boxGeometry args={[len, 0.16, 5.2]} /><Wood color="#4A3424" /></mesh>
      {!bare && <>
        <mesh position={[0, 1.55, 0]}><boxGeometry args={[len - 0.6, 2.3, 3.6]} /><meshStandardMaterial map={mat} roughness={0.95} /></mesh>
        {[-1, 1].map((d) => <mesh key={d} position={[0, 3.35, d * 1.72]} rotation={[d * 0.72, 0, 0]}><boxGeometry args={[len + 1, 0.16, 4.9]} /><meshStandardMaterial map={thatch} roughness={1} /></mesh>)}
        {[-1, 1].map((d) => <mesh key={d} position={[d * (len / 2 - 0.3), 2.7, 0]} rotation={[0, d * Math.PI / 2, 0]} scale={[1.9, 1.7, 1]}><circleGeometry args={[1, 3, Math.PI / 2]} /><meshStandardMaterial map={mat} roughness={0.95} side={THREE.DoubleSide} /></mesh>)}
        {Array.from({ length: Math.floor(len / 2.4) }, (_, i) => { const x = -len / 2 + 1.7 + i * 2.4; return <group key={i}><mesh position={[x, 1.55, 1.82]}><planeGeometry args={[0.9, 1.15]} /><meshBasicMaterial color={lit ? "#E8943E" : "#0E0B09"} fog={!lit} /></mesh>{[-0.25, 0, 0.25].map((q) => <mesh key={q} position={[x + q, 1.55, 1.84]}><boxGeometry args={[0.04, 1.15, 0.03]} />{flat("#1E140C")}</mesh>)}{lit > 0 && <Glow at={[x, 1.6, 2.1]} size={2.5 * flicker(t + i)} color="#FF9A3C" opacity={0.45} />}</group>; })}
      </>}
    </group>
  );
};
const BellTent = ({ at: p, lit = 0, t = 0 }: { at: P3; lit?: number; t?: number }) => (
  <group position={p}>
    <mesh position={[0, 1.55, 0]}><coneGeometry args={[2, 2.5, 22, 1, true]} /><meshStandardMaterial color="#B8A888" roughness={1} side={THREE.DoubleSide} emissive="#FF9A3C" emissiveIntensity={0.22 * lit * flicker(t)} /></mesh>
    <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[2, 2.05, 0.34, 22, 1, true]} /><meshStandardMaterial color="#A89878" roughness={1} side={THREE.DoubleSide} emissive="#FF9A3C" emissiveIntensity={0.22 * lit} /></mesh>
    <mesh position={[0, 2.85, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4, 6]} />{flat("#2A1E14")}</mesh>
    <mesh position={[0, 0.85, 1.48]} rotation={[-0.67, 0, 0]} scale={[0.35, 0.85, 1]}><circleGeometry args={[1, 3, Math.PI / 2]} /><meshBasicMaterial color={lit ? "#FFB45A" : "#100C09"} /></mesh>
    <Shade at={[0, 0.03, 0]} size={5.6} k={0.55} />
  </group>
);

/** Bernardmyo on its hilltop. state: day, parade (men drawn up), night (windows lit), return (two men come back), search (men leave with lamps), build (posts going up), gone (only posts are left). */
export const Cantonment = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "day";
  const cold = shot.tone === "cold";
  const night = state === "night" || state === "search";
  const lit = night ? 1 : 0;
  const turf = useRows([30, 30, 18], [78, 76, 46], 70, 0, [20, 20]);
  const blade = useMemo(() => new THREE.ConeGeometry(0.016, 0.34, 3).translate(0, 0.2, 0), []);
  const gone = state === "gone";
  const grass = useField(5200, (i) => { const [x, z] = [(rnd(i) - 0.5) * 44, 6 - 32 * rnd(i + 5200) ** 1.3]; return !gone && Math.abs(x) < 3 ? null : { at: [x, 0, z], s: [1.2, (gone ? 1.4 : 0.5) + 1.1 * rnd(i + 5), 1.2], tilt: 0.8 }; }, blade, cold ? "#34463A" : "#6A6634");
  const pines = useMany(30, PINE, (i) => { const x = (rnd(i) - 0.5) * 84; return { at: [x, -0.3, -23 - 12 * rnd(i + 5) - (Math.abs(x) < 9 ? 8 : 0)], s: 0.9 + 0.7 * rnd(i + 9) }; });
  return (
    <>
      <Evening cold={cold} near={16} far={86} sun={[13, 10, -80]} hills={false} size={84} />
      <Ridges cold={cold} y={-9} z0={-60} h={13} gap={0.4} />
      <directionalLight position={[-7, 8, 10]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={night ? 0.25 : 0.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -14]}><planeGeometry args={[130, 62]} /><meshStandardMaterial map={turf} roughness={1} /></mesh>
      <primitive object={grass} /><primitive object={pines} />
      <Barrack at={[-10.5, 0, -7]} turn={0.55} lit={lit} t={t} bare={gone} />
      <Barrack at={[11.5, 0, -10]} turn={-0.5} len={15} lit={lit} t={t + 3} bare={gone} />
      {!gone && state !== "build" && <Barrack at={[-2, 0, -19]} len={12} lit={lit} t={t + 5} />}
      {!gone && [[-5.4, -12.5], [5.2, -15], [2.4, -11]].map(([x, z], i) => state === "build" || i < 2 ? <BellTent key={i} at={[x, 0, z]} lit={lit} t={t + i} /> : null)}
      {!gone && <group position={[2.4, 0, -6.5]}><mesh position={[0, 4, 0]}><cylinderGeometry args={[0.05, 0.085, 8, 12]} />{flat("#B8A888")}</mesh>{night || <mesh position={[0.95, 7.2 + 0.05 * Math.sin(t * 3), 0.1 * Math.sin(t * 4)]} rotation={[0, 0.2 * Math.sin(t * 3.2), 0]}><planeGeometry args={[1.8, 0.95, 12, 4]} />{flat(cold ? "#4A3A44" : "#7A2A20")}</mesh>}</group>}
      {state === "parade" && <Crowd kind="tommy" n={24} a={KHAKI} shade pose={(i) => ({ at: [-4 + (i % 12) * 0.82, 0, -4.4 - Math.floor(i / 12) * 1.3], turn: 0, lean: 0.01 })} />}
      {state === "day" && <Crowd kind="tommy" n={3} a={KHAKI} shade pose={(i) => i < 2 ? { at: [-3.2 + 0.7 * t + i * 0.9, 0, -3 - i * 0.3], turn: Math.PI / 2, lean: 0.06, step: 1.1 * Math.sin(t * 5 + i) } : { at: [3.4, 0, -6], turn: -0.4 }} />}
      {state === "return" && <Crowd kind="tommy" n={2} a={KHAKI} shade pose={(i) => ({ at: [-0.9 + i * 1.3, 0, 1.5 - 0.9 * t - i * 0.4], turn: Math.PI, lean: 0.08, step: 1.1 * Math.sin(t * 5 + i * 2) })} />}
      {state === "build" && <><Crowd kind="both" n={4} a={at(["#5A4A3A", "#6A5A48", "#44505A"])} b={at(["#2A1E18", "#22262E"])} shade pose={(i) => ({ at: [-2.6 + i * 1.5, 0, -6.4 + 0.3 * (i % 2)], turn: Math.PI - 0.3 * i, lean: 0.04, bow: 0.14 + 0.12 * Math.sin(t * 2.4 + i) })} />{[0, 1, 2, 3].map((i) => <Log key={i} a={[-3 + i * 1.8, 0, -7.4]} b={[-3 + i * 1.8 + (i === 3 ? 0.9 - 0.14 * t : 0), 3, -7.4]} r={0.1} color="#6A4C34" />)}<Log a={[-3.3, 2.9, -7.4]} b={[1, 2.9, -7.4]} r={0.09} color="#6A4C34" /></>}
      {state === "search" && <><Crowd kind="tommy" n={4} a={KHAKI} shade pose={(i) => ({ at: [-2.4 + i * 1.5, 0, -4 + 0.9 * t - 0.6 * (i % 2)], turn: 0.05 * i, lean: 0.08, step: 1.1 * Math.sin(t * 5 + i) })} />{[0, 2].map((i) => <Lamp key={i} at={[-2.05 + i * 1.5, 0.75 + 0.03 * Math.sin(t * 5), -3.75 + 0.9 * t]} t={t + i} power={14} size={2.4} />)}</>}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={15} y={0.9} spread={26} z0={-7} z1={-42} size={17} opacity={0.14} />
    </>
  );
};

// ---------------------------------------------------------------- the deserted village

/** state: empty, hide (the boy is a shape in a doorway), run (he comes in from the trees). */
export const Deserted = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "empty";
  const cold = shot.tone !== "warm";
  const dirt = useRows([24, 22, 16], [70, 62, 44], 60, 0, [20, 20]);
  const blade = useMemo(() => new THREE.ConeGeometry(0.014, 0.6, 3).translate(0, 0.3, 0), []);
  const grass = useField(6500, (i) => { const [x, z] = [(rnd(i) - 0.5) * 34, 5 - 30 * rnd(i + 3000) ** 1.2]; return { at: [x, 0, z], s: [1.2, 0.5 + 1.2 * rnd(i + 5), 1.2], tilt: 0.9 }; }, blade, cold ? "#33463C" : "#6A6434");
  const trees = useMany(26, TREE(["#16211B", "#1C2A22", "#121B17"]), (i) => ({ at: [(i - 13) * 3.1 + rnd(i) * 2, -0.3, -18 - 8 * rnd(i + 4)], s: [1.3, 1.5 + rnd(i), 1.3] }));
  const breathe = 0.015 * Math.sin(t * 5);
  return (
    <>
      <Evening cold={cold} near={9} far={46} sun={[9, 9, -80]} hills={false} size={76} />
      <Ridges cold={cold} y={-4} z0={-54} h={13} />
      <hemisphereLight args={["#8FC0C8", "#1A120C", 0.9]} /><directionalLight position={[-5, 7, 8]} color="#9CC8D0" intensity={0.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]}><planeGeometry args={[90, 60]} /><meshStandardMaterial map={dirt} roughness={1} /></mesh>
      <primitive object={grass} /><primitive object={trees} />
      <group rotation={[0, 0, 0.05]}><Hut at={[-5.6, -0.25, -6]} turn={0.5} seed={1} /></group>
      <group rotation={[0.03, 0, -0.07]}><Hut at={[5.8, -0.3, -8.5]} turn={-0.45} seed={2} /></group>
      {/* one house of which only the frame is left */}
      <group position={[0.6, 0, -13]}>{[-2, 0, 2].map((x) => [-1.5, 1.5].map((z) => <Log key={`${x}${z}`} a={[x, 0, z]} b={[x + 0.25 * rnd(x + z + 9), 2.6 + rnd(x + 5), z]} r={0.09} color="#3A2C20" />))}{[-1.9, -0.6, 0.8, 2].map((x) => <Log key={x} a={[x, 2.7, -1.6]} b={[x + 0.3, 4.1, 0]} r={0.055} color="#3A2C20" />)}<Log a={[-2.3, 2.75, -1.5]} b={[2.3, 2.6, -1.5]} r={0.07} color="#3A2C20" /><Log a={[-2.2, 4.1, 0]} b={[2.4, 3.9, 0]} r={0.07} color="#3A2C20" /></group>
      {state === "hide" && <group position={[-0.6, 0, -1.6]}>
        <Log a={[-1.25, 0, 0]} b={[-1.2, 2.7, 0]} r={0.11} color="#4A3828" /><Log a={[1.5, 0, 0.1]} b={[1.56, 2.3, 0]} r={0.1} color="#4A3828" /><Log a={[-1.5, 2.62, 0]} b={[1.8, 2.2, 0]} r={0.08} color="#4A3828" />
        <mesh position={[-0.62, 0.8, 0.12]} rotation={[0, 0, 0.04]}><planeGeometry args={[1.15, 1.5]} />{flat("#6A5438")}</mesh>{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-1.12 + i * 0.145, 0.8, 0.14]} rotation={[0, 0, 0.04]}><boxGeometry args={[0.025, 1.5, 0.02]} />{flat("#2E2216")}</mesh>)}
        <Glow at={[0.7, 0.9, -2.5]} size={5} color="#9CC8D0" opacity={0.42} /><pointLight position={[0.9, 1.4, -2]} color="#A9D2D6" intensity={9} distance={6} decay={1.5} />
        <Crowd kind="hillback" n={1} a={at(["#3A3A34"])} b={at(["#2A2420"])} pose={() => ({ at: [0.42, -0.42 + breathe, -0.3], turn: Math.PI + 0.9, lean: 0.06, bow: 0.5, s: 0.88 })} />
      </group>}
      {state === "run" && <Crowd kind="run" n={1} a={at(["#4A4436"])} b={at(["#2A2420"])} shade pose={() => { const z = 3.5 - 2.3 * t; return { at: [-0.9 + 0.25 * t, 0.06 * Math.abs(Math.sin(t * 9)), z], turn: Math.PI - 0.1, lean: 0.28, step: 1.2 * Math.sin(t * 9), s: 0.82 }; }} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={18} y={0.8} spread={20} z0={-3} z1={-32} size={13} opacity={0.17} />
    </>
  );
};

// ---------------------------------------------------------------- the ravine

/** state: quiet, leaves (banana leaves are laid one on another from `eventAt`; nothing else is shown), search (lamps along the edge), edge (one man stands at the edge). */
export const Ravine = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "quiet";
  const cold = shot.tone !== "warm";
  const T = shot.eventAt ?? -9;
  const rock = useRows([60, 62, 58], [170, 168, 150], 60, 0, [9, 14]);
  const H = (x: number, z: number) => { const d = Math.abs(x - 0.9 * Math.sin(z * 0.22)); return Math.min(7.6, Math.max(0, d - 1.5) ** 1.1 * 0.95) + 0.4 * Math.sin(x * 1.3 + z * 0.8) * Math.min(1, d * 0.3) + 0.2 * Math.sin(z * 2 + x * 3) * Math.min(1, d * 0.4); };
  const land = useMemo(() => {
    const g = new THREE.PlaneGeometry(40, 60, 130, 170).rotateX(-Math.PI / 2).translate(0, 0, -20);
    const p = g.attributes.position;
    const c = new Float32Array(p.count * 3), [mud, moss] = [new THREE.Color("#8A8470"), new THREE.Color("#46543A")];
    for (let i = 0; i < p.count; i++) { const h = H(p.getX(i), p.getZ(i)); p.setY(i, h); const k = mud.clone().lerp(moss, Math.min(1, h * 0.9 + 0.3 * (rnd(i) - 0.5))); c.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const ferns = useMany(1500, FERN, (i) => { const z = 7 - 40 * rnd(i + 9) ** 1.2, x = 0.9 * Math.sin(z * 0.22) + (rnd(i + 2) < 0.5 ? -1 : 1) * (1.5 + 6 * rnd(i + 5)); return { at: [x, H(x, z) - 0.04, z], s: 0.4 + 0.6 * rnd(i), tilt: 0.7 }; });
  const trees = useMany(40, TREE(["#16211B", "#1C2A22", "#121B17"]), (i) => { const z = 2 - 40 * rnd(i + 9), x = (rnd(i + 2) < 0.5 ? -1 : 1) * (7 + 9 * rnd(i + 5)); return { at: [x, H(x, z) - 0.4, z], s: [1.1, 1.3 + 0.8 * rnd(i), 1.1] }; });
  const leaf = useLeafShape();
  const stones = useMany(70, () => bit(new THREE.IcosahedronGeometry(0.3, 1), "#3A4040"), (i) => { const z = 6 - 30 * rnd(i + 2), x = 0.9 * Math.sin(z * 0.22) + 2.6 * (rnd(i + 8) - 0.5); return { at: [x, 0.05, z], s: [0.5 + 1.1 * rnd(i), 0.4 + 0.6 * rnd(i + 3), 0.5 + rnd(i + 6)] }; });
  return (
    <>
      <Evening cold={cold} near={8} far={44} sun={[3, 15, -80]} hills={false} size={70} />
      <Ridges cold={cold} y={2} z0={-54} h={10} gap={1} />
      <directionalLight position={[4, 12, 6]} color={cold ? "#A6D0D8" : "#FFCFA0"} intensity={0.8} />
      <mesh geometry={land}><meshStandardMaterial map={rock} vertexColors roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, -16]}><planeGeometry args={[2.3, 50]} /><meshStandardMaterial color={cold ? "#2C4A50" : "#5A4028"} roughness={0.36} metalness={0.35} transparent opacity={0.85} /></mesh>
      <primitive object={ferns} /><primitive object={trees} /><primitive object={stones} />
      {[[-3.7, -3.4], [3.5, -5.5], [-3.4, -8], [3.9, -10.5], [-3.6, -14]].map(([x, z], i) => <Banana key={i} at={[x, H(x, z) - 0.1, z]} t={t + i} seed={i + 1} s={1.15} dim={cold ? 0.62 : 0.9} />)}
      {/* a heap of leaves on the ground: what lies under it is only told */}
      {state !== "edge" && Array.from({ length: 26 }, (_, i) => {
        const k = ramp(t, T + i * 0.13, 0.7), a = i * 2.4;
        return k > 0.01 && <mesh key={i} geometry={leaf} position={[0.75 + 0.62 * Math.cos(a) * Math.sqrt((i + 3) / 26), mix(2.4, 0.3 + 0.014 * i, k), -2.1 + 0.55 * Math.sin(a) * Math.sqrt((i + 3) / 26)]} rotation={[-1.42 + 0.12 * rnd(i), 0.3 * (rnd(i + 4) - 0.5), a * 0.9 + 2.2 * (1 - k)]} scale={[0.6, 0.5, 0.42]}><LeafMat dim={0.5 + 0.3 * rnd(i)} /></mesh>;
      })}
      {state === "search" && [[-4.8, -6.6], [5.2, -8], [-5.4, -11]].map(([x, z], i) => { const X = x + 0.25 * t * (i % 2 ? -1 : 1); return <group key={i}><Crowd kind="tommy" n={1} a={KHAKI} pose={() => ({ at: [X, H(X, z) - 0.05, z], turn: face(X, z, 0, z + 2), lean: 0.2 })} /><Lamp at={[X + (i % 2 ? -0.5 : 0.5), H(X, z) + 0.9, z + 0.3]} t={t + i} power={9} size={2.6} /></group>; })}
      {state === "edge" && <Crowd kind="tommybare" n={1} a={KHAKI} pose={() => ({ at: [4.9, H(4.9, -5) - 0.05, -5], turn: -1.5, lean: 0.14 + 0.02 * Math.sin(t) })} />}
      <pointLight position={[1.6, 3.4, 1]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={16} distance={11} decay={1.5} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={15} y={1.2} spread={9} z0={-4} z1={-30} size={11} opacity={0.15} />
    </>
  );
};

// ---------------------------------------------------------------- a field by the track

/** Terraces under the hill, where a witness heard two shots. state: work (a man hoes; birds go up at `eventAt`), stop (he has straightened up and listens), evening. */
export const HillField = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "work";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const soil = useRows([36, 26, 16], [98, 74, 46], 34, 0, [6, 10]);
  const plant = useMemo(() => mergeGeometries(Array.from({ length: 9 }, (_, i) => new THREE.SphereGeometry(0.1, 6, 5).scale(1, 0.35, 0.6).translate(0.13, 0.1 + 0.05 * rnd(i), 0).rotateY(i * 0.72))), []);
  const Y = (z: number) => Math.floor((4 - z) / 4.2) * 0.62;
  const crops = useField(1500, (i) => { const row = Math.floor(i / 44), z = 5.6 - row * 0.72; const edge = ((4 - z) / 4.2) % 1; return edge < 0.12 || edge > 0.9 ? null : { at: [-15 + (i % 44) * 0.7 + 0.16 * rnd(i), Y(z) + 0.1, z], s: [1.3, 1.5 + rnd(i), 1.3], tilt: 0.3 }; }, plant, cold ? "#3A5240" : "#5E6A30");
  const trees = useMany(26, TREE(["#1A251B", "#24301F", "#162019"]), (i) => ({ at: [(i - 13) * 2.8 + rnd(i) * 2, 4.4, -25 - 6 * rnd(i + 4)], s: [1.1, 1.2 + 0.8 * rnd(i), 1.1] }));
  const heard = t > T || state === "stop";
  const bend = heard ? 0.04 : 0.42 + 0.22 * Math.sin(t * 2.6);
  return (
    <>
      <Evening cold={cold} near={14} far={70} sun={[-10, 13, -80]} hills={false} size={80} />
      <Ridges cold={cold} y={-3} z0={-52} h={13} />
      <directionalLight position={[6, 8, 9]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.55} />
      {Array.from({ length: 9 }, (_, i) => { const z = 4 - i * 4.2; return <group key={i}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, i * 0.62 + 0.001, z - 2.1 + (i ? 0 : 2)]}><planeGeometry args={[70, 4.2 + (i ? 0 : 5)]} /><meshStandardMaterial map={soil} roughness={1} /></mesh><mesh position={[0, i * 0.62 - 0.31, z + 0.02]}><planeGeometry args={[70, 0.66]} /><meshStandardMaterial map={soil} color="#8A7A5A" roughness={1} /></mesh></group>; })}
      <primitive object={crops} /><primitive object={trees} />
      {state !== "evening" && <group>
        <Crowd kind="both" n={1} a={at(["#5A5448"])} b={at(["#2A2420"])} shade pose={() => ({ at: [1.1, Y(-3), -3], turn: heard ? -1.9 : -0.9, lean: 0.02, bow: bend })} />
        <group position={[1.1, Y(-3), -3]} rotation={[0, heard ? -1.9 : -0.9, 0]}><group rotation={[bend, 0, 0]}><Log a={[0.06, 1.15, 0.42]} b={[0.02, 0.1, 1.15]} r={0.02} color="#7A5A34" /><mesh position={[0.02, 0.08, 1.15]} rotation={[0.9, 0, 0]}><boxGeometry args={[0.2, 0.02, 0.24]} />{flat("#4A4A48", 0.5)}</mesh></group></group>
      </group>}
      <Birds s={t - T} at={[-5, 7, -19]} n={34} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={13} y={2.6} spread={26} z0={-10} z1={-40} size={16} opacity={0.14} />
    </>
  );
};

// ---------------------------------------------------------------- the cemetery

const Cross = ({ at: p, turn = 0, tilt = 0, h = 1.3, color }: { at: P3; turn?: number; tilt?: number; h?: number; color: string }) => (
  <group position={p} rotation={[0, turn, tilt]}>
    <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.66, 0.26, 0.5]} />{flat(color)}</mesh><mesh position={[0, 0.3, 0]}><boxGeometry args={[0.46, 0.16, 0.36]} />{flat(color)}</mesh>
    <mesh position={[0, 0.36 + h / 2, 0]}><boxGeometry args={[0.15, h, 0.13]} />{flat(color)}</mesh><mesh position={[0, 0.36 + h * 0.68, 0]}><boxGeometry args={[0.68, 0.15, 0.13]} />{flat(color)}</mesh>
    <Shade at={[0, 0.03, 0]} size={2.2} k={0.65} />
  </group>
);
/** The old soldiers' cemetery today. state: today, basket (a carrying basket of potatoes stands outside the wall, where no stone is). */
export const HillCemetery = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "today";
  const cold = shot.tone === "cold";
  const turf = useRows([26, 30, 20], [70, 76, 48], 70, 0, [18, 18]);
  const brick = useRows([40, 30, 24], [104, 82, 62], 20, 12, [8, 1]);
  const blade = useMemo(() => new THREE.ConeGeometry(0.014, 0.5, 3).translate(0, 0.25, 0), []);
  const grass = useField(7000, (i) => { const [x, z] = [(rnd(i) - 0.5) * 32, 5.5 - 28 * rnd(i + 7000) ** 1.2]; return { at: [x, 0, z], s: [1.2, 0.5 + 1.1 * rnd(i + 5), 1.2], tilt: 0.9 }; }, blade, cold ? "#3A4E40" : "#6E6C38");
  const trees = useMany(20, TREE(["#1A251B", "#24301F", "#162019"]), (i) => ({ at: [(i - 10) * 3.6 + rnd(i) * 2, -0.3, -19 - 7 * rnd(i + 4)], s: [1.3, 1.4 + 0.8 * rnd(i), 1.3] }));
  const pines = useMany(6, PINE, (i) => ({ at: [[-11, 12, -14, 15, 9, -8][i], -0.3, [-12, -11, -16, -15, -17, -18][i]], s: 1.1 + 0.3 * rnd(i) }));
  const stone = (i: number) => (cold ? ["#6E7E7C", "#5E6E6C", "#7E8C88"] : ["#9A8C74", "#857860", "#A89A80"])[i % 3];
  return (
    <>
      <Evening cold={cold} near={9} far={50} sun={[-9, 11, -80]} hills={false} size={80} />
      <Ridges cold={cold} y={-4} z0={-54} h={12} />
      <directionalLight position={[6, 7, 8]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]}><planeGeometry args={[90, 60]} /><meshStandardMaterial map={turf} roughness={1} /></mesh>
      <primitive object={grass} /><primitive object={trees} /><primitive object={pines} />
      {[[-3.4, -2.2], [-1.1, -3.4], [1.7, -2.6], [4, -4.2], [-5.2, -6], [-2.2, -7.2], [0.6, -6.4], [3, -8], [6.2, -7.4], [-6.8, -10], [-3.6, -11], [0.2, -10.4], [4.4, -11.6]].map(([x, z], i) => i % 4 === 2
        ? <group key={i} position={[x, 0, z]} rotation={[0, 0.1 * (rnd(i) - 0.5), 0.05 * (rnd(i + 3) - 0.5)]}><mesh position={[0, 0.3, 0]}><boxGeometry args={[1.05, 0.6, 2]} /><meshStandardMaterial map={brick} roughness={1} /></mesh><mesh position={[0, 0.63, 0]}><boxGeometry args={[1.2, 0.1, 2.15]} />{flat(stone(i))}</mesh><Shade at={[0, 0.03, 0]} size={3.4} k={0.6} /></group>
        : i % 4 === 3 ? <group key={i} position={[x, 0, z]} rotation={[0.04, 0.2 * (rnd(i) - 0.5), 0.09 * (rnd(i + 3) - 0.5)]}><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.68, 1, 0.13]} />{flat(stone(i))}</mesh><mesh position={[0, 1, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.13, 26]} />{flat(stone(i))}</mesh><Shade at={[0, 0.03, 0]} size={1.9} k={0.6} /></group>
          : <Cross key={i} at={[x, -0.05, z]} turn={0.4 * (rnd(i) - 0.5)} tilt={0.2 * (rnd(i + 3) - 0.5)} h={1.1 + 0.4 * rnd(i)} color={stone(i)} />)}
      {/* a low broken wall, and what stands outside it */}
      {Array.from({ length: 13 }, (_, i) => Math.abs(i - 6) < 1.2 ? null : <mesh key={i} position={[-12 + i * 2, 0.36 + 0.14 * (rnd(i) - 0.5), 1.4]}><boxGeometry args={[1.94, 0.72 + 0.3 * (rnd(i) - 0.5), 0.34]} /><meshStandardMaterial map={brick} roughness={1} /></mesh>)}
      {state === "basket" && <group position={[1.5, 0.02, 3.5]} rotation={[0, 0.3, 0.05]}><Basket />{Array.from({ length: 15 }, (_, i) => <Potato key={i} i={i} at={[0.19 * Math.cos(i * 2.4) * Math.sqrt(i / 15), 0.5 + 0.035 * (i % 3), 0.19 * Math.sin(i * 2.4) * Math.sqrt(i / 15)]} />)}{[0, 1, 2].map((i) => <Potato key={`g${i}`} i={i + 20} at={[0.42 + 0.16 * i, 0.06, 0.12 - 0.17 * i]} />)}<Shade at={[0.1, 0.03, 0]} size={1.7} k={0.7} /><pointLight position={[-0.9, 1.5, 1.2]} color="#FFC48A" intensity={7} distance={6} decay={1.5} /></group>}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={16} y={0.9} spread={20} z0={-4} z1={-34} size={13} opacity={0.15} />
    </>
  );
};

// ---------------------------------------------------------------- the ruby mines

/** An open ruby working about 1888. state: dig, guard (a sentry above it), ruby (stones on a tray, close). */
export const RubyMine = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "dig";
  const cold = shot.tone === "cold";
  const clay = useRows([50, 28, 18], [132, 78, 48], 30, 0, [6, 4]);
  const trees = useMany(24, TREE(["#1A251B", "#24301F", "#162019"]), (i) => ({ at: [(i - 12) * 3.1 + rnd(i) * 2, 4.6, -25 - 5 * rnd(i + 4)], s: [1.1, 1.2 + 0.8 * rnd(i), 1.1] }));
  const gems = useMemo(() => Array.from({ length: 30 }, (_, i) => ({ r: 0.05 + 0.05 * rnd(i + 2), a: i * 2.4, d: 0.5 * Math.sqrt(i / 30) })), []);
  if (state === "ruby") {
    return (
      <>
        <color attach="background" args={["#080404"]} />
        <fog attach="fog" args={["#1E100A", 5, 14]} />
        <hemisphereLight args={["#D9A070", "#140906", 0.6]} />
        <pointLight position={[-1.3, 1.7, 0.6]} color="#FFD9A8" intensity={16} distance={9} decay={1.5} />
        <pointLight position={[1.4, 0.9, -1.2]} color="#FF8A5A" intensity={12} distance={7} decay={1.5} />
        {[-1.6, -0.8, 0, 0.8, 1.6].map((z) => <mesh key={z} position={[0, -0.1, z]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.78, 0.16, 9]} /><Wood color="#4A2C1A" /></mesh>)}
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.95, 0.86, 0.1, 50]} /><meshStandardMaterial color="#B8823A" metalness={0.8} roughness={0.34} /></mesh>
        <mesh position={[0, 0.072, 0]}><cylinderGeometry args={[0.86, 0.86, 0.02, 50]} /><meshStandardMaterial color="#7A5220" metalness={0.8} roughness={0.5} /></mesh>
        {gems.map(({ r, a, d }, i) => <mesh key={i} position={[1.35 * d * Math.cos(a), 0.085 + r * 0.72, 1.35 * d * Math.sin(a)]} rotation={[i, i * 2 + 0.04 * t, i * 3]}><icosahedronGeometry args={[r, 0]} /><meshPhysicalMaterial color="#C4102A" emissive="#7A0414" emissiveIntensity={0.5 + 0.35 * Math.sin(t * 1.6 + i * 2)} roughness={0.08} metalness={0.1} clearcoat={1} flatShading /></mesh>)}
        {[2, 9, 17].map((i) => <Glow key={i} at={[1.35 * gems[i].d * Math.cos(gems[i].a), 0.25, 1.35 * gems[i].d * Math.sin(gems[i].a) + 0.05]} size={0.5 * Math.max(0, Math.sin(t * 1.3 + i))} color="#FFD0C0" opacity={0.9} />)}
      </>
    );
  }
  return (
    <>
      <hemisphereLight args={[cold ? "#8FC0C8" : "#E8B080", "#2A140C", 1]} />
      <Evening cold={cold} near={14} far={66} sun={[11, 12, -80]} hills={false} size={80} />
      <Ridges cold={cold} y={-2} z0={-52} h={13} />
      <directionalLight position={[-6, 8, 8]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.8} />
      {Array.from({ length: 8 }, (_, i) => <group key={i}><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, i * 0.68, 3 - i * 3.4]}><planeGeometry args={[70, i ? 3.5 : 14]} /><meshStandardMaterial map={clay} roughness={1} /></mesh><mesh position={[0, i * 0.68 + 0.34, 1.3 - i * 3.4]} rotation={[-0.2, 0, 0]}><planeGeometry args={[70, 0.76]} /><meshStandardMaterial map={clay} color="#B08A6A" roughness={1} /></mesh></group>)}
      <primitive object={trees} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0.02, 3.4]} scale={[1.8, 1, 1]}><circleGeometry args={[1.9, 40]} /><meshStandardMaterial color={cold ? "#3A5A60" : "#8A5A34"} roughness={0.34} metalness={0.35} /></mesh>
      {/* water lifted by a long balanced pole */}
      <group position={[3.2, 0, 0]}><Log a={[0, 0, 0]} b={[0, 3.2, 0]} r={0.1} color="#5A3E28" /><group position={[0, 3.1, 0]} rotation={[0, 0, 0.24 + 0.2 * Math.sin(t * 1.2)]}><Log a={[-3.6, 0, 0]} b={[2.1, 0, 0]} r={0.055} color="#6A4C30" /><mesh position={[2.1, -0.1, 0]}><boxGeometry args={[0.5, 0.42, 0.42]} />{flat("#5A5248")}</mesh><Log a={[-3.5, 0, 0]} b={[-3.5, -1.9, 0]} r={0.015} color="#8A6A40" /><mesh position={[-3.5, -2, 0]}><cylinderGeometry args={[0.2, 0.14, 0.3, 14]} />{flat("#6A4C2C")}</mesh></group></group>
      {shot.people !== false && <><Crowd kind="both" n={9} a={at(["#6A5A48", "#5A4A3A", "#7A6A54"])} b={at(["#2A1E18", "#3A2A20", "#22262E"])} shade pose={(i) => { const lev = [0, 0, 0, 1, 1, 2, 2, 3, 0][i]; return { at: [[-3.6, -1.1, 1.4, -5, 2.6, -2.4, 5.4, 0.6, 5.6][i], lev * 0.68, [1.9, 1.2, 2.2, -0.9, -1, -4.4, -4.2, -7.6, 1.8][i]], turn: [0.6, -0.4, -2, 1, -1, 0.3, -0.6, 0.4, -1.5][i], lean: 0.03, bow: 0.55 + 0.25 * Math.sin(t * 2.3 + i * 2) }; }} /></>}
      {state === "guard" && <Crowd kind="tommy" n={2} a={KHAKI} shade pose={(i) => ({ at: [i ? 2.2 : -1.4, 4 * 0.68, -11.6], turn: i ? -0.3 : 0.3 })} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={12} y={2.4} spread={24} z0={-9} z1={-36} size={15} opacity={0.13} />
    </>
  );
};
