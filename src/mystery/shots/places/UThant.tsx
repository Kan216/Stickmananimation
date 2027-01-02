import { useMemo } from "react";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { flicker, Glow, Mist, Stupa, type P3, type SetProps } from "./parts";
import { Evening, Palm, Shade, useRows } from "./Mingun";
import { Crowd, flat, GREENS, LONGYIS, Road, ROBES, SHIRTS, Smoke, Truck } from "./Yangon";

// The places of U Thant's funeral, December 1974. Modelled from descriptions; people are outlines without faces.

/** A closed wooden coffin, 2.2 long along z, standing on y = 0. */
export const Coffin = ({ at, turn = 0, s = 1, flowers = true }: { at: P3; turn?: number; s?: number; flowers?: boolean }) => (
  <group position={at} rotation={[0, turn, 0]} scale={s}>
    <mesh position={[0, 0.25, 0]}><boxGeometry args={[0.72, 0.46, 2.15]} /><meshStandardMaterial color="#5A2E18" roughness={0.3} metalness={0.15} /></mesh>
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.8, 0.06, 2.24]} /><meshStandardMaterial color="#3A1C0E" roughness={0.4} /></mesh>
    <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.8, 0.07, 2.24]} /><meshStandardMaterial color="#6E3A1E" roughness={0.25} metalness={0.15} /></mesh>
    <mesh position={[0, 0.57, 0]}><boxGeometry args={[0.52, 0.08, 1.9]} /><meshStandardMaterial color="#6E3A1E" roughness={0.25} metalness={0.15} /></mesh>
    {[-1, 1].map((d) => [-0.7, 0, 0.7].map((z) => <mesh key={`${d}${z}`} position={[d * 0.385, 0.28, z]}><boxGeometry args={[0.03, 0.05, 0.3]} /><meshStandardMaterial color="#D9A440" metalness={0.8} roughness={0.3} /></mesh>))}
    {flowers && Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, r = 0.3 * Math.sqrt(rnd(i)); return <mesh key={i} position={[Math.cos(a) * r, 0.64 + 0.05 * rnd(i + 4), 0.2 + Math.sin(a) * r * 1.5]}><sphereGeometry args={[0.055, 10, 8]} />{flat(["#E8DCC0", "#F0E8D8", "#D9A83A", "#5A6A3A"][i % 4])}</mesh>; })}
  </group>
);
/** The coffin on many shoulders, and the people who carry it. */
const Carried = ({ at, t, turn = 0, v = 1, lift = 1 }: { at: P3; t: number; turn?: number; v?: number; lift?: number }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Coffin at={[0, mix(0.9, 1.52, lift) + 0.03 * Math.sin(t * 5.4 * v), 0]} s={1.05} />
    <Crowd kind="shout" n={12} a={SHIRTS} b={LONGYIS} pose={(i) => { const d = i % 2 ? 1 : -1; return { at: [d * (0.52 + 0.34 * (i > 7 ? 1 : 0)), 0.02 * Math.abs(Math.sin(t * 5.4 * v + i)), i > 7 ? (i - 9.5) * 0.7 : -1.1 + Math.floor(i / 2) * 0.72], turn: 0.1 * (rnd(i) - 0.5), lean: 0.05, step: Math.sin(t * 5.4 * v + i * 1.7), s: 0.97 + 0.06 * rnd(i) }; }} />
  </group>
);
const Tree = ({ at, s = 1, color = "#151A10" }: { at: P3; s?: number; color?: string }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.22, 0.42, 4.6, 9]} />{flat("#1E140D")}</mesh>
    {Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = 3.1 * Math.sqrt(rnd(i + at[0])); return <mesh key={i} position={[Math.cos(a) * r, 5 + 1.5 * rnd(i + 9) - 0.1 * r, Math.sin(a) * r]} scale={[1.9, 1.05, 1.9]}><icosahedronGeometry args={[1 + 0.35 * rnd(i + 20), 1]} />{flat(color)}</mesh>; })}
  </group>
);

/** Kyaikkasan, the old race course. state: quiet (the coffin alone at dawn), full (people all round it), seize (at `eventAt` the coffin goes up on shoulders and is carried towards us). */
export const Field = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "quiet";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const s = state === "seize" ? t - T : -1;
  const up = INOUT(Math.min(1, Math.max(0, s / 1.1))), go = Math.max(0, s - 0.9);
  const inPath = (x: number, z: number) => state === "seize" && Math.abs(x) < 1.9 && z > -2.5;
  return (
    <>
      <Evening cold={cold} near={16} far={100} sun={[-12, 10, -80]} hills={false} />
      <directionalLight position={[6, 8, 12]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.55} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[200, 140]} />{flat(cold ? "#26302A" : "#3E3A22")}</mesh>
      {/* the old stand behind the rails */}
      <group position={[0, 0, -42]}>
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0.5 + i * 0.75, -i * 1.3]}><boxGeometry args={[52, 1, 1.3]} />{flat(cold ? "#33403E" : "#54422E")}</mesh>)}
        <mesh position={[0, 11, -3.5]} rotation={[0.1, 0, 0]}><boxGeometry args={[55, 0.4, 13]} />{flat(cold ? "#232E30" : "#3A2A1E")}</mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-25 + i * 4.55, 5.5, 1.6]}><cylinderGeometry args={[0.13, 0.15, 11, 8]} />{flat("#1C1712")}</mesh>)}
      </group>
      {[-1, 1].map((d) => <mesh key={d} position={[0, 0.6 + 0.35 * d, -33]}><boxGeometry args={[90, 0.07, 0.07]} />{flat("#6E6656")}</mesh>)}
      {[-38, -30, 31, 40].map((x, i) => <Tree key={i} at={[x, 0, -36 - 4 * (i % 2)]} s={1.6} color={cold ? "#121A18" : "#1A160D"} />)}
      {/* the stage */}
      <group position={[0, 0, -4]}>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[5.6, 0.9, 4.4]} />{flat(cold ? "#4A5452" : "#6E563C")}</mesh>
        <mesh position={[0, 0.3, 2.45]}><boxGeometry args={[2.2, 0.5, 0.6]} />{flat(cold ? "#414A48" : "#5E4832")}</mesh>
        {[[-2.5, -1.9], [2.5, -1.9], [-2.5, 1.9], [2.5, 1.9]].map(([x, z], i) => <mesh key={i} position={[x, 2.6, z]}><cylinderGeometry args={[0.07, 0.07, 3.5, 10]} />{flat("#B8A888", 0.6)}</mesh>)}
        <mesh position={[0, 4.55, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[4.3, 1.1, 4]} />{flat(cold ? "#8A9694" : "#C8B48E")}</mesh>
        {Array.from({ length: 26 }, (_, i) => { const q = i / 26, side = Math.floor(q * 4), u = (q * 4 % 1 - 0.5) * 5.4; return <mesh key={i} position={[side === 0 || side === 2 ? u : side === 1 ? 2.75 : -2.75, 3.95, side === 1 || side === 3 ? u * 0.8 : side === 0 ? 2.15 : -2.15]} rotation={[0, side % 2 ? Math.PI / 2 : 0, 0]}><circleGeometry args={[0.24, 14, Math.PI, Math.PI]} />{flat(cold ? "#8A9694" : "#D8C49E")}</mesh>; })}
        {s < 0 && <><mesh position={[0, 1.15, 0]}><boxGeometry args={[1.3, 0.5, 2.7]} />{flat("#D8D0BC")}</mesh><Coffin at={[0, 1.4, 0]} s={1.1} /></>}
        {[-1, 1].map((d) => [-1.3, 0, 1.3].map((z) => <group key={`${d}${z}`} position={[d * 1.6, 0.9, z]}><mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.13, 0.1, 0.5, 12]} />{flat("#A8A090")}</mesh>{[0, 1, 2, 3, 4, 5, 6].map((j) => <mesh key={j} position={[0.28 * (rnd(j + z * 7) - 0.5), 0.62 + 0.25 * rnd(j + 3), 0.28 * (rnd(j + 11) - 0.5)]}><sphereGeometry args={[0.085, 10, 8]} />{flat(["#F0E8D8", "#D9A83A", "#4A5A34"][j % 3])}</mesh>)}</group>))}
      </group>
      <pointLight position={[0, 4.2, -2]} color={cold ? "#CFEAF0" : "#FFD9A0"} intensity={(state === "quiet" ? 34 : 22) * flicker(t)} distance={15} decay={1.5} />
      {state === "quiet" && <Crowd kind="stand" n={5} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [[-5.4, 0, -1], [6.2, 0, -3], [7, 0, -3.4], [-7.5, 0, -8], [9, 0, -9]][i] as P3, turn: i % 2 ? -1.3 : 1.3, lean: 0.05 })} />}
      {state !== "quiet" && (
        <>
          {(["stand", "shout"] as const).map((k, j) => <Crowd key={k} kind={k} n={130} a={SHIRTS} b={LONGYIS} pose={(i) => { const a = (i + j * 0.5) * 2.399, r = 4.6 + 17 * Math.sqrt((i + 1) / 130) * (0.85 + 0.3 * rnd(i + j * 70)); const x = Math.cos(a) * r, z = -4 + Math.sin(a) * r * 0.75; if (inPath(x, z) || z > 5.6) return null; const shake = state === "seize" && s > 0 ? 0.06 * Math.abs(Math.sin(t * 7 + i)) : 0.01 * Math.sin(t * 1.3 + i); return { at: [x * (k === "shout" && s > 0 ? 0.97 : 1), shake, z], turn: Math.atan2(-x, -4 - z) + 0.5 * (rnd(i) - 0.5), lean: 0.02, s: 0.94 + 0.11 * rnd(i + 31) }; }} />)}
          <Crowd kind="monk" n={18} a={ROBES} pose={(i) => { const x = (i % 2 ? 1 : -1) * (2.9 + 1.4 * rnd(i)), z = -1.2 + 0.72 * Math.floor(i / 2) * 0.8; return { at: [x, 0, z], turn: Math.atan2(-x, -4 - z), lean: 0.03, s: 0.98 }; }} />
        </>
      )}
      {state === "seize" && s >= 0 && <Carried at={[0, mix(0.9, 0, Math.min(1, go / 1.2)), -4 + 1.25 * go]} t={t} v={go > 0 ? 1 : 0.3} lift={up} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#E8B070"} n={12} y={0.6} spread={16} z0={-8} z1={-36} size={15} opacity={state === "quiet" ? 0.15 : 0.08} />
    </>
  );
};

const useWindows = (cols: number, rows: number, lit: number, dark = "#1E3238", frame = "#8FA8AC") => useMemo(() => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 1024;
  const g = c.getContext("2d")!; g.fillStyle = frame; g.fillRect(0, 0, 1024, 1024);
  const [w, h] = [1024 / cols, 1024 / rows];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { g.fillStyle = rnd(x + y * 97) < lit ? "#FFCB7A" : rnd(x * 3 + y * 7) < 0.4 ? dark : "#284048"; g.fillRect(x * w + w * 0.1, y * h + h * 0.22, w * 0.82, h * 0.66); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}, []);
/** The United Nations in New York by the river. state: day, half (the flag comes down to half at `eventAt`). */
export const UNBuilding = ({ shot, t }: SetProps) => {
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const half = shot.state === "half" ? INOUT(Math.min(1, Math.max(0, (t - T) / 2.2))) : 0;
  const [glass, city] = [useWindows(26, 39, cold ? 0.34 : 0.16), useWindows(9, 22, 0.3, "#0E1214", "#2A2622")];
  const flag = (x: number, z: number, y: number, c1: string, c2: string, k: number) => (
    <group position={[x, y, z]}>{Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0.12 + i * 0.2, -0.05 * i * 0.3 + 0.06 * Math.sin(t * 3.2 + k - i * 0.7), 0.1 * Math.sin(t * 3.2 + k - i * 0.7) * (i / 10)]} rotation={[0, 0.5 * Math.cos(t * 3.2 + k - i * 0.7) * (i / 10), 0]}><boxGeometry args={[0.21, 1.15, 0.02]} />{flat(i % 10 < 5 ? c1 : c2, 0.8)}</mesh>)}</group>
  );
  return (
    <>
      <Evening cold={cold} near={40} far={190} sun={[26, 14, -84]} hills={false} size={90} />
      <directionalLight position={[12, 20, 26]} color={cold ? "#A9D2DA" : "#FFD2A0"} intensity={1.1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 160]} />{flat(cold ? "#26312F" : "#3A3526")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 6]}><planeGeometry args={[60, 12]} />{flat(cold ? "#4A5654" : "#6A5A46")}</mesh>
      {/* the slab */}
      <group position={[-7, 0, -34]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 21, 0]}><boxGeometry args={[19, 42, 5]} />{flat(cold ? "#8A9A9A" : "#B8A88E")}</mesh>
        {[-1, 1].map((d) => <mesh key={d} position={[0, 21, d * 2.53]} rotation={[0, d > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[18.6, 41]} /><meshStandardMaterial map={glass} emissiveMap={glass} emissive={cold ? "#3A5A60" : "#6A5438"} emissiveIntensity={0.5} roughness={0.75} metalness={0.05} /></mesh>)}
      </group>
      {/* the assembly hall with its bent roof and dome */}
      <group position={[14, 0, -28]} rotation={[0, 0.2, 0]}>
        {Array.from({ length: 24 }, (_, i) => { const u = (i - 11.5) / 11.5, h = 5 + 4.2 * u * u; return <mesh key={i} position={[i - 11.5, h / 2, 0]}><boxGeometry args={[1.02, h, 12]} />{flat(cold ? "#7E8E8E" : "#B09A7C", 0.8)}</mesh>; })}
        <mesh position={[0, 5.2, -1]} scale={[1, 0.5, 1]}><sphereGeometry args={[3, 30, 14, 0, 7, 0, 1.57]} />{flat(cold ? "#5A6A6C" : "#8A745A", 0.5)}</mesh>
      </group>
      {Array.from({ length: 18 }, (_, i) => { const h = 12 + 26 * rnd(i + 3); return <mesh key={i} position={[-62 + i * 7.4, h / 2, -74 - 8 * rnd(i)]}><boxGeometry args={[6.4, h, 6]} /><meshStandardMaterial map={city} emissiveMap={city} emissive="#5A4A34" emissiveIntensity={0.35} /></mesh>; })}
      {/* a row of member flags, and the blue one in front */}
      {Array.from({ length: 13 }, (_, i) => <group key={i} position={[-18 + i * 3, 0, -8]}><mesh position={[0, 4, 0]}><cylinderGeometry args={[0.05, 0.07, 8, 8]} />{flat("#C8C4B8", 0.4)}</mesh>{shot.state !== "half" && flag(0, 0, 7.3, ["#8A2A1E", "#2A5A3A", "#C89A2A", "#D8D0BC"][i % 4], ["#D8D0BC", "#C89A2A", "#2A3A6A", "#8A2A1E"][(i * 3 + 1) % 4], i)}</group>)}
      <group position={[1.6, 0, 1.5]}><mesh position={[0, 4.2, 0]}><cylinderGeometry args={[0.07, 0.1, 8.4, 12]} />{flat("#D8D4C8", 0.35)}</mesh><mesh position={[0, 8.45, 0]}><sphereGeometry args={[0.14, 14, 10]} /><meshStandardMaterial color="#D9A440" metalness={0.8} roughness={0.3} /></mesh>
        <group position={[0, mix(7.6, 4.7, half), 0]} scale={1.35}>{flag(0, 0, 0, "#3E86B8", "#3E86B8", 2)}<mesh position={[1.05, 0.02, 0.14]}><torusGeometry args={[0.27, 0.035, 8, 26]} /><meshStandardMaterial color="#F0F4F4" /></mesh></group></group>
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={9} y={2} spread={30} z0={-20} z1={-60} size={26} opacity={0.08} />
    </>
  );
};

/** Mingaladon airport, 1 December 1974: a jet, a coffin, and hardly anyone. state: arrive (the jet rolls in until `eventAt`), alone (the coffin on the ground, one man waits). */
export const Airport = ({ shot, t, dur }: SetProps) => {
  const cold = shot.tone !== "warm";
  const roll = shot.state === "arrive" ? 26 * (1 - Math.min(1, t / Math.max(1, dur - 0.4))) ** 2 : 0;
  const skin = <meshStandardMaterial color={cold ? "#A8B6B8" : "#D8CDB8"} roughness={0.35} metalness={0.45} />;
  return (
    <>
      <Evening cold={cold} near={22} far={130} sun={[18, 9, -80]} />
      <directionalLight position={[-8, 10, 14]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[240, 150]} />{flat(cold ? "#2A3334" : "#4E4438", 0.95)}</mesh>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0.1]} position={[-30 + i * 5, 0.02, -7]}><planeGeometry args={[2.8, 0.24]} />{flat("#A8A088")}</mesh>)}
      {/* the terminal */}
      <group position={[-20, 0, -38]}>
        <mesh position={[0, 3, 0]}><boxGeometry args={[36, 6, 8]} />{flat(cold ? "#4E5A58" : "#7A6248")}</mesh>
        {Array.from({ length: 15 }, (_, i) => <mesh key={i} position={[-16.5 + i * 2.36, 3, 4.05]}><planeGeometry args={[1.5, 3.6]} /><meshBasicMaterial color={rnd(i) < 0.3 ? "#C88A3A" : "#0E1414"} /></mesh>)}
        {[0, 1, 2].map((i) => <mesh key={i} position={[4, 6.4 + i * 1.5, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[7 - i * 2, 1.9, 4]} />{flat(cold ? "#2E3A3A" : "#5A3A26")}</mesh>)}
        <mesh position={[4, 11.2, 0]}><coneGeometry args={[0.3, 3, 8]} />{flat("#C89A3A", 0.4)}</mesh>
      </group>
      {/* the jet, nose towards -x */}
      <group position={[9 + roll, 3.1, -16]} rotation={[0, 0.2, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.75, 1.75, 22, 40]} />{skin}</mesh>
        <mesh position={[-11, 0, 0]} scale={[1.9, 1, 1]}><sphereGeometry args={[1.75, 36, 24]} />{skin}</mesh>
        <mesh position={[12.9, 0.45, 0]} rotation={[0, 0, -Math.PI / 2 + 0.16]}><coneGeometry args={[1.75, 5.6, 36]} />{skin}</mesh>
        <mesh position={[-12.4, 0.75, 0]} rotation={[0, 0, 0.55]}><boxGeometry args={[1.1, 0.5, 1.9]} /><meshStandardMaterial color="#0B1216" roughness={0.1} metalness={0.6} /></mesh>
        <mesh position={[0, -0.2, 1.5]}><boxGeometry args={[22, 0.34, 0.6]} />{flat("#2A5A7A", 0.4)}</mesh>
        {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[-9 + i * 0.8, 0.42, 1.71]} rotation={[-0.24, 0, 0]}><planeGeometry args={[0.34, 0.44]} /><meshBasicMaterial color={rnd(i) < 0.4 ? "#FFC876" : "#10181C"} /></mesh>)}
        <mesh position={[13, 3.7, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[2.6, 5.4, 0.24]} />{flat("#2A5A7A", 0.4)}</mesh>
        {[-1, 1].map((d) => <group key={d}><mesh position={[2.6, -0.9, d * 6.4]} rotation={[0, d * 0.5, 0]}><boxGeometry args={[3.2, 0.26, 11.5]} />{skin}</mesh><mesh position={[14, 0.8, d * 2.6]} rotation={[0, d * 0.5, 0]}><boxGeometry args={[1.6, 0.16, 4.6]} />{skin}</mesh>{[4.2, 7.9].map((z, i) => <mesh key={z} position={[0.4 + i * 1.7, -1.6, d * z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.55, 0.62, 2.5, 24]} />{skin}</mesh>)}<mesh position={[3, -2.55, d * 1.9]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.55, 0.55, 0.5, 20]} />{flat("#101010")}</mesh></group>)}
        <mesh position={[-9, -2.6, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.5, 20]} />{flat("#101010")}</mesh>
        <mesh position={[-9, -1.9, 0]}><cylinderGeometry args={[0.1, 0.1, 1.3, 8]} />{flat("#6A6E70")}</mesh>
        <Shade at={[1, -3.05, 0]} size={34} k={0.7} />
      </group>
      {shot.state !== "arrive" && (
        <>
          <mesh position={[-0.4, 0.42, 0]}><boxGeometry args={[1.05, 0.12, 2.9]} />{flat("#4A4E4C", 0.5)}</mesh>
          {[[-0.85, -1.1], [0.05, -1.1], [-0.85, 1.1], [0.05, 1.1]].map(([x, z], i) => <mesh key={i} position={[x, 0.18, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.12, 18]} />{flat("#121212")}</mesh>)}
          <Coffin at={[-0.4, 0.48, 0]} flowers={false} />
          <Shade at={[-0.4, 0.02, 0]} size={4.4} k={0.8} />
          <pointLight position={[-3, 4, 3]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={26} distance={13} decay={1.5} />
          <Crowd kind="stand" n={1} a={() => "#A8A090"} b={() => "#3A2A34"} pose={() => ({ at: [-2.5, 0, 0.3], turn: 1.5, lean: 0.07 })} /><Shade at={[-2.5, 0.02, 0.3]} size={1.6} k={0.8} />
        </>
      )}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={10} y={0.5} spread={22} z0={-12} z1={-50} size={18} opacity={0.11} />
    </>
  );
};

const Pickup = ({ at, roll }: { at: P3; roll: number }) => (
  <group position={at}>
    <mesh position={[0, 0.72, 1.75]}><boxGeometry args={[1.56, 0.42, 1.3]} />{flat("#A8A494", 0.4)}</mesh>
    <mesh position={[0, 1.05, 0.72]}><boxGeometry args={[1.56, 1.05, 1.1]} />{flat("#A8A494", 0.4)}</mesh>
    <mesh position={[0, 1.34, 1.285]} rotation={[-0.25, 0, 0]}><planeGeometry args={[1.36, 0.46]} /><meshStandardMaterial color="#0B1214" roughness={0.1} metalness={0.5} /></mesh>
    <mesh position={[0, 0.68, -1.0]}><boxGeometry args={[1.62, 0.5, 2.5]} />{flat("#8E8A7C", 0.4)}</mesh>
    {[-1, 1].map((d) => <mesh key={d} position={[d * 0.55, 0.76, 2.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.06, 20]} /><meshBasicMaterial color="#FFE2AC" /></mesh>)}
    {[[-0.72, 1.7], [0.72, 1.7], [-0.72, -1.2], [0.72, -1.2]].map(([x, z], i) => <mesh key={i} position={[x, 0.32, z]} rotation={[roll, 0, Math.PI / 2]}><cylinderGeometry args={[0.32, 0.32, 0.2, 20]} />{flat("#121110")}</mesh>)}
    <Coffin at={[0, 0.95, -1.05]} s={1.05} />
    <Shade at={[0, 0.02, 0]} size={6} k={0.8} />
  </group>
);
/** Downtown, 5 December 1974: the coffin on an open pickup in a sea of people, coming to us. state: march, shoulders (carried by hand), fire (11 December: a building burns, people shout; shots at `eventAt`). */
export const Procession = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "march";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99, v = 0.75;
  const flash = t > T ? [0, 0.3, 0.46].reduce((q, d) => q + (t > T + d ? Math.exp(-22 * (t - T - d)) : 0), 0) : 0;
  const w = (i: number) => Math.sin(t * 4.4 + i * 2.1);
  return (
    <>
      <Road cold={cold} />
      {state !== "fire" ? (
        <>
          {state === "march" ? <Pickup at={[0, 0, -7 + v * t]} roll={v * t / 0.32} /> : <Carried at={[0, 0, -6 + v * t]} t={t} v={0.8} />}
          <pointLight position={[2, 5, -3 + v * t]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={60} distance={16} decay={1.5} />
          {(["walk", "shout"] as const).map((k, j) => <Crowd key={k} kind={k} n={130} a={SHIRTS} b={LONGYIS} pose={(i) => { const x = (rnd(i + j * 200) - 0.5) * 14.4, z0 = 3 - 34 * rnd(i * 3 + j * 77); if (Math.abs(x) < 1.5 && z0 > -11.5) return null; const z = z0 + v * t; return z > 5.5 && Math.abs(x) < 4 ? null : { at: [x, 0.02 * Math.abs(w(i)), z], turn: 0.3 * (rnd(i + 5) - 0.5), lean: 0.03, step: w(i + 50 * j), s: 0.93 + 0.12 * rnd(i + 17) }; }} />)}
          <Crowd kind="monk" n={26} a={ROBES} pose={(i) => ({ at: [(i % 2 ? 1 : -1) * (1.75 + 0.5 * rnd(i)), 0, -14 + Math.floor(i / 2) * 1.05 + v * t], turn: 0.1 * (rnd(i) - 0.5), lean: 0.03, step: w(i) })} />
        </>
      ) : (
        <>
          {[[-7.4, 3, -14], [7.6, 2, -25], [-7.6, 4, -33]].map(([x, y, z], j) => <group key={j}>{Array.from({ length: 12 }, (_, i) => { const q = (t * (0.8 + 0.5 * rnd(i + j * 9)) + rnd(i * 3 + j)) % 1; return <Glow key={i} at={[x + 2.2 * (rnd(i + 5) - 0.5), y + 4.6 * q, z + 2.4 * (rnd(i + 8) - 0.5)]} size={4.6 * (1 - 0.6 * q)} color={q < 0.35 ? "#FFA040" : "#FF4A12"} opacity={0.8 * (1 - q)} />; })}<Smoke at={[x, y + 4, z]} s={3 + t} n={12} reach={3} color="#5A4438" opacity={0.16} size={9} /><pointLight position={[x * 0.72, y + 1, z + 1]} color="#FF8A3A" intensity={150 * flicker(t * 1.7 + j)} distance={24} decay={1.6} /></group>)}
          {(["shout", "walk"] as const).map((k, j) => <Crowd key={k} kind={k} n={80} a={SHIRTS} b={LONGYIS} pose={(i) => { const x = (rnd(i + j * 200) - 0.5) * 13, z = 3.5 - 24 * rnd(i * 3 + j * 77) - 0.5 * t; return { at: [x, 0.04 * Math.abs(w(i)), z], turn: Math.PI + 0.6 * (rnd(i + 5) - 0.5), lean: 0.05, step: w(i + 50 * j), s: 0.93 + 0.12 * rnd(i + 17) }; }} />)}
          <Crowd kind="aim" n={18} a={GREENS} pose={(i) => ({ at: [(i - 8.5) * 0.9, 0, -27], turn: 0, lean: 0.04 })} />
          {flash > 0.02 && [-3.4, 0.6, 4.1].map((x, i) => <Glow key={i} at={[x, 1.4, -26]} size={3 * flash} color="#FFD27A" opacity={Math.min(1, flash)} />)}
          <pointLight position={[0, 2, -24]} color="#FFC37A" intensity={200 * flash} distance={30} decay={1.5} />
        </>
      )}
      <Mist t={t} color={cold ? "#9CC4CA" : "#E8A868"} n={10} y={1.2} spread={9} z0={-16} z1={-52} size={16} opacity={0.1} />
    </>
  );
};

/** The Convocation Hall of Rangoon University: a tall front with columns and a round roof, wide steps, lawn and rain trees. */
const Hall = ({ cold, lit = 0.3 }: { cold: boolean; lit?: number }) => {
  const wall = cold ? "#6A7876" : "#A88A64";
  const win = (k: number) => <meshBasicMaterial color={rnd(k) < lit ? (cold ? "#C8A860" : "#FFC06A") : "#0D1212"} />;
  return (
    <group position={[0, 0, -26]}>
      <mesh position={[0, 6.2, -6]}><boxGeometry args={[17, 12.4, 12]} />{flat(wall)}</mesh>
      <mesh position={[0, 12.2, -6]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}><cylinderGeometry args={[8.5, 8.5, 12.6, 44, 1, false, Math.PI / 2, Math.PI]} />{flat(cold ? "#3C4A4A" : "#6A4A32", 0.6)}</mesh>
      <mesh position={[0, 12.2, 0.34]} scale={[1, 0.5, 1]}><circleGeometry args={[8, 44, 0, Math.PI]} />{flat(wall)}</mesh>
      <mesh position={[0, 12.3, 0.4]} scale={[1, 0.5, 1]}><circleGeometry args={[4.4, 36, 0, Math.PI]} />{win(3)}</mesh>
      {[-1, 1].map((d) => <group key={d}><mesh position={[d * 15, 4.6, -6]}><boxGeometry args={[13, 9.2, 9]} />{flat(cold ? "#5E6C6A" : "#967A58")}</mesh><mesh position={[d * 15, 9.5, -6]}><boxGeometry args={[13.8, 0.5, 9.8]} />{flat(cold ? "#7A8886" : "#BCA07A")}</mesh>
        {[0, 1, 2, 3, 4].map((i) => [2.4, 6.4].map((y) => <mesh key={`${i}${y}`} position={[d * (10 + i * 2.4), y, -1.46]}><planeGeometry args={[1.2, 2.5]} />{win(i + y + d * 30)}</mesh>))}</group>)}
      {[-7, -4.2, -1.4, 1.4, 4.2, 7].map((x) => <group key={x} position={[x, 0, 1.7]}><mesh position={[0, 6.4, 0]}><cylinderGeometry args={[0.52, 0.6, 9.6, 24]} />{flat(cold ? "#8A9896" : "#CDB088")}</mesh><mesh position={[0, 11.3, 0]}><boxGeometry args={[1.5, 0.4, 1.5]} />{flat(cold ? "#8A9896" : "#CDB088")}</mesh><mesh position={[0, 1.7, 0]}><boxGeometry args={[1.5, 0.4, 1.5]} />{flat(cold ? "#8A9896" : "#CDB088")}</mesh></group>)}
      <mesh position={[0, 11.95, 1.4]}><boxGeometry args={[17, 1, 3.2]} />{flat(cold ? "#7A8886" : "#BCA07A")}</mesh>
      {[-4.2, 0, 4.2].map((x, i) => <mesh key={x} position={[x === 0 ? 0 : x * 0.67, 4, 0.06]}><planeGeometry args={[1.7, 5]} />{win(i + 50)}</mesh>)}
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, 0.11 + i * 0.22, 6.2 - i * 0.55]}><boxGeometry args={[20 - i * 0.3, 0.22, 7]} />{flat(cold ? ["#5A6866", "#66746F"][i % 2] : ["#8A7050", "#9C8260"][i % 2])}</mesh>)}
    </group>
  );
};
/** Rangoon University, December 1974. state: day (the coffin is brought to the steps), rally (night: candles, a speaker on the steps), night (still; a few on watch), raid (trucks and lines of men come in from the left at `eventAt`). */
export const Campus = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "day";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 0;
  const s = Math.max(0, t - T);
  const dark = state !== "day";
  const face = (x: number, z: number) => Math.atan2(-x, -20 - z);
  return (
    <>
      <Evening cold={cold} near={22} far={state === "raid" ? 80 : 110} sun={[-20, 12, -84]} hills={false} />
      <directionalLight position={[8, 12, 16]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={dark ? 0.45 : 1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[200, 120]} />{flat(cold ? "#1E2A22" : "#33361E")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -6]}><planeGeometry args={[5, 28]} />{flat(cold ? "#3A4644" : "#6A5840")}</mesh>
      <Hall cold={cold} lit={state === "raid" ? 0.08 : state === "day" ? 0.15 : 0.5} />
      {[[-22, -14, 1.5], [22, -15, 1.6], [-31, -26, 1.9], [32, -28, 1.8], [-14, -5, 1.05], [15.5, -6, 1.1]].map(([x, z, k], i) => <Tree key={i} at={[x, 0, z]} s={k} color={cold ? "#0E1614" : "#1A1B0E"} />)}
      {state !== "night" && state !== "raid" && (
        <>
          {(["stand", state === "rally" ? "shout" : "walk"] as const).map((k, j) => <Crowd key={k} kind={k} n={140} a={SHIRTS} b={LONGYIS} pose={(i) => { const x = (rnd(i + j * 300) - 0.5) * 27, z = 2.5 - 19 * rnd(i * 3 + j * 91); if (state === "day" && Math.abs(x) < 1.9) return null; return { at: [x, 0.02 * Math.abs(Math.sin(t * 2 + i)), z], turn: Math.PI + face(x, z) * -0.2 + 0.4 * (rnd(i) - 0.5), lean: 0.02, s: 0.93 + 0.12 * rnd(i + 12) }; }} />)}
          <Crowd kind="monk" n={20} a={ROBES} pose={(i) => ({ at: [(i % 2 ? 1 : -1) * (2.3 + 0.6 * rnd(i)), 0, -1 - Math.floor(i / 2) * 1.3], turn: Math.PI, lean: 0.03 })} />
        </>
      )}
      {state === "day" && <group rotation={[0, 0, 0]}><Carried at={[0, 0, -3 - 1.1 * t]} t={t} turn={Math.PI} /><pointLight position={[3, 5, -2 - 1.1 * t]} color={cold ? "#BFE2E8" : "#FFD9A8"} intensity={50} distance={15} decay={1.5} /></group>}
      {dark && state !== "raid" && (
        <>
          <Coffin at={[0, 1.95, -21.2]} turn={Math.PI / 2} s={1.35} /><mesh position={[0, 1.72, -21.2]}><boxGeometry args={[3.4, 0.5, 1.4]} />{flat("#C8BEA4")}</mesh>
          <pointLight position={[0, 5, -18.4]} color="#FFC98A" intensity={110 * flicker(t)} distance={22} decay={1.5} />
          {Array.from({ length: state === "rally" ? 74 : 26 }, (_, i) => { const x = state === "rally" ? (rnd(i + 11) - 0.5) * 25 : (i - 12.5) * 0.7, z = state === "rally" ? 1.5 - 17 * rnd(i * 5 + 2) : -17.4; const f = 0.8 + 0.2 * Math.sin(t * 9 + i * 2.3); return <group key={i}><mesh position={[x, state === "rally" ? 1.28 : 0.34, z]}><cylinderGeometry args={[0.02, 0.02, 0.18, 6]} /><meshBasicMaterial color="#E8D8B0" /></mesh><Glow at={[x, state === "rally" ? 1.44 : 0.5, z]} size={0.85 * f} color="#FFB04A" opacity={0.85} /></group>; })}
        </>
      )}
      {state === "rally" && <><Crowd kind="shout" n={1} a={() => "#C8C0AE"} b={() => "#3A2A22"} pose={() => ({ at: [3.4, 1.55, -19.6], turn: -0.15 + 0.1 * Math.sin(t * 1.8), lean: 0.05, step: 0.4 * Math.sin(t * 3), s: 1.12 })} /><mesh position={[3.35, 2.4, -19.1]}><cylinderGeometry args={[0.02, 0.02, 1.7, 6]} />{flat("#101010")}</mesh></>}
      {state === "night" && <Crowd kind="stand" n={9} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [(i - 4) * 2.1, 0, -15.5 + rnd(i)], turn: 0.5 * (rnd(i + 3) - 0.5), lean: 0.03 })} />}
      {state === "raid" && (
        <>
          {[0, 1, 2].map((i) => { const x = -22 - i * 7 + Math.min(1, s / 5) * (3 - (s / 5)) / 2 * 17; return <Truck key={i} at={[x, 0, -9 - i * 2.4]} turn={Math.PI / 2 - 0.25} roll={x} />; })}
          <Crowd kind="aim" n={40} a={GREENS} pose={(i) => { const x = -26 - Math.floor(i / 10) * 1.6 + 2.5 * s, z = -2 - (i % 10) * 1.3; return { at: [x, 0.04 * Math.abs(Math.sin(t * 7 + i)), z], turn: Math.PI / 2, lean: 0.12, step: 1.1 * Math.sin(t * 7 + i * 1.3) }; }} />
          <Crowd kind="run" n={34} a={SHIRTS} b={LONGYIS} pose={(i) => { const v = 1.9 + 1.2 * rnd(i); return { at: [-7 + 14 * rnd(i + 4) + v * s, 0.07 * Math.abs(Math.sin(t * 10 + i)), -16 + 15 * rnd(i + 9)], turn: Math.PI / 2 + 0.5 * (rnd(i + 2) - 0.5), lean: 0.2, step: 1.4 * Math.sin(t * 10 + i) }; }} />
          <Smoke at={[-4, 0.2, -10]} s={s} n={22} reach={8} color={cold ? "#B8CCCE" : "#D8B890"} opacity={0.24} size={7} />
          {[[-13, 3], [-15, -3], [-11, -7]].map(([x, z], i) => <pointLight key={i} position={[x + 2 * Math.sin(t * 1.4 + i), 1.6, z]} color="#EAF4F6" intensity={15} distance={16} decay={1.5} />)}
        </>
      )}
      <Mist t={t} color={cold ? "#A9C8CC" : "#E8B070"} n={10} y={0.6} spread={18} z0={-8} z1={-26} size={12} opacity={0.08} />
    </>
  );
};

const GABLE = (() => { const q = new THREE.Shape(); q.moveTo(-3.4, 0); q.lineTo(3.4, 0); q.lineTo(0, 1.9); q.closePath(); return q; })();
/** The corner of the campus where the Students' Union stood. state: union (1962: the house; blown up at `eventAt`), empty (the lot), build (the brick tomb rises, `rise` [a, b]), tomb (finished, with candles), break (11 December: smashed at `eventAt`, the coffin dragged out). */
export const UnionGround = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "empty";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const s = t - T;
  const brick = useRows([96, 44, 28], [158, 82, 52], 12, 6, [1, 1]);
  const [r0, r1] = shot.rise ?? [0, 1];
  const grown = state === "build" ? mix(r0, r1, INOUT(Math.min(1, t / Math.max(1, dur - 0.5)))) : state === "tomb" || state === "break" ? 1 : 0;
  const rows = 9, per = 22;
  const blast = state === "union" && s > 0;
  return (
    <>
      <Evening cold={cold} near={18} far={96} sun={[14, 9, -80]} hills={false} />
      <directionalLight position={[-7, 9, 12]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[180, 120]} />{flat(cold ? "#232C25" : "#3E3520")}</mesh>
      {[[-18, -20, 1.7], [19, -22, 1.8], [-28, -32, 2], [30, -30, 2], [-9, -30, 1.5], [10, -33, 1.6]].map(([x, z, k], i) => <Tree key={i} at={[x, 0, z]} s={k} color={cold ? "#0E1614" : "#191A0E"} />)}
      {state === "union" ? (
        <group position={[0, 0, -13]}>
          {/* a long two-storey house, cut in blocks so it can come down */}
          {Array.from({ length: 9 }, (_, i) => [0, 1].map((f) => { const k = i * 2 + f, x = (i - 4) * 2.1, v = blast ? s : 0, far = [x * 0.5 + 3 * (rnd(k) - 0.5), 5 + 4 * rnd(k + 9), 3 + 4 * rnd(k + 5)]; const y = Math.max(0.3, 1.6 + f * 3.1 + far[1] * v - 4.9 * v * v);
            return <group key={k} position={[x + far[0] * Math.min(v, 1.5), y, far[2] * Math.min(v, 1.5)]} rotation={[v ? Math.min(v, 1.3) * 3 * (rnd(k + 2) - 0.5) : 0, 0, v ? Math.min(v, 1.3) * 3 * (rnd(k + 6) - 0.5) : 0]} scale={blast ? Math.max(0.28, 1 - 1.3 * v) : 1}><mesh><boxGeometry args={[2.08, 3.1, 6]} />{flat(cold ? ["#67746F", "#606C68"][k % 2] : ["#A88A62", "#9C7E58"][k % 2])}</mesh><mesh position={[0, 0.1, 3.02]}><planeGeometry args={[1, 1.9]} /><meshBasicMaterial color={rnd(k + 30) < 0.2 && !blast ? "#C8924A" : "#100D0B"} /></mesh><mesh position={[0, -1.4, 3.3]}><boxGeometry args={[2.08, 0.16, 0.7]} />{flat(cold ? "#7A8884" : "#BCA07A")}</mesh></group>; }))}
          {!blast && <><mesh position={[0, 7.3, 0]} rotation={[0, 0, 0]}><boxGeometry args={[20, 0.4, 7.4]} />{flat(cold ? "#3A4442" : "#5E3A28")}</mesh>{[-1, 1].map((d) => <mesh key={`r${d}`} position={[0, 8.35, d * 1.8]} rotation={[d * 0.5, 0, 0]}><boxGeometry args={[20.8, 0.2, 4.3]} />{flat(cold ? "#3A4442" : "#5E3A28")}</mesh>)}{[-1, 1].map((d) => <mesh key={`g${d}`} position={[d * 10, 7.4, 0]} rotation={[0, d * Math.PI / 2, 0]}><shapeGeometry args={[GABLE]} />{flat(cold ? "#5A6662" : "#8E7250")}</mesh>)}{[-1.1, 1.1].map((x) => <mesh key={x} position={[x, 1.7, 4.6]}><cylinderGeometry args={[0.16, 0.16, 3.4, 12]} />{flat("#B8A684")}</mesh>)}<mesh position={[0, 3.5, 4]}><boxGeometry args={[3.2, 0.25, 2]} />{flat("#8A7252")}</mesh></>}
          {blast && <><Glow at={[0, 3, 2]} size={40 * Math.min(1, s * 8)} color="#FFC46A" opacity={Math.exp(-3.4 * s)} /><pointLight position={[0, 4, 5]} color="#FFB45A" intensity={900 * Math.exp(-4 * s)} distance={60} decay={1.4} /><Smoke at={[0, 1, 2]} s={s * 3.4} n={40} reach={11} color={cold ? "#A8B8B8" : "#C8A078"} opacity={0.3} size={13} />
            {Array.from({ length: 50 }, (_, i) => { const a = rnd(i) * 6.28, v = 5 + 9 * rnd(i + 20), y = 2 + (6 + 7 * rnd(i + 40)) * s - 4.9 * s * s; return y > 0 && <mesh key={i} position={[Math.cos(a) * v * s, y, 2 + Math.sin(a) * v * s]} rotation={[s * 5 * rnd(i + 3), s * 4, 0]}><boxGeometry args={[0.35, 0.2, 0.25]} />{flat("#5E4632")}</mesh>; })}</>}
        </group>
      ) : (
        <>
          {/* what is left of the old house in the grass */}
          {Array.from({ length: 38 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 22, 0.06, -4 - 13 * rnd(i + 50)]} rotation={[rnd(i + 3), rnd(i + 8) * 6, rnd(i + 6)]}><boxGeometry args={[0.5 + 0.5 * rnd(i + 2), 0.22, 0.35]} />{flat(cold ? "#4A5450" : "#7A5A40")}</mesh>)}
          {[[-6, -9, 7], [6.5, -9.6, 5]].map(([x, z, w], i) => <mesh key={i} position={[x, 0.22, z]}><boxGeometry args={[w, 0.44, 0.5]} />{flat(cold ? "#4E5A56" : "#806044")}</mesh>)}
          {state === "empty" && <mesh position={[0, 0.03, -2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.2, 4.4]} />{flat(cold ? "#151C18" : "#241C10")}</mesh>}
          {/* the tomb, brick by brick */}
          {state !== "empty" && <group position={[0, 0, -2]}>
            <mesh position={[0, 0.06, 0]}><boxGeometry args={[4, 0.12, 5]} />{flat(cold ? "#5A6662" : "#8A7456")}</mesh>
            {(state === "build" || (state === "break" && s < 1)) && <Coffin at={[0, 0.14, 0]} s={1.02} flowers={false} />}
            {state === "break" && s >= 1 && <group position={[0.7 * Math.max(0, s - 1.6), 0, 0]}><Coffin at={[0, 0.14 + 0.72 * INOUT(Math.min(1, (s - 1) / 0.8)), 0]} s={1.02} flowers={false} /><Crowd kind="carry" n={6} a={GREENS} b={GREENS} pose={(i) => { const d = i % 2 ? 1 : -1; return { at: [d * 0.92, 0, -0.95 + Math.floor(i / 2) * 0.95], turn: -d * 1.2, lean: 0.22, step: 0.5 * Math.sin(t * 5 + i), s: 0.98 }; }} /></group>}
            {Array.from({ length: rows * per }, (_, k) => {
              const row = Math.floor(k / per), i = k % per; if (k / (rows * per) > grown) return null;
              const q = i < 7 ? [-1.05, -1.65 + i * 0.5 + (row % 2) * 0.12, 0] : i < 11 ? [-0.75 + (i - 7) * 0.5, 1.6, 1] : i < 18 ? [1.05, 1.35 - (i - 11) * 0.5 + (row % 2) * 0.12, 0] : [0.75 - (i - 18) * 0.5, -1.7, 1];
              const out = state === "break" && s > 0 ? Math.max(0, s - 0.05 * rnd(k)) : 0, a = Math.atan2(q[1], q[0]), v = 2.2 + 3.5 * rnd(k);
              const y = Math.max(0.1, 0.22 + row * 0.155 + (out ? (2 + 3 * rnd(k + 7)) * out - 4.9 * out * out : 0)), d = Math.min(out, 0.9) * v;
              return <mesh key={k} position={[q[0] + Math.cos(a) * d, y, q[1] + Math.sin(a) * d]} rotation={[out ? Math.min(out, 0.9) * 6 * rnd(k) : 0, (q[2] ? Math.PI / 2 : 0) + out * 2 * (out < 0.9 ? 1 : 0.9 / out), 0]}><boxGeometry args={[0.22, 0.14, 0.47]} /><meshStandardMaterial map={brick} color={cold ? ["#8A8A86", "#9A9A94", "#7C7E7A"][k % 3] : ["#E8C8A8", "#D8B090", "#F0D4B4"][k % 3]} roughness={0.95} /></mesh>;
            })}
            {(state === "tomb" || (state === "break" && s < 0)) && <><mesh position={[0, 1.66, 0]}><boxGeometry args={[2.6, 0.14, 3.9]} />{flat(cold ? "#8A9894" : "#CDBA96")}</mesh><mesh position={[0, 1.8, 0]}><boxGeometry args={[1.9, 0.16, 3.1]} />{flat(cold ? "#7A8884" : "#BCA884")}</mesh></>}
          </group>}
          {state === "build" && <Crowd kind="run" n={8} a={SHIRTS} b={LONGYIS} pose={(i) => { const a = 1.0 + i * 0.78; return { at: [Math.cos(a) * 2.7, 0, -2 + Math.sin(a) * 3.5], turn: Math.atan2(-Math.cos(a), -Math.sin(a)), lean: 0.3 + 0.1 * Math.sin(t * 2.4 + i), step: 0.15 }; }} />}
          {(state === "tomb" || state === "build") && <Crowd kind="stand" n={60} a={SHIRTS} b={LONGYIS} pose={(i) => { const a = Math.PI + 3.14 * rnd(i), r = 5.4 + 5.5 * rnd(i + 9); return { at: [Math.cos(a) * r * 1.25, 0, -2 + Math.sin(a) * r * 0.9], turn: Math.atan2(-Math.cos(a), -Math.sin(a)), lean: 0.05, s: 0.94 + 0.11 * rnd(i + 4) }; }} />}
          {state === "tomb" && Array.from({ length: 24 }, (_, i) => <Glow key={i} at={[-1.9 + (i % 12) * 0.34, 0.32, i < 12 ? 0.75 : 1.05]} size={0.6 * (0.85 + 0.15 * Math.sin(t * 8 + i * 2))} color="#FFB04A" opacity={0.9} />)}
          {state === "break" && <><Crowd kind="aim" n={12} a={GREENS} pose={(i) => { const d = i % 2 ? 1 : -1; return { at: [d * (3.6 + 1.5 * rnd(i)), 0, -8 + Math.floor(i / 2) * 1.1], turn: -d * Math.PI / 2 + 0.3 * (rnd(i) - 0.5), lean: 0.06 }; }} /><Smoke at={[0, 0.3, -2]} s={s * 1.5} n={16} reach={4} color={cold ? "#A8B8B8" : "#C8A078"} opacity={0.2} /></>}
          <pointLight position={[-2.6, 4.2, 2.4]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={42 * flicker(t)} distance={15} decay={1.5} />
          {state === "break" && [-1, 1].map((d) => <pointLight key={d} position={[d * 5, 1.8, 1 + Math.sin(t * 2 + d)]} color="#F0F6F6" intensity={34} distance={11} decay={1.5} />)}
        </>
      )}
      <Mist t={t} color={cold ? "#A9C8CC" : "#E8B070"} n={9} y={0.6} spread={16} z0={-10} z1={-34} size={14} opacity={0.09} />
    </>
  );
};

/** Ground under the Shwedagon. state: plot (Kandawmin: an empty plot beside two old tombs), sealed (the new tomb under a slab, soldiers round it), today (a small pavilion over it), cemetery (Kyandaw: rows of plain graves, no pagoda). */
export const Kandawmin = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "plot";
  const cold = shot.tone === "cold";
  const white = cold ? "#8FA09E" : "#D8C6A4";
  const Old = ({ at, k }: { at: P3; k: number }) => (
    <group position={at}>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[5, 1, 5]} />{flat(white)}</mesh><mesh position={[0, 2.6, 0]}><boxGeometry args={[3.6, 3.2, 3.6]} />{flat(white)}</mesh>
      {[0, 1].map((d) => <mesh key={d} position={[d ? 1.82 : 0, 2.3, d ? 0 : 1.82]} rotation={[0, d ? Math.PI / 2 : 0, 0]}><planeGeometry args={[1.3, 2.4]} /><meshBasicMaterial color="#120D0A" /></mesh>)}
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 4.4 + i * 0.75, 0]}><boxGeometry args={[4.1 - i * 0.95, 0.4, 4.1 - i * 0.95]} />{flat(i % 2 ? white : cold ? "#7A8A88" : "#BCA884")}</mesh>)}
      <mesh position={[0, 8 + k * 0.3, 0]}><coneGeometry args={[0.36, 2.6, 12]} /><meshStandardMaterial color="#D9A440" metalness={0.6} roughness={0.4} /></mesh>
    </group>
  );
  return (
    <>
      <Evening cold={cold} near={22} far={130} sun={[-10, 14, -84]} hills={false} size={80} />
      <directionalLight position={[8, 10, 14]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[200, 130]} />{flat(cold ? "#222C25" : "#3A3820")}</mesh>
      {state !== "cemetery" ? (
        <>
          <mesh position={[7, -5, -62]} scale={[40, 15, 16]}><sphereGeometry args={[1, 36, 18]} />{flat(cold ? "#131C1A" : "#221A0F")}</mesh>
          <group position={[7, 8.6, -62]} scale={6}><Stupa at={[0, 0, 0]} s={1} color={cold ? "#8A7A3A" : "#E0A02C"} /></group><Glow at={[7, 22, -66]} size={60} color={cold ? "#9CC4C8" : "#FFB04A"} opacity={0.45} />
          {Array.from({ length: 12 }, (_, i) => <Stupa key={i} at={[7 + (i - 5.5) * 4.4, 7.2 - 0.12 * (i - 5.5) ** 2, -52]} s={0.85} color={cold ? "#7A7040" : "#C88A2A"} />)}
          <Old at={[-8.5, 0, -11]} k={0} /><Old at={[10.5, 0, -14]} k={2} />
          {state === "plot" ? <><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -3.5]}><planeGeometry args={[4.4, 5]} />{flat(cold ? "#39443C" : "#6A5836")}</mesh>{[[-2.2, -6], [2.2, -6], [-2.2, -1], [2.2, -1]].map(([x, z], i) => <mesh key={i} position={[x, 0.5, z]}><cylinderGeometry args={[0.05, 0.05, 1, 8]} />{flat("#C8B48E")}</mesh>)}{[[0, -6, 0], [0, -1, 0], [-2.2, -3.5, 1], [2.2, -3.5, 1]].map(([x, z, r], i) => <mesh key={i} position={[x, 0.85, z]} rotation={[0, r ? Math.PI / 2 : 0, 0]}><boxGeometry args={[r ? 5 : 4.4, 0.03, 0.03]} /><meshBasicMaterial color={cold ? "#8FB4B8" : "#E5A62E"} /></mesh>)}</>
            : <group position={[0, 0, -3.5]}><mesh position={[0, 0.2, 0]}><boxGeometry args={[4.6, 0.4, 5.4]} />{flat(cold ? "#6A7876" : "#A8947A")}</mesh><mesh position={[0, 0.8, 0]}><boxGeometry args={[2.3, 0.9, 3.4]} />{flat(cold ? "#7E8E8A" : "#C8B694")}</mesh><mesh position={[0, 1.32, 0]}><boxGeometry args={[2.6, 0.16, 3.7]} />{flat(cold ? "#94A4A0" : "#DCCBA8")}</mesh>
              {state === "today" && <>{[[-2, -2.3], [2, -2.3], [-2, 2.3], [2, 2.3]].map(([x, z], i) => <mesh key={i} position={[x, 2.3, z]}><cylinderGeometry args={[0.14, 0.16, 4.2, 16]} />{flat("#D8C8A8")}</mesh>)}{[0, 1, 2].map((i) => <mesh key={i} position={[0, 4.8 + i * 1.0, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[4 - i * 1.15, 1.3, 4]} />{flat("#6E3A22")}</mesh>)}<mesh position={[0, 7.9, 0]}><coneGeometry args={[0.18, 1.5, 10]} /><meshStandardMaterial color="#D9A440" metalness={0.7} roughness={0.35} /></mesh>{Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-0.9 + (i % 8) * 0.26, 1.48, 1.2 + 0.24 * Math.floor(i / 8)]}><sphereGeometry args={[0.1, 10, 8]} />{flat(["#F0E8D8", "#D9A83A", "#B5482E"][i % 3])}</mesh>)}</>}</group>}
          {state === "sealed" && <Crowd kind="soldier" n={12} a={GREENS} pose={(i) => { const d = i % 2 ? 1 : -1; return { at: [d * (3.6 + 0.3 * rnd(i)), 0, -8 + Math.floor(i / 2) * 1.6], turn: d * Math.PI / 2, lean: 0 }; }} />}
        </>
      ) : (
        <>
          {Array.from({ length: 64 }, (_, i) => { const x = (i % 8 - 3.5) * 2.7 + 0.5 * (rnd(i) - 0.5), z = 1 - Math.floor(i / 8) * 3.8; return <group key={i} position={[x, 0, z]} rotation={[0, 0.1 * (rnd(i + 3) - 0.5), 0.05 * (rnd(i + 8) - 0.5)]}><mesh position={[0, 0.25, 0]}><boxGeometry args={[1.1, 0.5, 2.1]} />{flat(cold ? ["#4E5A58", "#596663", "#45504E"][i % 3] : ["#8A7656", "#9A8666"][i % 2])}</mesh><mesh position={[0, 0.75, -0.9]}><boxGeometry args={[0.8, 0.9, 0.16]} />{flat(cold ? "#64726F" : "#A8947A")}</mesh></group>; })}
          {[-20, -13, 14, 22].map((x, i) => <Palm key={i} at={[x, 0, -30 - 3 * i]} h={10 + 2 * (i % 2)} seed={i + 2} color={cold ? "#0C1413" : "#171008"} />)}
        </>
      )}
      <pointLight position={[-3, 5, 2.5]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={44} distance={17} decay={1.5} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#E8B070"} n={10} y={0.5} spread={18} z0={-8} z1={-40} size={15} opacity={0.1} />
    </>
  );
};
