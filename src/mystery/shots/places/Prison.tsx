import { useMemo } from "react";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { flicker, Glow, Lamp, Mist, V, type P3, type SetProps } from "./parts";
import { Evening, Log, Shade, Sky, useField, useRows, Wood } from "./Mingun";
import { Person } from "./Village";

// A district jail of British Burma, 1881, from the Chief Commissioner's Resolution of 21 April 1882:
// masonry walls round the yard, masonry wards with corrugated iron roofs, a central building with the
// hospital on its upper floor, wells in the yard, and part of the ground once a burial ground. No
// photograph of the Thayetmyo jail was found, so the arrangement is a reconstruction.
// Nobody has a face, and the sick are only shapes under a cloth.

const flat = (color: string, rough = 0.95) => <meshStandardMaterial color={color} roughness={rough} side={THREE.DoubleSide} />;
const iron = <meshStandardMaterial color="#343838" metalness={0.6} roughness={0.5} />;
const PRISONER = { skirt: "#8A7C62", top: "#9C8D70", skin: "#3A2216" };
const WARDER = { skirt: "#1A1512", top: "#241C16", skin: "#2A1A12" };

/** Monsoon rain: two sheets of fine lines that follow each other down. */
const Rain = ({ t, n = 420, box = [30, 14, 26] as P3, at = [0, 0, 0] as P3, k = 0.3, color = "#A9CBD0" }: { t: number; n?: number; box?: P3; at?: P3; k?: number; color?: string }) => {
  const geo = useMemo(() => {
    const p: number[] = [];
    for (let i = 0; i < n; i++) {
      const [x, y, z, l] = [(rnd(i) - 0.5) * box[0], rnd(i + 900) * box[1], (rnd(i + 1800) - 0.5) * box[2], 0.35 + 0.45 * rnd(i + 2700)];
      p.push(x, y, z, x + 0.05 * l, y + l, z);
    }
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  }, []);
  const d = (t * 11) % box[1];
  return (
    <group position={at}>
      {[0, 1].map((i) => <lineSegments key={i} geometry={geo} position={[0, i * box[1] - d, 0]} frustumCulled={false}><lineBasicMaterial color={color} transparent opacity={k} depthWrite={false} /></lineSegments>)}
    </group>
  );
};

const useBrick = (cold: boolean, repeat: [number, number] = [0.32, 0.32]) =>
  useRows(cold ? [38, 40, 40] : [58, 26, 17], cold ? [92, 90, 84] : [142, 76, 48], 26, 9, repeat);

const archHole = (w: number, h: number, x = 0) => {
  const p = new THREE.Path();
  p.moveTo(x - w / 2, 0); p.lineTo(x - w / 2, h - w / 2);
  p.absarc(x, h - w / 2, w / 2, Math.PI, 0, true);
  p.lineTo(x + w / 2, 0); p.lineTo(x - w / 2, 0);
  return p;
};
const slab = (w: number, h: number, depth: number, holes: THREE.Path[] = []) => {
  const s = new THREE.Shape([V(-w / 2, 0), V(w / 2, 0), V(w / 2, h), V(-w / 2, h)]);
  s.holes = holes;
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 });
};

const GateLeaf = ({ side, open }: { side: 1 | -1; open: number }) => (
  <group position={[side * 1.7, 0, 0]} rotation={[0, side * open, 0]}>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-side * (0.21 + i * 0.425), 1.95, 0]}><boxGeometry args={[0.41, 3.9, 0.13]} /><Wood color="#4A3222" /></mesh>)}
    {[0.5, 1.9, 3.2].map((y) => <mesh key={y} position={[-side * 0.85, y, 0.08]}><boxGeometry args={[1.66, 0.16, 0.05]} />{iron}</mesh>)}
    {[0.5, 1.9, 3.2].flatMap((y) => [0.25, 0.65, 1.05, 1.45].map((x) => <mesh key={`${y}${x}`} position={[-side * x, y, 0.12]}><sphereGeometry args={[0.045, 10, 8]} />{iron}</mesh>))}
  </group>
);

/** The gate from outside. state: wall (shut, in the rain; lightning at `eventAt`), leave (it opens at `eventAt` and people walk out), shut (it closes at `eventAt`). */
export const Jail = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "wall";
  const cold = shot.tone === "cold";
  const brick = useBrick(cold);
  const plaster = useRows(cold ? [70, 78, 78] : [96, 74, 52], cold ? [104, 114, 112] : [150, 120, 86], 60, 0, [0.3, 0.3]);
  const wall = useMemo(() => slab(64, 5.6, 0.7, [archHole(4.6, 4.8)]), []);
  const house = useMemo(() => slab(8.4, 7.2, 1.6, [archHole(3.4, 4.2)]), []);
  const T = shot.eventAt ?? 99;
  const open = state === "leave" ? 1.72 * ramp(t, T, 2.2, INOUT) : state === "shut" ? 1.72 * (1 - ramp(t, T, 1.5, (x) => x * x)) : 0;
  const strike = state === "wall" && t > T ? Math.exp(-7 * (t - T)) + 0.7 * Math.exp(-9 * Math.max(0, t - T - 0.22)) * (t - T > 0.22 ? 1 : 0) : 0;
  const rain = state === "wall";
  return (
    <>
      {rain ? (
        <>
          <color attach="background" args={[cold ? "#071014" : "#0E0A09"]} />
          <fog attach="fog" args={[cold ? "#122A31" : "#2A1A14", 12, 62]} />
          <Sky cold />
          <hemisphereLight args={[cold ? "#7FB4BC" : "#A99A94", "#120C0A", 0.75]} />
          <directionalLight position={[-9, 12, 14]} color="#A9CCD2" intensity={0.8 + 9 * strike} />
        </>
      ) : <Evening cold={cold} near={16} far={90} sun={[-20, 7, -70]} hills={false} />}
      {!rain && <directionalLight position={[-9, 9, 16]} color={cold ? "#A9D2D6" : "#FFC890"} intensity={1.1} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[160, 90]} />{flat(cold ? "#161D1C" : "#2A1A12", rain ? 0.42 : 0.95)}</mesh>
      <group position={[0, 0, -0.7]}>
        <mesh geometry={wall}><meshStandardMaterial map={brick} bumpMap={brick} bumpScale={1.4} roughness={0.95} /></mesh>
        <mesh position={[0, 5.7, 0.35]}><boxGeometry args={[64, 0.24, 1]} />{flat(cold ? "#6E7674" : "#8E6A48")}</mesh>
        {Array.from({ length: 12 }, (_, i) => (i - 5.5) * 5).filter((x) => Math.abs(x) > 5).map((x) => <mesh key={x} position={[x, 2.8, 0.8]}><boxGeometry args={[0.8, 5.6, 0.3]} /><meshStandardMaterial map={brick} color="#C9C4BC" roughness={0.95} /></mesh>)}
      </group>
      <group position={[0, 0, -0.9]}>
        <mesh geometry={house}><meshStandardMaterial map={plaster} bumpMap={plaster} bumpScale={0.8} roughness={0.95} /></mesh>
        {[4.75, 6.6, 7.25].map((y, i) => <mesh key={y} position={[0, y, 0.8]}><boxGeometry args={[8.8 + (i ? 0.3 : 0), i === 2 ? 0.3 : 0.16, 2]} />{flat(cold ? "#8C9894" : "#A98660")}</mesh>)}
        {[-2.9, 2.9].map((x) => (
          <group key={x} position={[x, 5.65, 1.62]}>
            <mesh><planeGeometry args={[0.8, 1]} /><meshBasicMaterial color="#070505" /></mesh>
            {[-0.24, 0, 0.24].map((q) => <mesh key={q} position={[q, 0, 0.03]}><cylinderGeometry args={[0.025, 0.025, 1, 8]} />{iron}</mesh>)}
          </group>
        ))}
        {/* the yard seen through the arch */}
        <mesh position={[0, 2.1, -6]}><planeGeometry args={[14, 7]} /><meshBasicMaterial color={state === "wall" ? "#050404" : cold ? "#20393E" : "#6B3C1E"} /></mesh>
        <group position={[0, 0, 0.55]}><GateLeaf side={-1} open={open} /><GateLeaf side={1} open={open} /></group>
      </group>
      {state === "leave" && open > 0.5 && <Glow at={[0, 1.9, -3]} size={8} color={cold ? "#8FC0C6" : "#FFB070"} opacity={0.5} />}
      <Lamp at={[2.75, 3.6, 1.15]} t={t} power={(state === "shut" ? 1 - 0.85 * ramp(t, T + 0.9, 1.4) : 1) * (rain ? 46 : 16)} size={2.6} hidden={state === "leave"} />
      <Log a={[2.75, 3.95, 0.6]} b={[2.75, 3.95, 1.2]} r={0.03} color="#1C1512" />
      {rain && shot.people !== false && <Person at={[-2.7, 0, 1.7]} turn={0.25} dress={WARDER} stick={0} up={[0.1, 0.5]} bend={[0.2, 1.3]} />}
      {state === "leave" && Array.from({ length: 9 }, (_, i) => {
        const s = (t - T - 1.1 - i * 0.62) * 1.15;
        if (s < 0) return null;
        const step = Math.sin(s * 5.4 + i);
        return <Person key={i} at={[(i % 2 ? 0.45 : -0.45) - 0.16 * s, 0.03 * Math.abs(step), -3 + s]} turn={-0.16} lean={0.05} dress={PRISONER} up={[0.32 * step, -0.32 * step]} s={0.98 + 0.05 * rnd(i)} />;
      })}
      {rain && <Rain t={t} box={[34, 13, 22]} at={[0, 0, 8]} k={0.26} />}
      <Mist t={t} color={cold || rain ? "#8FB8BE" : "#E09A58"} n={10} y={0.6} spread={16} z0={8} z1={-1} size={9} opacity={rain ? 0.07 : 0.06} />
    </>
  );
};

const CORR = Array.from({ length: 60 }, (_, i) => (i - 29.5) * 0.3);
/** A long ward: brick, barred arches, a veranda, an iron roof. Runs along z, open side towards +x. */
const Block = ({ at, turn = 0, len = 18, lit, cold, t }: { at: P3; turn?: number; len?: number; lit: number; cold: boolean; t: number }) => {
  const brick = useBrick(cold);
  const face = useMemo(() => slab(len, 3.3, 0.35, Array.from({ length: 7 }, (_, i) => { const h = archHole(1.15, 1.85, (i - 3) * 2.45); return h; })), []);
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <group rotation={[0, Math.PI / 2, 0]}>
        <group position={[0, 0.35, 0]}><mesh geometry={face}><meshStandardMaterial map={brick} bumpMap={brick} bumpScale={1.2} roughness={0.95} /></mesh></group>
        <mesh position={[0, 0.17, 0.9]}><boxGeometry args={[len + 0.6, 0.34, 3.2]} />{flat(cold ? "#4E5654" : "#6E5038")}</mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <group key={i} position={[(i - 3) * 2.45, 1.25, -0.1]}>
            <mesh position={[0, 0.02, -0.25]}><planeGeometry args={[1.4, 2.1]} /><meshBasicMaterial color={i / 7 < lit ? new THREE.Color("#C8671E").multiplyScalar(0.8 * flicker(t + i)) : "#070606"} /></mesh>
            {[-0.42, -0.21, 0, 0.21, 0.42].map((q) => <mesh key={q} position={[q, 0, 0.25]}><cylinderGeometry args={[0.024, 0.024, 1.95, 8]} />{iron}</mesh>)}
          </group>
        ))}
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[(i - 3.5) * 2.45, 1.75, 2.35]}><cylinderGeometry args={[0.07, 0.08, 2.8, 10]} /><Wood color="#4A3222" /></mesh>)}
        {/* roof: two slopes of corrugated iron */}
        {[[1.35, 3.55, 0.42, 3.5], [-1.4, 3.55, -0.42, 3.5]].map(([z, y, r, w], j) => (
          <group key={j} position={[0, y, z - 0.4]} rotation={[r, 0, 0]}>
            <mesh><boxGeometry args={[len + 1, 0.05, w]} /><meshStandardMaterial color={cold ? "#56696C" : "#7A5A44"} metalness={0.35} roughness={0.55} /></mesh>
            {j === 0 && CORR.map((x) => <mesh key={x} position={[x, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, w, 6]} /><meshStandardMaterial color={cold ? "#6A7F82" : "#8E6A50"} metalness={0.35} roughness={0.5} /></mesh>)}
          </group>
        ))}
      </group>
    </group>
  );
};

/** Inside the walls. state: yard (men drawn up in the rain), count (the hospital's upper windows light one by one, `rise` [a, b]), night (nobody about). */
export const JailYard = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "yard";
  const cold = shot.tone === "cold";
  const brick = useBrick(cold);
  const plaster = useRows(cold ? [66, 74, 74] : [96, 72, 50], cold ? [100, 110, 108] : [148, 116, 82], 60, 0, [0.3, 0.3]);
  const [r0, r1] = shot.rise ?? [0.3, 0.3];
  const lit = mix(r0, r1, ramp(t, 0.2, dur - 0.6, (x) => x));
  const front = useMemo(() => slab(13, 4, 0.4, [-4.8, -2.4, 0, 2.4, 4.8].map((x) => archHole(1.5, 2.9, x))), []);
  return (
    <>
      <color attach="background" args={[cold ? "#071014" : "#120B08"]} />
      <fog attach="fog" args={[cold ? "#122A31" : "#33201A", 13, 60]} />
      <Sky cold={cold} />
      <hemisphereLight args={[cold ? "#8CBCC4" : "#D9A078", "#140D0A", 0.8]} />
      <directionalLight position={[-7, 11, 9]} color={cold ? "#A9D2D6" : "#FFC890"} intensity={1.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[120, 90]} />{flat(cold ? "#1B2322" : "#38241A", 0.45)}</mesh>
      <mesh position={[0, 2.8, -26]}><boxGeometry args={[70, 5.6, 0.6]} /><meshStandardMaterial map={brick} color="#8A8480" roughness={1} /></mesh>
      <Block at={[-9.2, 0, -7]} lit={0.45} cold={cold} t={t} />
      <Block at={[9.2, 0, -7]} turn={Math.PI} lit={0.3} cold={cold} t={t} />
      {/* the central building, hospital above */}
      <group position={[0, 0, -20]}>
        <mesh geometry={front}><meshStandardMaterial map={plaster} roughness={0.95} /></mesh>
        <mesh position={[0, 2, -1.2]}><planeGeometry args={[12.6, 4]} /><meshBasicMaterial color="#080606" /></mesh>
        <mesh position={[0, 5.9, -1.2]}><boxGeometry args={[13, 3.8, 3]} /><meshStandardMaterial map={plaster} roughness={0.95} /></mesh>
        <mesh position={[0, 4.05, 0.3]}><boxGeometry args={[13.6, 0.22, 1.1]} />{flat(cold ? "#8C9894" : "#A98660")}</mesh>
        {[-5, -3, -1, 1, 3, 5].map((x, i) => {
          const on = Math.min(1, Math.max(0, lit * 6 - i));
          return (
            <group key={x} position={[x, 5.85, 0.32]}>
              <mesh><planeGeometry args={[1.05, 1.9]} /><meshBasicMaterial color={new THREE.Color("#1A0D08").lerp(new THREE.Color("#FF9A3C"), on * flicker(t + i * 3))} fog={false} /></mesh>
              <mesh position={[0, 0, 0.04]}><boxGeometry args={[0.07, 1.9, 0.04]} /><Wood color="#2C1C12" /></mesh>
              <mesh position={[0, 0.2, 0.04]}><boxGeometry args={[1.05, 0.07, 0.04]} /><Wood color="#2C1C12" /></mesh>
              {on > 0.02 && <Glow at={[0, 0, 0.4]} size={4.2} color="#FF9A3C" opacity={0.42 * on} />}
            </group>
          );
        })}
        <mesh position={[0, 8.6, -1.2]} rotation={[0, Math.PI / 4, 0]} scale={[1.55, 1, 0.5]}><coneGeometry args={[6.6, 1.9, 4]} /><meshStandardMaterial color={cold ? "#4C5E61" : "#6E503C"} roughness={0.6} metalness={0.3} /></mesh>
      </group>
      {state === "yard" && shot.people !== false && [0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4, 5].map((c) => (
        <Person key={`${r}${c}`} at={[(c - 2.5) * 1.05 + 0.12 * rnd(r * 7 + c), 0, -3.6 - r * 1.7]} turn={Math.PI + 0.12 * (rnd(r + c * 9) - 0.5)} dress={PRISONER} lean={0.04 + 0.05 * rnd(c + r * 3)} s={0.96 + 0.08 * rnd(c * 3 + r)} />
      )))}
      {state === "yard" && shot.people !== false && <Person at={[4.4, 0, -2.4]} turn={-1.9} dress={WARDER} up={[0.1, 0.9]} bend={[0.2, 0.9]} />}
      <Lamp at={[4.9, 1.4, -2.7]} t={t} power={state === "yard" ? 24 : 0.01} size={1.8} hidden={state !== "yard"} />
      <pointLight position={[0, 5.5, -16.5]} color="#FF9A3C" intensity={60 * lit} distance={24} decay={1.6} />
      <Rain t={t} box={[26, 12, 20]} at={[0, 0, -3]} k={0.2} />
      <Mist t={t} color={cold ? "#8FC0C6" : "#D99A68"} n={10} y={0.7} spread={12} z0={-2} z1={-18} size={9} opacity={0.07} />
    </>
  );
};

// ---------------------------------------------------------------- the ward at night

const CLOTH = new THREE.SphereGeometry(1, 20, 14);
/** Someone asleep under a cotton cloth, seen only as a shape. Head towards -x of the group. */
const Sleeper = ({ at, turn, seed, there, breath, mark }: { at: P3; turn: number; seed: number; there: number; breath: number; mark: number }) => {
  const c = new THREE.Color(["#A89878", "#B5A585", "#9A8C72"][seed % 3]).lerp(new THREE.Color("#B5301A"), mark * 0.75);
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <mesh position={[0.1, 0.02, 0]}><boxGeometry args={[1.95, 0.03, 0.66]} />{flat("#6E5434")}</mesh>
      {there > 0.02 ? (
        <group>
          <mesh geometry={CLOTH} position={[-0.32, 0.12, 0]} scale={[0.42, 0.155 * (1 + breath), 0.24]}><meshStandardMaterial color={c} roughness={1} /></mesh>
          <mesh geometry={CLOTH} position={[0.25, 0.1, 0.02]} scale={[0.5, 0.13, 0.2]}><meshStandardMaterial color={c} roughness={1} /></mesh>
          <mesh geometry={CLOTH} position={[0.78, 0.12, 0]} scale={[0.13, 0.13, 0.13]}><meshStandardMaterial color={c} roughness={1} /></mesh>
          <mesh position={[-0.86, 0.13, 0.01]} scale={[1.1, 0.9, 0.92]}><sphereGeometry args={[0.115, 16, 12]} />{flat("#140C0A", 0.7)}</mesh>
          <mesh position={[-0.86, 0.045, 0]}><boxGeometry args={[0.2, 0.08, 0.34]} /><Wood color="#5A3E28" /></mesh>
          {mark > 0.02 && <Glow at={[-0.1, 0.35, 0]} size={1.5} color="#FF3A1C" opacity={0.42 * mark} />}
        </group>
      ) : <mesh position={[-0.6, 0.07, 0]} rotation={[0, 0.1, 0]}><boxGeometry args={[0.34, 0.08, 0.42]} />{flat("#A89878")}</mesh>}
    </group>
  );
};

const ORDER = [9, 10, 4, 15, 8, 11, 3, 16, 5, 14, 2, 17, 7, 12, 1, 18, 6, 13, 0, 19];
/** A sleeping ward. state: sleep; spread (`rise` [a, b]: how many are marked in red); out (`rise`: how many of the small lamps by the mats have gone out, and the mats with them);
 *  crowd (men lie in the gangway too, more from `eventAt`); empty (only the mats, by day). */
export const Ward = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "sleep";
  const cold = shot.tone === "cold";
  const day = state === "empty";
  const wall = useRows(cold ? [44, 54, 56] : [74, 54, 38], cold ? [76, 90, 90] : [122, 94, 66], 44, 0, [5, 1]);
  const [r0, r1] = shot.rise ?? [0, state === "out" || state === "spread" ? 1 : 0];
  const k = mix(r0, r1, ramp(t, shot.eventAt ?? 0.4, dur - (shot.eventAt ?? 0.4) - 0.7, state === "spread" ? (x) => x * x : (x) => x)) * 20;
  const rows = Array.from({ length: 20 }, (_, i) => ({ side: i % 2 ? 1 : -1, z: 1.6 - Math.floor(i / 2) * 1.35 }));
  const extra = state === "crowd" ? 11 : 0;
  const light = cold ? "#9FD0D8" : "#FFC98A";
  return (
    <>
      <color attach="background" args={["#060505"]} />
      <fog attach="fog" args={[cold ? "#0D1E24" : "#1E100A", 5, 24]} />
      <hemisphereLight args={[light, "#120A07", day ? 1 : 0.34]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}><planeGeometry args={[9, 26]} />{flat(cold ? "#2A3130" : "#4A3022", 0.8)}</mesh>
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * 4, 1.9, -6]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[26, 3.8]} /><meshStandardMaterial map={wall} roughness={0.96} /></mesh>
          {/* the low brick platform they sleep on */}
          <mesh position={[d * 2.95, 0.2, -5.5]}><boxGeometry args={[2.1, 0.4, 17]} />{flat(cold ? "#4C5553" : "#7A5840")}</mesh>
          {Array.from({ length: 5 }, (_, i) => (
            <group key={i} position={[d * 3.95, 2.3, 0.6 - i * 3.2]} rotation={[0, -d * Math.PI / 2, 0]}>
              <mesh><planeGeometry args={[1.1, 1.15]} /><meshBasicMaterial color={day ? (cold ? "#C4DEE0" : "#FFDDA8") : "#1B3A44"} fog={false} /></mesh>
              {[-0.41, -0.2, 0, 0.2, 0.41].map((q) => <mesh key={q} position={[q, 0, 0.05]}><cylinderGeometry args={[0.024, 0.024, 1.2, 8]} />{iron}</mesh>)}
              {day && <Glow at={[0, 0, 0.3]} size={2.6} color={light} opacity={0.3} />}
            </group>
          ))}
        </group>
      ))}
      <mesh position={[0, 2, -16]}><planeGeometry args={[9, 5]} /><meshStandardMaterial map={wall} roughness={0.96} /></mesh>
      {Array.from({ length: 6 }, (_, i) => 1 - i * 3.2).map((z) => (
        <group key={z}>
          <Log a={[-4, 3.5, z]} b={[4, 3.5, z]} r={0.09} color="#4A3222" />
          <Log a={[-4, 3.5, z]} b={[0, 5, z]} r={0.07} color="#3E2A1C" />
          <Log a={[4, 3.5, z]} b={[0, 5, z]} r={0.07} color="#3E2A1C" />
          <Log a={[0, 3.5, z]} b={[0, 5, z]} r={0.06} color="#3E2A1C" />
        </group>
      ))}
      {[-1, 1].map((d) => <mesh key={d} position={[d * 2.05, 4.35, -6]} rotation={[0, 0, -d * 0.36]}><boxGeometry args={[4.5, 0.05, 26]} />{flat(cold ? "#1D2A2C" : "#2C1D15")}</mesh>)}
      {rows.map(({ side, z }, i) => {
        const rank = ORDER.indexOf(i);
        const hit = Math.min(1, Math.max(0, k - rank));
        const gone = state === "out" ? hit : 0;
        return (
          <group key={i}>
            <Sleeper at={[side * 2.95, 0.41, z]} turn={side > 0 ? Math.PI : 0} seed={i} there={day ? 0 : gone > 0.6 ? 0 : 1} breath={0.05 * Math.sin(t * 1.5 + i * 1.7)} mark={state === "spread" ? hit : 0} />
            {state === "out" && (
              <group position={[side * 1.72, 0.41, z + 0.42]}>
                <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.07, 0.045, 0.07, 16]} />{flat("#7A4A2C")}</mesh>
                {gone < 0.98 && <><mesh position={[0, 0.12, 0]} scale={[0.6, 1.5 * flicker(t + i) * (1 - gone), 0.6]}><sphereGeometry args={[0.03, 10, 8]} /><meshBasicMaterial color="#FFD08A" fog={false} /></mesh><Glow at={[0, 0.14, 0]} size={1.15 * (1 - gone)} color="#FF9A3C" opacity={0.8 * flicker(t + i * 2)} /></>}
                {gone > 0.3 && <Glow at={[0.02 * Math.sin(t * 3 + i), 0.2 + 0.5 * gone, 0]} size={0.5} color="#9AA6A8" opacity={0.1 * (1.1 - gone)} />}
              </group>
            )}
          </group>
        );
      })}
      {Array.from({ length: extra }, (_, i) => (
        <group key={i} position={[0, 0.7 * (1 - ramp(t, (shot.eventAt ?? 0) + i * 0.28, 0.5)) - (t < (shot.eventAt ?? 0) + i * 0.28 ? 40 : 0), 0]}>
          <Sleeper at={[(i % 2 ? 0.75 : -0.75) + 0.1 * rnd(i), 0.02, 1.9 - Math.floor(i / 2) * 1.9 - (i % 2) * 0.4]} turn={Math.PI / 2 * (i % 2 ? 1 : -1) + 0.1 * (rnd(i + 4) - 0.5)} seed={i + 5} there={1} breath={0.05 * Math.sin(t * 1.4 + i)} mark={0} />
        </group>
      ))}
      {state === "crowd" && [-1, 1].flatMap((d) => [0, 1, 2, 3, 4, 5, 6].map((i) => <Sleeper key={`${d}${i}`} at={[d * 2.95, 0.41, 0.95 - i * 1.35]} turn={d > 0 ? 0 : Math.PI} seed={i} there={1} breath={0.04 * Math.sin(t * 1.6 + i)} mark={0} />))}
      {!day && <Lamp at={[0, 2.7, -7]} t={t} power={(cold ? 9 : 22) * (state === "out" ? mix(1, 0.35, Math.min(1, k / 20)) : 1)} size={1.8} />}
      {!day && <Log a={[0, 2.78, -7]} b={[0, 3.5, -7.4]} r={0.012} color="#1C1512" />}
      {!day && <pointLight position={[0.3, 2.6, 0.6]} color={light} intensity={state === "out" ? mix(9, 2.5, Math.min(1, k / 20)) : cold ? 7 : 9} distance={9} decay={1.6} />}
      {!day && <pointLight position={[0, 2.5, -13]} color={light} intensity={7} distance={8} decay={1.6} />}
      {day && <directionalLight position={[-8, 7, 3]} color={light} intensity={1.6} />}
      <Mist t={t} color={light} n={7} y={0.9} spread={3} z0={1} z1={-12} size={4} opacity={0.045} />
    </>
  );
};

// ---------------------------------------------------------------- the well and the ground under the jail

/** state: lime (looking down the shaft; the water clouds over at `eventAt`), graves (the ground cut open; old graves show at `eventAt`). */
export const JailWell = ({ shot, t }: SetProps) => {
  const T = shot.eventAt ?? 99;
  const k = ramp(t, T, 1.8, INOUT);
  const brick = useRows([44, 44, 42], [104, 98, 88], 18, 16, [2, 3]);
  const wallB = useBrick(true);
  const soil = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    const down = g.createLinearGradient(0, 0, 0, 512);
    ["#4A3020", "#3A2519", "#2E2019", "#1C1614"].forEach((x, i) => down.addColorStop([0, 0.18, 0.55, 1][i], x));
    g.fillStyle = down; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = rnd(i) > 0.5 ? `rgba(190,150,105,${0.14 * rnd(i + 5)})` : `rgba(0,0,0,${0.3 * rnd(i + 9)})`; g.beginPath(); g.ellipse(rnd(i + 31) * 1024, rnd(i + 71) * 512, 1 + 5 * rnd(i + 3), 1 + 3 * rnd(i + 8), 0, 0, 7); g.fill(); }
    for (const y of [70, 150, 270, 390]) { g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 10 * Math.sin(x / 90 + y) + 5 * Math.sin(x / 31)); g.stroke(); }
    const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; return m;
  }, []);
  if ((shot.state ?? "lime") === "lime") {
    const water = new THREE.Color("#0B2A30").lerp(new THREE.Color("#A9B8AC"), 0.82 * k);
    return (
      <>
        <color attach="background" args={["#040606"]} />
        <hemisphereLight args={["#9FC8CC", "#0A0F10", 0.55]} />
        <directionalLight position={[-3, 9, 4]} color="#E8D9B8" intensity={1.5} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.25, 14, 64]} />{flat("#3A2B20", 0.8)}</mesh>
        <mesh position={[0, -3.2, 0]}><cylinderGeometry args={[1.05, 1.05, 7.6, 56, 1, true]} /><meshStandardMaterial map={brick} bumpMap={brick} bumpScale={2} roughness={0.95} side={THREE.BackSide} /></mesh>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[1.42, 1.5, 0.75, 56, 1, true]} /><meshStandardMaterial map={brick} roughness={0.95} /></mesh>
        <mesh position={[0, 0.68, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.05, 1.44, 56]} />{flat("#8E8474", 0.85)}</mesh>
        <mesh position={[0, -2.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.05, 56]} /><meshStandardMaterial color={water} roughness={0.16} metalness={0.15} /></mesh>
        {[0, 1, 2].map((i) => { const q = ((t * 0.42 + i / 3) % 1); return <mesh key={i} position={[0.1, -2.585, 0.1]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.95 * q, 0.95 * q + 0.018, 48]} /><meshBasicMaterial color="#D8ECEA" transparent opacity={0.4 * (1 - q)} /></mesh>; })}
        {Array.from({ length: 16 }, (_, i) => <Glow key={i} at={[Math.cos(i * 2.4) * 0.8 * rnd(i), -2.5, Math.sin(i * 2.4) * 0.8 * rnd(i)]} size={0.5 + 0.9 * k} color="#E6EEE2" opacity={0.13 * k} />)}
        {/* bucket on its rope */}
        <Log a={[-2.2, 2.6, 0]} b={[2.2, 2.6, 0]} r={0.08} color="#5A3E28" />
        <Log a={[0.1, 2.6, 0]} b={[0.1, -1.5 + 0.18 * t, 0]} r={0.014} color="#B08E5A" />
        <group position={[0.1, -1.95 + 0.18 * t, 0]} rotation={[0.04 * Math.sin(t * 1.4), 0, 0.05 * Math.sin(t * 1.1)]}>
          <mesh><cylinderGeometry args={[0.24, 0.19, 0.4, 24, 1, true]} /><Wood color="#6E4E32" /></mesh>
          <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.225, 24]} /><meshStandardMaterial color={water} roughness={0.2} /></mesh>
          {[-0.12, 0.12].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.225 + y * 0.1, 0.012, 8, 30]} />{iron}</mesh>)}
          <mesh position={[0, 0.2, 0]}><torusGeometry args={[0.22, 0.011, 8, 24, Math.PI]} />{iron}</mesh>
        </group>
        <pointLight position={[0.4, 0.6, 0.5]} color="#CFE6E4" intensity={5} distance={7} decay={1.4} />
      </>
    );
  }
  const graves: [number, number, number][] = [[-7.4, -1.7, 0.1], [-4.9, -2.3, -0.06], [-2.6, -1.6, 0.05], [2.7, -2.0, -0.08], [5.2, -1.5, 0.04], [7.8, -2.4, 0.07], [-6.3, -3.6, -0.04], [-3.4, -3.8, 0.08], [3.9, -3.7, 0.03], [6.7, -3.9, -0.07]];
  return (
    <>
      <color attach="background" args={["#071014"]} />
      <fog attach="fog" args={["#122A31", 16, 60]} />
      <Sky cold />
      <hemisphereLight args={["#8CBCC4", "#1A120E", 0.8]} />
      <directionalLight position={[-5, 8, 14]} color="#B9D8DA" intensity={1.25} />
      {/* above: the wall and a ward */}
      <mesh position={[0, 0, -10]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 20]} />{flat("#1C2422", 0.6)}</mesh>
      <mesh position={[0, 2.6, -9]}><boxGeometry args={[60, 5.2, 0.6]} /><meshStandardMaterial map={wallB} roughness={0.95} /></mesh>
      <mesh position={[0, 5.3, -9]}><boxGeometry args={[60, 0.24, 0.9]} />{flat("#6E7674")}</mesh>
      <group position={[-6.4, 0, -4.4]}>
        <mesh position={[0, 1.4, 0]}><boxGeometry args={[6.4, 2.8, 3]} /><meshStandardMaterial map={wallB} roughness={0.95} /></mesh>
        <mesh position={[0, 3, 0.9]} rotation={[0.42, 0, 0]}><boxGeometry args={[7, 0.06, 2.6]} /><meshStandardMaterial color="#5C7074" metalness={0.3} roughness={0.5} /></mesh>
        {[-2, 0, 2].map((x) => <group key={x} position={[x, 1.4, 1.52]}><mesh><planeGeometry args={[0.9, 1.2]} /><meshBasicMaterial color={new THREE.Color("#D9782A").multiplyScalar(flicker(t + x))} /></mesh>{[-0.3, 0, 0.3].map((q) => <mesh key={q} position={[q, 0, 0.04]}><cylinderGeometry args={[0.025, 0.025, 1.25, 8]} />{iron}</mesh>)}<Glow at={[0, 0, 0.3]} size={2.6} color="#FF9A3C" opacity={0.4} /></group>)}
      </group>
      {/* the cut face of the ground */}
      <mesh position={[0, -5, 0]}><planeGeometry args={[40, 10]} /><meshStandardMaterial map={soil} bumpMap={soil} bumpScale={3} roughness={1} /></mesh>
      <mesh position={[0, -0.04, 0.03]}><boxGeometry args={[40, 0.14, 0.1]} />{flat("#2E3A2C")}</mesh>
      {graves.map(([x, y, r], i) => {
        const g = ramp(t, T + i * 0.16, 1.1, INOUT);
        return (
          <group key={i} position={[x, y, 0.03]} rotation={[0, 0, r]}>
            <mesh scale={[1, 1, 0.3]}><boxGeometry args={[1.95, 0.52, 0.5]} />{flat("#120D0B")}</mesh>
            <mesh position={[-0.05, -0.06, 0.12]} scale={[0.68, 0.13, 0.1]}><sphereGeometry args={[1, 22, 14]} /><meshStandardMaterial color="#8C8674" emissive="#9FD0D8" emissiveIntensity={0.75 * g} roughness={1} transparent opacity={0.15 + 0.85 * g} /></mesh>
            <mesh position={[-0.78, -0.05, 0.12]} scale={[1, 1, 0.7]}><sphereGeometry args={[0.13, 18, 14]} /><meshStandardMaterial color="#8C8674" emissive="#9FD0D8" emissiveIntensity={0.75 * g} roughness={1} transparent opacity={0.15 + 0.85 * g} /></mesh>
            <Glow at={[0, 0, 0.3]} size={3.6} color="#8FD0D8" opacity={0.26 * g} />
          </group>
        );
      })}
      {/* the well, cut in half */}
      <group>
        <mesh position={[0, -2.9, 0.02]}><cylinderGeometry args={[0.8, 0.8, 5.8, 40, 1, true, Math.PI / 2, Math.PI]} /><meshStandardMaterial map={brick} roughness={0.95} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -2.9, 0.035]}><planeGeometry args={[1.5, 5.8]} /><meshStandardMaterial map={brick} color="#8C8C88" roughness={0.95} /></mesh>
        {[-0.84, 0.84].map((x) => <mesh key={x} position={[x, -2.6, 0.08]}><boxGeometry args={[0.17, 6.4, 0.12]} /><meshStandardMaterial map={brick} roughness={0.95} /></mesh>)}
        <mesh position={[0, -5, 0.09]}><planeGeometry args={[1.52, 1.6]} /><meshStandardMaterial color="#7E9A98" emissive="#2F5A60" emissiveIntensity={0.5} roughness={0.3} /></mesh>
        <mesh position={[0, 0.35, -0.4]}><cylinderGeometry args={[0.95, 1, 0.75, 36, 1, true]} /><meshStandardMaterial map={brick} roughness={0.95} side={THREE.DoubleSide} /></mesh>
        <Log a={[-1.1, 0, -0.4]} b={[-1.1, 2, -0.4]} r={0.06} color="#4A3222" /><Log a={[1.1, 0, -0.4]} b={[1.1, 2, -0.4]} r={0.06} color="#4A3222" /><Log a={[-1.25, 1.95, -0.4]} b={[1.25, 1.95, -0.4]} r={0.06} color="#5A3E28" />
        <Log a={[0, 1.95, -0.4]} b={[0, -3.6, 0.12]} r={0.012} color="#B08E5A" />
      </group>
      <Mist t={t} color="#8FC0C6" n={8} y={0.5} spread={12} z0={-1} z1={-7} size={7} opacity={0.08} />
    </>
  );
};

// ---------------------------------------------------------------- the doctor's desk

const BOTTLE = [V(0, 0), V(0.085, 0), V(0.09, 0.02), V(0.09, 0.2), V(0.075, 0.235), V(0.034, 0.265), V(0.032, 0.31), V(0.042, 0.315), V(0.042, 0.335), V(0, 0.335)];
const Bottle = ({ at, s = 1, color, full = 0.6, tip = 0, turn = 0 }: { at: P3; s?: number; color: string; full?: number; tip?: number; turn?: number }) => (
  <group position={at} rotation={[0, turn, 0]} scale={s}>
    {/* it goes over on the edge of its base */}
    <group position={[0.09, 0, 0]} rotation={[0, 0, -tip]}><group position={[-0.09, 0, 0]}>
      <mesh><latheGeometry args={[BOTTLE, 30]} /><meshStandardMaterial color={color} transparent opacity={0.62} roughness={0.12} metalness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      {full > 0 && tip < 0.3 && <mesh position={[0, 0.02 + full * 0.09, 0]}><cylinderGeometry args={[0.08, 0.08, full * 0.18, 24]} /><meshStandardMaterial color={color} roughness={0.4} emissive={color} emissiveIntensity={0.25} /></mesh>}
      <mesh position={[0, 0.355, 0]}><cylinderGeometry args={[0.034, 0.028, 0.06, 14]} />{flat("#8A6238")}</mesh>
      <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.0915, 0.0915, 0.1, 30, 1, true, -0.8, 1.6]} />{flat("#D9C79A")}</mesh>
    </group></group>
  </group>
);

const usePage = (seed: number, lines: number) => useMemo(() => {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 724;
  const g = c.getContext("2d")!;
  g.fillStyle = "#E4D3A8"; g.fillRect(0, 0, 512, 724);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(110,70,30,${0.07 * rnd(i + seed)})`; g.fillRect(rnd(i + seed + 5) * 512, rnd(i + seed + 77) * 724, 3 + 9 * rnd(i), 2); }
  g.fillStyle = "rgba(50,28,16,0.62)"; // strokes, not words: the text is not known
  for (let l = 0; l < lines; l++) {
    let x = 54;
    const end = l % 6 === 5 ? 280 : 458;
    while (x < end) { const w = 18 + 44 * rnd(seed + l * 13 + x); g.fillRect(x, 96 + l * 30, Math.min(w, end - x), 5); x += w + 11; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}, []);

/** Falls the last stretch and settles, a little late on one side. */
const Sheet = ({ at, turn, t, from, map, size = [0.72, 1.0], children }: { at: P3; turn: number; t: number; from: number; map: THREE.Texture; size?: [number, number]; children?: JSX.Element }) => {
  const k = ramp(t, from, 0.55, (x) => x * x * (3 - 2 * x));
  if (t < from) return null;
  return <group position={[at[0] + 0.5 * (1 - k), at[1] + 0.9 * (1 - k), at[2] + 0.5 * (1 - k)]} rotation={[0.25 * (1 - k), turn + 0.5 * (1 - k), 0.2 * (1 - k)]}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={size} /><meshStandardMaterial map={map} roughness={0.95} side={THREE.DoubleSide} /></mesh>{children}</group>;
};

const Microscope = () => {
  const brass = <meshStandardMaterial color="#C8953A" metalness={0.75} roughness={0.3} />;
  return (
    <group>
      <mesh position={[0, 0.03, 0.02]}><boxGeometry args={[0.36, 0.05, 0.42]} />{brass}</mesh>
      <mesh position={[0, 0.27, -0.13]} rotation={[-0.1, 0, 0]}><boxGeometry args={[0.07, 0.46, 0.06]} />{brass}</mesh>
      <mesh position={[0, 0.3, 0.04]}><boxGeometry args={[0.26, 0.022, 0.24]} /><meshStandardMaterial color="#1C1512" roughness={0.5} /></mesh>
      <mesh position={[0, 0.17, 0.05]} rotation={[-0.7, 0, 0]}><cylinderGeometry args={[0.065, 0.065, 0.012, 26]} /><meshStandardMaterial color="#E8F0EC" metalness={0.9} roughness={0.08} /></mesh>
      <group position={[0, 0.5, 0.02]} rotation={[-0.04, 0, 0]}>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.052, 0.052, 0.42, 26]} />{brass}</mesh>
        <mesh position={[0, 0.41, 0]}><cylinderGeometry args={[0.062, 0.05, 0.06, 26]} /><meshStandardMaterial color="#1C1512" roughness={0.4} /></mesh>
        <mesh position={[0, -0.07, 0]}><cylinderGeometry args={[0.034, 0.02, 0.11, 20]} />{brass}</mesh>
        <mesh position={[0, 0.1, -0.09]}><boxGeometry args={[0.05, 0.3, 0.14]} />{brass}</mesh>
        {[-1, 1].map((d) => <mesh key={d} position={[d * 0.075, 0.03, -0.12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.045, 0.045, 0.03, 22]} />{brass}</mesh>)}
      </group>
    </group>
  );
};

/** state: medicine (a row of bottles; one goes over at `eventAt`), order (a sealed paper is buried by others from `eventAt`), microscope, ledger (names in a register fade from `eventAt`). */
export const Desk = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "medicine";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const [p1, p2, p3] = [usePage(3, 19), usePage(40, 17), usePage(90, 20)];
  const s = Math.max(0, t - T);
  const tip = Math.min(Math.PI / 2, 0.05 * s + 5.4 * s * s);
  const light = cold ? "#A6D0D8" : "#FFDCA8";
  const glass = ["#6B3A14", "#23504A", "#6B3A14", "#3C5A2A", "#24465A", "#6B3A14", "#23504A"];
  return (
    <>
      <color attach="background" args={["#0A0605"]} />
      <fog attach="fog" args={[cold ? "#0A161B" : "#1A0D08", 4, 11]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", 0.6]} />
      <directionalLight position={[-3, 4, 3]} color={light} intensity={0.9} />
      <mesh position={[0, 1.6, -1.9]}><planeGeometry args={[14, 7]} />{flat(cold ? "#182629" : "#2C1A11")}</mesh>
      <mesh position={[0, -0.06, 0]}><boxGeometry args={[5.4, 0.12, 2.4]} /><Wood color="#6B4329" /></mesh>
      {[-0.9, -0.3, 0.3, 0.9].map((z) => <mesh key={z} position={[0, 0.002, z]}><boxGeometry args={[5.4, 0.002, 0.008]} />{flat("#24140C")}</mesh>)}
      {state === "medicine" && (
        <>
          {glass.map((c, i) => <Bottle key={i} at={[(i - 3) * 0.33, 0, -0.32 + 0.09 * (i % 2)]} s={0.95 + 0.4 * rnd(i + 2)} color={c} full={0.25 + 0.6 * rnd(i + 8)} turn={0.4 * (rnd(i) - 0.5)} />)}
          <Bottle at={[0.12 + (tip >= Math.PI / 2 ? 0.16 * (1 - Math.exp(-2 * (s - 0.52))) : 0), tip >= Math.PI / 2 ? 0.005 : 0, 0.34]} s={1.25} color="#7A4214" full={0.12} tip={tip} turn={0.2} />
          <mesh position={[-0.62, 0.012, 0.42]} rotation={[-Math.PI / 2, 0, 0.3]}><planeGeometry args={[0.52, 0.72]} /><meshStandardMaterial map={p1} roughness={0.95} /></mesh>
          <group position={[-0.5, 0.035, 0.5]} rotation={[0, 0.7, 0]}><mesh scale={[1.5, 0.3, 1]}><sphereGeometry args={[0.05, 18, 12]} /><meshStandardMaterial color="#C9CBC4" metalness={0.85} roughness={0.25} /></mesh><Log a={[0.06, 0, 0]} b={[0.42, 0.01, 0]} r={0.011} color="#C9CBC4" /></group>
        </>
      )}
      {state === "order" && (
        <>
          <group position={[0, 0.012, 0.15]} rotation={[0, 0.12, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.95, 1.25]} /><meshStandardMaterial map={p1} roughness={0.95} /></mesh>
            <mesh position={[0.28, 0.014, 0.42]}><cylinderGeometry args={[0.085, 0.09, 0.028, 26]} /><meshStandardMaterial color="#B5281A" roughness={0.4} /></mesh>
            <mesh position={[0.28, 0.03, 0.42]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.055, 0.007, 8, 24]} /><meshStandardMaterial color="#D8452E" roughness={0.4} /></mesh>
          </group>
          {[[-0.35, 0.3, 0.5], [0.42, -0.24, 0.35], [-0.12, 0.05, -0.15], [0.2, 0.34, 0.3], [-0.05, -0.12, 0.4]].map(([x, r, z], i) => <Sheet key={i} at={[x, 0.03 + i * 0.012, z - 0.2]} turn={r} t={t} from={T + i * 0.42} map={[p2, p3, p1, p2, p3][i]} size={[0.95, 1.25]} />)}
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-1.35, 0.05 + i * 0.09, -0.35]} rotation={[0, 0.1 - i * 0.09, 0]}><boxGeometry args={[0.8, 0.08, 0.58]} />{flat(["#5E1712", "#2C3A34", "#6B4A22", "#33261E"][i], 0.6)}</mesh>)}
        </>
      )}
      {state === "microscope" && (
        <>
          <group position={[0, 0, 0]} rotation={[0, -0.55, 0]} scale={1.35}><Microscope /></group>
          <mesh position={[-0.85, 0.012, 0.3]} rotation={[-Math.PI / 2, 0, 0.25]}><planeGeometry args={[0.72, 1]} /><meshStandardMaterial map={p2} roughness={0.95} /></mesh>
          {[0, 1, 2].map((i) => <Bottle key={i} at={[0.85 + i * 0.3, 0, -0.4 + 0.12 * i]} color={glass[i + 1]} full={0.5} />)}
        </>
      )}
      {state === "ledger" && (
        <group position={[0, 0.03, 0.1]} rotation={[0, 0.05, 0]}>
          <mesh position={[0, -0.005, 0]}><boxGeometry args={[2.5, 0.05, 1.66]} />{flat("#4A1812", 0.6)}</mesh>
          {[-1, 1].map((d) => (
            <group key={d} position={[d * 0.6, 0.045, 0]} rotation={[0, 0, d * 0.035]}>
              <mesh><boxGeometry args={[1.18, 0.05, 1.56]} />{flat("#D8C596")}</mesh>
              <mesh position={[0, 0.027, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.16, 1.54]} />{flat("#E4D3A8")}</mesh>
              {[-0.3, 0.26].map((x) => <mesh key={x} position={[x, 0.029, 0]}><boxGeometry args={[0.005, 0.002, 1.5]} />{flat("#B5583A")}</mesh>)}
              {Array.from({ length: 15 }, (_, r) => {
                const z = -0.66 + r * 0.096;
                const gone = ramp(t, T + (r + (d > 0 ? 15 : 0)) * Math.max(0.04, (dur - T - 1) / 34), 0.8, INOUT);
                return (
                  <group key={r}>
                    <mesh position={[0, 0.0285, z + 0.03]}><boxGeometry args={[1.12, 0.001, 0.003]} />{flat("#9A8A62")}</mesh>
                    {[[-0.44, 0.13], [-0.12, 0.2 + 0.1 * rnd(r + d)], [0.1, 0.12 * rnd(r + 40)], [0.4, 0.16]].map(([x, w], j) => <mesh key={j} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, 0.02 * (rnd(r + j) - 0.5)]}><planeGeometry args={[Math.max(0.03, w), 0.018 + 0.008 * rnd(r * 3 + j)]} /><meshBasicMaterial color="#2A170E" transparent opacity={0.85 * (1 - gone)} /></mesh>)}
                  </group>
                );
              })}
            </group>
          ))}
          <group position={[1.62, 0.02, 0.35]} rotation={[0, 0.5, 0]}><Log a={[0, 0.01, -0.35]} b={[0, 0.01, 0.35]} r={0.014} color="#8A6238" /><mesh position={[0, 0.01, 0.39]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.014, 0.08, 10]} /><meshStandardMaterial color="#C9CBC4" metalness={0.8} roughness={0.3} /></mesh></group>
        </group>
      )}
      {/* oil lamp on the desk */}
      <group position={[1.55, 0, -0.75]}>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.09, 0.15, 0.2, 24]} /><meshStandardMaterial color="#C8953A" metalness={0.7} roughness={0.35} /></mesh>
        <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.06, 0.09, 0.42, 24, 1, true]} /><meshStandardMaterial color="#FFE2B0" transparent opacity={0.2} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <Lamp at={[0, 0.36, 0]} t={t} power={(cold ? 2.4 : 4.2) * (state === "ledger" ? mix(1, 0.4, ramp(t, T, dur - T)) : 1)} size={1.3} />
      </group>
      <pointLight position={[-0.4, 1.7, 1.6]} color={light} intensity={3.4 * flicker(t)} distance={7} decay={1.6} />
      <Mist t={t} color={light} n={4} y={0.4} spread={2} z0={0.6} z1={-1} size={2} opacity={0.035} />
    </>
  );
};
