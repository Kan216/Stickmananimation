import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { flicker, Glow, Mist, Stupa, Water, type P3, type SetProps } from "./parts";
import { Evening, Palm, Shade, useField } from "./Mingun";
import { Crowd, flat, GREENS, LONGYIS, Road, SHIRTS, Smoke, Truck } from "./Yangon";

// The places of 9 to 12 October 1983. Modelled from descriptions; people are outlines without faces, and nobody is shown dead.

const dark = (c: string) => () => c;
const GOLD = <meshStandardMaterial color="#D9A440" metalness={0.8} roughness={0.3} />;
const facing = (x: number, z: number, tx = 0, tz = 0) => Math.atan2(tx - x, tz - z);

/** Shwedagon on its hill, far off. */
const Shwedagon = ({ at, s = 1, cold }: { at: P3; s?: number; cold: boolean }) => (
  <group position={at} scale={s}>
    <mesh position={[0, -7, 0]} scale={[34, 14, 14]}><sphereGeometry args={[1, 36, 18]} />{flat(cold ? "#131C1A" : "#221A0F")}</mesh>
    <group position={[0, 5.4, 0]} scale={5}><Stupa at={[0, 0, 0]} s={1} color={cold ? "#8A7A3A" : "#E0A02C"} /></group>
    {Array.from({ length: 11 }, (_, i) => <Stupa key={i} at={[(i - 5) * 4.2, 4.2 - 0.14 * (i - 5) ** 2, 9]} s={0.75} color={cold ? "#7A7040" : "#C88A2A"} />)}
    <Glow at={[0, 18, -4]} size={52} color={cold ? "#9CC4C8" : "#FFB04A"} opacity={0.42} />
  </group>
);

const POSTS = 9, PW = 2.5; // wooden posts along the front, and the gap between them
/** The mausoleum of 1983: a low platform with five steps, wooden posts, an iron roof, a row of tombs. `out`: seconds since the roof went, or -1. */
const OldHall = ({ cold, out = -1 }: { cold: boolean; out?: number }) => {
  const W = (POSTS - 1) * PW, b = Math.max(0, out);
  const [iron, wood, stone] = cold ? ["#56666A", "#3E3A34", "#6C7876"] : ["#8A6A50", "#6A4428", "#B89E78"];
  const fly = (k: number, p: P3) => { const v0 = 6 + 9 * rnd(k), end = (v0 + Math.sqrt(v0 * v0 + 19.6 * p[1])) / 9.8, v = Math.min(b, end), rest = b >= end, h = v / 2.4; return { at: [p[0] + (p[0] * 0.35 + 5 * (rnd(k + 9) - 0.5)) * h, rest ? 0.12 + (Math.abs(p[2] + 6 * (rnd(k + 5) - 0.4) * h) < 4 ? 1 : 0) + 0.25 * rnd(k + 6) : p[1] + v0 * v - 4.9 * v * v, p[2] + 6 * (rnd(k + 5) - 0.4) * h] as P3, r: (rest ? [0.24 * (rnd(k + 1) - 0.5), 6 * rnd(k + 2), 0.3 * (rnd(k + 3) - 0.5)] : [v * 3 * (rnd(k + 1) - 0.5), v * 2 * rnd(k + 2), v * 3 * (rnd(k + 3) - 0.5)]) as P3 }; };
  return (
    <group position={[0, 0, -10]}>
      <mesh position={[0, 0.5, 0]}><boxGeometry args={[W + 3, 1, 8]} />{flat(stone)}</mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 0.1 + i * 0.2, 5.6 - i * 0.4]}><boxGeometry args={[7, 0.2, 0.42 + (i ? 0 : 0)]} />{flat(i % 2 ? stone : cold ? "#7C8886" : "#CBB088")}</mesh>)}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 0.1 + i * 0.1, 4.75 - i * 0.18]}><boxGeometry args={[6.98, 0.2 + i * 0.2, 1.6 - i * 0.36]} />{flat(stone)}</mesh>)}
      {/* the row of tombs */}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <group key={i} position={[i * 2.6, 1, -1.2]}><mesh position={[0, 0.36, 0]}><boxGeometry args={[1.5, 0.72, 2.7]} />{flat(cold ? "#8A9694" : "#D0BC98")}</mesh><mesh position={[0, 0.78, 0]}><boxGeometry args={[1.7, 0.12, 2.9]} />{flat(cold ? "#9CA8A6" : "#E2D0AC")}</mesh>{out < 0 && <mesh position={[0, 0.95, 0.9]} rotation={[-0.5, 0, 0]}><torusGeometry args={[0.3, 0.09, 8, 22]} />{flat(i ? "#4A5A34" : "#C88A2A")}</mesh>}</group>)}
      {/* posts: the blast leaves some of them leaning */}
      {[3.2, -3.4].map((z, r) => Array.from({ length: POSTS }, (_, i) => { const k = i + r * 20, gone = out >= 0 && rnd(k * 5 + 1) < 0.5, tilt = out >= 0 ? Math.min(1, b * 2.2) : 0; const h = gone ? mix(4.4, 1.1 + 1.4 * rnd(k), Math.min(1, b * 4)) : 4.4; return <mesh key={k} position={[(i - (POSTS - 1) / 2) * PW, 1 + h / 2, z]} rotation={[tilt * 0.4 * (rnd(k + 3) - 0.4), 0, tilt * 0.55 * (rnd(k + 7) - 0.5)]}><boxGeometry args={[0.26, h, 0.26]} />{flat(wood)}</mesh>; }))}
      {/* the back wall of planks */}
      {Array.from({ length: 22 }, (_, i) => out >= 0 && rnd(i * 3) < 0.55 ? null : <mesh key={i} position={[(i - 10.5) * 0.99, 3.1, -3.7]} rotation={[0, 0, out >= 0 ? 0.2 * (rnd(i) - 0.5) : 0]}><boxGeometry args={[0.94, 4.2, 0.08]} />{flat(i % 2 ? wood : cold ? "#45413A" : "#744C2E")}</mesh>)}
      {/* ceiling beams and the iron sheets of the roof */}
      {Array.from({ length: POSTS }, (_, i) => { const p: P3 = [(i - (POSTS - 1) / 2) * PW, 5.45, 0], f = out >= 0 ? fly(i + 300, p) : null; return <mesh key={i} position={f ? f.at : p} rotation={f ? f.r : [0, 0, 0]}><boxGeometry args={[0.2, 0.28, 6.8]} />{flat(wood)}</mesh>; })}
      {out < 0 && <mesh position={[0, 5.3, 0]}><boxGeometry args={[W + 1, 0.08, 7.6]} />{flat(cold ? "#2E3230" : "#5A3E28")}</mesh>}
      {Array.from({ length: 2 * 2 * 14 }, (_, k) => { const side = k % 2 ? 1 : -1, row = Math.floor(k / 2) % 2, col = Math.floor(k / 4); const p: P3 = [(col - 6.5) * 1.68, 7.15 - row * 1.1 - 0.55, side * (1.2 + row * 2.35)]; const f = out >= 0 ? fly(k, p) : null; return <group key={k} position={f ? f.at : p} rotation={f ? f.r : [side * 0.44, 0, 0]}>{[0, 1, 2, 3].map((j) => <mesh key={j} position={[-0.63 + j * 0.42, j % 2 ? 0.03 : 0, 0]}><boxGeometry args={[0.43, 0.05, 2.66]} /><meshStandardMaterial color={iron} roughness={0.5} metalness={0.45} /></mesh>)}</group>; })}
      {out < 0 && <><mesh position={[0, 7.25, 0]}><boxGeometry args={[W + 3.8, 0.16, 0.5]} />{flat(iron, 0.5)}</mesh>{[-1, 1].map((d) => <mesh key={d} position={[d * (W / 2 + 1.2), 5.4, 0]} rotation={[0, d * Math.PI / 2, 0]} scale={[1, 0.48, 1]}><circleGeometry args={[3.9, 3, Math.PI / 2 - 0.0001]} />{flat(wood)}</mesh>)}<mesh position={[0, 5.75, 3.5]}><boxGeometry args={[6, 0.7, 0.08]} />{flat(cold ? "#2A3A3A" : "#6E1E14")}</mesh><mesh position={[0, 5.75, 3.56]}><boxGeometry args={[5.6, 0.07, 0.02]} />{GOLD}</mesh></>}
      {/* splinters and brick in the air, then on the ground */}
      {out >= 0 && Array.from({ length: 90 }, (_, i) => { const a = rnd(i) * 6.28, v = 3 + 9 * rnd(i + 20), y = 3 + (4 + 9 * rnd(i + 40)) * b - 4.9 * b * b, tt = y > 0.1 ? b : (4 + 9 * rnd(i + 40) + Math.sqrt((4 + 9 * rnd(i + 40)) ** 2 + 60)) / 9.8; return <mesh key={i} position={[Math.cos(a) * v * Math.min(b, tt), Math.max(0.1, y), 1 + Math.sin(a) * v * Math.min(b, tt)]} rotation={[Math.min(b, tt) * 6 * rnd(i + 3), Math.min(b, tt) * 4, i]}><boxGeometry args={i % 3 ? [0.9 * rnd(i + 6) + 0.2, 0.07, 0.1] : [0.28, 0.14, 0.18]} />{flat(i % 3 ? wood : "#8A4A30")}</mesh>; })}
    </group>
  );
};
const STAR = (() => { const q = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.72 : 1.8; q[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); return q; })();
/** The mausoleum built in 1985: a leaning red wall over a stone floor. */
const NewHall = ({ cold }: { cold: boolean }) => (
  <group position={[0, 0, -12]}>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.14 + i * 0.28, 1 - i * 0.5]}><boxGeometry args={[30 - i * 1.4, 0.28, 14 - i * 1.4]} />{flat(cold ? "#6C7876" : ["#B8A484", "#C8B494"][i % 2])}</mesh>)}
    <group position={[0, 1.1, -3]} rotation={[-0.2, 0, 0]}>
      <mesh position={[0, 4.6, 0]}><boxGeometry args={[21, 9.2, 0.9]} />{flat(cold ? "#4A2A2A" : "#8E2A1C", 0.7)}</mesh>
      {[-1, 1].map((d) => <mesh key={d} position={[d * 10.9, 5, 0.1]}><boxGeometry args={[0.8, 10, 1.3]} />{flat(cold ? "#7A8684" : "#D8C6A4")}</mesh>)}
      <mesh position={[0, 5.9, 0.5]}><shapeGeometry args={[STAR]} /><meshBasicMaterial color={cold ? "#8A7A3A" : "#D9A440"} /></mesh>
    </group>
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => <mesh key={i} position={[i * 2.6, 1.4, 1.2]}><boxGeometry args={[1.7, 0.5, 2.7]} />{flat(cold ? "#8A9694" : "#DCCBA8")}</mesh>)}
  </group>
);

/** The Martyrs' Mausoleum by the Shwedagon. state: calm, night (three shadows cross the grass), climb (they are on the roof), ceremony (two rows of guests, the press in front), bugle (close: three buglers; they play from `eventAt`), flagcar (a car with a flag pulls up), blast (the roof goes at `eventAt`), ruin (smoke), new (1985), memorial (the Korean stone of 2014). */
export const Mausoleum = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "calm";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? (state === "blast" ? 1 : 0);
  const s = t - T;
  const night = state === "night" || state === "climb";
  const out = state === "blast" ? (s >= 0 ? s : -1) : state === "ruin" ? 9 : -1;
  const old = state !== "new" && state !== "memorial";
  const here = ["ceremony", "bugle", "flagcar", "blast"].includes(state) && out < 0.05;
  const suits = (i: number): P3 => [(i % 15 - 7) * 0.92, 0, -2.6 + Math.floor(i / 15) * 1.15];
  return (
    <>
      <Evening cold={cold} near={night ? 16 : 24} far={night ? 90 : 120} sun={[-16, 12, -84]} hills={false} />
      <directionalLight position={[8, 11, 15]} color={cold ? "#9CC8D0" : "#FFD2A0"} intensity={night ? 0.35 : 0.62} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[200, 130]} />{flat(cold ? "#1E2822" : "#3A3A20")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1]}><planeGeometry args={[18, 13]} />{flat(cold ? "#3C4846" : "#74614A")}</mesh>
      <Shwedagon at={[-22, 0, -66]} cold={cold} />
      {[-25, -19, 18, 25, 32].map((x, i) => <Palm key={i} at={[x, 0, -20 - 3 * (i % 3)]} h={10 + 2 * (i % 2)} seed={i + 3} color={cold ? "#0C1413" : "#171008"} />)}
      {old ? <OldHall cold={cold} out={out} /> : <NewHall cold={cold} />}
      {state === "calm" && <Crowd kind="stand" shade n={9} a={SHIRTS} b={LONGYIS} pose={(i) => { const p = [[-4, -1], [-3.1, -1.2], [3.6, 0], [6.4, 1.2], [7.2, 1], [-7.4, 1.8], [1.1, -3.4], [0.2, -3.5], [-6.6, 2]][i]; return { at: [p[0], 0, p[1]], turn: facing(p[0], p[1], 0, -12) + 0.4 * (rnd(i) - 0.5), lean: 0.05 }; }} />}
      {state === "night" && <Crowd kind="suit" n={3} a={dark("#14181A")} b={dark("#101416")} pose={(i) => ({ at: [-8 + i * 1.5 + 1.9 * t, 0, -1.8 - i * 0.9], turn: Math.PI / 2 + 0.3, lean: 0.42, step: 0.9 * Math.sin(t * 6 + i * 2) })} />}
      {state === "climb" && <><Crowd kind="band" n={2} a={dark("#14181A")} b={dark("#101416")} pose={(i) => ({ at: [-1.4 + i * 2.1, 5.9 + 0.5 * i, -7 - 1.1 * i], turn: i ? -1.2 : 1.2, lean: 0.75 + 0.08 * Math.sin(t * 2 + i), step: 0.2 })} /><Crowd kind="both" n={1} a={dark("#14181A")} b={dark("#101416")} pose={() => ({ at: [-5, mix(1.2, 3, Math.min(1, t / 4)), -5.6], turn: Math.PI, lean: 0.05, step: 0.3 * Math.sin(t * 4) })} /><mesh position={[-5, 3, -5.95]} rotation={[-0.1, 0, 0]}><boxGeometry args={[0.5, 6, 0.06]} />{flat("#1A1612")}</mesh></>}
      {here && (
        <>
          <Crowd kind="suit" shade n={30} a={dark(cold ? "#232A2E" : "#2A2420")} b={dark(cold ? "#1A2024" : "#1E1916")} pose={(i) => ({ at: suits(i), turn: 0.06 * (rnd(i) - 0.5), lean: 0.01, s: 0.96 + 0.07 * rnd(i + 8) })} />
          <Crowd kind="stand" n={16} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [8.4 + (i % 4) * 0.8, 0, -3 + Math.floor(i / 4) * 1.1], turn: -1.2 + 0.3 * (rnd(i) - 0.5), lean: 0.02 })} />
          <Crowd kind="both" shade n={7} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [-6.4 + i * 1.25, 0, 2 + 0.7 * rnd(i)], turn: Math.PI + 0.35 * (rnd(i + 3) - 0.5), lean: 0.1 })} />
          {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-6.4 + i * 1.25, 1.6, 1.55 + 0.7 * rnd(i)]}><mesh><boxGeometry args={[0.19, 0.12, 0.1]} />{flat("#101010", 0.4)}</mesh><mesh position={[0, 0, -0.09]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.1, 14]} />{flat("#2A2A2A", 0.3)}</mesh></group>)}
        </>
      )}
      {(state === "bugle" || state === "ceremony") && [0, 1, 2].map((i) => { const on = state === "bugle" && s > 0; return <group key={i} position={[4.6 + i * 0.95, 0, 3]} rotation={[0, -0.9, 0]}><Crowd kind="band" n={1} a={dark("#4A5238")} b={dark("#353C28")} pose={() => ({ at: [0, 0, 0], turn: 0, lean: on ? -0.06 : 0 })} /><mesh position={[0, 1.78, 0]}><cylinderGeometry args={[0.15, 0.14, 0.1, 20]} />{flat("#4A5238")}</mesh><group position={[0, 1.58, 0.14]} rotation={[on ? -0.12 : 0.15, 0, 0]}><mesh position={[0, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.022, 0.018, 0.56, 10]} />{GOLD}</mesh><mesh position={[0, 0, 0.64]} rotation={[-Math.PI / 2, 0, 0]}><coneGeometry args={[0.13, 0.26, 22, 1, true]} /><meshStandardMaterial color="#E5B04A" metalness={0.85} roughness={0.25} side={THREE.DoubleSide} /></mesh><mesh position={[0, -0.06, 0.28]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.085, 0.016, 8, 24]} />{GOLD}</mesh>{on && <Glow at={[0, 0, 0.8]} size={1.1 * (0.7 + 0.3 * Math.sin(t * 14 + i))} color="#FFD27A" opacity={0.35} />}</group></group>; })}
      {state === "flagcar" && <Sedan at={[mix(14, 2.6, 1 - (1 - Math.min(1, t / Math.max(1.5, dur * 0.6))) ** 2), 0, 3.6]} turn={-Math.PI / 2} t={t} flag />}
      {state === "blast" && s > 0 && <><Glow at={[0, 5, -9]} size={44 * Math.min(1, s * 9)} color="#FFC46A" opacity={Math.exp(-3 * s)} /><pointLight position={[0, 5, -5]} color="#FFB45A" intensity={1100 * Math.exp(-3.6 * s)} distance={70} decay={1.4} /><Smoke at={[0, 1.5, -8]} s={s * 2.4} n={34} reach={12} color={cold ? "#A8B8B8" : "#C8A078"} opacity={0.3} size={13} /></>}
      {state === "ruin" && <>
        <Smoke at={[-2, 1.2, -9]} s={6 + t} n={26} reach={7} color={cold ? "#8EA0A2" : "#A88058"} opacity={0.17} size={12} />
        {[[-6, -7], [1.5, -10], [6.4, -8]].map(([x, z], i) => <group key={i}>{[0, 1, 2, 3].map((j) => { const q = (t * 0.9 + j * 0.27 + i * 0.4) % 1; return <Glow key={j} at={[x + 0.5 * (rnd(j + i) - 0.5), 0.5 + 1.7 * q, z]} size={1.5 * (1 - 0.6 * q)} color="#FF8A30" opacity={0.6 * (1 - q)} />; })}<pointLight position={[x, 1.4, z + 0.6]} color="#FF8A3A" intensity={30 * flicker(t * 1.6 + i)} distance={11} decay={1.5} /></group>)}
        <mesh position={[1.9, 0.12, 2]} rotation={[-1.4, 0, 0.3]}><torusGeometry args={[0.55, 0.15, 10, 30]} />{flat("#4E5E36")}</mesh>{Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[1.9 + 0.55 * Math.cos(i * 0.52), 0.24, 2 + 0.5 * Math.sin(i * 0.52)]}><sphereGeometry args={[0.09, 10, 8]} />{flat(i % 2 ? "#E8DCC0" : "#D9A83A")}</mesh>)}
        {[[-2.4, 2.6], [-1.2, 0.6], [3.6, 0.8], [0.4, 3.3]].map(([x, z], i) => <mesh key={i} position={[x, 0.05, z]} rotation={[0, i * 2, 0]}><boxGeometry args={[0.11, 0.09, 0.3]} />{flat("#14110F", 0.5)}</mesh>)}
      </>}
      {state === "new" && <Crowd kind="stand" shade n={8} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [(i - 3.5) * 1.5, 0, -1.5 + 1.2 * rnd(i)], turn: Math.PI + 0.2 * (rnd(i + 3) - 0.5), lean: 0.05 })} />}
      {state === "memorial" && <group position={[3.4, 0, -1.2]} rotation={[0, -0.3, 0]}><mesh position={[0, 0.1, 0]}><boxGeometry args={[7.4, 0.2, 3.2]} />{flat(cold ? "#7C8886" : "#B8A484")}</mesh><mesh position={[0, 1.5, 0]}><boxGeometry args={[6, 2.6, 0.5]} />{flat(cold ? "#6A7674" : "#9C8A70", 0.6)}</mesh><mesh position={[0.9, 1.5, 0.02]}><boxGeometry args={[0.34, 2.64, 0.54]} /><meshBasicMaterial color={cold ? "#A9C8CC" : "#FFC98A"} /></mesh>{Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[-2.5 + (i % 6) * 0.48, 2.1 - Math.floor(i / 6) * 0.5, 0.27]}><boxGeometry args={[0.34, 0.06, 0.02]} />{GOLD}</mesh>)}<mesh position={[-1.4, 0.4, 0.9]} rotation={[-0.4, 0, 0]}><torusGeometry args={[0.3, 0.1, 10, 24]} />{flat("#D8CDB4")}</mesh></group>}
      <pointLight position={[-3.5, 5, 3.4]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={state === "climb" ? 44 : night ? 24 : 40} distance={17} decay={1.5} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#E8B070"} n={10} y={0.5} spread={18} z0={-10} z1={-44} size={15} opacity={night ? 0.14 : 0.09} />
    </>
  );
};

/** Under the iron roof at 2 in the morning: rafters, moonlight through the joints, three packets. They light up one by one from `eventAt`. */
export const Attic = ({ shot, t }: SetProps) => {
  const T = shot.eventAt ?? 0.6;
  return (
    <>
      <color attach="background" args={["#05090A"]} /><fog attach="fog" args={["#0A1517", 5, 20]} /><hemisphereLight args={["#7FB4BC", "#0E1210", 0.35]} />
      <mesh position={[0, 0, -5]}><boxGeometry args={[9, 0.12, 20]} />{flat("#3E3026")}</mesh>
      {Array.from({ length: 13 }, (_, i) => <group key={i} position={[0, 0, 3.4 - i * 1.5]}><mesh position={[0, 0.16, 0]}><boxGeometry args={[9, 0.24, 0.16]} />{flat("#4A3626")}</mesh>{[-1, 1].map((d) => <mesh key={d} position={[d * 2.15, 1.38, 0]} rotation={[0, 0, -d * 0.55]}><boxGeometry args={[5.1, 0.2, 0.14]} />{flat("#543C28")}</mesh>)}<mesh position={[0, 1.3, 0]}><boxGeometry args={[0.14, 2.3, 0.12]} />{flat("#4A3626")}</mesh></group>)}
      {[-1, 1].map((d) => Array.from({ length: 24 }, (_, i) => <mesh key={`${d}${i}`} position={[d * 2.15, 1.55, 3.6 - i * 0.8]} rotation={[0, 0, -d * 0.55]}><boxGeometry args={[5.3, 0.04, 0.72]} /><meshStandardMaterial color="#4A585A" roughness={0.5} metalness={0.4} /></mesh>))}
      {[-3.4, -0.4, 2.6].map((x, i) => <mesh key={i} position={[x * 0.5 + 0.4, 1.5, -2 - i * 2]} rotation={[0, 0, 0.5 * (x > 0 ? 1 : -1)]}><planeGeometry args={[0.07, 3.4]} /><meshBasicMaterial color="#BFE2E8" transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
      {[[-1.15, 1.2], [0.75, 0.2], [-0.5, -2.1]].map(([x, z], i) => { const on = t > T + i * 0.55, blink = on ? 0.55 + 0.45 * Math.sin((t - T) * 7 + i) : 0; return <group key={i} position={[x, 0.28, z]} rotation={[0, 0.4 - i * 0.5, 0]}><mesh position={[0, 0.16, 0]}><boxGeometry args={[0.78, 0.32, 0.5]} />{flat("#3A3E30", 0.7)}</mesh>{[-0.24, 0.24].map((q) => <mesh key={q} position={[q, 0.165, 0]}><boxGeometry args={[0.06, 0.34, 0.52]} />{flat("#14140F", 0.6)}</mesh>)}<mesh position={[0, 0.36, 0]}><boxGeometry args={[0.26, 0.1, 0.18]} />{flat("#15181A", 0.4)}</mesh><mesh position={[0.1, 0.72, 0]}><cylinderGeometry args={[0.008, 0.008, 0.66, 6]} />{flat("#8A8E90", 0.3)}</mesh><mesh position={[-0.05, 0.42, 0.05]}><sphereGeometry args={[0.03, 10, 8]} /><meshBasicMaterial color={blink > 0.5 ? "#FF5A38" : "#3A120C"} /></mesh><Glow at={[-0.05, 0.44, 0.08]} size={1.5} color="#FF4A28" opacity={0.75 * blink} /><pointLight position={[-0.05, 0.7, 0.2]} color="#FF5A30" intensity={3.2 * blink} distance={3} /></group>; })}
      <pointLight position={[2.4, 1.3, 2.6]} color="#A9D2DA" intensity={7} distance={9} decay={1.5} /><pointLight position={[-1.5, 1.4, -5]} color="#7FB4BC" intensity={9} distance={9} decay={1.5} />
      <Mist t={t} color="#8FC0C6" n={7} y={0.5} spread={4} z0={-3} z1={-12} size={4} opacity={0.1} />
    </>
  );
};

/** Things on a table, close. state: remote (pressed at `eventAt`), bombs (three packets unwrapped), camera (an old press camera), dollars (notes, and a grenade in the bag), grenade, honour (a certificate and folded clothes). */
export const Evidence83 = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "remote";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 1;
  const press = state === "remote" ? Math.min(1, Math.max(0, (t - T + 0.18) / 0.18)) : 0, on = state === "remote" && t > T;
  const ground = state === "camera";
  const Grenade = ({ at, s = 1 }: { at: P3; s?: number }) => <group position={at} scale={s} rotation={[0, 0.5, Math.PI / 2 - 0.12]}><mesh scale={[1, 1.3, 1]}><sphereGeometry args={[0.24, 26, 18]} />{flat("#39422C", 0.5)}</mesh>{Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, -0.2 + i * 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.243 - 0.03 * Math.abs(i - 2) ** 1.4, 0.012, 6, 30]} />{flat("#262C1C", 0.6)}</mesh>)}<mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.08, 0.09, 0.18, 16]} />{flat("#6A6A60", 0.35)}</mesh><mesh position={[0.13, 0.2, 0]} rotation={[0, 0, 0.22]}><boxGeometry args={[0.03, 0.5, 0.08]} />{flat("#7A7A6C", 0.35)}</mesh><mesh position={[-0.12, 0.42, 0]} rotation={[0, 0.4, 0]}><torusGeometry args={[0.07, 0.01, 8, 22]} />{flat("#B8B8A8", 0.3)}</mesh></group>;
  return (
    <>
      <color attach="background" args={[cold ? "#05090A" : "#0A0605"]} /><fog attach="fog" args={[cold ? "#0C1A1D" : "#1E0F08", 5, 16]} /><hemisphereLight args={[cold ? "#7FB4BC" : "#C99A72", "#120C08", 0.45]} />
      <mesh position={[0, -0.08, -1]}><boxGeometry args={[18, 0.16, 11]} />{flat(ground ? (cold ? "#3E4846" : "#6A5640") : cold ? "#332B24" : "#4A2E1C", 0.7)}</mesh>
      {!ground && Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, 0.003, 3.2 - i * 1.05]}><boxGeometry args={[18, 0.004, 0.02]} />{flat("#140C08")}</mesh>)}
      {state === "remote" && <>
        <group position={[0, 0.3, 0]} rotation={[0.5, 0.24, 0]}>
          <mesh><boxGeometry args={[1.05, 0.34, 1.7]} />{flat("#23282A", 0.45)}</mesh><mesh position={[0, 0.18, -0.35]}><boxGeometry args={[0.8, 0.03, 0.6]} />{flat("#3E4648", 0.4)}</mesh>
          <mesh position={[0.36, 0.1, -1.7]} rotation={[Math.PI / 2 - 0.16, 0, 0]}><cylinderGeometry args={[0.012, 0.024, 2, 8]} />{flat("#B8BCBC", 0.25)}</mesh>
          <mesh position={[0, mix(0.25, 0.19, press), 0.36]}><cylinderGeometry args={[0.2, 0.2, 0.14, 26]} /><meshStandardMaterial color="#B5281A" emissive="#FF3A1E" emissiveIntensity={on ? 1.6 : 0.15} roughness={0.35} /></mesh>
          <mesh position={[-0.28, 0.21, -0.4]}><sphereGeometry args={[0.05, 14, 10]} /><meshBasicMaterial color={on ? "#FF6A40" : "#3A140C"} /></mesh>{on && <Glow at={[-0.28, 0.26, -0.4]} size={1.5} color="#FF4A28" opacity={0.9} />}
          {/* the thumb over it, and a hand round the box from the right: an outline */}
          <group position={[0.2, mix(0.47, 0.33, press), 0.5]} rotation={[0, 0, 0]}><mesh position={[0.1, 0.04, 0.14]} rotation={[1.2, 0, -0.62]}><capsuleGeometry args={[0.105, 0.3, 8, 18]} />{flat("#2A1810", 0.8)}</mesh><mesh position={[0.34, 0.06, 0.46]} rotation={[1.5, 0, -0.5]}><capsuleGeometry args={[0.13, 0.42, 8, 18]} />{flat("#2A1810", 0.8)}</mesh></group>
          <mesh position={[0.66, 0, 0.86]} rotation={[1.35, 0, -0.16]} scale={[0.6, 1, 1]}><capsuleGeometry args={[0.3, 0.66, 10, 22]} />{flat("#2A1810", 0.8)}</mesh>
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.53, 0.06, 0.78 - i * 0.235]} rotation={[0, 0, 0.35]}><capsuleGeometry args={[0.098, 0.2, 8, 14]} />{flat("#2A1810", 0.8)}</mesh>)}
          <mesh position={[0.92, -0.1, 1.9]} rotation={[1.45, 0, -0.24]}><cylinderGeometry args={[0.26, 0.36, 1.7, 22]} />{flat("#15191B")}</mesh>
        </group>
        {on && <pointLight position={[0, 1.3, 0.8]} color="#FF5A30" intensity={9 * Math.exp(-1.2 * (t - T)) + 3} distance={6} />}
      </>}
      {state === "bombs" && [-1.5, 0.05, 1.55].map((x, i) => <group key={i} position={[x, 0, -0.2 * i]} rotation={[0, 0.25 - i * 0.22, 0]}><mesh position={[0, 0.24, 0]}><boxGeometry args={[1.05, 0.46, 0.7]} />{flat("#454A38", 0.7)}</mesh>{[-0.32, 0.32].map((q) => <mesh key={q} position={[q, 0.245, 0]}><boxGeometry args={[0.09, 0.48, 0.72]} />{flat("#15150F", 0.6)}</mesh>)}<mesh position={[0, 0.53, 0]}><boxGeometry args={[0.4, 0.13, 0.28]} />{flat("#15181A", 0.4)}</mesh><mesh position={[0.15, 0.95, 0]}><cylinderGeometry args={[0.01, 0.01, 0.8, 6]} />{flat("#9A9E9E", 0.3)}</mesh><mesh position={[-0.08, 0.61, 0.08]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color="#FF5A38" /></mesh><Glow at={[-0.08, 0.63, 0.1]} size={1.1} color="#FF4A28" opacity={0.5 + 0.4 * Math.sin(t * 5 + i)} /><mesh rotation={[-Math.PI / 2, 0, 0.2]} position={[0, 0.008, 0]}><planeGeometry args={[1.5, 1.3]} />{flat("#7A6A50")}</mesh></group>)}
      {ground && <>
        <group position={[0, 0.34, 0]} rotation={[0.06, 0.5, 0.1]}><mesh><boxGeometry args={[1.5, 0.66, 0.46]} />{flat("#1A1A1A", 0.5)}</mesh><mesh position={[0, 0.37, 0]}><boxGeometry args={[1.46, 0.12, 0.42]} /><meshStandardMaterial color="#A8ACAA" metalness={0.8} roughness={0.3} /></mesh><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.5, 0.2, 0.36]} /><meshStandardMaterial color="#A8ACAA" metalness={0.8} roughness={0.3} /></mesh>{[-0.52, 0.5].map((x) => <mesh key={x} position={[x, 0.48, 0]}><cylinderGeometry args={[0.1, 0.1, 0.1, 20]} /><meshStandardMaterial color="#C8CCCA" metalness={0.8} roughness={0.25} /></mesh>)}<mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.29, 0.31, 0.5, 30]} />{flat("#222222", 0.35)}</mesh><mesh position={[0, 0, 0.675]}><circleGeometry args={[0.22, 30]} /><meshStandardMaterial color="#1A3A48" roughness={0.05} metalness={0.7} /></mesh><Glow at={[0.08, 0.1, 0.75]} size={0.5} color="#CFEAF0" opacity={0.7} /></group>
        {Array.from({ length: 26 }, (_, i) => { const u = i / 25; return <mesh key={i} position={[-1 - 1.5 * Math.sin(u * 3), 0.03, 0.2 + 1.3 * u + 0.2 * Math.sin(u * 9)]} rotation={[0, u * 4, 0]}><boxGeometry args={[0.14, 0.03, 0.09]} />{flat("#3A2214")}</mesh>; })}
        {Array.from({ length: 46 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 8, 0.04, 2.4 - 6 * rnd(i + 50)]} rotation={[rnd(i + 3), rnd(i + 5) * 6, 0]}><boxGeometry args={[0.12 + 0.3 * rnd(i + 8), 0.06, 0.1]} />{flat(i % 2 ? "#5A3A24" : "#6A6E6A")}</mesh>)}
        <Smoke at={[1, 0.2, -3]} s={4 + t} n={10} reach={3} color={cold ? "#8EA0A2" : "#A88058"} opacity={0.14} size={5} />
      </>}
      {state === "dollars" && <>
        {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-0.9 + i * 0.16, 0.03 + i * 0.012, 0.3 - i * 0.05]} rotation={[0, -0.5 + i * 0.16, 0]}><mesh><boxGeometry args={[1.5, 0.008, 0.64]} />{flat("#8A9A78")}</mesh><mesh position={[0, 0.006, 0]}><boxGeometry args={[1.38, 0.002, 0.53]} />{flat("#5A7050")}</mesh><mesh position={[0, 0.009, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.17, 24]} />{flat("#A8B494")}</mesh></group>)}
        <group position={[1.3, 0, -0.5]} rotation={[-0.1, -0.35, 0]}><mesh position={[0, 0.52, 0]}><boxGeometry args={[1.35, 1.04, 0.46]} />{flat("#4A452E")}</mesh><mesh position={[0, 0.8, 0.26]} rotation={[-0.08, 0, 0]}><boxGeometry args={[1.38, 0.52, 0.05]} />{flat("#575238")}</mesh><mesh position={[0, 0.6, 0.31]}><boxGeometry args={[0.12, 0.2, 0.03]} />{flat("#A8A48C", 0.4)}</mesh>{[-1, 1].map((d) => <mesh key={d} position={[d * 0.66, 1.32, -0.2]} rotation={[0.3, 0, -d * 0.24]}><boxGeometry args={[0.1, 0.8, 0.03]} />{flat("#3A3624")}</mesh>)}</group>
        <Grenade at={[1.15, 0.27, 0.75]} s={1.1} />
      </>}
      {state === "grenade" && <Grenade at={[0, 0.34, 0]} s={1.6} />}
      {state === "honour" && <><group rotation={[0, 0.16, 0]} position={[-0.4, 0.03, 0]}><mesh><boxGeometry args={[2.5, 0.03, 1.8]} />{flat("#E8DCBC")}</mesh><mesh position={[0, 0.02, 0]}><boxGeometry args={[2.3, 0.01, 1.6]} />{flat("#C89A3A", 0.4)}</mesh><mesh position={[0, 0.027, 0]}><boxGeometry args={[2.22, 0.01, 1.52]} />{flat("#F0E6CA")}</mesh>{Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, 0.035, -0.25 + i * 0.17]}><boxGeometry args={[1.5 - (i % 2) * 0.3, 0.004, 0.035]} />{flat("#6A563A")}</mesh>)}<mesh position={[0, 0.036, -0.52]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.14, 24]} />{GOLD}</mesh><mesh position={[0.8, 0.05, 0.5]}><cylinderGeometry args={[0.15, 0.16, 0.03, 26]} />{flat("#A8281A", 0.4)}</mesh></group>{[0, 1, 2].map((i) => <mesh key={i} position={[1.65, 0.07 + i * 0.13, -0.2]} rotation={[0, -0.3 + i * 0.05, 0]}><boxGeometry args={[1.05, 0.12, 0.8]} />{flat(["#4A1E18", "#C8B48E", "#26323A"][i])}</mesh>)}</>}
      <spotLight position={[-2.6, 4.6, 1.4]} angle={0.62} penumbra={0.9} intensity={ground ? 90 : 120} distance={14} decay={1.6} color={cold ? "#CFEAF0" : "#FFD09A"} /><pointLight position={[2.6, 1.8, -2.6]} color={cold ? "#7FB4BC" : "#FF9A4A"} intensity={22} distance={9} decay={1.5} />
    </>
  );
};

/** A saloon car of the time. Nose towards +z. */
export const Sedan = ({ at, turn = 0, t = 0, flag = false, color = "#14171A", back = false }: { at: P3; turn?: number; t?: number; flag?: boolean; color?: string; back?: boolean }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh position={[0, 0.62, 0]}><boxGeometry args={[1.76, 0.56, 4.6]} /><meshStandardMaterial color={color} roughness={0.2} metalness={0.5} /></mesh>
    <mesh position={[0, 1.13, -0.25]}><boxGeometry args={[1.46, 0.5, 2.1]} /><meshStandardMaterial color="#0A1012" roughness={0.08} metalness={0.6} /></mesh>
    <mesh position={[0, 1.4, -0.25]}><boxGeometry args={[1.5, 0.07, 1.95]} /><meshStandardMaterial color={color} roughness={0.2} metalness={0.5} /></mesh>
    {[[-0.8, 1.45], [0.8, 1.45], [-0.8, -1.45], [0.8, -1.45]].map(([x, z], i) => <mesh key={i} position={[x, 0.33, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.33, 0.33, 0.22, 24]} />{flat("#0C0C0C")}</mesh>)}
    {[-0.6, 0.6].map((x) => <group key={x}><mesh position={[x, 0.68, 2.31]}><circleGeometry args={[0.13, 18]} /><meshBasicMaterial color="#FFE8BC" /></mesh><Glow at={[x, 0.68, 2.5]} size={1.1} color="#FFD9A0" opacity={0.7} /><mesh position={[x, 0.7, -2.31]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.34, 0.14]} /><meshBasicMaterial color="#FF3A20" /></mesh>{back && <Glow at={[x, 0.7, -2.5]} size={0.9} color="#FF3A20" opacity={0.7} />}</group>)}
    <mesh position={[0, 0.42, 2.33]}><boxGeometry args={[1.78, 0.13, 0.1]} /><meshStandardMaterial color="#C8CCCA" metalness={0.9} roughness={0.2} /></mesh>
    {flag && <group position={[0.76, 0.9, 2]}><mesh position={[0, 0.34, 0]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} />{flat("#D8D8D0", 0.3)}</mesh>{Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0.02 + 0.03 * Math.sin(t * 9 - i), 0.52, -0.05 - i * 0.1]} rotation={[0, 0.3 * Math.cos(t * 9 - i), 0]}><boxGeometry args={[0.012, 0.36, 0.105]} />{flat("#F0F0EA")}</mesh>)}<mesh position={[0.066, 0.56, -0.3]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.09, 20, 0, Math.PI]} />{flat("#C8281C")}</mesh><mesh position={[0.066, 0.56, -0.3]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.09, 20, Math.PI, Math.PI]} />{flat("#1E3A8A")}</mesh></group>}
    <Shade at={[0, flag ? 0.05 : 0.02, 0]} size={6} k={0.8} />
  </group>
);
/** The road under the Shwedagon. state: pass (one car goes by), window (from the back seat, two hands together), motorcade (three cars wait behind others), city (1983: nearly empty). */
export const PagodaRoad = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "pass";
  const cold = shot.tone === "cold";
  const win = state === "window";
  return (
    <>
      <Evening cold={cold} near={26} far={140} sun={[9, 15, -84]} hills={false} size={80} />
      <directionalLight position={[-7, 10, 15]} color={cold ? "#9CC8D0" : "#FFD2A0"} intensity={0.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[220, 130]} />{flat(cold ? "#1E2822" : "#34351E")}</mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -3]}><planeGeometry args={[200, 8]} />{flat(cold ? "#2C3436" : "#3E362E", 0.7)}</mesh>
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-60 + i * 4, 0.03, -3]}><planeGeometry args={[1.9, 0.14]} />{flat("#B8B09A")}</mesh>)}
      <group position={[win ? 3 - 1.1 * t : 0, 0, 0]}><Shwedagon at={[6, 0, -54]} s={win ? 0.72 : 1.15} cold={cold} />
        {Array.from({ length: 13 }, (_, i) => <Palm key={i} at={[-44 + i * 8 + 3 * rnd(i), 0, -13 - 5 * rnd(i + 4)]} h={7 + 4 * rnd(i + 8)} seed={i + 1} color={cold ? "#0C1413" : "#171008"} />)}</group>
      {state === "pass" && <Sedan at={[-11 + 3.4 * t, 0, -4.6]} turn={Math.PI / 2} color={cold ? "#5A6668" : "#8A7A62"} t={t} />}
      {state === "city" && <><Sedan at={[13 - 2.2 * t, 0, -1.5]} turn={-Math.PI / 2} color="#7A6E5A" t={t} /><Crowd kind="walk" n={9} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [-9 + i * 2.3 + 0.5 * t * (i % 2 ? 1 : -1), 0, 2.2 + 0.7 * rnd(i)], turn: i % 2 ? Math.PI / 2 : -Math.PI / 2, lean: 0.03, step: Math.sin(t * 4 + i) })} /></>}
      {state === "motorcade" && <>{[0, 1, 2, 3].map((i) => <Sedan key={i} at={[6.6 - i * 5.6 + 0.25 * Math.min(2, t), 0, -4.4]} turn={Math.PI / 2} t={t} flag={i === 1} />)}{[0, 1, 2].map((i) => <Truck key={i} at={[16.5 + i * 7.6, 0, -4.4]} turn={Math.PI / 2} color={["#5A5A4A", "#39422E", "#6A4A34"][i]} lights={0.3} />)}</>}
      {win && <group position={[0, 1.35, 2.6]}>
        {/* the frame of the window, dark against the light, and two palms together */}
        {([[0, 1.5, 7, 1.1], [0, -1.5, 7, 1.5], [-2.6, 0, 1.6, 4], [2.9, 0, 1.6, 4]] as const).map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0]}><boxGeometry args={[w, h, 0.16]} />{flat("#0A0807")}</mesh>)}
        <mesh position={[1.45, 0, 0.02]} rotation={[0, 0, -0.14]}><boxGeometry args={[0.12, 3, 0.1]} />{flat("#0A0807")}</mesh>
        <group position={[-0.62, -0.42 + 0.14 * INOUT(ramp(t, 0.3, 1.5)), 0.5]} rotation={[0.1, 0.5, 0.05]}>{[-1, 1].map((d) => <group key={d} position={[d * 0.052, 0, 0]} rotation={[0, 0, d * 0.05]}><mesh scale={[0.42, 1, 1]}><capsuleGeometry args={[0.13, 0.22, 6, 16]} />{flat("#2A180F", 0.8)}</mesh>{[-0.09, -0.03, 0.03, 0.09].map((z, i) => <mesh key={i} position={[-d * 0.01, 0.34 - 0.035 * Math.abs(i - 1.6), z]}><capsuleGeometry args={[0.03, 0.24, 5, 10]} />{flat("#2A180F", 0.8)}</mesh>)}<mesh position={[d * 0.1, -0.46, 0.05]} rotation={[0, 0, d * 0.34]}><capsuleGeometry args={[0.085, 0.5, 6, 14]} />{flat("#2A180F", 0.8)}</mesh><mesh position={[d * 0.24, -0.86, 0.08]} rotation={[0, 0, d * 0.4]}><capsuleGeometry args={[0.15, 0.4, 6, 14]} />{flat("#4A4438")}</mesh></group>)}</group>
      </group>}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={9} y={0.8} spread={22} z0={-14} z1={-44} size={17} opacity={0.1} />
    </>
  );
};

const Ship = ({ at, turn = 0, lit = true }: { at: P3; turn?: number; lit?: boolean }) => {
  const hull = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-19, 4.4); s.lineTo(-17.5, -1); s.lineTo(15, -1); s.lineTo(19.5, 5.4); s.lineTo(12, 4.4); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 5.6, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.6, bevelSegments: 2 }); g.translate(0, 0, -2.8); return g; }, []);
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <mesh geometry={hull}>{flat("#1C2426", 0.6)}</mesh><mesh position={[-1, -0.4, 0]}><boxGeometry args={[34, 1, 7]} />{flat("#4A1E16", 0.7)}</mesh>
      <mesh position={[-12.5, 7, 0]}><boxGeometry args={[7, 5.4, 5]} />{flat("#6E7A7A")}</mesh><mesh position={[-12.2, 10.2, 0]}><boxGeometry args={[5, 1.6, 6]} />{flat("#7E8A8A")}</mesh>
      <mesh position={[-14.4, 12, 0]}><cylinderGeometry args={[0.85, 1, 4.4, 20]} />{flat("#2A2E2E")}</mesh>
      {[-4, 4, 11].map((x) => <group key={x}><mesh position={[x, 9, 0]}><cylinderGeometry args={[0.14, 0.2, 9.5, 10]} />{flat("#3A4040")}</mesh><mesh position={[x + 2.2, 9.5, 0]} rotation={[0, 0, -0.8]}><cylinderGeometry args={[0.08, 0.1, 6.8, 8]} />{flat("#3A4040")}</mesh></group>)}
      {[-7, 0.2, 7.6].map((x, i) => <mesh key={x} position={[x, 5.3, 0]}><boxGeometry args={[4.6, 1.3, 4.2]} />{flat(["#4A4434", "#3E4A4C", "#54402E"][i])}</mesh>)}
      {lit && Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[-15 + (i % 5) * 1.25, i < 5 ? 6.3 : 8.4, 2.54]}><circleGeometry args={[0.22, 14]} /><meshBasicMaterial color={rnd(i) < 0.6 ? "#FFC876" : "#1A2224"} /></mesh>)}
      {lit && <Glow at={[-12, 11.6, 3]} size={4} color="#FFC876" opacity={0.6} />}
    </group>
  );
};
/** The Yangon river. state: sea (the ship comes, by day), dock (at the quay at night), sneak (three shadows go down the gangway), blocked (navy boats with searchlights), wait (three men on the bank; no ship comes). */
export const Harbour = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "dock";
  const cold = shot.tone !== "warm";
  const quay = state === "dock" || state === "sneak";
  return (
    <>
      <Evening cold={cold} near={26} far={150} sun={[14, 11, -84]} hills />
      <Water t={t} lamp={[14, 9, -70]} pow={cold ? 0.9 : 1.3} fog={cold ? "#10252B" : "#2A150D"} near={26} far={140} deep={cold ? "#04090B" : "#120805"} sky={cold ? "#24474F" : "#6A3A20"} at={[0, -1, -40]} />
      <directionalLight position={[-8, 10, 14]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.55} />
      {state === "sea" && <><Ship at={[-14 + 0.9 * t, -0.9, -30]} turn={-0.12} /><Glow at={[-28 + 0.9 * t, 15, -31]} size={9} color="#8A9A9A" opacity={0.25} /></>}
      {quay && <><Ship at={[-3, -0.2, -17]} turn={0.06} />
        <mesh position={[0, -0.5, 1]}><boxGeometry args={[90, 1, 24]} />{flat("#39423F")}</mesh>{Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-20 + i * 5, 0.3, -10.4]}><cylinderGeometry args={[0.24, 0.3, 0.7, 14]} />{flat("#15191A")}</mesh>)}
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[7 + (i % 4) * 1.7, 0.7 + 1.3 * Math.floor(i / 8), -6 + 1.6 * (Math.floor(i / 4) % 2)]} rotation={[0, 0.1 * (rnd(i) - 0.5), 0]}><boxGeometry args={[1.5, 1.3, 1.3]} />{flat(["#5A4630", "#4A3A28", "#66503A"][i % 3])}</mesh>)}
        <mesh position={[-4.4, 2.1, -11.6]} rotation={[0.62, 0, 0]}><boxGeometry args={[1.1, 0.12, 6.4]} />{flat("#6A5A44")}</mesh>
        {[-12, 4.6].map((x) => <group key={x} position={[x, 0, -9]}><mesh position={[0, 2.8, 0]}><cylinderGeometry args={[0.07, 0.1, 5.6, 8]} />{flat("#15191A")}</mesh><Glow at={[0, 5.5, 0.2]} size={3.4} color="#FFC876" opacity={0.85} /><pointLight position={[0, 5.2, 0.4]} color="#FFC070" intensity={52} distance={14} decay={1.5} /></group>)}</>}
      {state === "sneak" && <Crowd kind="suit" n={3} a={dark("#15191B")} b={dark("#101416")} pose={(i) => { const u = t * 0.95 - i * 1.3, z = -13.6 + Math.max(0, u) * 1.5; return { at: [-4.4 + Math.max(0, z + 8) * 0.25, Math.max(0, mix(3.5, 0, Math.min(1, (z + 13.6) / 5))), z], turn: 0.2, lean: 0.16, step: Math.sin(t * 5 + i * 2) }; }} />}
      {state === "blocked" && [[-10, -19, 1], [8, -27, -1], [19, -16, -1]].map(([x, z, d], i) => <group key={i} position={[x + d * 0.8 * t, -0.8, z]} rotation={[0, d > 0 ? 0 : Math.PI, 0]}><mesh position={[0, 0.7, 0]}><boxGeometry args={[7.4, 1.3, 2]} />{flat("#3E4A4C", 0.6)}</mesh><mesh position={[4.3, 0.95, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.62, 1, 1]}><coneGeometry args={[1, 1.8, 4]} />{flat("#3E4A4C", 0.6)}</mesh><mesh position={[-0.6, 2, 0]}><boxGeometry args={[2.6, 1.5, 1.6]} />{flat("#566466")}</mesh><mesh position={[-0.8, 3.7, 0]}><cylinderGeometry args={[0.05, 0.07, 2.4, 8]} />{flat("#20282A")}</mesh><Glow at={[0.8, 3, 0.6]} size={3.4} color="#E8F6FA" opacity={0.95} /><group position={[0.8, 3, 0.6]} rotation={[0, 0.5 * Math.sin(t * 0.9 + i * 2), -0.1]}><mesh position={[7, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[1.1, 14, 22, 1, true]} /><meshBasicMaterial color="#DCF2F8" transparent opacity={0.045} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh></group></group>)}
      {(state === "wait" || state === "blocked") && <><mesh position={[0, -1, 4]} rotation={[0.05, 0, 0]}><boxGeometry args={[90, 1.5, 12]} />{flat("#1E2620")}</mesh>{Array.from({ length: 46 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 30, 0.3, -1.6 + 1.8 * rnd(i + 9)]} rotation={[0.2 * (rnd(i) - 0.5), 0, 0.5 * (rnd(i + 3) - 0.5) + 0.05 * Math.sin(t * 1.6 + i)]}><coneGeometry args={[0.035, 1.3 + rnd(i + 4), 4]} />{flat("#16201A")}</mesh>)}</>}
      {state === "wait" && <Crowd kind="suit" n={3} a={dark("#1A2022")} b={dark("#12171A")} pose={(i) => ({ at: [-1.6 + i * 1.3, -0.15, 0.2 + 0.5 * (i % 2)], turn: Math.PI + (i - 1) * 0.25, lean: 0.05 })} />}
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={13} y={0.6} spread={26} z0={-14} z1={-60} size={20} opacity={0.12} />
    </>
  );
};

const Stilt = ({ at, w = 4, turn = 0, seed = 1, lit = true, cold }: { at: P3; w?: number; turn?: number; seed?: number; lit?: boolean; cold: boolean }) => (
  <group position={at} rotation={[0, turn, 0]}>
    {[-1, 0, 1].map((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} position={[x * w * 0.44, 0.4, z * 1.3]}><cylinderGeometry args={[0.08, 0.1, 2.4, 8]} />{flat("#1E150E")}</mesh>))}
    <mesh position={[0, 1.55, 0]}><boxGeometry args={[w + 0.6, 0.14, 3.4]} />{flat("#3A281A")}</mesh><mesh position={[0, 2.6, -0.2]}><boxGeometry args={[w, 2, 2.7]} />{flat(cold ? "#3A3E38" : "#6A4C30")}</mesh>
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[(i - 4) * w / 9, 2.6, 1.16]}><boxGeometry args={[0.04, 2, 0.02]} />{flat("#20160E")}</mesh>)}
    <mesh position={[w * 0.18, 2.45, 1.17]}><planeGeometry args={[0.95, 1.6]} /><meshBasicMaterial color={lit ? "#E89A4A" : "#0C0907"} /></mesh>{lit && <><Glow at={[w * 0.18, 2.5, 1.5]} size={3.2} color="#FFA64A" opacity={0.6} /><pointLight position={[w * 0.18, 2.5, 2]} color="#FFA64A" intensity={16 * (0.9 + 0.1 * Math.sin(seed))} distance={8} decay={1.5} /></>}
    {[-1, 1].map((d) => <mesh key={d} position={[0, 4.05, d * 0.95 - 0.1]} rotation={[d * 0.66, 0, 0]}><boxGeometry args={[w + 0.9, 0.12, 2.5]} />{flat(cold ? "#2A2E28" : "#4A3420")}</mesh>)}
  </group>
);
/** Nyaungdan jetty on the Pazundaung creek, 10 October 1983. state: shop (by evening, customers talk), still (the creek at night), swim (a head moves in the water), crowd (people on the bank), wade (she walks into the water to him), surround (four more men), grenade (it goes off at `eventAt`), caught. */
export const Creek = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "still";
  const cold = shot.tone !== "warm";
  const T = shot.eventAt ?? 99, s = t - T;
  const Y = -0.55; // the water
  const swimmer: P3 = state === "swim" ? [mix(3.4, 1.4, Math.min(1, t / 6)), Y, mix(-6.5, -3.6, Math.min(1, t / 6))] : [1.1, Y - 1.0, -3.4];
  const ring = (at: P3, k: number) => <>{[0, 1, 2].map((i) => { const q = (t * 0.45 + i / 3 + k) % 1; return <mesh key={i} position={[at[0], Y + 0.02, at[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.25 + 1.5 * q, 0.29 + 1.54 * q, 40]} /><meshBasicMaterial color={cold ? "#A9D2DA" : "#FFC88A"} transparent opacity={0.4 * (1 - q)} depthWrite={false} /></mesh>; })}</>;
  const lady = state === "wade" ? [mix(-1.9, 0.1, INOUT(Math.min(1, t / 3.6))), 0, mix(-0.9, -3.1, INOUT(Math.min(1, t / 3.6)))] : [0.1, 0, -3.1];
  const inWater = ["wade", "surround", "grenade", "caught"].includes(state);
  return (
    <>
      <Evening cold={cold} near={16} far={90} sun={[-12, 11, -80]} hills={false} />
      <Water t={t} lamp={[-8, 7, -50]} pow={cold ? 0.9 : 1.3} fog={cold ? "#10252B" : "#2A150D"} near={16} far={80} deep={cold ? "#04090B" : "#120805"} sky={cold ? "#24474F" : "#6A3A20"} at={[0, Y, -30]} />
      <directionalLight position={[6, 9, 12]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.5} />
      {/* our bank, and the jetty */}
      <mesh position={[0, -0.75, 4.6]} rotation={[0.06, 0, 0]}><boxGeometry args={[60, 1.4, 10]} />{flat(cold ? "#2A2C24" : "#4A3822")}</mesh>
      {Array.from({ length: 17 }, (_, i) => <mesh key={i} position={[5.6, 0.16, 1.4 - i * 0.56]} rotation={[0, 0.03 * (rnd(i) - 0.5), 0]}><boxGeometry args={[2, 0.08, 0.5]} />{flat(i % 2 ? "#4E3A28" : "#5A4430")}</mesh>)}
      {[0, 1, 2, 3].map((i) => [-0.9, 0.9].map((d) => <mesh key={`${i}${d}`} position={[5.6 + d, -0.3, 0.8 - i * 2.6]}><cylinderGeometry args={[0.09, 0.11, 2.2, 9]} />{flat("#1E150E")}</mesh>))}
      {/* the other bank: stilt houses and lights */}
      {[-17, -11.5, -6, -0.4, 5.6, 11.8, 18].map((x, i) => <Stilt key={i} at={[x, -0.9, -23 - 2.5 * (i % 2)]} w={4.2 + rnd(i)} seed={i} lit={rnd(i + 3) < 0.7} cold={cold} />)}
      {[-20, -9, 2.6, 15, 23].map((x, i) => <Palm key={i} at={[x, -0.6, -29]} h={9 + 3 * rnd(i)} seed={i + 1} color={cold ? "#0A1211" : "#150E07"} />)}
      {[-13, 4.5, 12].map((x, i) => <Stilt key={`n${i}`} at={[x, -0.9, 8.4 + 2 * (i % 2)]} turn={Math.PI} seed={i + 9} lit={i !== 1} cold={cold} />)}{[-9, -1.6, 8, 15].map((x, i) => <Palm key={`p${i}`} at={[x, -0.6, 12]} h={8 + 2 * (i % 2)} seed={i + 11} color={cold ? "#0A1211" : "#150E07"} />)}
      {/* her shop on the near side, and two boats */}
      <Stilt at={[-6.4, -0.9, 0.2]} w={4.4} turn={0.62} cold={cold} lit={state !== "still" || cold} />
      {[[8.6, -4, 0.3], [-3.4, -8.5, 1.2]].map(([x, z, r], i) => <group key={i} position={[x, Y + 0.12 + 0.03 * Math.sin(t * 1.5 + i), z]} rotation={[0, r, 0]}><mesh scale={[1, 0.34, 0.27]}><sphereGeometry args={[2.3, 26, 12, 0, 7, 1.57, 1.57]} />{flat("#2E1E12")}</mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} scale={[1, 0.27, 1]}><circleGeometry args={[2.26, 30]} />{flat("#1A110A")}</mesh></group>)}
      {state === "shop" && <><mesh position={[-2, 0.45, 1.5]}><boxGeometry args={[1.9, 0.07, 1]} />{flat("#5A4028")}</mesh>{[-2.6, -2.1, -1.5].map((x, i) => <mesh key={i} position={[x, 0.64, 1.4 + 0.15 * (i % 2)]}><cylinderGeometry args={[0.05, 0.06, 0.32, 12]} /><meshStandardMaterial color="#4A6A3A" roughness={0.1} metalness={0.3} /></mesh>)}<Crowd kind="stand" n={6} a={SHIRTS} b={LONGYIS} pose={(i) => { const a = i * 1.05 + 0.4; return { at: [-2 + Math.cos(a) * 1.7, -0.45, 1.5 + Math.sin(a) * 1.25], turn: Math.atan2(-Math.cos(a), -Math.sin(a)), lean: 0.1 + 0.03 * Math.sin(t * 2 + i) }; }} /><Crowd kind="both" n={1} a={dark("#7A2A1E")} b={dark("#3A2A34")} pose={() => ({ at: [-4.1, -0.1, 2], turn: 1.3, lean: 0.06 })} /><pointLight position={[-2, 2.4, 2.4]} color="#FFB45A" intensity={18 * flicker(t)} distance={8} decay={1.5} /><Glow at={[-2, 1.1, 1.3]} size={1.3} color="#FFB45A" opacity={0.8} /></>}
      {state === "swim" && <group position={swimmer}><mesh position={[0, 0.1, 0]} scale={[0.86, 1.05, 0.95]}><sphereGeometry args={[0.15, 18, 14]} />{flat("#0C0807")}</mesh><mesh position={[0.05, 0.03 + 0.1 * Math.max(0, Math.sin(t * 3)), 0.35]} rotation={[1.2, 0, 0.3]}><capsuleGeometry args={[0.045, 0.45, 4, 10]} />{flat("#3A2216")}</mesh></group>}
      {(state === "swim" || inWater) && ring([swimmer[0], 0, swimmer[2]], 0)}
      {inWater && (state !== "grenade" || s < 0.05 || s > 1.1) && <><Crowd kind={state === "caught" ? "suit" : "band"} n={1} a={dark("#20282C")} b={dark("#14181A")} pose={() => ({ at: [swimmer[0], swimmer[1] + (state === "caught" ? -0.15 : 0), swimmer[2]], turn: state === "caught" ? 2.4 : -1.4, lean: state === "caught" ? 0.35 : 0.05 })} /></>}
      {inWater && <><Crowd kind={state === "wade" ? "walk" : "shout"} n={1} a={dark("#9A3A26")} b={dark("#3A2A34")} pose={() => ({ at: [lady[0] - (state === "grenade" && s > 0 ? 0.6 : 0), Y - 0.85 + 0.03 * Math.sin(t * 4), lady[2]], turn: facing(lady[0], lady[2], swimmer[0], swimmer[2]), lean: state === "grenade" && s > 0 ? -0.35 : 0.08, step: Math.sin(t * 4), s: 0.94 })} />{ring([lady[0], 0, lady[2]], 0.15)}</>}
      {["surround", "grenade", "caught"].includes(state) && <Crowd kind="both" n={4} a={SHIRTS} b={LONGYIS} pose={(i) => { const a = [2.6, 4.1, 5.2, 0.35][i], r = state === "surround" ? mix(4, 1.9, INOUT(Math.min(1, t / 3.4))) : state === "caught" ? 0.85 : 2.1 + (s > 0 ? 0.7 : 0); const [x, z] = [swimmer[0] + Math.cos(a) * r, swimmer[2] + Math.sin(a) * r]; return { at: [x, Y - 0.85, z], turn: facing(x, z, swimmer[0], swimmer[2]), lean: state === "grenade" && s > 0 ? -0.3 : 0.16, step: 0.5 * Math.sin(t * 4 + i) }; }} />}
      {state === "grenade" && s > 0 && <><Glow at={[1.1, 0.6, -3.4]} size={17 * Math.min(1, s * 12)} color="#FFD08A" opacity={Math.exp(-4.5 * s)} /><pointLight position={[1.1, 1, -2.6]} color="#FFB45A" intensity={420 * Math.exp(-5 * s)} distance={30} decay={1.5} />{[0, 1, 2].map((i) => <mesh key={`r${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[1.1, Y + 0.02, -3.4]}><ringGeometry args={[Math.max(0.01, (2.6 - i * 0.7) * s), Math.max(0.02, (2.6 - i * 0.7) * s + 0.12), 48]} /><meshBasicMaterial color="#CFE6EA" transparent opacity={0.5 * Math.exp(-1.6 * s)} /></mesh>)}{Array.from({ length: 260 }, (_, i) => { const a = rnd(i) * 6.28, v = 0.3 + 1.9 * rnd(i + 20), y = Y + (4 + 6 * rnd(i + 40)) * s - 4.9 * s * s; return y > Y && <mesh key={i} position={[1.1 + Math.cos(a) * v * s, y, -3.4 + Math.sin(a) * v * s]}><sphereGeometry args={[0.012 + 0.02 * rnd(i + 5), 6, 5]} /><meshBasicMaterial color="#9DB8BC" transparent opacity={0.55} /></mesh>; })}<Smoke at={[1.1, 0, -3.4]} s={s * 1.8} n={22} reach={3} color="#C8DADC" opacity={0.34} size={4} /></>}
      {["crowd", "wade", "surround", "grenade", "caught"].includes(state) && <Crowd kind="stand" n={26} a={SHIRTS} b={LONGYIS} pose={(i) => { const x = i < 10 ? 4.9 + (i % 2) * 0.9 : -3.4 + (i - 10) * 0.52, z = i < 10 ? 0.6 - Math.floor(i / 2) * 1.1 : 0.9 + 1.3 * rnd(i); return { at: [x, i < 10 ? 0.2 : -0.12, z], turn: facing(x, z, 1.1, -3.4), lean: 0.08, s: 0.94 + 0.1 * rnd(i + 3) }; }} />}
      <pointLight position={[3.6, 3.4, 1.2]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={22} distance={12} decay={1.5} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={11} y={0.2} spread={18} z0={-9} z1={-34} size={13} opacity={0.11} />
    </>
  );
};

/** Kawhmu, across the river, 11 and 12 October 1983. state: dawn (the bank, two fishermen), dollars (two strangers hold out money), row (all four in the boat), slip (one walks off towards the houses), police (four men come down the bank), blast (at `eventAt`), paddy (rice fields), hide (a man half under water in a ditch), cordon (a helicopter and a line of men), rush (three men run at him; white at `eventAt`), after (three helmets by the ditch). */
export const Kawhmu = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "dawn";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99, s = t - T;
  const field = ["paddy", "hide", "cordon", "rush", "after"].includes(state);
  const rice = useMemo(() => mergeGeometries(Array.from({ length: 7 }, (_, i) => new THREE.ConeGeometry(0.017, 1, 3).translate(0, 0.5, 0).rotateZ(0.1 + 0.34 * rnd(i)).rotateY(i * 0.9).scale(1, 0.75 + 0.25 * rnd(i + 5), 1))), []);
  const ditch = (x: number, z: number) => Math.abs(x - 0.4 - 0.12 * z) < 0.95 && z > -9;
  const stalks = useField(8200, (i) => { const x = (rnd(i) - 0.5) * 46, z = 6.5 - 38 * rnd(i + 8200) ** 1.5; return ditch(x, z) ? null : { at: [x, 0, z], s: [1.1, 0.55 + 0.4 * rnd(i + 9), 1.1], tilt: 0.25 }; }, rice, cold ? "#3E5242" : "#8A7A34");
  const boat: P3 = state === "row" ? [-3.5 + 0.55 * t, -0.36 + 0.03 * Math.sin(t * 1.6), -5.6] : [3.4, -0.36 + 0.03 * Math.sin(t * 1.6), -2.9];
  const Bag = ({ at }: { at: P3 }) => <group position={at}><mesh scale={[0.7, 1, 1]}><sphereGeometry args={[0.2, 16, 12]} />{flat("#3E3A2A")}</mesh></group>;
  const strangers = (at: P3, turn: number) => <group position={at} rotation={[0, turn, 0]}>{[0, 1].map((i) => <group key={i} position={[i * 0.95, 0, 0.25 * i]}><Crowd kind={i ? "suit" : "both"} shade n={1} a={dark(i ? "#39464A" : "#4A4438")} b={dark("#1C2022")} pose={() => ({ at: [0, 0, 0], turn: 0, lean: 0.05 })} /><Bag at={[0.3, 0.95, 0.08]} /></group>)}<mesh position={[0, 1.34, 0.62]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.28, 0.01, 0.13]} />{flat("#A8C088")}</mesh><Glow at={[0, 1.36, 0.66]} size={0.6} color="#D8F0A8" opacity={0.4} /></group>;
  const heli = state === "cordon";
  return (
    <>
      <Evening cold={cold} near={20} far={100} sun={[-14, 7, -80]} hills={false} />
      <directionalLight position={[7, 9, 12]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.55} />
      {!field ? (
        <>
          <Water t={t} lamp={[-10, 6, -60]} pow={cold ? 1 : 1.4} fog={cold ? "#10252B" : "#2A150D"} near={20} far={90} deep={cold ? "#04090B" : "#120805"} sky={cold ? "#24474F" : "#7A4626"} at={[0, -0.5, -34]} />
          <mesh position={[0, -0.72, 5]} rotation={[0.05, 0, 0]}><boxGeometry args={[70, 1.4, 11]} />{flat(cold ? "#2A2E24" : "#4E3C22")}</mesh>
          <mesh position={[0, -0.9, -44]}><boxGeometry args={[180, 1.8, 10]} />{flat(cold ? "#111A17" : "#1E160C")}</mesh>
          {Array.from({ length: 12 }, (_, i) => <Palm key={i} at={[-36 + i * 6.6, 0, -42 - 2 * rnd(i)]} h={7 + 4 * rnd(i + 3)} seed={i + 2} color={cold ? "#0A1211" : "#171008"} />)}
          {[-8.6, 9.6].map((x, i) => <Palm key={i} at={[x, -0.1, 1 + i]} h={8} seed={i + 5} color={cold ? "#0C1413" : "#1A120A"} />)}
          <Stilt at={[10.5, -0.5, 3.4]} turn={-0.6} cold={cold} seed={2} />
          <group position={boat} rotation={[0, state === "row" ? 0.06 : 0.5, 0]}><mesh scale={[1, 0.34, 0.25]}><sphereGeometry args={[2.9, 30, 14, 0, 7, 1.57, 1.57]} />{flat(cold ? "#2E241A" : "#4A2E1A")}</mesh><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} scale={[1, 0.25, 1]}><circleGeometry args={[2.85, 34]} />{flat("#20150C")}</mesh>
            {state === "row" && <><Crowd kind="both" n={2} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [i ? -2.2 : 2, -0.38, 0], turn: i ? Math.PI / 2 : -Math.PI / 2, lean: 0.2 + 0.14 * Math.sin(t * 2.4 + i) })} /><Crowd kind="suit" n={2} a={dark("#39464A")} b={dark("#1C2022")} pose={(i) => ({ at: [-0.7 + i * 1.3, -0.62, 0], turn: 0.3, lean: 0.06 })} /><mesh position={[-2.6, 0.45, 0.6]} rotation={[0.9 + 0.3 * Math.sin(t * 2.4), 0, 0.5]}><cylinderGeometry args={[0.03, 0.03, 3, 8]} />{flat("#6A4C30")}</mesh></>}
          </group>
          {(state === "dawn" || state === "dollars") && <Crowd kind={state === "dawn" ? "both" : "stand"} shade n={2} a={SHIRTS} b={LONGYIS} pose={(i) => ({ at: [state === "dawn" ? 1.4 + i * 1.1 : 1.3 + i * 0.9, -0.1, state === "dawn" ? -0.2 : 0.5 + 0.4 * i], turn: state === "dawn" ? 2.7 : -1.5, lean: 0.08, s: 0.97 })} />}
          {state === "dawn" && <mesh position={[1.9, 0.55, -1.7]} rotation={[0.5, 0, 0.1]}><planeGeometry args={[2.4, 1.9, 14, 11]} /><meshBasicMaterial color={cold ? "#A9C8CC" : "#FFD09A"} wireframe transparent opacity={0.5} /></mesh>}
          {state === "dollars" && strangers([-1.2, -0.1, 0.6], 1.5)}
          {state === "slip" && <><Crowd kind="suit" n={2} a={dark("#39464A")} b={dark("#1C2022")} pose={(i) => ({ at: [1.9 + i, -0.1, -0.5], turn: 2.6 - i, lean: 0.04 })} /><Crowd kind="run" n={1} a={dark("#B9AE9A")} b={dark("#4A1E18")} pose={() => ({ at: [-0.6 - 1.5 * t, -0.05, 2], turn: -Math.PI / 2 + 0.2, lean: 0.2, step: 1.2 * Math.sin(t * 9) })} /></>}
          {(state === "police" || (state === "blast" && s < 0.05)) && <>{strangers([1.2, -0.1, 0.1], 0.9)}<Crowd kind="soldier" shade n={4} a={dark(cold ? "#4E5A60" : "#6A6248")} pose={(i) => { const u = state === "police" ? INOUT(Math.min(1, t / 3.5)) : 1; const x = [-1.2, -0.5, 3.6, 4.4][i], z = mix(5, 1.9, u) + 0.5 * (i % 2); return { at: [x, -0.05, z], turn: facing(x, z, 1.6, 0), lean: 0.08, step: u < 1 ? Math.sin(t * 5 + i) : 0 }; }} /></>}
          {state === "blast" && s > 0 && <><Glow at={[1.6, 0.8, 0.2]} size={26 * Math.min(1, s * 12)} color="#FFD08A" opacity={Math.exp(-3.6 * s)} /><pointLight position={[1.6, 1.4, 1]} color="#FFB45A" intensity={600 * Math.exp(-4.6 * s)} distance={40} decay={1.5} /><Smoke at={[1.6, 0.2, 0.2]} s={s * 2} n={26} reach={6} color={cold ? "#A8B8B8" : "#C8A078"} opacity={0.34} size={8} />{Array.from({ length: 60 }, (_, i) => { const a = rnd(i) * 6.28, v = 2 + 6 * rnd(i + 20), y = (4 + 6 * rnd(i + 40)) * s - 4.9 * s * s; return y > 0 && <mesh key={i} position={[1.6 + Math.cos(a) * v * s, y, 0.2 + Math.sin(a) * v * s]}><boxGeometry args={[0.13, 0.09, 0.1]} />{flat("#3A2E1E")}</mesh>; })}{s > 0.4 && <Crowd kind="suit" n={1} a={dark("#39464A")} b={dark("#1C2022")} pose={() => ({ at: [-1 - 2.6 * (s - 0.4), -0.05, 1.5], turn: -Math.PI / 2, lean: 0.3, step: 1.3 * Math.sin(t * 10) })} />}</>}
        </>
      ) : (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -30]}><planeGeometry args={[200, 110]} />{flat(cold ? "#141C17" : "#3A3218", 1)}</mesh>
          <primitive object={stalks} />
          <mesh rotation={[-Math.PI / 2, 0, -0.12]} position={[0.2, 0.01, -1.5]}><planeGeometry args={[1.7, 16]} /><meshStandardMaterial color={cold ? "#28444A" : "#5A3E22"} roughness={0.08} metalness={0.6} /></mesh>
          {Array.from({ length: 14 }, (_, i) => <Palm key={i} at={[-44 + i * 7 + 2 * rnd(i), 0, -38 - 4 * rnd(i + 2)]} h={7 + 4 * rnd(i + 3)} seed={i + 2} color={cold ? "#0A1211" : "#171008"} />)}
          {[-14, 16].map((x, i) => <Stilt key={i} at={[x, 0, -31]} cold={cold} seed={i} />)}
          {state === "paddy" && <Crowd kind="suit" n={1} a={dark("#39464A")} b={dark("#1C2022")} pose={() => ({ at: [1.4 - 0.9 * t, -0.35, -3 - 1.2 * t], turn: Math.PI + 0.6, lean: 0.45, step: 1.2 * Math.sin(t * 7) })} />}
          {(state === "hide" || state === "rush") && (state !== "rush" || s < 0) && <group position={[0.35, 0.02, -1.2]}><Crowd kind="band" n={1} a={dark("#2A3436")} b={dark("#181C1E")} pose={() => ({ at: [0, -1.06 + 0.015 * Math.sin(t * 2), 0], turn: 0.5, lean: 0.1 })} />{[0, 1].map((i) => { const q = (t * 0.4 + i / 2) % 1; return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><ringGeometry args={[0.28 + 0.5 * q, 0.31 + 0.52 * q, 36]} /><meshBasicMaterial color="#A9D2DA" transparent opacity={0.4 * (1 - q)} /></mesh>; })}</group>}
          {(state === "cordon" || state === "rush") && <Crowd kind="aim" n={26} a={GREENS} pose={(i) => ({ at: [(i - 12.5) * 1.35, 0, -17 + 0.35 * Math.min(6, t) + 0.8 * rnd(i)], turn: 0.1 * (rnd(i) - 0.5), lean: 0.1, step: 0.7 * Math.sin(t * 4 + i) })} />}
          {state === "rush" && (s < 0.05) && <Crowd kind="soldier" n={3} a={GREENS} pose={(i) => { const u = Math.min(1, t / Math.max(0.8, T)); const a = [0.5, 1.5, 2.6][i], r = mix(6.5, 1.3, u); const [x, z] = [0.35 + Math.cos(a) * r, -1.2 - Math.sin(a) * r * 0.9]; return { at: [x, 0.05 * Math.abs(Math.sin(t * 9 + i)), z], turn: facing(x, z, 0.35, -1.2), lean: 0.3, step: 1.3 * Math.sin(t * 9 + i) }; }} />}
          {state === "rush" && s > 0 && <><Glow at={[0.4, 1, -1.2]} size={40 * Math.min(1, s * 12)} color="#FFE2B0" opacity={Math.exp(-2.4 * s)} /><pointLight position={[0.4, 1.6, 0]} color="#FFC46A" intensity={800 * Math.exp(-4 * s)} distance={40} decay={1.5} /><Smoke at={[0.4, 0.2, -1.2]} s={s * 2} n={26} reach={5} color={cold ? "#A8B8B8" : "#C8A078"} opacity={0.36} size={8} /></>}
          {state === "after" && <>{[-1.7, 0, 1.7].map((x, i) => <group key={i} position={[x - 0.8, 0, 1.2 - 0.3 * (i % 2)]}><mesh position={[0, 0.62, 0]} rotation={[0.08, 0, 0.05 * (i - 1)]}><boxGeometry args={[0.07, 1.25, 0.05]} />{flat("#1C1610", 0.5)}</mesh><mesh position={[0, 1.27, 0]}><sphereGeometry args={[0.2, 22, 12, 0, 7, 0, 1.75]} />{flat("#39432F", 0.6)}</mesh></group>)}<pointLight position={[-1, 2.4, -1.4]} color="#FFC98A" intensity={22} distance={9} decay={1.5} /></>}
          {heli && [0, 1].map((k) => <group key={k} position={[-9 + k * 17 + (k ? -1 : 1) * 1.1 * t, 5.4 + k * 2.4 + 0.12 * Math.sin(t * 2 + k), -12 - k * 11]} rotation={[0, k ? 2.7 : 0.5, 0.06]}><mesh scale={[2.1, 1, 1]}><sphereGeometry args={[1.15, 26, 18]} />{flat("#333C2C", 0.5)}</mesh><mesh position={[1.5, 0.2, 0]} scale={[1, 0.8, 0.9]}><sphereGeometry args={[0.95, 20, 14]} /><meshStandardMaterial color="#0C1618" roughness={0.1} metalness={0.5} /></mesh><mesh position={[-4, 0.35, 0]} rotation={[0, 0, Math.PI / 2 + 0.04]}><cylinderGeometry args={[0.16, 0.42, 5, 12]} />{flat("#333C2C", 0.5)}</mesh><mesh position={[-6.3, 1, 0]} rotation={[0, 0, 0.4]}><boxGeometry args={[0.6, 1.7, 0.1]} />{flat("#333C2C", 0.5)}</mesh><mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.13, 0.2, 0.7, 10]} />{flat("#20261C")}</mesh><group position={[0, 1.78, 0]} rotation={[0, t * 31, 0]}>{[0, Math.PI / 2].map((r) => <mesh key={r} rotation={[0, r, 0]}><boxGeometry args={[11, 0.05, 0.34]} /><meshStandardMaterial color="#15191A" transparent opacity={0.65} /></mesh>)}</group><mesh position={[0, 1.78, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[5.5, 40]} /><meshBasicMaterial color="#A9C8CC" transparent opacity={0.07} side={THREE.DoubleSide} depthWrite={false} /></mesh>{[-0.9, 0.9].map((z) => <mesh key={z} position={[0.2, -1.4, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 3.6, 8]} />{flat("#15191A")}</mesh>)}<Glow at={[2.2, -0.6, 0.4]} size={2.6} color="#E8F6FA" opacity={0.9} /></group>)}
        </>
      )}
      <pointLight position={[-3, 3.8, 3.4]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={26} distance={14} decay={1.5} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={13} y={0.3} spread={20} z0={-8} z1={-36} size={15} opacity={field ? 0.14 : 0.11} />
    </>
  );
};

/** Her last years. state: hut (a nipa hut at evening, one old woman), bridge (the flyover; people walk past her), nun (a nunnery veranda in the hills), empty (the hut, no one). */
export const Hut = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "hut";
  const cold = shot.tone === "cold";
  const Old = ({ at, turn, robe = "#C8C2B4" }: { at: P3; turn: number; robe?: string }) => (
    <group position={at} rotation={[0.1, turn, 0]}>
      <mesh position={[0, 0.17, 0.06]} scale={[1, 0.44, 0.9]}><sphereGeometry args={[0.38, 24, 16]} />{flat(state === "nun" ? "#8A4A3E" : "#4A2A2A")}</mesh>{[-1, 1].map((d) => <mesh key={`k${d}`} position={[d * 0.24, 0.16, 0.24]} rotation={[0, d * 0.9, Math.PI / 2]}><capsuleGeometry args={[0.13, 0.28, 8, 16]} />{flat(state === "nun" ? "#8A4A3E" : "#4A2A2A")}</mesh>)}<mesh position={[0.05, 0.66, 0.0]} rotation={[0.5, 0.3, 0.7]} scale={[1, 1.15, 0.8]}><torusGeometry args={[0.19, 0.055, 10, 28]} />{flat(state === "nun" ? "#8A5A3A" : "#6A4A3A")}</mesh><mesh position={[0, 0.58, -0.04]} rotation={[0.22, 0, 0]} scale={[1, 1, 0.72]}><capsuleGeometry args={[0.2, 0.34, 8, 18]} />{flat(robe)}</mesh>
      {[-1, 1].map((d) => <mesh key={d} position={[d * 0.22, 0.5, 0.14]} rotation={[-0.85, 0, d * 0.12]}><capsuleGeometry args={[0.055, 0.4, 5, 12]} />{flat(robe)}</mesh>)}
      <mesh position={[0, 0.99, 0.07]} scale={[0.86, 1.06, 0.95]}><sphereGeometry args={[0.13, 20, 16]} />{flat("#3A2216")}</mesh><mesh position={[0, 1.02, 0.04]} scale={[0.95, 1.02, 0.98]}><sphereGeometry args={[0.136, 20, 16]} />{flat(state === "nun" ? "#4A2E20" : "#A8A49C")}</mesh>{state !== "nun" && <mesh position={[0, 1.02, -0.12]}><sphereGeometry args={[0.06, 12, 10]} />{flat("#A8A49C")}</mesh>}
    </group>
  );
  if (state === "bridge") return (
    <>
      <Evening cold={cold} near={18} far={110} sun={[10, 9, -80]} hills={false} /><directionalLight position={[-7, 9, 12]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.7} />
      <mesh position={[0, -0.2, -4]}><boxGeometry args={[60, 0.4, 6.4]} />{flat(cold ? "#4A5654" : "#7A6850")}</mesh><mesh position={[0, -4, -30]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[160, 90]} />{flat(cold ? "#20282A" : "#2E2820")}</mesh>
      {[-7, -1].map((z) => <group key={z}>{[0.5, 1, 1.1].map((y) => z < -5 && <mesh key={y} position={[0, y, z]}><boxGeometry args={[60, 0.07, 0.07]} />{flat("#8A8A7C", 0.5)}</mesh>)}{z < -5 && Array.from({ length: 30 }, (_, i) => <mesh key={i} position={[-29 + i * 2, 0.55, z]}><boxGeometry args={[0.07, 1.1, 0.07]} />{flat("#8A8A7C", 0.5)}</mesh>)}</group>)}
      {Array.from({ length: 15 }, (_, i) => { const h = 8 + 11 * rnd(i); return <group key={i} position={[-42 + i * 6, h / 2 - 4, -26 - 9 * rnd(i + 4)]}><mesh><boxGeometry args={[5, h, 5]} />{flat(cold ? "#26302F" : "#3A2E22")}</mesh>{Array.from({ length: 12 }, (_, j) => <mesh key={j} position={[-1.6 + (j % 4) * 1.05, h / 2 - 1.4 - 1.9 * Math.floor(j / 4), 2.52]}><planeGeometry args={[0.6, 0.8]} /><meshBasicMaterial color={rnd(i * 12 + j) < 0.5 ? "#FFC070" : "#14181A"} /></mesh>)}</group>; })}
      {Array.from({ length: 12 }, (_, i) => <Glow key={i} at={[((i * 7 + t * (i % 2 ? 3 : -3)) % 60 + 60) % 60 - 30, -3, -15 - 3 * (i % 2)]} size={1.6} color={i % 2 ? "#FFE2AC" : "#FF4A28"} opacity={0.8} />)}
      <Old at={[0.5, 0, -2.6]} turn={0.15} robe="#B8B2A4" /><Shade at={[0.5, 0.02, -2.6]} size={1.8} /><mesh position={[0.62, 0.09, -1.75]}><cylinderGeometry args={[0.19, 0.11, 0.15, 22]} /><meshStandardMaterial color="#9AA0A0" metalness={0.7} roughness={0.3} /></mesh>
      <Crowd kind="walk" n={10} a={SHIRTS} b={LONGYIS} pose={(i) => { const d = i % 2 ? 1 : -1, x = ((i * 2.9 + d * 0.95 * t + 60) % 29) - 14.5; return { at: [x, 0, -4.4 - 0.9 * rnd(i) - (i % 2)], turn: d * Math.PI / 2, lean: 0.04, step: Math.sin(t * 4.6 + i * 2) }; }} />
      <pointLight position={[2.4, 3.2, -4.4]} color="#FFC98A" intensity={28} distance={11} decay={1.5} /><Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={9} y={0} spread={22} z0={-14} z1={-36} size={16} opacity={0.1} />
    </>
  );
  const nun = state === "nun";
  return (
    <>
      <Evening cold={cold} near={14} far={80} sun={[-10, 8, -76]} hills={nun} /><directionalLight position={[6, 8, 11]} color={cold ? "#9CC8D0" : "#FFCFA0"} intensity={0.4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]}><planeGeometry args={[160, 100]} />{flat(cold ? "#1E2620" : "#3A2C1A")}</mesh>
      <group position={[0, 0, -2.4]}>
        {[[-2.6, 1.6], [2.6, 1.6], [-2.6, -1.6], [2.6, -1.6], [0, 1.6]].map(([x, z], i) => <mesh key={i} position={[x, 1.3, z]}><cylinderGeometry args={[0.08, 0.1, 2.7, 9]} />{flat("#2E1E12")}</mesh>)}
        <mesh position={[0, 0.3, 0.2]}><boxGeometry args={[5.7, 0.12, 4.2]} />{flat(nun ? "#6A4428" : "#4A3420")}</mesh>
        {Array.from({ length: 23 }, (_, i) => <mesh key={i} position={[(i - 11) * 0.24, 1.35, -0.3]} rotation={[0, 0, nun ? 0 : 0.03 * (rnd(i) - 0.5)]}><boxGeometry args={[0.22, 2.1, 0.05]} />{flat(nun ? ["#8A6440", "#7E5A38"][i % 2] : cold ? ["#33372E", "#3C4036"][i % 2] : ["#6A4E2E", "#5A4026"][i % 2])}</mesh>)}
        <mesh position={[-1.2, 1.25, -0.26]}><planeGeometry args={[1.05, 1.85]} /><meshBasicMaterial color={state === "empty" ? "#0A0A08" : "#C87A34"} /></mesh>{state !== "empty" && <Glow at={[-1.2, 1.4, 0.1]} size={3.4} color="#FFA64A" opacity={0.55} />}
        {[-1, 1].map((d) => Array.from({ length: 9 }, (_, i) => <mesh key={`${d}${i}`} position={[0, 2.5 + 0.17 * (8 - i) + 0.06, d * (0.25 + i * 0.29)]} rotation={[d * 0.58, 0, 0.015 * (rnd(i) - 0.5)]}><boxGeometry args={[6.5, 0.07, 0.44]} />{flat(nun ? (i % 2 ? "#5A2E1E" : "#6A3A26") : cold ? ["#2E322A", "#383C32"][i % 2] : ["#5A452A", "#6A5232"][i % 2])}</mesh>))}
      </group>
      {state !== "empty" && <><Old at={[0.55, 0.36, -1.3]} turn={-0.3} robe={nun ? "#EBB0A8" : "#C8C2B4"} /><pointLight position={[-0.9, 1.7, -1.5]} color="#FFA64A" intensity={15 * flicker(t)} distance={8} decay={1.5} /></>}
      {state === "empty" && <><mesh position={[0.55, 0.42, -1.2]}><cylinderGeometry args={[0.19, 0.11, 0.15, 22]} /><meshStandardMaterial color="#9AA0A0" metalness={0.7} roughness={0.3} /></mesh><Glow at={[0.05, 0.6, -1.1]} size={0.8} color="#FFB04A" opacity={0.8} /></>}
      {[-7.5, -5.4, 6.4, 8.8].map((x, i) => <Palm key={i} at={[x, 0, -6 - 2 * (i % 2)]} h={6.5 + i} seed={i + 4} color={cold ? "#0C1413" : "#171008"} />)}
      <pointLight position={[3.4, 3, 1.4]} color={cold ? "#BFE2E8" : "#FFD09A"} intensity={12} distance={10} decay={1.5} />
      <Mist t={t} color={cold ? "#A9C8CC" : "#FFB878"} n={9} y={0.3} spread={14} z0={-7} z1={-28} size={11} opacity={0.11} />
    </>
  );
};

/** A ward of the Rangoon General Hospital: iron beds, tall windows, fans. state: busy (doctors and nurses between the beds), still (at night, one nurse), theatre (a lamp over a table, people bent over it). Patients are shapes under sheets. */
export const Hospital = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "busy";
  const cold = shot.tone !== "warm";
  const op = state === "theatre";
  const white = cold ? "#A8BCBE" : "#E0D0B0";
  return (
    <>
      <color attach="background" args={[cold ? "#05090A" : "#0A0605"]} /><fog attach="fog" args={[cold ? "#12282C" : "#2A170D", 8, 34]} /><hemisphereLight args={[cold ? "#9CC4CA" : "#D9AA80", "#161210", 0.5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -9]}><planeGeometry args={[12, 34]} />{flat(cold ? "#3A4A4C" : "#6A5440", 0.4)}</mesh>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 6 - i * 2]}><planeGeometry args={[12, 0.03]} />{flat("#141A1A")}</mesh>)}
      {[-1, 1].map((d) => <group key={d}><mesh position={[d * 6, 2.9, -9]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[34, 5.8]} />{flat(cold ? "#5A6E70" : "#9A8060")}</mesh><mesh position={[d * 5.97, 0.7, -9]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[34, 1.4]} />{flat(cold ? "#2E4444" : "#5E4630")}</mesh>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <group key={i} position={[d * 5.93, 3.1, 3 - i * 3.6]} rotation={[0, -d * Math.PI / 2, 0]}><mesh><planeGeometry args={[1.5, 2.9]} /><meshBasicMaterial color={cold ? "#4A7C88" : "#E09A58"} /></mesh>{[-0.25, 0.25].map((x) => <mesh key={x} position={[x, 0, 0.02]}><boxGeometry args={[0.05, 2.9, 0.03]} />{flat("#1A2020")}</mesh>)}{[-0.7, 0.3].map((y) => <mesh key={y} position={[0, y, 0.02]}><boxGeometry args={[1.5, 0.05, 0.03]} />{flat("#1A2020")}</mesh>)}</group>)}</group>)}
      <mesh position={[0, 5.8, -9]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[12, 34]} />{flat(cold ? "#26343A" : "#4A3828")}</mesh><mesh position={[0, 2.9, -25]}><planeGeometry args={[12, 5.8]} />{flat(cold ? "#4A5E60" : "#8A7050")}</mesh><mesh position={[0, 1.5, -24.9]}><planeGeometry args={[2.4, 3]} /><meshBasicMaterial color={cold ? "#CFE8EC" : "#FFD9A0"} /></mesh><Glow at={[0, 1.9, -24]} size={11} color={cold ? "#BFE2E8" : "#FFC98A"} opacity={0.5} />
      {[1, -5, -11, -17].map((z, i) => <group key={z} position={[0, 4.7, z]}><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.03, 0.03, 1, 6]} />{flat("#101414")}</mesh><group rotation={[0, t * 5 + i, 0]}>{[0, 1, 2].map((k) => <mesh key={k} rotation={[0, k * 2.094, 0]} position={[Math.cos(k * 2.094) * 0.6, 0, -Math.sin(k * 2.094) * 0.6]}><boxGeometry args={[1.2, 0.02, 0.18]} />{flat("#20282A")}</mesh>)}</group><Glow at={[0, -0.2, 0]} size={1.9} color="#FFE0A8" opacity={0.7} /><pointLight position={[0, -0.4, 0]} color={cold ? "#E4F2F4" : "#FFD09A"} intensity={17} distance={10} decay={1.5} /></group>)}
      {!op && [-1, 1].map((d) => Array.from({ length: 8 }, (_, i) => { const z = 2.6 - i * 2.9, full = state === "busy" || rnd(i + d * 5) < 0.7; return <group key={`${d}${i}`} position={[d * 4.3, 0, z]} rotation={[0, d * Math.PI / 2, 0]}>
        {[[-0.5, 1.05], [0.5, 1.05], [-0.5, -1.05], [0.5, -1.05]].map(([x, q], k) => <mesh key={k} position={[x, q > 0 ? 0.6 : 0.5, q]}><cylinderGeometry args={[0.028, 0.028, q > 0 ? 1.2 : 1, 8]} />{flat("#C8D0CE", 0.4)}</mesh>)}{[0.75, 1, 1.18].map((y) => <mesh key={y} position={[0, y, 1.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 1, 6]} />{flat("#C8D0CE", 0.4)}</mesh>)}
        <mesh position={[0, 0.58, 0]}><boxGeometry args={[0.98, 0.16, 2.1]} />{flat(white)}</mesh><mesh position={[0, 0.7, 0.8]}><boxGeometry args={[0.66, 0.12, 0.4]} />{flat(white)}</mesh>
        {full && <><mesh position={[0, 0.72, -0.15]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.62]}><capsuleGeometry args={[0.25, 1.15, 8, 18]} />{flat(i % 3 ? white : cold ? "#7E9698" : "#BCA484")}</mesh><mesh position={[0, 0.83, 0.77]}><sphereGeometry args={[0.12, 16, 12]} />{flat("#1A110C")}</mesh></>}
        {i % 2 === 0 && <><mesh position={[0.66, 1, 0.8]}><cylinderGeometry args={[0.014, 0.014, 2, 6]} />{flat("#C8D0CE", 0.3)}</mesh><mesh position={[0.66, 1.9, 0.8]}><cylinderGeometry args={[0.07, 0.06, 0.24, 12]} /><meshStandardMaterial color={i % 4 ? "#8A2A1E" : "#CFE0DE"} roughness={0.2} /></mesh></>}
      </group>; }))}
      {state === "busy" && <><Crowd kind="both" shade n={7} a={dark(cold ? "#C4D2D2" : "#E4D6BA")} b={dark("#7A2A24")} pose={(i) => { const d = i % 2 ? 1 : -1, z = 1.6 - i * 2.6; return { at: [d * (2.5 + 0.3 * rnd(i)), 0, z], turn: d * Math.PI / 2 + 0.3 * (rnd(i) - 0.5), lean: 0.2 + 0.04 * Math.sin(t * 2 + i) }; }} /><Crowd kind="suit" shade n={4} a={dark(cold ? "#D4E0E0" : "#F0E4CA")} b={dark("#2A2E30")} pose={(i) => { const d = i % 2 ? 1 : -1, z = -2 - i * 3.6 + d * 1.1 * t; return { at: [d * 0.7, 0, z], turn: d > 0 ? 0 : Math.PI, lean: 0.07, step: Math.sin(t * 6 + i) }; }} /></>}
      {state === "still" && <Crowd kind="walk" shade n={1} a={dark("#C4D2D2")} b={dark("#7A2A24")} pose={() => ({ at: [0.3, 0, -9 + 0.6 * t], turn: 0.05, lean: 0.03, step: Math.sin(t * 4) })} />}
      {op && <group position={[0, 0, -2.4]}><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.16, 0.3, 1, 18]} />{flat("#8A9A9A", 0.3)}</mesh><mesh position={[0, 1.02, 0]}><boxGeometry args={[2.3, 0.1, 0.8]} />{flat("#A8B8B8", 0.4)}</mesh><mesh position={[0, 1.18, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.7, 1, 1.15]}><capsuleGeometry args={[0.27, 1.5, 8, 20]} />{flat(cold ? "#4E8078" : "#7A8A64")}</mesh>
        <Crowd kind="band" shade n={6} a={dark(cold ? "#4E8078" : "#7A8A64")} b={dark(cold ? "#3E6660" : "#5E6A4C")} pose={(i) => { const d = i < 3 ? 1 : -1, x = (i % 3 - 1) * 0.85; return { at: [x, 0, d * 0.98], turn: d > 0 ? Math.PI : 0, lean: 0.18 + 0.03 * Math.sin(t * 2.2 + i) }; }} />
        <mesh position={[0, 3.3, 0]}><cylinderGeometry args={[0.62, 0.74, 0.16, 34]} />{flat("#C8D4D4", 0.3)}</mesh>{[0, 1, 2, 3, 4, 5].map((k) => <mesh key={k} position={[Math.cos(k * 1.05) * 0.42, 3.21, Math.sin(k * 1.05) * 0.42]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.13, 18]} /><meshBasicMaterial color="#FFF6DC" /></mesh>)}<Glow at={[0, 3, 0.3]} size={4} color="#FFF0CC" opacity={0.55} /><spotLight position={[0, 3.2, 0]} angle={0.7} penumbra={0.7} intensity={90} distance={8} decay={1.5} color="#FFF4DC" /></group>}
    </>
  );
};
