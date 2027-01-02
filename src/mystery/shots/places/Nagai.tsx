import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { flicker, Glow, Mist, type P3, type SetProps } from "./parts";
import { Log, Shade, Sky, Wood } from "./Mingun";
import { Person } from "./Village";
import { Crowd, flat, GREENS, Road } from "./Yangon";

// The things in Kenji Nagai's story: a small camcorder, its MiniDV tape, a monitor, papers. The real
// camera, its pictures and the press photographs belong to others, so these are reconstructions.
// The monitor never shows a copy of the real recording: only outlines, and the black that is there.

const plastic = (color: string, rough = 0.38, metal = 0.35) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} />;
const useRound = (w: number, h: number, d: number, r: number) => useMemo(() => new RoundedBoxGeometry(w, h, d, 6, r), []);

/** A palm-sized tape camcorder of the 2000s, 2.2 units long, lens towards +z, standing on y = 0. `open`: the side screen; `rec`: the red lamp. */
export const Camcorder = ({ open = 1, rec = 0, screen = 0.25, stone = false }: { open?: number; rec?: number; screen?: number; stone?: boolean }) => {
  const [body, back, lcd, batt] = [useRound(0.86, 1.06, 1.7, 0.16), useRound(0.8, 0.9, 0.5, 0.1), useRound(0.09, 0.74, 1.02, 0.04), useRound(0.62, 0.62, 0.34, 0.06)];
  const m = (c: string, r?: number, k?: number) => stone ? <meshStandardMaterial color="#C4C4BE" roughness={0.95} /> : plastic(c, r, k);
  return (
    <group position={[0, 0.58, 0]}>
      <mesh geometry={body}>{m("#8A8F94")}</mesh>
      <mesh geometry={back} position={[0, 0.02, -0.72]}>{m("#26282B", 0.5)}</mesh>
      <mesh geometry={batt} position={[0.02, -0.08, -1.05]}>{m("#131416", 0.6)}</mesh>
      {/* the lens, its hood and the glass */}
      <mesh position={[0.02, 0.12, 0.93]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.36, 0.39, 0.3, 40]} />{m("#1C1D20", 0.45)}</mesh>
      <mesh position={[0.02, 0.12, 1.09]}><torusGeometry args={[0.31, 0.045, 14, 44]} />{m("#3A3C40", 0.3)}</mesh>
      {!stone ? <>
        <mesh position={[0.02, 0.12, 1.0]} scale={[1, 1, 0.45]}><sphereGeometry args={[0.28, 34, 22]} /><meshStandardMaterial color="#0A1016" roughness={0.04} metalness={0.9} /></mesh>
        <mesh position={[-0.07, 0.22, 1.125]} scale={[1, 0.6, 0.2]}><sphereGeometry args={[0.07, 16, 12]} /><meshBasicMaterial color="#A8C8D8" transparent opacity={0.55} /></mesh>
      </> : <mesh position={[0.02, 0.12, 1.02]} scale={[1, 1, 0.4]}><sphereGeometry args={[0.28, 30, 20]} />{m("")}</mesh>}
      {/* viewfinder, zoom, microphone */}
      <mesh position={[0.06, 0.46, -0.98]} rotation={[Math.PI / 2 - 0.2, 0, 0]}><cylinderGeometry args={[0.16, 0.2, 0.56, 26]} />{m("#17181A", 0.6)}</mesh>
      <mesh position={[0.14, 0.55, -0.3]}><boxGeometry args={[0.26, 0.05, 0.18]} />{m("#C2C6CA", 0.3)}</mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 0.545, 0.34 + i * 0.07]}><boxGeometry args={[0.36, 0.03, 0.03]} />{m("#1B1C1E")}</mesh>)}
      {/* hand strap */}
      <mesh position={[0.38, 0.02, -0.04]} scale={[0.5, 1, 1]}><cylinderGeometry args={[0.62, 0.62, 0.42, 30, 1, true, 0.25, 2.64]} />{stone ? m("") : <meshStandardMaterial color="#121213" roughness={0.9} side={THREE.DoubleSide} />}</mesh>
      {/* tape door and trim */}
      {!stone && <><mesh position={[0.434, 0.05, 0.1]}><boxGeometry args={[0.008, 0.7, 0.012]} />{plastic("#2A2C2E")}</mesh><mesh position={[0, 0.3, 0.853]}><boxGeometry args={[0.5, 0.02, 0.01]} />{plastic("#D5D8DA")}</mesh>
        <mesh position={[0.3, 0.42, 0.86]}><sphereGeometry args={[0.03, 12, 10]} /><meshBasicMaterial color={new THREE.Color("#3A0D08").lerp(new THREE.Color("#FF2A12"), rec)} /></mesh>{rec > 0.05 && <Glow at={[0.3, 0.42, 0.93]} size={0.9 * rec} color="#FF3A1C" opacity={0.8} />}</>}
      {!stone && open > 0.3 && <group position={[-0.432, 0, 0]}><mesh><boxGeometry args={[0.012, 0.66, 0.98]} />{plastic("#1E2022", 0.5)}</mesh>{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-0.012, 0.2, -0.32 + i * 0.16]}><boxGeometry args={[0.02, 0.07, 0.1]} />{plastic("#B9BEC2", 0.4)}</mesh>)}<mesh position={[-0.01, -0.1, 0]}><boxGeometry args={[0.012, 0.03, 0.8]} />{plastic("#5A5E62")}</mesh></group>}
      {/* the side screen, hinged at the front */}
      <group position={[-0.46, 0.06, 0.52]} rotation={[0, -1.72 * open, 0]}>
        <mesh geometry={lcd} position={[0, 0, -0.51]}>{m("#9EA3A8")}</mesh>
        {!stone && <mesh position={[0.05, 0, -0.51]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.84, 0.58]} /><meshStandardMaterial color="#04070A" emissive="#8FC4D8" emissiveIntensity={screen} roughness={0.1} metalness={0.4} /></mesh>}
      </group>
    </group>
  );
};

const usePage = (seed: number, paper = "#D9CDB0", lines = 20, sign = false) => useMemo(() => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 724;
  const g = c.getContext("2d")!;
  g.fillStyle = paper; g.fillRect(0, 0, 512, 724);
  g.strokeStyle = "rgba(60,80,110,0.28)"; for (let l = 0; l < lines; l++) { g.beginPath(); g.moveTo(30, 90 + l * 30); g.lineTo(482, 90 + l * 30); g.stroke(); }
  g.strokeStyle = sign ? "rgba(20,24,60,0.8)" : "rgba(30,26,34,0.72)"; g.lineWidth = 2.4; // strokes, not words
  for (let l = 0; l < lines; l++) for (let x = 46; x < (l % 5 === 4 ? 260 : 470) - 20;) { const w = sign ? 90 : 16 + 30 * rnd(seed + l * 17 + x); g.beginPath(); g.moveTo(x, 84 + l * 30); for (let q = 0; q < 6; q++) g.lineTo(x + (q + 1) * w / 7, 84 + l * 30 - 16 * rnd(seed + q + l * 7 + x)); g.stroke(); x += w + (sign ? 60 : 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}, []);

const Table = ({ cold, color, from = -2 }: { cold: boolean; color?: string; from?: number }) => (
  <>
    <mesh position={[0, 2.5, -7]}><planeGeometry args={[40, 18]} />{flat(cold ? "#132024" : "#24140D")}</mesh>
    {[-2, -1, 0, 1, 2, 3, 4].filter((i) => i >= from).map((i) => <mesh key={i} position={[0, -0.15, i * 1.28]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[1.26, 0.3, 16]} /><Wood color={color ?? (cold ? "#3E4A48" : ["#6B4329", "#5E3A24", "#704A2E"][(i + 3) % 3])} /></mesh>)}
  </>
);

/** state: road (it lies on the asphalt; falls there at `eventAt`), held (a hand keeps it up; soldiers beyond), taken (boots stand over it and it is lifted away at `eventAt`),
 *  table, handover (on a table between two people), hidden (a drawer closes on it at `eventAt`), stone (the stone camera at a grave above the sea; the real one is set down at `eventAt`). */
export const CameraPlace = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "table";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? -9;
  const light = cold ? "#A6D0D8" : "#FFD6A0";
  const s = t - T;
  if (state === "road" || state === "taken" || state === "held") {
    const g = 9, h = 3.2, hit = Math.sqrt((2 * h) / g);
    const drop = state !== "road" || T < 0 ? 0 : s < 0 ? h + 2 : s < hit ? h - 0.5 * g * s * s : 0.34 * Math.abs(Math.sin((s - hit) * 9)) * Math.exp(-4.5 * (s - hit));
    const lift = state === "taken" && s > 0 ? 6 * INOUT(Math.min(1, s / 1.5)) : 0;
    const spin = state === "road" && T >= 0 ? Math.max(0, hit - s) * 2.1 : 0;
    return (
      <>
        <group scale={3} position={[0, 0, -4]}><Road cold={cold} far={240} /></group>
        <pointLight position={[-3, 3.6, 3.4]} color={light} intensity={34} distance={16} decay={1.5} />
        <pointLight position={[4.5, 2.6, -5]} color={cold ? "#8FD0E0" : "#FF9A4A"} intensity={60} distance={18} decay={1.5} />
        {state !== "held" && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><planeGeometry args={[26, 26]} /><meshStandardMaterial map={useGrit()} alphaMap={useFade()} transparent bumpMap={useGrit()} bumpScale={2.2} color={cold ? "#56666A" : "#77655A"} roughness={0.55} /></mesh>}
        {state !== "held" && <mesh rotation={[-Math.PI / 2, 0, 0.16]} position={[2.9, 0.012, -2.6]}><planeGeometry args={[0.7, 9]} />{flat("#7C786C")}</mesh>}
        {state !== "held" ? (
          <>
            <group position={[0, drop + lift + 0.02, 0]} rotation={[spin, -1.25 + spin * 0.6, -1.42 + lift * 0.15]}><group position={[-0.52, -0.55, 0]}><Camcorder open={0.62} rec={state === "road" ? 0.5 + 0.5 * Math.sign(Math.sin(t * 5)) : 0} screen={0.5} /></group></group>
            <Shade at={[0, 0.02, 0]} size={4 - 1.5 * Math.min(1, (drop + lift) / 4)} k={0.9 * Math.max(0.1, 1 - (drop + lift) / 5)} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[(rnd(i) - 0.5) * 7, 0.03, (rnd(i + 9) - 0.3) * 4]} rotation={[rnd(i) * 3, rnd(i + 3) * 3, 0]}><dodecahedronGeometry args={[0.04 + 0.07 * rnd(i + 5), 0]} />{flat("#5A524A")}</mesh>)}
          </>
        ) : (
          <>
            {/* an arm from below, the hand through the strap */}
            <group position={[0.1, 1.5 + 0.02 * Math.sin(t * 2.2), 0]} rotation={[0.12, -0.55, 0.12 + 0.03 * Math.sin(t * 1.7)]}>
              <Camcorder open={0.8} rec={1} screen={0.4} />
              <mesh position={[0.66, 0.6, -0.02]} scale={[0.2, 0.42, 0.46]}><sphereGeometry args={[1, 28, 20]} />{flat("#4A2F20", 0.8)}</mesh>
              {[0, 1, 2, 3].map((i) => <group key={i} position={[0.52, 1.1 - 0.02 * i, 0.3 - i * 0.19]} rotation={[0, 0.12 * (i - 1), 1.25]}><mesh><capsuleGeometry args={[0.078, 0.42, 6, 14]} />{flat("#52352A", 0.8)}</mesh></group>)}
              <mesh position={[0.74, -1.5, -0.3]} rotation={[0.1, 0, 0.05]}><cylinderGeometry args={[0.19, 0.4, 4, 30]} />{flat("#4A2F20", 0.85)}</mesh>
            </group>
            <group scale={2.3} position={[2.6, 0, -10]}><Crowd kind="aim" n={5} a={GREENS} pose={(i) => ({ at: [i * 1.1 - 2.4, 0, -i * 0.8], turn: 0.2 - 0.15 * i, step: 0.5 })} /></group>
          </>
        )}
        {state === "taken" && <group position={[-0.6, 0, -2.1]} scale={2.7}>{[-0.24, 0.2].map((x, i) => <group key={i} position={[x, 0, i * 0.18]} rotation={[0, 0.25 - 0.4 * i, 0]}><mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.13, 0.105, 1, 22]} />{flat("#2F3826")}</mesh><mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.1, 0.11, 0.4, 20]} />{flat("#151412", 0.5)}</mesh><mesh position={[0, 0.07, 0.12]} scale={[1, 0.7, 2]}><sphereGeometry args={[0.105, 20, 14]} />{flat("#151412", 0.45)}</mesh><mesh position={[0, 0.02, 0.07]}><boxGeometry args={[0.2, 0.04, 0.44]} />{flat("#0C0B0A")}</mesh></group>)}</group>}
      </>
    );
  }
  if (state === "stone") {
    const down = 1;
    return (
      <>
        <color attach="background" args={[cold ? "#0A161B" : "#2A1810"]} />
        <fog attach="fog" args={[cold ? "#2C4C54" : "#8A5532", 10, 90]} />
        <hemisphereLight args={[cold ? "#A9D2DA" : "#E6DCD6", "#1A1614", 0.9]} />
        <directionalLight position={[-9, 6, -12]} color={cold ? "#C8E4E8" : "#FFDCB0"} intensity={2.6} />
        <directionalLight position={[5, 7, 9]} color={light} intensity={0.7} />
        <Sky cold={cold} />
        <Glow at={[-16, 7, -74]} size={60} color={cold ? "#BFE4E8" : "#FFB45A"} opacity={0.5} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5, -60]}><planeGeometry args={[240, 90]} /><meshStandardMaterial color={cold ? "#1E4048" : "#8A5A3A"} metalness={0.6} roughness={0.25} /></mesh>
        {[[-22, 5, 12], [-6, 3, 8], [9, 6, 14], [26, 4, 12], [38, 7, 16]].map(([x, h, w], i) => <mesh key={i} position={[x, -5, -54 - 3 * (i % 2)]} scale={[w, h, 5]}><sphereGeometry args={[1, 26, 14]} />{flat(cold ? "#14282C" : "#4A2C1E")}</mesh>)}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}><planeGeometry args={[40, 16]} />{flat(cold ? "#2C3834" : "#34402A")}</mesh>
        {/* the grave: base, pillar, flowers, and a camera cut from stone */}
        <mesh position={[-1.5, 0.25, -2.6]}><boxGeometry args={[3.6, 0.5, 3]} />{flat("#B9B8B2")}</mesh>
        <mesh position={[-1.5, 0.8, -2.8]}><boxGeometry args={[2.3, 0.6, 2]} />{flat("#A3A29C")}</mesh>
        <mesh position={[-1.5, 2.3, -2.9]}><boxGeometry args={[1.1, 2.4, 1]} /><meshStandardMaterial color="#6E7070" roughness={0.3} metalness={0.15} /></mesh>
        {[-2.9, -0.1].map((x, i) => <group key={i} position={[x, 0.5, -1.5]}><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.12, 0.15, 0.6, 16]} />{flat("#66645E")}</mesh>{[0, 1, 2, 3, 4, 5, 6].map((j) => <Log key={`s${j}`} a={[0, 0.5, 0]} b={[0.42 * (rnd(j + i * 20) - 0.5), 1.15, 0.3 * (rnd(j + 60) - 0.5)]} r={0.014} color="#4A5A34" />)}{Array.from({ length: 22 }, (_, j) => <mesh key={j} position={[0.55 * (rnd(j + i * 20) - 0.5), 0.8 + 0.5 * rnd(j + 40), 0.4 * (rnd(j + 60) - 0.5)]}><sphereGeometry args={[0.07, 10, 8]} />{flat(["#E8DCC0", "#D9B24A", "#B5482E", "#4A5A34"][j % 4])}</mesh>)}</group>)}
        <mesh position={[1.5, 0.45, -1.2]}><boxGeometry args={[2, 0.9, 1.7]} />{flat("#9A9993")}</mesh>
        <group position={[1.5, 0.9, -1.2]} rotation={[0, 0.62, 0]} scale={0.8}><Camcorder stone open={0} /></group>
        {T > -9 && <group position={[-0.2, 0.02 + 1.3 * (1 - down), 1.0]} rotation={[0, 0.9, 0]} scale={0.62}><Camcorder open={0} /><Shade at={[0, 0.02, 0]} size={3} k={0.8 * down} /></group>}
        <Mist t={t} color={light} n={6} y={0.5} spread={10} z0={-6} z1={-20} size={10} opacity={0.08} />
      </>
    );
  }
  const shut = state === "hidden" ? INOUT(Math.min(1, Math.max(0, s / 1.8))) : 0;
  return (
    <>
      <color attach="background" args={["#090605"]} />
      <fog attach="fog" args={[cold ? "#0C1A1F" : "#1E100A", 7, 22]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", 0.55]} />
      <Table cold={cold} from={state === "handover" ? 0 : -2} />
      <pointLight position={[-2.4, 4.4, 2.6]} color={light} intensity={(state === "hidden" ? 46 * (1 - 0.3 * shut) : 52) * flicker(t)} distance={15} decay={1.5} />
      <pointLight position={[3.6, 1.6, -2.4]} color={cold ? "#5FA0B0" : "#FF8A3A"} intensity={16 * (1 - shut)} distance={10} decay={1.6} />
      {state === "hidden" ? (
        <group position={[0, 0, -3.1 * shut]}>
          <mesh position={[0, 0.03, 0]}><boxGeometry args={[4.4, 0.06, 3]} /><Wood color="#4A3222" /></mesh>
          <mesh position={[0, 0.5, 1.5]}><boxGeometry args={[4.6, 1.1, 0.16]} />{flat(cold ? "#3E4642" : "#5E4028", 0.6)}</mesh><mesh position={[0, 0.5, 1.62]}><sphereGeometry args={[0.13, 18, 14]} />{plastic("#C8953A", 0.3, 0.8)}</mesh>
          {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 0.45, 0]}><boxGeometry args={[0.14, 0.95, 3]} />{flat(cold ? "#333A38" : "#4A3222", 0.7)}</mesh>)}
          <mesh position={[0, 0.12, 0.05]} scale={[1.7, 0.14, 1.1]}><sphereGeometry args={[1, 30, 16]} />{flat("#6E5A44")}</mesh>
          <group position={[0, 0.2, 0]} rotation={[0, 1.15, 0]} scale={0.78}><Camcorder open={0} /></group>
        </group>
      ) : (
        <group rotation={[0, 0.62, 0]}><Camcorder open={state === "handover" ? 0 : 0.85} screen={0.2} rec={0} /><Shade at={[0, 0.01, 0]} size={4.4} k={0.85} /></group>
      )}
      {state === "hidden" && <><mesh position={[0, 2.6, -2.2]}><boxGeometry args={[12, 2.9, 1.4]} />{flat(cold ? "#262E2C" : "#3A2618", 0.7)}</mesh><mesh position={[0, 0.5, -3.1]}><planeGeometry args={[5, 1.4]} /><meshBasicMaterial color="#030202" /></mesh>{[-3.6, 3.6].map((x) => <mesh key={x} position={[x, 0.6, -2.2]}><boxGeometry args={[2.6, 1.4, 1.4]} />{flat(cold ? "#262E2C" : "#3A2618", 0.7)}</mesh>)}</>}
      {state === "handover" && (
        <>
          <Person at={[-3.1, -2.9, -1.6]} turn={1.2} s={3} up={[0.9, 1.0]} bend={[0.5, 0.5]} bun="none" dress={{ skirt: "#0B0908", top: "#120E0C", skin: "#140C08" }} />
          <Person at={[3.1, -2.9, -1.6]} turn={-1.2} s={2.8} up={[1.0, 0.9]} bend={[0.5, 0.5]} bun="back" dress={{ skirt: "#0B0908", top: "#15100D", skin: "#140C08" }} />
          <Glow at={[0, 2.6, -6]} size={17} color={light} opacity={0.5} />
          {[[1.1, -2.1, 3.1], [2.3, 1.7, 3.4], [3.2, -0.6, 2.7]].map(([a, x, y], i) => { const k = t > a ? Math.exp(-9 * (t - a)) : 0; return k > 0.02 && <group key={i}><Glow at={[x, y, -5]} size={5} color="#F4F8FF" opacity={k} /><pointLight position={[x, y, -3]} color="#EAF2FF" intensity={60 * k} distance={12} /></group>; })}
        </>
      )}
    </>
  );
};
const useFade = () => useMemo(() => { // solid in the middle, gone at the edge
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, q = g.createRadialGradient(128, 128, 30, 128, 128, 126);
  q.addColorStop(0, "#fff"); q.addColorStop(1, "#000"); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}, []);
const gritHolder: { t?: THREE.DataTexture } = {};
const useGrit = () => useMemo(() => {
  if (gritHolder.t) return gritHolder.t;
  const N = 512, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = rnd(Math.floor(x / 3) + Math.floor(y / 3) * 171), b = rnd(x + y * N), v = 70 + 120 * a * a + 50 * b; d.set([v, v, v, 255], (y * N + x) * 4); }
  const m = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(5, 5); m.magFilter = THREE.LinearFilter; m.minFilter = THREE.LinearMipmapLinearFilter; m.generateMipmaps = true; m.anisotropy = 8; m.needsUpdate = true;
  return (gritHolder.t = m);
}, []);

// ---------------------------------------------------------------- the tape

const Reel = ({ at, r, turn }: { at: P3; r: number; turn: number }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh><cylinderGeometry args={[r, r, 0.16, 54]} /><meshStandardMaterial color="#2A1A12" roughness={0.28} metalness={0.35} /></mesh>
    {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[0, 0.083, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r * (0.45 + 0.11 * i), 0.004, 6, 60]} /><meshStandardMaterial color="#6A4A34" roughness={0.3} /></mesh>)}
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.3, 0.3, 0.19, 30]} />{flat("#D9D4C8", 0.5)}</mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[0.21 * Math.cos(i * 1.047), 0.12, 0.21 * Math.sin(i * 1.047)]}><boxGeometry args={[0.06, 0.03, 0.06]} />{flat("#3A3834")}</mesh>)}
  </group>
);
/** state: reels (the cassette, turning), ribbon (the tape laid out as a line of time: the black part shows from `eventAt`), erase (a recording head runs over the line from `eventAt` and leaves it dark). */
export const Tape = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "reels";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const light = cold ? "#A6D0D8" : "#FFD6A0";
  const [r0, r1] = shot.rise ?? [0, 1];
  const k = mix(r0, r1, ramp(t, T, state === "erase" ? dur - T - 0.5 : 0.9, INOUT)); // with `rise` [1, 0.6] the lost part tries to come back
  const L = 15, x0 = 0.9, w = 2.6; // the black part of the line
  const shell = useRound(4.6, 0.5, 3.3, 0.12);
  return (
    <>
      <color attach="background" args={["#090605"]} />
      <fog attach="fog" args={[cold ? "#0C1A1F" : "#1E100A", 7, 20]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", 0.6]} />
      <Table cold={cold} />
      <pointLight position={[-3, 4.2, 3]} color={light} intensity={50 * flicker(t)} distance={15} decay={1.5} />
      <pointLight position={[4, 2, -3]} color={cold ? "#5FA0B0" : "#FF8A3A"} intensity={22} distance={12} decay={1.6} />
      {state === "reels" ? (
        <group position={[0, 0.27, 0]} rotation={[0, 0.3, 0]}>
          <mesh geometry={shell}>{plastic("#1B1D20", 0.35)}</mesh>
          <mesh position={[0, 0.2, -0.1]}><boxGeometry args={[3.7, 0.16, 1.9]} />{flat("#070606")}</mesh>
          <Reel at={[-0.92, 0.28, -0.1]} r={0.86 - 0.02 * t} turn={-t * 1.6} /><Reel at={[0.95, 0.28, -0.1]} r={0.5 + 0.02 * t} turn={-t * 2.3} />
          <mesh position={[0, 0.4, -0.1]}><boxGeometry args={[3.72, 0.03, 1.94]} /><meshStandardMaterial color="#BFD4DC" transparent opacity={0.13} roughness={0.05} metalness={0.5} depthWrite={false} /></mesh>
          <mesh position={[0, 0.262, 1.28]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.7, 0.5]} />{flat("#D9CDB0")}</mesh>
          {[0, 1].map((i) => <mesh key={i} position={[0, 0.266, 1.2 + i * 0.17]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.4, 0.008]} />{flat("#8A7A62")}</mesh>)}
          <Shade at={[0, -0.26, 0]} size={8} k={0.8} />
        </group>
      ) : (
        <group position={[0, 0.02, 0]} rotation={[0, 0.06, 0]}>
          <mesh position={[0, 0.02, 0]}><boxGeometry args={[L, 0.02, 0.9]} /><meshStandardMaterial color="#3A2416" roughness={0.6} metalness={0.15} /></mesh>
          {/* what was recorded: one light for every moment, in gold; the missing ones go out */}
          {Array.from({ length: 76 }, (_, i) => {
            const x = -L / 2 + 0.2 + i * 0.196, inside = Math.abs(x - x0) < w / 2;
            const pass = state === "erase" ? ramp(k, (x - x0 + w / 2) / w * 0.96, 0.05) : ramp(k, 0.5 * Math.abs(x - x0) / w, 0.4);
            const on = inside ? 1 - pass : 1;
            const h = 0.18 + 0.5 * rnd(i) * (0.6 + 0.4 * Math.sin(i * 0.7));
            return <mesh key={i} position={[x, 0.04, 0]}><boxGeometry args={[0.13, 0.02, h]} /><meshBasicMaterial color={new THREE.Color("#0A0504").lerp(new THREE.Color(cold ? "#8FC4CC" : "#E5A62E"), on * (0.55 + 0.45 * rnd(i + 30)))} /></mesh>;
          })}
          <mesh position={[x0, 0.046, 0]}><boxGeometry args={[w, 0.012, 0.92]} /><meshStandardMaterial color="#020202" roughness={0.3} transparent opacity={state === "erase" ? 0 : 0.9 * k} /></mesh>
          {[-1, 1].map((d) => <mesh key={d} position={[x0 + d * w / 2, 0.06, 0]}><boxGeometry args={[0.035, 0.03, 1.3]} /><meshBasicMaterial color="#D63A1C" transparent opacity={state === "erase" ? 1 : k} /></mesh>)}
          {state === "erase" && t > T - 0.6 && <group position={[x0 - w / 2 + w * k, 0.12 + 1.2 * (1 - ramp(t, T - 0.6, 0.6)), 0]}><mesh position={[0, 0.5, 0]}><boxGeometry args={[0.34, 0.9, 1.15]} />{plastic("#A8ACB0", 0.25, 0.85)}</mesh><mesh position={[0, 0.02, 0]}><boxGeometry args={[0.12, 0.1, 0.98]} />{plastic("#C8953A", 0.25, 0.9)}</mesh><Glow at={[0, 0.02, 0.6]} size={1.5} color="#FF4A22" opacity={0.75} /></group>}
          <group position={[-L / 2 - 0.3, 0.1, 0]}><Reel at={[0, 0.1, -0.6]} r={1} turn={-t} /></group><Shade at={[0, -0.01, 0]} size={9} k={0.5} />
        </group>
      )}
    </>
  );
};

// ---------------------------------------------------------------- the monitor

type G = CanvasRenderingContext2D;
const man = (g: G, x: number, y: number, h: number, o: { arm?: boolean; gun?: boolean; lean?: number; monk?: boolean } = {}) => {
  g.save(); g.translate(x, y); g.rotate(o.lean ?? 0); g.scale(h / 100, h / 100);
  g.beginPath(); g.ellipse(0, -91, 7.5, 9, 0, 0, 7); g.fill();
  if (o.gun) { g.beginPath(); g.ellipse(0, -95, 11, 7, 0, Math.PI, 0); g.fill(); g.save(); g.translate(0, -62); g.rotate(-0.5); g.fillRect(-26, -2, 54, 4); g.restore(); }
  g.beginPath(); g.moveTo(-15, -74); g.quadraticCurveTo(0, -84, 15, -74); g.lineTo(o.monk ? 17 : 12, -42); g.lineTo(13, 0); g.lineTo(-13, 0); g.lineTo(o.monk ? -17 : -12, -42); g.fill();
  if (o.arm) { g.lineWidth = 6; g.beginPath(); g.moveTo(13, -72); g.lineTo(24, -92); g.lineTo(21, -112); g.stroke(); }
  g.restore();
};
/** Draws one moment of a stylised recording: outlines only. */
const picture = (g: G, show: string, t: number, k: number) => {
  const [W, H] = [960, 720];
  g.save(); g.fillStyle = "#020303"; g.fillRect(0, 0, W, H);
  if (show !== "black") {
    const fall = show === "fall" ? k : 0;
    g.translate(W / 2 + 7 * Math.sin(t * 3.1) + 4 * Math.sin(t * 7.3), H / 2 + 6 * Math.sin(t * 2.3)); g.rotate(0.012 * Math.sin(t * 1.9) + 1.5 * fall); g.scale(1.1 + 0.5 * fall, 1.1 + 0.5 * fall); g.translate(-W / 2, -H / 2 - 160 * fall);
    const sky = g.createLinearGradient(0, 0, 0, 480); sky.addColorStop(0, "#54666A"); sky.addColorStop(1, "#C6CBB8"); g.fillStyle = sky; g.fillRect(-200, -200, W + 400, 700);
    g.fillStyle = "#56615E"; g.fillRect(-200, 470, W + 400, 600);
    for (let i = 6; i >= 0; i--) for (const d of [-1, 1]) { const a = 1 - i / 8, x = W / 2 + d * (90 + 420 * a * a), h = 110 + 480 * a * a; g.fillStyle = `rgb(${60 + i * 12},${72 + i * 12},${74 + i * 11})`; const b = 1 - (i + 1) / 8, x2 = W / 2 + d * (90 + 420 * b * b), h2 = 110 + 480 * b * b, at = (u: number, v: number): [number, number] => [mix(x, x2, u), 486 - v * mix(h, h2, u)]; const quad = (u0: number, v0: number, u1: number, v1: number) => { g.beginPath(); g.moveTo(...at(u0, v0)); g.lineTo(...at(u1, v0)); g.lineTo(...at(u1, v1)); g.lineTo(...at(u0, v1)); g.fill(); }; quad(0, -0.04, 1.02, 1 - 0.12 * rnd(i + d * 9)); g.fillStyle = "rgba(20,26,28,0.5)"; for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) quad(0.08 + c * 0.23, 0.1 + r * 0.16, 0.2 + c * 0.23, 0.2 + r * 0.16); }
    g.fillStyle = "#A08E4A"; g.beginPath(); g.moveTo(W / 2 - 62, 480); g.lineTo(W / 2 - 48, 420); g.quadraticCurveTo(W / 2 - 36, 360, W / 2 - 14, 330); g.lineTo(W / 2, 228); g.lineTo(W / 2 + 14, 330); g.quadraticCurveTo(W / 2 + 36, 360, W / 2 + 48, 420); g.lineTo(W / 2 + 62, 480); g.fill();
    g.strokeStyle = g.fillStyle = "#15191A";
    if (show === "march") for (let r = 0; r < 7; r++) for (let i = 0; i < 15 - r; i++) { g.fillStyle = g.strokeStyle = (i + r) % 3 ? `rgb(${20 + 14 * (6 - r)},${22 + 12 * (6 - r)},${24 + 10 * (6 - r)})` : `rgb(${88 - r * 6},${40 - r * 2},26)`; man(g, 30 + i * (66 + r * 5) + 20 * rnd(i + r * 9), 498 + r * 36 + 5 * Math.sin(t * 6 + i * 2 + r), 90 + r * 32, { arm: rnd(i * 5 + r) > 0.6, monk: !((i + r) % 3) }); }
    if (show === "police" || show === "army") { if (show === "army") for (const [x, s] of [[190, 1], [520, 1.2], [800, 0.95]]) { g.fillStyle = "#2A3226"; g.fillRect(x - 75 * s, 560 - 190 * s, 150 * s, 150 * s); g.fillStyle = "#171C15"; g.fillRect(x - 84 * s, 560 - 70 * s, 168 * s, 80 * s); for (const d of [-1, 1]) { const q = g.createRadialGradient(x + d * 52 * s, 560 - 42 * s, 0, x + d * 52 * s, 560 - 42 * s, 50); q.addColorStop(0, "rgba(255,246,214,1)"); q.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = q; g.fillRect(x - 160, 420, 320, 200); } } g.fillStyle = g.strokeStyle = "#1B211B"; for (let i = 0; i < 12; i++) { man(g, 50 + i * 80, 640 + 3 * Math.sin(t * 4 + i), 235, { gun: show === "army" }); if (show === "police") { g.fillStyle = "rgba(150,170,172,0.55)"; g.fillRect(22 + i * 80, 470, 58, 120); g.fillStyle = "#1B211B"; } } }
    if (show === "self" || show === "fall") { for (let i = 0; i < 9; i++) man(g, 30 + i * 112, 560, 150, { gun: true }); g.fillStyle = g.strokeStyle = "#0E1112"; g.beginPath(); g.ellipse(440, 372, 74, 98, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(440, 338, 82, 74, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(366, 378, 12, 22, 0, 0, 7); g.ellipse(514, 378, 12, 22, 0, 0, 7); g.fill(); g.fillRect(410, 440, 60, 70); g.beginPath(); g.moveTo(210, 760); g.quadraticCurveTo(220, 540, 370, 508); g.lineTo(510, 508); g.quadraticCurveTo(650, 540, 670, 760); g.fill(); g.lineWidth = 62; g.lineCap = "round"; g.beginPath(); g.moveTo(630, 590); g.lineTo(860, 760); g.stroke(); }
    if (show === "range") { g.fillStyle = g.strokeStyle = "#14181A"; man(g, 600, 700, 400, { lean: 0.05 }); g.fillRect(655, 400, 60, 42); g.lineWidth = 28; g.lineCap = "round"; g.beginPath(); g.moveTo(640, 410); g.lineTo(672, 432); g.stroke(); man(g, 330, 700, 410); g.beginPath(); g.ellipse(330, 312, 46, 30, 0, Math.PI, 0); g.fill(); g.lineWidth = 9; g.beginPath(); g.moveTo(330, 408); g.lineTo(510, 398); g.stroke(); g.lineWidth = 26; g.beginPath(); g.moveTo(345, 420); g.lineTo(420, 410); g.stroke(); g.strokeStyle = "#FF4A22"; g.lineWidth = 6; g.globalAlpha = k; g.beginPath(); g.arc(440, 400, 130, 0, 6.283 * k); g.stroke(); g.globalAlpha = 1; }
    if (show === "taken") { man(g, 360, 690, 430, { gun: true }); g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(405, 400); g.lineTo(450, 480); g.lineTo(500, 462); g.stroke(); g.fillStyle = "#0C0E0E"; g.fillRect(470, 425, 78, 56); g.fillRect(540, 436, 26, 34); g.strokeStyle = "#FF4A22"; g.lineWidth = 6; g.globalAlpha = k; g.beginPath(); g.arc(508, 455, 84, 0, 6.283 * k); g.stroke(); g.globalAlpha = 1; }
  }
  g.restore();
  // tape wear
  for (let i = 0; i < 5; i++) { const y = (rnd(Math.floor(t * 15) + i * 7) * 720) | 0; g.fillStyle = `rgba(220,235,235,${show === "black" ? 0.05 : 0.13})`; g.fillRect(0, y, 960, 2 + 5 * rnd(i + Math.floor(t * 9))); }
  for (let y = 0; y < 720; y += 4) { g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(0, y, 960, 1.6); }
  g.fillStyle = "#F2F2EA"; g.font = "700 44px Spectral"; 
  if (show === "black") { g.textAlign = "center"; g.font = "700 150px Spectral"; g.fillStyle = "#D63A1C"; g.fillText(`00:${String(Math.min(19, Math.round(19 * k))).padStart(2, "0")}`, 480, 410); }
  else if (show !== "taken" && show !== "range") { g.textAlign = "left"; g.fillText("27. 9. 2007", 44, 676); }
};
/** A tube monitor in a dark room. `show`: march, police, army, self (he turns the camera on himself), fall, range (a soldier behind a man), taken, black (a counter runs to 19 seconds: `rise` [a, b]). */
export const Monitor = ({ shot, t, dur }: SetProps) => {
  const cold = shot.tone === "cold";
  const show = shot.show ?? "march";
  const [r0, r1] = shot.rise ?? [0, 1];
  const k = mix(r0, r1, ramp(t, shot.eventAt ?? 0.2, Math.max(0.6, dur - (shot.eventAt ?? 0.2) - 0.5), (x) => x));
  const { c, map } = useMemo(() => { const e = document.createElement("canvas"); e.width = 960; e.height = 720; const m = new THREE.CanvasTexture(e); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return { c: e, map: m }; }, []);
  picture(c.getContext("2d")!, show, t, k);
  map.needsUpdate = true;
  const glass = useMemo(() => { const g = new THREE.PlaneGeometry(4, 3, 30, 24); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.16 * (1 - (p.getX(i) / 2) ** 2) * (1 - (p.getY(i) / 1.5) ** 2)); g.computeVertexNormals(); return g; }, []);
  const shell = useRound(5.2, 4.2, 2.6, 0.22);
  const lit = show === "black" ? 0.15 : 1;
  return (
    <>
      <color attach="background" args={["#060404"]} />
      <fog attach="fog" args={[cold ? "#0A161B" : "#1A0E09", 9, 26]} />
      <hemisphereLight args={[cold ? "#6FA0AC" : "#C98E60", "#0E0705", 0.45]} />
      <Table cold={cold} />
      <pointLight position={[-5, 5, 2]} color={cold ? "#8FC4D0" : "#FFB070"} intensity={30} distance={16} decay={1.5} />
      <pointLight position={[0, 2, 3.2]} color="#B8D8D8" intensity={12 * lit * (0.92 + 0.08 * Math.sin(t * 19))} distance={9} decay={1.6} />
      <group position={[0, 2.3, -1.4]}>
        <mesh geometry={shell}>{plastic("#2C2A28", 0.6, 0.1)}</mesh>
        <mesh position={[-0.35, 0.12, 1.31]}><boxGeometry args={[4.3, 3.3, 0.06]} />{flat("#0A0909")}</mesh>
        <mesh geometry={glass} position={[-0.35, 0.12, 1.35]}><meshBasicMaterial map={map} toneMapped={false} fog={false} /></mesh>
        {[0.9, 0.35, -0.2].map((y, i) => <mesh key={y} position={[2.18, y, 1.34]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.15, 0.17, 0.14, 24]} />{plastic(i ? "#4A4844" : "#6A6862", 0.4)}</mesh>)}
        <mesh position={[2.18, -1.2, 1.32]}><sphereGeometry args={[0.05, 12, 10]} /><meshBasicMaterial color="#FF3A1C" /></mesh><Glow at={[2.18, -1.2, 1.42]} size={0.7} color="#FF3A1C" opacity={0.7} />
      </group>
      <group position={[3.55, 0, -0.3]} rotation={[0, -0.5, 0]} scale={0.6}><Camcorder open={0.9} screen={0.5 * lit} /></group>
      <Shade at={[0, 0.02, -1]} size={9} k={0.7} />
    </>
  );
};

// ---------------------------------------------------------------- papers

/** state: notebook (pages are torn out from `eventAt`), petition (sheets of signatures pile up, `rise` [a, b]), message (a phone lights up on a dark table at `eventAt`). */
export const Papers = ({ shot, t, dur }: SetProps) => {
  const state = shot.state ?? "notebook";
  const cold = shot.tone === "cold";
  const T = shot.eventAt ?? 99;
  const light = cold ? "#A6D0D8" : "#FFD6A0";
  const [a, b, c] = [usePage(3), usePage(50, "#E4DAC0", 18, true), usePage(90, "#DDD2B6", 18, true)];
  const [r0, r1] = shot.rise ?? [0.1, 1];
  const pile = mix(r0, r1, ramp(t, 0.2, dur - 0.6, (x) => x)) * 25;
  const on = state === "message" ? ramp(t, T, 0.25) : 0;
  const phone = useRound(1.1, 0.16, 2.2, 0.07);
  const tear = [0, 1, 2].map((i) => Math.max(0, t - T - i * 0.55));
  return (
    <>
      <color attach="background" args={["#090605"]} />
      <fog attach="fog" args={[cold ? "#0C1A1F" : "#1E100A", 6, 18]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", state === "message" ? 0.35 : 0.6]} />
      <Table cold={cold} />
      <pointLight position={[-2.6, 4, 2.4]} color={light} intensity={(state === "message" ? 14 : 44) * flicker(t)} distance={14} decay={1.5} />
      {state === "notebook" && (
        <group rotation={[0, 0.22, 0]}>
          <mesh position={[0, 0.05, 0]}><boxGeometry args={[4.1, 0.1, 2.9]} />{flat("#16181C", 0.5)}</mesh>
          {[-1, 1].map((d) => <group key={d} position={[d * 1, 0.13, 0]} rotation={[0, 0, d * 0.03]}><mesh><boxGeometry args={[1.94, 0.1, 2.74]} />{flat("#CFC4A8")}</mesh><mesh position={[0, 0.053, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.92, 2.72]} /><meshStandardMaterial map={a} roughness={0.95} /></mesh></group>)}
          {/* the torn stubs in the fold */}
          {[0, 1, 2].map((i) => tear[i] > 0 && Array.from({ length: 17 }, (_, j) => <mesh key={`${i}${j}`} position={[0.05 + 0.03 * i, 0.215, -1.3 + j * 0.16]} rotation={[-0.9 + 0.5 * rnd(j + i), 0, -1 + 0.3 * i]}><planeGeometry args={[0.1 + 0.16 * rnd(j * 3 + i * 40), 0.165]} />{flat("#E4DAC0")}</mesh>))}
          {tear.map((s, i) => { const k = Math.min(1, s / 0.9); return <group key={i} position={[1 + 3.6 * k * k, 0.2 + 0.012 * (3 - i) + 2.6 * Math.sin(k * 2.2) * k, -0.4 * k * (i - 1)]} rotation={[0.5 * k, (0.4 + 0.3 * i) * k, 1.1 * k]}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.9, 2.7]} /><meshStandardMaterial map={a} side={THREE.DoubleSide} roughness={0.95} /></mesh></group>; })}
          <group position={[-2.7, 0.06, 0.7]} rotation={[0, 0.3, 0]}><Log a={[0, 0.04, -0.9]} b={[0, 0.04, 0.9]} r={0.055} color="#1C2A4A" /></group>
        </group>
      )}
      {state === "petition" && [[-2.5, -0.9, 0.7], [0, -0.3, 1], [2.5, -1.0, 0.8]].map(([x, z, h], i) => {
        const n = Math.floor(pile * h);
        return <group key={i} position={[x, 0, z]}>{Array.from({ length: n }, (_, j) => <mesh key={j} position={[0.07 * (rnd(j + i * 60) - 0.5), 0.02 + j * 0.05, 0.07 * (rnd(j + 200) - 0.5)]} rotation={[0, 0.09 * (rnd(j * 3 + i) - 0.5), 0]}><boxGeometry args={[1.7, 0.042, 2.3]} />{flat(j % 3 ? "#D9CDB0" : "#C6B998")}</mesh>)}<mesh position={[0, 0.03 + n * 0.05, 0]} rotation={[-Math.PI / 2, 0, 0.05]}><planeGeometry args={[1.68, 2.28]} /><meshStandardMaterial map={i % 2 ? b : c} roughness={0.95} /></mesh><Shade at={[0, 0.01, 0]} size={4} k={0.8} /></group>;
      })}
      {state === "message" && (
        <group rotation={[0, 0.35, 0]} position={[0, 0.09, 0]}>
          <mesh geometry={phone}>{plastic("#101114", 0.3)}</mesh>
          <mesh position={[0, 0.083, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.98, 2.02]} /><meshBasicMaterial color={new THREE.Color("#050607").lerp(new THREE.Color("#2E6470"), on)} /></mesh>
          {on > 0.02 && [[-0.12, -0.5, 0.64], [0.1, -0.2, 0.68], [-0.16, 0.08, 0.5]].map(([x, z, w], i) => <mesh key={i} position={[x, 0.086, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w * ramp(t, T + i * 0.3, 0.3), 0.19]} /><meshBasicMaterial color={i === 1 ? "#E5A62E" : "#CFE4E4"} /></mesh>)}
          <pointLight position={[0, 1, 0.1]} color="#8FD0DC" intensity={14 * on} distance={7} decay={1.5} />
        </group>
      )}
    </>
  );
};
