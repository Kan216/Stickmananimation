import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { F } from "../../theme";
import { flicker, Glow, Lamp, Mist, type P3, type SetProps } from "./parts";
import { Evening, Log, Palm, Shade, useField, useRows, Wood } from "./Mingun";
import { Hut, paint, Person, shadowOf, Toddy, useStars, WallShadows } from "./Village";
import { Beast, Birds } from "./Hills";
import { Crowd, flat, LONGYIS, SHIRTS } from "./Yangon";

// Henzada district in the 1920s: rice fields and villages of the Irrawaddy delta, a police post, a
// festival ground, and the archive where the files are. Gangs are only torches and outlines.

const KHAKI = (i: number) => ["#8A7A54", "#7C6E4A"][i % 2];
const DARK = (i: number) => ["#2A201A", "#241C22", "#1E2226"][i % 3];
const DARKER = (i: number) => ["#1A120E", "#16181C"][i % 2];
const face = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);

const Torch = ({ at, t, size = 1.9, power = 9 }: { at: P3; t: number; size?: number; power?: number }) => (
  <group position={at}>
    <mesh position={[0, -0.26, 0]}><cylinderGeometry args={[0.022, 0.016, 0.62, 8]} />{flat("#4A3420")}</mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0.03 * Math.sin(t * 11 + i * 2), 0.1 + i * 0.08, 0]} scale={[0.07 - i * 0.017, 0.12 * flicker(t + i), 0.07 - i * 0.017]}><sphereGeometry args={[1, 10, 10]} /><meshBasicMaterial color={["#FF9A3A", "#FFC060", "#FFE6B0"][i]} fog={false} /></mesh>)}
    <Glow at={[0, 0.16, 0.05]} size={size * flicker(t)} color="#FF8A34" opacity={0.85} />
    <pointLight position={[0, 0.3, 0.2]} color="#FF9440" intensity={power * flicker(t)} distance={11} decay={1.6} />
  </group>
);
const Moon = ({ at }: { at: P3 }) => <><Glow at={at} size={34} color="#8FC0CC" opacity={0.42} /><mesh position={at}><circleGeometry args={[2.3, 40]} /><meshBasicMaterial color="#E4F1F2" fog={false} /></mesh></>;

// ---------------------------------------------------------------- the rice fields

/** state: field (reapers, a cart on the bund), wide (fields and villages, nobody), gang (torches come along the bund at night), walk (one man goes along the bund with a lamp), birds (the far trees empty at `eventAt`). */
export const Delta = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "field";
  const night = state === "gang" || state === "walk";
  const cold = shot.tone === "cold" || night;
  const stars = useStars();
  const rice = useMemo(() => mergeGeometries(Array.from({ length: 7 }, (_, i) => new THREE.ConeGeometry(0.018, 1, 3).translate(0, 0.5, 0).rotateZ(0.1 + 0.34 * rnd(i)).rotateY(i * 0.9).scale(1, 0.75 + 0.25 * rnd(i + 5), 1))), []);
  const bund = (x: number, z: number) => Math.abs(x + 1.2 + 0.1 * z) < 1.05 || (((z % 9) + 9) % 9 < 0.5);
  const stalks = useField(9000, (i) => { const x = (rnd(i) - 0.5) * 52, z = 7 - 44 * rnd(i + 9000) ** 1.5; return bund(x, z) ? null : { at: [x, 0, z], s: [1.15, 0.5 + 0.38 * rnd(i + 9), 1.15], tilt: 0.25 }; }, rice, night ? "#33483E" : cold ? "#4A6248" : "#9A8C3A");
  const path = (z: number) => -1.2 - 0.1 * z;
  return (
    <>
      <Evening cold={cold} near={night ? 12 : 22} far={night ? 64 : 110} sun={night ? [14, 24, -87] : [14, 8, -84]} hills={false} size={night ? 46 : 74} />
      {night && <><points geometry={stars} renderOrder={-6}><pointsMaterial size={1.6} sizeAttenuation={false} color="#CFE4EA" transparent opacity={0.6} fog={false} depthWrite={false} /></points><Moon at={[14, 24, -86]} /></>}
      <directionalLight position={[-6, 9, 11]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={night ? 0.2 : 0.7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, -34]}><planeGeometry args={[220, 120]} /><meshStandardMaterial color={cold ? "#22383A" : "#6A4A26"} roughness={0.36} metalness={0.35} /></mesh>
      <primitive object={stalks} />
      <mesh rotation={[-Math.PI / 2, 0, -0.1]} position={[0.4, 0.05, -16]}><planeGeometry args={[1.5, 60]} />{flat(cold ? "#3A3E32" : "#8A6A40")}</mesh>
      {[-3, -12, -21].map((z) => <mesh key={z} position={[0, 0.03, z + 0.25]}><boxGeometry args={[90, 0.14, 0.42]} />{flat(cold ? "#30362C" : "#7A5E38")}</mesh>)}
      {Array.from({ length: 15 }, (_, i) => i % 3 === 2 ? <Toddy key={i} at={[-44 + i * 6.4 + 2 * rnd(i), 0, -40 - 4 * rnd(i + 2)]} h={7.4 + 3 * rnd(i + 3)} seed={i + 2} color={cold ? "#0C1513" : "#1C130A"} t={t} /> : <Palm key={i} at={[-44 + i * 6.4 + 2 * rnd(i), 0, -40 - 4 * rnd(i + 2)]} h={6.5 + 4 * rnd(i + 3)} seed={i + 2} color={cold ? "#0A1211" : "#171008"} />)}
      {[-16, -9.4, 8.6, 15, 22.5].map((x, i) => <Hut key={i} at={[x, 0, -36 - 4 * (i % 2)]} turn={0.9 * (rnd(i) - 0.5)} s={0.92 + 0.3 * rnd(i + 4)} seed={i} lit={night && i % 2 ? 0.7 : 0} t={t + i} />)}
      {state === "field" && <>
        <Crowd kind="both" n={6} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [2.4 + i * 1.35, -0.12, -5.6 - 0.5 * (i % 3)], turn: -0.5 + 0.3 * rnd(i), lean: 0.03, bow: 0.8 + 0.25 * Math.sin(t * 1.9 + i * 1.4) })} />
        <group position={[path(-7.5 + 0.5 * t), 0.05, -7.5 + 0.5 * t]} rotation={[0, -0.1, 0]}>
          {[-0.5, 0.5].map((x) => <Beast key={x} at={[x, 0, 2]} t={t * 0.7 + x} horns color={x > 0 ? "#B8A488" : "#A08C70"} s={0.92} />)}
          <Log a={[0, 0.85, 2.5]} b={[0, 0.8, -0.4]} r={0.05} color="#5A3E28" />
          <mesh position={[0, 0.95, -1]}><boxGeometry args={[1.3, 0.1, 2.3]} /><Wood color="#6A4C34" /></mesh>{[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 1.25, -1]}><boxGeometry args={[0.06, 0.5, 2.3]} /><Wood color="#6A4C34" /></mesh>)}
          {[-0.8, 0.8].map((x) => <group key={x} position={[x, 0.72, -1]} rotation={[t * 0.7, 0, 0]}><mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.68, 0.055, 8, 40]} />{flat("#3A281A")}</mesh>{Array.from({ length: 6 }, (_, i) => <mesh key={i} rotation={[(i * Math.PI) / 6, 0, 0]}><boxGeometry args={[0.05, 1.3, 0.06]} />{flat("#3A281A")}</mesh>)}</group>)}
          <mesh position={[0, 1.5, -1]} scale={[0.62, 0.42, 1.05]}><sphereGeometry args={[1, 20, 14]} />{flat("#B8963E")}</mesh>
          <Crowd kind="both" n={1} a={() => "#8C8474"} b={() => "#3A2A22"} pose={() => ({ at: [0, 0.52, 0.35], turn: 0, lean: 0.08 })} />
        </group>
      </>}
      {state === "gang" && <>{Array.from({ length: 7 }, (_, i) => { const z = -18 + 1.15 * t - i * 1.5, x = path(z) + (i % 2 ? 0.28 : -0.28); return <group key={i}><Crowd kind="walk" n={1} a={DARK} b={DARKER} shade pose={() => ({ at: [x, 0.06, z], turn: -0.1, lean: 0.1, step: 1.1 * Math.sin(t * 5 + i * 1.7) })} />{i % 2 === 0 && <Torch at={[x + 0.34, 1.72 + 0.03 * Math.sin(t * 5 + i), z + 0.22]} t={t + i * 3} />}</group>; })}</>}
      {state === "walk" && (() => { const z = 1.5 - 0.8 * t, x = path(z); return <><Crowd kind="walk" n={1} a={() => "#8C8474"} b={() => "#3A2A22"} shade pose={() => ({ at: [x, 0.06, z], turn: Math.PI - 0.1, lean: 0.1, step: Math.sin(t * 4.6) })} /><Lamp at={[x + 0.34, 0.72 + 0.03 * Math.sin(t * 4.6), z - 0.25]} t={t} power={14} size={2.4} /></>; })()}
      {state === "birds" && <Birds s={t - (shot.eventAt ?? 99)} at={[-7, 7, -32]} n={40} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={13} y={0.5} spread={26} z0={-10} z1={-42} size={16} opacity={0.12} />
    </>
  );
};

// ---------------------------------------------------------------- the village street

/** A delta village. state: day, police (two constables walk in; people stand with their backs to them), ring (people round something the camera does not show), night, shut (lit windows go dark one by one from `eventAt`),
 *  torches (a gang stops before the headman's house), porch (the headman sits up with a lamp), feud (two sides face each other), empty. */
export const Hamlet = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "day";
  const night = ["night", "shut", "torches", "porch", "feud"].includes(state);
  const cold = night || shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const stars = useStars();
  const earth = useRows(cold ? [18, 20, 18] : [40, 28, 18], cold ? [66, 68, 58] : [112, 82, 52], 60, 0, [24, 24]);
  const blade = useMemo(() => new THREE.ConeGeometry(0.03, 0.42, 3).translate(0, 0.2, 0), []);
  const grass = useField(1100, (i) => { const [x, z] = [(rnd(i) - 0.5) * 42, 8 - 32 * rnd(i + 1100)]; return Math.abs(x) < 2.7 ? null : { at: [x, 0, z], s: [1, 0.4 + 0.9 * rnd(i + 5), 1], tilt: 0.9 }; }, blade, cold ? "#27362E" : "#5A4E26");
  const stake = useMemo(() => new THREE.CylinderGeometry(0.033, 0.04, 1, 6).translate(0, 0.5, 0), []);
  const fence = useField(150, (i) => { const side = i % 2 ? 1 : -1, z = 6.5 - (i >> 1) * 0.34; return ((z + 40) % 7) < 1.7 ? null : { at: [side * 2.95 + 0.06 * Math.sin(i), 0, z], s: [1, 0.95 + 0.3 * rnd(i), 1], tilt: 0.14 }; }, stake, cold ? "#3A3830" : "#7A5C3C");
  const huts: [number, number, number][] = [[-7.2, -4.6, 1.05], [7.3, -6.2, -1.05], [-7, -12, 1.15], [7.1, -14, -1.15], [-6.8, -19.6, 1.1], [6.9, -21.4, -1.1]];
  const lit = (i: number) => !night ? 0 : state === "shut" ? 1 - ramp(t, T + i * 0.42, 0.18) : state === "feud" ? (i < 2 ? 0.8 : 0) : state === "torches" ? (i === 0 ? 0.3 : 0) : 1;
  return (
    <>
      <Evening cold={cold} near={night ? 11 : 15} far={night ? 48 : 74} sun={night ? [5, 27, -87] : [4, 9, -80]} hills={false} size={night ? 44 : 72} />
      {night && <><points geometry={stars} renderOrder={-6}><pointsMaterial size={1.6} sizeAttenuation={false} color="#CFE4EA" transparent opacity={0.6} fog={false} depthWrite={false} /></points><Moon at={[5, 27, -86]} /></>}
      <directionalLight position={[-5, 8, 11]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={night ? 0.22 : 0.6} />
      <hemisphereLight args={[cold ? "#8FC0C8" : "#E8B080", "#1A120C", night ? 0.25 : 1.1]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}><planeGeometry args={[120, 80]} /><meshStandardMaterial map={earth} roughness={1} /></mesh>
      <primitive object={grass} /><primitive object={fence} />
      {[-1, 1].map((d) => <Log key={d} a={[d * 2.95, 0.72, 6.5]} b={[d * 2.95, 0.72, -18]} r={0.026} color={cold ? "#3A3830" : "#7A5C3C"} />)}
      {huts.map(([x, z, r], i) => <Hut key={i} at={[x, 0, z]} turn={r} seed={i} lit={lit(i)} t={t + i * 2} />)}
      {[[-10, -14, 9], [10.4, -9, 8], [-9.4, -24, 10], [9, -25, 9], [-3.4, -28, 8], [3.8, -30, 10]].map(([x, z, h], i) => i % 2 ? <Toddy key={i} at={[x, 0, z]} h={h} seed={i + 1} color={cold ? "#0C1513" : "#1E140B"} t={t} /> : <Palm key={i} at={[x, 0, z]} h={h} seed={i + 1} color={cold ? "#0A1211" : "#171008"} />)}
      {state === "day" && <Crowd kind="walk" n={5} a={SHIRTS} b={LONGYIS} shade pose={(i) => { const v = i % 2 ? 0.7 : -0.7, z = [-3, -8, -5, -13, -10][i] + v * t; return { at: [[-1, 1.3, 0.9, -0.6, -1.6][i], 0, z], turn: v > 0 ? 0 : Math.PI, lean: 0.06, step: Math.sin(t * 4.6 + i * 2) }; }} />}
      {state === "police" && <>
        <Crowd kind="constable" n={2} a={KHAKI} shade pose={(i) => { const z = 2.6 - 0.75 * Math.min(t, 4); return { at: [-0.55 + i * 1.15, 0, z - i * 0.3], turn: Math.PI + (t > 4 ? 0.3 * Math.sin(t) : 0), lean: 0.05, step: t < 4 ? 1.1 * Math.sin(t * 4.8 + i * 2) : 0 }; }} />
        <Crowd kind="stand" n={9} a={SHIRTS} b={LONGYIS} shade pose={(i) => { const side = i % 2 ? 1 : -1, z = -2.4 - i * 1.25; return { at: [side * (2.1 - 0.25 * rnd(i)), 0, z], turn: side * (1.75 + 0.35 * rnd(i + 4)), lean: 0.05 + 0.1 * ramp(t, 1 + i * 0.25, 0.8) }; }} />
      </>}
      {state === "ring" && <><Crowd kind="stand" n={17} a={SHIRTS} b={LONGYIS} shade pose={(i) => { const a = (i / 17) * 6.28 + 0.2, r = 2.25 + 0.5 * rnd(i); const [x, z] = [Math.cos(a) * r, -5.5 + Math.sin(a) * r]; return { at: [x, 0, z], turn: face(x, z, 0, -5.5), lean: 0.1 + 0.02 * Math.sin(t + i), s: 0.95 + 0.08 * rnd(i + 6) }; }} /><pointLight position={[0, 0.7, -5.5]} color={cold ? "#BFE2E8" : "#FFB060"} intensity={26} distance={9} decay={1.5} /><Glow at={[0, 0.5, -5.5]} size={4.6} color={cold ? "#8FC0C6" : "#FF9A3C"} opacity={0.5} /></>}
      {state === "porch" && <group position={[-2.5, 0, -1.2]}>
        <mesh position={[0, 0.28, 0]}><boxGeometry args={[2.5, 0.54, 1.5]} /><Wood color="#4E3624" /></mesh><mesh position={[0, 0.56, 0]}><boxGeometry args={[2.7, 0.06, 1.66]} /><Wood color="#7A583C" /></mesh>
        <group position={[-0.1, 0.06, -0.1]}><Crowd kind="stand" n={1} a={() => "#A89C86"} b={() => "#3A2220"} pose={() => ({ at: [0, -0.38, 0], turn: 0.9 + 0.35 * Math.sin(t * 0.7), lean: 0.08 })} /></group>
        <Lamp at={[0.75, 0.84, 0.25]} t={t} power={11} size={2} /><mesh position={[0.75, 0.64, 0.25]}><cylinderGeometry args={[0.05, 0.09, 0.2, 14]} />{flat("#6A4424")}</mesh>
      </group>}
      {state === "torches" && Array.from({ length: 6 }, (_, i) => { const u = INOUT(Math.min(1, t / 3.4)), z = mix(-15, -5.2, u) + 0.9 * (i % 3) - 1.2, x = -1.7 + i * 0.72; return <group key={i}><Crowd kind="walk" n={1} a={DARK} b={DARKER} shade pose={() => ({ at: [x, 0, z], turn: -0.5 * u, lean: 0.07, step: u < 1 ? 1.1 * Math.sin(t * 5 + i * 1.7) : 0 })} />{i % 2 === 0 && <Torch at={[x + 0.38, 1.84, z - 0.5]} t={t + i * 3} power={13} />}</group>; })}
      {state === "feud" && <>{[-1, 1].map((d) => <group key={d}><Crowd kind="stand" n={4} a={DARK} b={DARKER} shade pose={(i) => ({ at: [d * (1.5 + 0.55 * i), 0, -5 - 0.9 * i + 0.4 * (i % 2)], turn: -d * Math.PI / 2, lean: 0.1 + 0.015 * Math.sin(t * 2 + i) })} /><Person at={[d * 1.15, 0, -3.9]} turn={-d * Math.PI / 2} dress={{ skirt: "#1E1410", top: "#2A1E18", skin: "#1E130D" }} up={[0.2, 0.35 + 0.1 * Math.sin(t * 1.4 + d)]} stick={0.75} lean={0.06} /><Torch at={[d * 2.2, 1.8, -4.5]} t={t + d} power={12} /></group>)}</>}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={13} y={0.6} spread={18} z0={-6} z1={-34} size={14} opacity={0.12} />
    </>
  );
};

// ---------------------------------------------------------------- the police post

const useSign = (a: string, b: string) => useMemo(() => paint(1024, 256, (g) => {
  g.fillStyle = "#1E2A3A"; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#D8C8A0"; g.lineWidth = 10; g.strokeRect(18, 18, 988, 220);
  g.fillStyle = "#E8DCB8"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 92px ${F.display}`; g.fillText(a, 512, 92);
  g.font = `900 62px "Noto Serif Myanmar"`; g.fillText(b, 512, 188);
}), []);
/** A police station on posts, 1920s. state: day, dare (a man stands before the steps and turns back at `eventAt`), night, desk (inside: an officer's table, files, an empty chair for the witness), chair (the witness gets up and leaves at `eventAt`). */
export const Outpost = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "day";
  const inside = state === "desk" || state === "chair";
  const night = state === "night" || (state === "dare" && shot.tone === "cold");
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const sign = useSign("POLICE STATION", "ရဲစခန်း");
  const earth = useRows(cold ? [18, 20, 18] : [44, 31, 20], cold ? [66, 68, 58] : [118, 88, 56], 60, 0, [24, 24]);
  const board = useRows([44, 30, 20], [96, 68, 46], 26, 0, [1, 2]);
  const light = cold ? "#9FD0D8" : "#FFC98A";
  if (inside) {
    const gone = state === "chair" ? Math.max(0, t - T) : 0, up = state === "chair" ? ramp(t, T, 0.7, INOUT) : 0;
    return (
      <>
        <color attach="background" args={["#080606"]} />
        <fog attach="fog" args={[cold ? "#0C1C22" : "#1E100A", 6, 20]} />
        <hemisphereLight args={[cold ? "#8FC4D0" : "#E8B080", "#140A07", 1]} /><pointLight position={[-2.4, 2.4, -2.2]} color={light} intensity={14} distance={9} decay={1.5} />
        <mesh position={[0, 2.4, -4]}><planeGeometry args={[14, 6]} /><meshStandardMaterial map={board} color={cold ? "#7A9090" : "#FFFFFF"} roughness={0.95} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[16, 14]} />{flat("#2A1A12", 0.6)}</mesh>
        <mesh position={[-3, 2.3, -3.94]}><planeGeometry args={[1.5, 1.9]} /><meshBasicMaterial color={cold ? "#5A8890" : "#FFC98A"} /></mesh>{[-0.5, 0, 0.5].map((x) => <mesh key={x} position={[-3 + x, 2.3, -3.9]}><boxGeometry args={[0.05, 1.9, 0.05]} />{flat("#1A100A")}</mesh>)}<Glow at={[-3, 2.3, -3.7]} size={5} color={light} opacity={0.35} />
        {/* racks of bundled files behind the desk */}
        {[0.7, 1.5, 2.3, 3.1].map((y, r) => <group key={y}><mesh position={[2.2, y, -3.6]}><boxGeometry args={[4, 0.06, 0.6]} /><Wood color="#5A3A24" /></mesh>{Array.from({ length: 11 }, (_, i) => { const h = 0.42 + 0.22 * rnd(i + r * 20); return <mesh key={i} position={[0.45 + i * 0.35, y + 0.03 + h / 2, -3.6]} rotation={[0, 0, 0.06 * (rnd(i + r * 9) - 0.5)]}><boxGeometry args={[0.24 + 0.08 * rnd(i), h, 0.42]} />{flat(["#B89A64", "#A08250", "#8A3A26", "#C4AA78"][(i + r) % 4])}</mesh>; })}</group>)}
        <mesh position={[0, 0.92, -1]}><boxGeometry args={[3, 0.1, 1.4]} /><Wood color="#7A4B2E" /></mesh>{[-1.35, 1.35].map((x) => <mesh key={x} position={[x, 0.45, -1]}><boxGeometry args={[0.12, 0.9, 1.2]} /><Wood color="#5A3520" /></mesh>)}<mesh position={[0, 0.55, -0.36]}><boxGeometry args={[2.7, 0.7, 0.05]} /><Wood color="#5A3520" /></mesh>
        <Crowd kind="constable" n={1} a={KHAKI} pose={() => ({ at: [-0.1, -0.1, -2.1], turn: 0.1, lean: 0.12 + 0.02 * Math.sin(t) })} />
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-1, 1 + i * 0.065, -0.95]} rotation={[0, 0.16 * (rnd(i) - 0.5), 0]}><boxGeometry args={[0.6, 0.06, 0.44]} />{flat(["#B89A64", "#8A3A26", "#A08250", "#C4AA78", "#9A7A48"][i])}</mesh>)}
        <mesh position={[0.15, 0.975, -0.75]} rotation={[0, 0.1, 0]}><boxGeometry args={[0.5, 0.008, 0.66]} />{flat("#E2CC9B")}</mesh>
        <Lamp at={[1.05, 1.32, -1]} t={t} power={9} size={1.7} /><mesh position={[1.05, 1.1, -1]}><cylinderGeometry args={[0.05, 0.11, 0.3, 16]} /><meshStandardMaterial color="#C8953A" metalness={0.7} roughness={0.35} /></mesh>
        <group position={[0.35 + 0.16 * up, 0, 0.9]} rotation={[0, 0.3 * up, 0]}><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.55, 0.06, 0.52]} /><Wood color="#6E4329" /></mesh>{[-0.23, 0.23].map((x) => [-0.2, 0.22].map((z) => <mesh key={`${x}${z}`} position={[x, z > 0 ? 0.6 : 0.25, z]}><boxGeometry args={[0.055, z > 0 ? 1.2 : 0.5, 0.055]} /><Wood color="#5A3520" /></mesh>))}<mesh position={[0, 1, 0.22]}><boxGeometry args={[0.5, 0.26, 0.04]} /><Wood color="#6E4329" /></mesh></group>
        {state === "chair" && <Crowd kind="stand" n={1} a={() => "#8C8474"} b={() => "#2C2030"} shade pose={() => ({ at: [0.3 - 0.9 * Math.max(0, gone - 0.5), mix(-0.34, 0, up), 0.75 + 1.1 * Math.max(0, gone - 0.5)], turn: Math.PI + 2.6 * ramp(t, T + 0.4, 0.6, INOUT), lean: 0.1, step: gone > 0.5 ? Math.sin(t * 5) : 0 })} />}
      </>
    );
  }
  const back = ramp(t, T, 0.9, INOUT), off = Math.max(0, t - T - 0.7);
  return (
    <>
      <Evening cold={cold} near={14} far={66} sun={night ? [-12, 23, -87] : [-12, 9, -80]} hills={false} size={night ? 44 : 72} />
      {night && <Moon at={[-12, 23, -86]} />}
      <directionalLight position={[6, 8, 11]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={night ? 0.25 : 0.7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}><planeGeometry args={[120, 80]} /><meshStandardMaterial map={earth} roughness={1} /></mesh>
      <group position={[0.8, 0, -7]}>
        {[-3.6, -1.2, 1.2, 3.6].map((x) => [-2, 0.2, 2.3].map((z) => <Log key={`${x}${z}`} a={[x, 0, z]} b={[x, z > 2 ? 4.75 : 1.2, z]} r={0.11} color="#4A3424" />))}
        <mesh position={[0, 1.2, 0.2]}><boxGeometry args={[8, 0.16, 5]} /><Wood color="#6A4C34" /></mesh>
        <mesh position={[0, 3, -0.6]}><boxGeometry args={[7.4, 3.5, 3.2]} /><meshStandardMaterial map={board} color={cold ? "#8A9C98" : "#FFFFFF"} roughness={0.95} /></mesh>
        {[-2.4, 2.4].map((x) => <group key={x}><mesh position={[x, 2.75, 1.02]}><planeGeometry args={[1.1, 1.2]} /><meshBasicMaterial color={night ? "#E8943E" : "#120C08"} /></mesh>{[-0.3, 0, 0.3].map((q) => <mesh key={q} position={[x + q, 2.75, 1.05]}><boxGeometry args={[0.045, 1.2, 0.04]} />{flat("#1A100A")}</mesh>)}{night && <Glow at={[x, 2.75, 1.3]} size={3} color="#FF9A3C" opacity={0.4} />}</group>)}
        <mesh position={[0, 2.35, 1.02]}><planeGeometry args={[1.2, 2.1]} /><meshBasicMaterial color={night ? "#F0A04A" : "#0C0806"} /></mesh>
        <mesh position={[0, 4.06, 2.46]}><planeGeometry args={[3.4, 0.85]} /><meshStandardMaterial map={sign} roughness={0.8} emissive="#FFFFFF" emissiveMap={sign} emissiveIntensity={0.25} /></mesh>
        {[-1, 1].map((d) => <mesh key={d} position={[0, 5.5, d * 1.5 + 0.2]} rotation={[d * 0.5, 0, 0]}><boxGeometry args={[9, 0.12, 3.9]} />{flat(cold ? "#3A4644" : "#6A4630", 0.7)}</mesh>)}
        {[-2.4, 2.4].map((x) => <mesh key={x} position={[x, 1.9, 2.6]}><boxGeometry args={[2.6, 0.08, 0.08]} /><Wood color="#5A3E28" /></mesh>)}
        {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 0.14 + i * 0.22, 4 - i * 0.3]}><boxGeometry args={[1.6, 0.08, 0.34]} /><Wood color="#6A4C34" /></mesh>)}
        <Lamp at={[1.05, 3.05, 2.5]} t={t} power={night ? 24 : 5} size={night ? 2.8 : 1.2} />
      </group>
      <mesh position={[-5, 3.5, -4.5]}><cylinderGeometry args={[0.045, 0.07, 7, 10]} />{flat("#B8A888")}</mesh>
      {[[-9, -12, 8], [9.4, -14, 9], [-12, -20, 10], [13, -22, 9]].map(([x, z, h], i) => <Palm key={i} at={[x, 0, z]} h={h} seed={i + 1} color={cold ? "#0A1211" : "#171008"} />)}
      {state === "day" && <Crowd kind="constable" n={3} a={KHAKI} shade pose={(i) => [{ at: [-0.9, 1.28, -4.8] as P3, turn: 0.2 }, { at: [-3.4 + 0.6 * t, 0, -1.8] as P3, turn: Math.PI / 2, lean: 0.05, step: Math.sin(t * 4.8) }, { at: [3.4, 1.28, -4.9] as P3, turn: -0.3 }][i]} />}
      {state === "dare" && <Crowd kind="walk" n={1} a={() => "#9A8E78"} b={() => "#3A2220"} shade pose={() => { const u = Math.min(1, t / Math.max(0.5, T - 0.9)); return { at: [0.6 - 0.7 * off, 0, mix(1.9, 0.1, INOUT(u)) + 1.3 * off], turn: Math.PI + 2.7 * back, lean: 0.08, step: u < 1 || off > 0 ? Math.sin(t * 4.6) : 0 }; }} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={11} y={0.6} spread={18} z0={-4} z1={-30} size={13} opacity={0.12} />
    </>
  );
};

// ---------------------------------------------------------------- the archive

const Bundle = ({ at, w = 0.5, h = 0.2, d = 0.7, seed = 0, turn = 0 }: { at: P3; w?: number; h?: number; d?: number; seed?: number; turn?: number }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh><boxGeometry args={[w, h, d]} />{flat(["#B89A64", "#A08250", "#C4AA78", "#8E7248"][seed % 4])}</mesh>
    {[0.3, 0, -0.3].map((y) => <mesh key={y} position={[0, y * h, 0.003]}><boxGeometry args={[w * 1.004, 0.006, d * 1.006]} />{flat("#6A5430")}</mesh>)}
    <mesh><boxGeometry args={[0.035, h * 1.03, d * 1.02]} />{flat("#8A1E16")}</mesh>
  </group>
);
const useCover = (head: string, sub: string) => useMemo(() => paint(724, 1024, (g) => {
  g.fillStyle = "#B8965C"; g.fillRect(0, 0, 724, 1024);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${rnd(i) < 0.5 ? "70,40,14" : "230,200,140"},${0.1 * rnd(i + 5)})`; g.fillRect(rnd(i + 9) * 724, rnd(i + 77) * 1024, 2 + 12 * rnd(i + 3), 2); }
  g.strokeStyle = "rgba(50,26,12,0.75)"; g.lineWidth = 5; g.strokeRect(52, 60, 620, 904); g.lineWidth = 2; g.strokeRect(64, 72, 596, 880);
  g.fillStyle = "#2E1A0E"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 76px ${F.display}`; g.fillText(head, 362, 200);
  g.font = `700 104px ${F.display}`; g.fillText(sub, 362, 330);
  g.fillStyle = "rgba(46,26,14,0.55)"; for (let l = 0; l < 7; l++) for (let x = 130; x < (l === 6 ? 380 : 590);) { const w = 20 + 50 * rnd(l * 17 + x); g.fillRect(x, 470 + l * 46, Math.min(w, 594 - x), 6); x += w + 14; }
}), []);

/** Police files and the archive that keeps them. state: shelves (a long gallery), file (one file on a table), stamp ("UNDETECTED" comes down at `eventAt`), stack (the pile grows, `rise` [a, b]), pull (one bundle is drawn out at `eventAt`), back (it is pushed home at `eventAt`), three (three files side by side). */
export const Records = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "shelves";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const light = cold ? "#A6D0D8" : "#FFD6A0";
  const files = ["file", "stamp", "stack", "three"].includes(state);
  const cover = useCover(state === "three" ? "CROWN" : "HENZADA", state === "three" ? "1888" : "1926");
  const cover2 = useCover("APPEAL", "1890");
  const cover3 = useCover("CROWN", "1890");
  const word = useMemo(() => paint(1024, 260, (g) => {
    g.clearRect(0, 0, 1024, 260); g.strokeStyle = g.fillStyle = "#C2210F"; g.lineWidth = 15; g.strokeRect(20, 20, 984, 220);
    g.font = `700 138px ${F.display}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("UNDETECTED", 512, 138);
    g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${0.5 * rnd(i)})`; g.fillRect(rnd(i + 5) * 1024, rnd(i + 99) * 260, 2 + 7 * rnd(i + 2), 2 + 3 * rnd(i + 8)); }
  }), []);
  if (files) {
    const hit = t - T, press = state === "stamp" ? (hit < 0 ? 1 - Math.max(0, 1 + hit / 0.22) ** 2 : Math.min(1, hit / 0.5)) : 1;
    const [r0, r1] = shot.rise ?? [0.1, 1], n = mix(r0, r1, ramp(t, 0.2, dur - 0.8, (x) => x)) * 26;
    const jolt = hit > 0 ? 0.02 * Math.exp(-9 * hit) * Math.sin(hit * 60) : 0;
    return (
      <>
        <color attach="background" args={["#080504"]} />
        <fog attach="fog" args={[cold ? "#0C1A1F" : "#1E100A", 5, 15]} />
        <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", 0.5]} />
        <directionalLight position={[-3, 5, 2]} color={light} intensity={1.1} />
        <mesh position={[0, 2.5, -5]}><planeGeometry args={[30, 14]} />{flat(cold ? "#101C20" : "#20120B")}</mesh>
        {[-2, -1, 0, 1, 2].map((i) => <mesh key={i} position={[0, -0.13, i * 1.1]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[1.08, 0.24, 14]} /><Wood color={cold ? "#3A4442" : ["#5E3A24", "#6B4329", "#704A2E"][(i + 3) % 3]} /></mesh>)}
        <Lamp at={[-2.3, 1.15, -1.1]} t={t} power={cold ? 7 : 12} size={2} /><mesh position={[-2.3, 0.8, -1.1]}><cylinderGeometry args={[0.06, 0.16, 0.5, 18]} /><meshStandardMaterial color="#C8953A" metalness={0.7} roughness={0.35} /></mesh>
        {(state === "file" || state === "stamp") && <group position={[0, 0.09 + jolt, 0.1]} rotation={[0, 0.07, 0]}>
          <mesh position={[0, 0, 0]}><boxGeometry args={[1.56, 0.17, 2.16]} />{flat("#C9B689")}</mesh>{[-0.05, 0, 0.05].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.566, 0.008, 2.166]} />{flat("#8A744A")}</mesh>)}
          <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 2.2]} /><meshStandardMaterial map={cover} roughness={0.9} /></mesh>
          {state === "stamp" && hit > 0 && <mesh position={[0.02, 0.095, 0.35]} rotation={[-Math.PI / 2, 0, 0.16]}><planeGeometry args={[1.5, 0.38]} /><meshStandardMaterial map={word} transparent roughness={0.7} polygonOffset polygonOffsetFactor={-2} /></mesh>}
          {state === "stamp" && <group position={[0.02 + 0.9 * Math.max(0, hit) ** 1.5, 0.1 + 0.95 * (hit < 0 ? press : INOUT(press)), 0.35 - 0.3 * Math.max(0, hit)]} rotation={[0, 0.16, 0]}><mesh position={[0, 0.06, 0]}><boxGeometry args={[1.54, 0.12, 0.42]} /><Wood color="#8A4A26" /></mesh><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.07, 0.1, 0.4, 18]} /><Wood color="#4A2414" /></mesh><mesh position={[0, 0.55, 0]}><sphereGeometry args={[0.14, 20, 16]} /><Wood color="#4A2414" /></mesh></group>}
        </group>}
        {state === "stack" && Array.from({ length: 26 }, (_, i) => { const k = Math.min(1, Math.max(0, n - i)), c = i % 3; return k > 0 && <Bundle key={i} seed={i} w={1.02} h={0.15} d={0.76} turn={0.3 * (rnd(i + 2) - 0.5)} at={[(c - 1) * 1.3 + 0.07 * (rnd(i) - 0.5), 0.085 + Math.floor(i / 3) * 0.158 + (1 - k) * 1.4, -0.5 + 0.35 * Math.abs(c - 1)]} />; })}
        {state === "three" && [cover, cover2, cover3].map((c, i) => { const k = ramp(t, 0.15 + i * 0.5, 0.6); return k > 0 && <group key={i} position={[(i - 1) * 1.36, 0.06 + (1 - k) * 1.2, 0.1 + 0.1 * Math.abs(i - 1)]} rotation={[0, (1 - i) * 0.09 + 0.3 * (1 - k), 0]}><mesh><boxGeometry args={[1.14, 0.1, 1.6]} />{flat("#C9B689")}</mesh><mesh position={[0, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.17, 1.64]} /><meshStandardMaterial map={c} roughness={0.9} /></mesh><mesh position={[0, 0.058, 0.52]}><boxGeometry args={[1.18, 0.004, 0.035]} />{flat("#8A1E16")}</mesh></group>; })}
      </>
    );
  }
  const move = state === "pull" ? ramp(t, T, 1.2, INOUT) : state === "back" ? 1 - ramp(t, T, 1.4, INOUT) : 0;
  const close = state !== "shelves";
  return (
    <>
      <color attach="background" args={["#060505"]} />
      <fog attach="fog" args={[cold ? "#0C1A1F" : "#22130B", 5, close ? 16 : 30]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", 0.42]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]}><planeGeometry args={[14, 50]} />{flat(cold ? "#1A2224" : "#3A2416", 0.5)}</mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          {[0.25, 1.05, 1.85, 2.65, 3.45].map((y, r) => (
            <group key={y}>
              <mesh position={[side * 2.3, y, -10]}><boxGeometry args={[1, 0.07, 34]} /><Wood color={cold ? "#3A4644" : "#6A452C"} /></mesh>
              {Array.from({ length: 30 }, (_, i) => { const q = i + r * 40 + (side > 0 ? 300 : 0); const mine = close && side < 0 && r === 2 && i === 3; return (rnd(q) > 0.08 || mine) && <Bundle key={i} seed={mine ? 2 : q} w={0.8} h={0.34 + 0.24 * rnd(q + 2)} d={0.74 + 0.16 * rnd(q + 5)} turn={0.12 * (rnd(q + 8) - 0.5)} at={[side * (2.2 - (mine ? 0.75 * move : 0)), y + 0.04 + (0.34 + 0.24 * rnd(q + 2)) / 2, 4.5 - i * 1.02]} />; })}
            </group>
          ))}
          {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[side * 1.84, 2.1, 5 - i * 3]}><boxGeometry args={[0.1, 4.2, 0.1]} /><Wood color={cold ? "#2C3634" : "#4E3220"} /></mesh>)}
        </group>
      ))}
      {[0, 1, 2, 3].map((i) => <group key={i} position={[0, 3.9, 1 - i * 7]}><Glow at={[0, 0, 0]} size={2.4} color={light} opacity={0.7} /><pointLight color={light} intensity={i ? 9 : 15} distance={11} decay={1.5} /><mesh position={[0, 0.12, 0]}><coneGeometry args={[0.3, 0.24, 24, 1, true]} />{flat("#2A2E2C", 0.5)}</mesh><Log a={[0, 0.2, 0]} b={[0, 1.6, 0]} r={0.012} color="#1A1410" /></group>)}
      <Glow at={[0, 2, -27]} size={11} color={light} opacity={0.5} />
      {close && <pointLight position={[-0.5, 2.3, 2.4]} color={light} intensity={10} distance={6} decay={1.4} />}
      {Array.from({ length: 46 }, (_, i) => <Glow key={`d${i}`} at={[3 * (rnd(i) - 0.5), 0.6 + 3 * ((rnd(i + 9) + t * 0.012 * (1 + rnd(i))) % 1), 3 - 9 * rnd(i + 30)]} size={0.05 + 0.04 * rnd(i)} color={light} opacity={0.5} />)}
    </>
  );
};

// ---------------------------------------------------------------- the festival ground

/** A village pwe at night. state: show (a dancer's shadow on the lit cloth, the crowd from behind), dark (the lamps go out at `eventAt`), scatter (people run from `eventAt`), after (an empty ground at dawn). */
export const PweGround = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "show";
  const T = shot.eventAt ?? 99, s = t - T;
  const after = state === "after";
  const on = after ? 0 : state === "dark" ? 1 - ramp(t, T, 0.12) : 1;
  const stars = useStars();
  const earth = useRows([22, 19, 15], [74, 62, 44], 60, 0, [24, 24]);
  const cloth = useMemo(() => paint(1024, 512, (g) => {
    const d = g.createRadialGradient(512, 300, 30, 512, 280, 620); d.addColorStop(0, "#FFDDA0"); d.addColorStop(0.5, "#F09A48"); d.addColorStop(1, "#8A3A1C"); g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 17; i++) { g.fillStyle = `rgba(60,16,8,${0.1 + 0.08 * (i % 2)})`; g.fillRect(i * 62, 0, 18 + 12 * rnd(i), 512); }
  }), []);
  return (
    <>
      <Evening cold near={12} far={54} sun={[-15, 20, -82]} hills={false} size={42} />
      <points geometry={stars} renderOrder={-6}><pointsMaterial size={1.6} sizeAttenuation={false} color="#CFE4EA" transparent opacity={after ? 0.15 : 0.6} fog={false} depthWrite={false} /></points>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}><planeGeometry args={[120, 80]} /><meshStandardMaterial map={earth} roughness={1} /></mesh>
      {after && <directionalLight position={[-8, 9, 6]} color="#A9D2D6" intensity={0.8} />}
      <group position={[0, 0, -9]}>
        <mesh position={[0, 0.55, 0]}><boxGeometry args={[9, 1.1, 4]} /><Wood color="#5A3A24" /></mesh>
        <mesh position={[0, 3.1, -1.8]}><planeGeometry args={[8.4, 4]} /><meshBasicMaterial map={cloth} color={new THREE.Color(mix(after ? 0.16 : 0.05, 1, on), mix(after ? 0.2 : 0.07, 1, on), mix(after ? 0.22 : 0.09, 1, on))} /></mesh>
        {on > 0.02 && <WallShadows at={[0, 3.1, -1.76]} size={[8.4, 4]} k={0.85 * on} blur={4} draw={(g) => { const w = Math.sin(t * 2.2); shadowOf(g, 520, { x: 400 + 40 * Math.sin(t * 1.1), s: 2.5, face: 1, a: 1.5 + 0.6 * w, b: 2.3 - 0.6 * w, lean: 0.1 * Math.sin(t * 2.2), bun: "top" }); shadowOf(g, 520, { x: 690, s: 2.3, face: -1, a: 1.1 - 0.4 * w, b: 1.9 + 0.5 * w, lean: -0.06, bun: "back" }); }} />}
        {[-4.4, 4.4].map((x) => [-1.9, 1.9].map((z) => <Log key={`${x}${z}`} a={[x, 0, z]} b={[x, 5.5, z]} r={0.1} color="#6A4C2C" />))}
        <mesh position={[0, 5.5, 0]} rotation={[0.1, 0, 0]}><boxGeometry args={[10, 0.1, 4.8]} />{flat("#3A2A1C")}</mesh>
        {Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[-4.8 + i * 0.6, 5.1, 2.4]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.24, 0.5, 3]} />{flat(i % 2 ? "#8A2A1C" : "#C8953A")}</mesh>)}
        {on > 0.02 && [-3.6, -1.2, 1.2, 3.6].map((x, i) => <group key={x}><Glow at={[x, 4.7, 2.2]} size={2.1 * flicker(t + i)} color="#FF9A3C" opacity={0.85 * on} /><mesh position={[x, 4.7, 2.2]}><sphereGeometry args={[0.13, 14, 12]} /><meshBasicMaterial color="#FFE0A0" /></mesh></group>)}
        <pointLight position={[0, 3.4, 1.2]} color="#FF9A45" intensity={70 * on * flicker(t)} distance={26} decay={1.4} />
      </group>
      {!after && <Crowd kind={state === "scatter" ? "run" : "stand"} n={58} a={SHIRTS} b={LONGYIS} pose={(i) => {
        const row = Math.floor(i / 10), x0 = -5.6 + (i % 10) * 1.22 + 0.5 * rnd(i) + 0.4 * (row % 2), z0 = -5 + row * 1.15 + 0.3 * rnd(i + 9);
        const k = state === "scatter" ? Math.max(0, s - 0.5 * rnd(i + 3)) : 0, a = Math.atan2(z0 + 6, x0) + 0.5 * (rnd(i + 5) - 0.5);
        const sit = state === "scatter" ? mix(-0.62, 0, ramp(t, T + 0.3 * rnd(i + 3), 0.3)) : -0.62;
        return { at: [x0 + Math.cos(a) * k * (2.6 + rnd(i)), sit, z0 + Math.sin(a) * k * (2.6 + rnd(i))], turn: k > 0 ? Math.PI / 2 - a : Math.PI + 0.2 * (rnd(i + 1) - 0.5), lean: k > 0 ? 0.25 : 0.05 + 0.02 * Math.sin(t * 1.4 + i), step: k > 0 ? 1.2 * Math.sin(t * 9 + i) : 0 };
      }} />}
      {after && Array.from({ length: 26 }, (_, i) => <mesh key={i} position={[11 * (rnd(i) - 0.5), 0.02, -5 + 7 * rnd(i + 9)]} rotation={[-Math.PI / 2, 0, rnd(i) * 6]}>{i % 3 ? <planeGeometry args={[0.3, 0.2]} /> : <planeGeometry args={[1.1, 0.75]} />}{flat(i % 3 ? "#B8A888" : "#7A6238")}</mesh>)}
      {[[-11, -16, 9], [10.6, -18, 10], [-14, -24, 8], [15, -25, 9]].map(([x, z, h], i) => <Palm key={i} at={[x, 0, z]} h={h} seed={i + 1} color="#0A1211" />)}
      {Array.from({ length: 34 }, (_, i) => <mesh key={`w${i}`} position={[(i - 17) * 3.4 + rnd(i) * 2, 0.4, -36 - 3 * rnd(i + 2)]} scale={[3.4, 2 + 2.4 * rnd(i + 4), 2]}><sphereGeometry args={[1, 12, 8]} />{flat("#081012")}</mesh>)}
      <Shade at={[0, 0.02, -9]} size={14} k={0.5} />
      <Mist t={t} color={after ? "#A9C8CC" : "#FFB878"} n={12} y={0.6} spread={18} z0={-4} z1={-30} size={13} opacity={0.11} />
    </>
  );
};
