import { useMemo } from "react";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { F } from "../../theme";
import { flicker, Glow, Lamp, Mist, type P3, type SetProps } from "./parts";
import { Log, Shade, useRows, Wood } from "./Mingun";
import { Person, shadowOf, WallShadows } from "./Village";

// Courts and prisons of British Burma, and the law reports. Drawn from the period in general, not
// from one building.

const plain = (color: string, rough = 0.9) => <meshStandardMaterial color={color} roughness={rough} side={THREE.DoubleSide} />;

/** Light falling through a tall window: bright at the glass, gone before the floor. */
const useBeam = () => useMemo(() => {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 256;
  const g = c.getContext("2d")!;
  const img = g.createImageData(128, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) {
    const e = Math.min(1, Math.min(x, 127 - x) / 30);
    const i = (y * 128 + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    img.data[i + 3] = 255 * e * e * (3 - 2 * e) * (1 - y / 256) ** 1.3 * (0.75 + 0.25 * rnd(Math.floor(x / 9)));
  }
  g.putImageData(img, 0, 0);
  return new THREE.CanvasTexture(c);
}, []);

const Beam = ({ from, to, w, color, k }: { from: P3; to: P3; w: number; color: string; k: number }) => {
  const map = useBeam();
  const geo = useMemo(() => {
    const [A, B] = [new THREE.Vector3(...from), new THREE.Vector3(...to)];
    const side = new THREE.Vector3(0, 0, 1).multiplyScalar(w / 2);
    const g = new THREE.BufferGeometry().setFromPoints([A.clone().sub(side), A.clone().add(side), B.clone().add(side.clone().multiplyScalar(1.35)), B.clone().sub(side.clone().multiplyScalar(1.35))]);
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    return g;
  }, []);
  return <mesh geometry={geo} renderOrder={5}><meshBasicMaterial map={map} color={color} transparent opacity={k} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} /></mesh>;
};

const Panel = ({ at, w, h, color = "#5A3520" }: { at: P3; w: number; h: number; color?: string }) => (
  <group position={at}>
    <mesh><boxGeometry args={[w, h, 0.08]} /><Wood color={color} /></mesh>
    <mesh position={[0, 0, 0.045]}><boxGeometry args={[w * 0.76, h * 0.74, 0.03]} /><Wood color="#6E4329" /></mesh>
  </group>
);

const Scales = ({ t, tip }: { t: number; tip: number }) => {
  const a = tip + 0.025 * Math.sin(t * 1.6);
  const brass = <meshStandardMaterial color="#C8953A" metalness={0.75} roughness={0.32} />;
  return (
    <group>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.13, 0.17, 0.06, 32]} />{brass}</mesh>
      <mesh position={[0, 0.36, 0]}><cylinderGeometry args={[0.014, 0.024, 0.66, 14]} />{brass}</mesh>
      <mesh position={[0, 0.71, 0]}><sphereGeometry args={[0.034, 16, 12]} />{brass}</mesh>
      <group position={[0, 0.67, 0]} rotation={[0, 0, a]}><mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.011, 0.011, 0.68, 10]} />{brass}</mesh></group>
      {[-1, 1].map((d) => {
        const [x, y] = [d * 0.34 * Math.cos(a), 0.67 + d * 0.34 * Math.sin(a)];
        return (
          <group key={d} position={[x, y, 0]}>
            {[0, 2.1, 4.2].map((q) => <Log key={q} a={[0, 0, 0]} b={[Math.cos(q) * 0.11, -0.3, Math.sin(q) * 0.11]} r={0.003} color="#E0B050" />)}
            <mesh position={[0, -0.31, 0]} scale={[1, 0.34, 1]}><sphereGeometry args={[0.125, 26, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#C8953A" metalness={0.75} roughness={0.32} side={THREE.DoubleSide} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** state: dock (the accused seen from behind, facing the bench), bench (the judge's seat), scales (close, tipping at `eventAt`), witness (one person in the witness box; at `eventAt` they turn and walk out),
 *  attack (at `eventAt` the door opens behind the witness and an armed shadow climbs the wall; only shadows, and it ends there). */
export const Court = ({ shot, t }: SetProps) => {
  const cold = shot.tone === "cold";
  const light = cold ? "#9FD0D8" : "#FFC98A";
  const wall = useRows(cold ? [38, 54, 56] : [70, 52, 36], cold ? [58, 78, 80] : [104, 80, 56], 40, 0, [3, 2]);
  const tip = shot.eventAt === undefined ? 0 : 0.3 * ramp(t, shot.eventAt, 1.1, INOUT);
  const fan = 0.32 * Math.sin(t * 1.5);
  return (
    <>
      <color attach="background" args={[cold ? "#060D10" : "#0D0705"]} />
      <fog attach="fog" args={[cold ? "#0C1C22" : "#1E100A", 10, 34]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140A07", 1.05]} />
      <directionalLight position={[-10, 9, 2]} color={light} intensity={2.6} />
      <pointLight position={[-0.6, 5.2, -1.2]} color={light} intensity={26} distance={15} decay={1.5} />
      <mesh position={[0, 4.4, -5]}><planeGeometry args={[18, 9]} /><meshStandardMaterial map={wall} roughness={0.95} /></mesh>
      {[-1, 1].map((d) => <mesh key={d} position={[d * 7.6, 4.4, 2]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[15, 9]} /><meshStandardMaterial map={wall} roughness={0.95} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}><planeGeometry args={[18, 16]} /><meshStandardMaterial color="#3A2318" roughness={0.55} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <Panel key={i} at={[(i - 5.5) * 1.3, 0.95, -4.92]} w={1.24} h={1.85} />)}
      <mesh position={[0, 1.93, -4.88]}><boxGeometry args={[17, 0.1, 0.16]} /><Wood color="#7A4B2E" /></mesh>
      {[-4.2, 4.2].map((x) => (
        <group key={x} position={[x, 0, -4.8]}>
          <mesh position={[0, 4.1, 0]}><cylinderGeometry args={[0.24, 0.27, 7.6, 26]} />{plain(cold ? "#6F8A8A" : "#A08058")}</mesh>
          <mesh position={[0, 7.5, 0]}><boxGeometry args={[0.8, 0.34, 0.6]} />{plain(cold ? "#6F8A8A" : "#A08058")}</mesh>
        </group>
      ))}
      {/* tall shuttered windows on the left, with the light they let in */}
      {[-2.6, 1.0, 4.6].map((z, i) => (
        <group key={z}>
          <mesh position={[-7.54, 4.1, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.35, 3.7]} /><meshBasicMaterial color={cold ? "#BCDDE0" : "#FFD9A0"} fog={false} /></mesh>
          {[-0.68, 0, 0.68].map((q) => <mesh key={q} position={[-7.48, 4.1, z + q]}><boxGeometry args={[0.07, 3.8, 0.07]} /><Wood color="#3E2618" /></mesh>)}
          {[2.3, 3.2, 4.1, 5, 5.92].map((y) => <mesh key={y} position={[-7.48, y, z]}><boxGeometry args={[0.07, 0.07, 1.4]} /><Wood color="#3E2618" /></mesh>)}
          <Beam from={[-7.4, 5.8, z]} to={[1.6, 0.3, z - 0.6]} w={1.3} color={light} k={0.34 + 0.04 * Math.sin(t + i)} />
        </group>
      ))}
      {/* the bench */}
      <group position={[0, 0, -3.1]}>
        <mesh position={[0, 0.35, -0.2]}><boxGeometry args={[7.2, 0.7, 3]} /><Wood color="#4A2B1A" /></mesh>
        {[-2, -1, 0, 1, 2].map((i) => <Panel key={i} at={[i * 1.08, 1.35, 1.0]} w={1.04} h={1.3} color="#643C24" />)}
        <mesh position={[0, 2.04, 0.78]}><boxGeometry args={[5.7, 0.1, 0.95]} /><Wood color="#7E5032" /></mesh>
        <group position={[0, 0.7, -0.55]}>
          <mesh position={[0, 1.55, -0.1]}><boxGeometry args={[1.15, 2.5, 0.14]} /><Wood color="#5A331E" /></mesh>
          <mesh position={[0, 1.7, -0.02]}><boxGeometry args={[0.86, 1.6, 0.06]} />{plain("#6B1710", 0.6)}</mesh>
          <mesh position={[0, 2.8, -0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.575, 0.575, 0.14, 40, 1, false, Math.PI / 2, Math.PI]} /><Wood color="#5A331E" /></mesh>
          {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 1.1, 0.25]}><boxGeometry args={[0.12, 0.1, 0.8]} /><Wood color="#5A331E" /></mesh>)}
        </group>
        {shot.people !== false && <Person at={[0, 1.12, -0.38]} dress={{ skirt: "#0B0908", top: "#0E0B0A", skin: "#3E2A20" }} bun="none" up={[0.75, 0.75]} bend={[0.85, 0.85]} shade={false} />}
        <group position={[-1.45, 2.09, 0.8]} scale={1.15}><Scales t={t} tip={tip} /></group>
        {[0, 1, 2].map((i) => <mesh key={i} position={[1.4, 2.12 + i * 0.085, 0.75]} rotation={[0, 0.2 - i * 0.17, 0]}><boxGeometry args={[0.52, 0.08, 0.36]} />{plain(["#5E1712", "#2C3A34", "#6B4A22"][i], 0.6)}</mesh>)}
        <mesh position={[0.25, 2.1, 0.95]} rotation={[0, 0.12, 0]}><boxGeometry args={[0.5, 0.01, 0.34]} />{plain("#E2CC9B")}</mesh>
        <Lamp at={[2.3, 2.42, 0.7]} t={t} power={cold ? 3 : 6} size={1.2} />
        <mesh position={[2.3, 2.2, 0.7]}><cylinderGeometry args={[0.05, 0.1, 0.3, 16]} /><meshStandardMaterial color="#C8953A" metalness={0.7} roughness={0.35} /></mesh>
      </group>
      {/* the cloth fan that hung in every court */}
      <group position={[0, 7.4, -0.6]} rotation={[fan, 0, 0]}>
        <mesh position={[0, -1.1, 0]}><boxGeometry args={[6.4, 0.1, 0.1]} /><Wood color="#6E4329" /></mesh>
        <mesh position={[0, -1.55, 0]}><planeGeometry args={[6.2, 0.8]} />{plain(cold ? "#7E9896" : "#A88E66")}</mesh>
        {[-2.6, 2.6].map((x) => <Log key={x} a={[x, 0.6, 0]} b={[x, -1.1, 0]} r={0.02} color="#A88E66" />)}
      </group>
      {(shot.state ?? "dock") === "dock" && (
        <group position={[0.9, 0, 3.1]}>
          <mesh position={[0, 1.06, -0.62]}><boxGeometry args={[4.2, 0.1, 0.12]} /><Wood color="#7E5032" /></mesh>
          {Array.from({ length: 15 }, (_, i) => <mesh key={i} position={[(i - 7) * 0.29, 0.53, -0.62]}><cylinderGeometry args={[0.028, 0.036, 1.02, 10]} /><Wood color="#6E4329" /></mesh>)}
          {shot.people !== false && [-1.15, 0.05, 1.2].map((x, i) => <Person key={x} at={[x, 0, 0]} turn={Math.PI + (i - 1) * 0.06} s={1.02 - i * 0.02} dress={{ skirt: "#140C0A", top: i === 0 ? "#170E0C" : "#20150F", skin: "#1E130D" }} up={[0.55, 0.55]} bend={[0.9, 0.9]} />)}
        </group>
      )}
      {(shot.state === "witness" || shot.state === "attack" || shot.state === "box") && (() => {
        const T = shot.eventAt ?? 99, s = t - T, attack = shot.state === "attack";
        const away = shot.state === "witness" ? ramp(t, T, 0.7, INOUT) : 0, walk = shot.state === "witness" ? Math.max(0, s - 0.5) : 0;
        const open = attack ? ramp(t, T, 0.35) : 0, come = attack ? Math.max(0, s - 0.25) : 0;
        return (
          <>
            <group position={[2.7, 0, 0.9]}>
              {[-1, 1].map((d) => <mesh key={d} position={[d * 0.72, 0.56, 0]}><boxGeometry args={[0.07, 1.12, 1.3]} /><Wood color="#5A3520" /></mesh>)}
              <mesh position={[0, 0.56, -0.66]}><boxGeometry args={[1.5, 1.12, 0.07]} /><Wood color="#5A3520" /></mesh>
              <mesh position={[0, 1.14, -0.66]}><boxGeometry args={[1.64, 0.08, 0.16]} /><Wood color="#7E5032" /></mesh>
              {shot.people !== false && <Person at={[walk * 0.5, 0.14, walk * 1.5]} turn={Math.PI + 0.35 + 2.5 * away} dress={{ skirt: "#1E120E", top: "#3A2A20", skin: "#1E130D" }} up={[0.5, 0.5]} bend={[0.9, 0.9]} lean={0.05 + 0.1 * away} />}
            </group>
            {attack && (
              <>
                {open > 0 && <><pointLight position={[3.4, 1.5, 7.4]} color={cold ? "#CFEAEE" : "#FFD9A0"} intensity={55 * open} distance={22} decay={1.3} /><Glow at={[4.6, 1.8, 6.5]} size={5 * open} color={light} opacity={0.3} /></>}
                <WallShadows at={[1, 4.3, -4.7]} size={[13, 8.4]} k={0.86 * Math.min(1, come * 3)} blur={5} draw={(g) => {
                  const u = Math.min(1, come / 2.2), x = mix(960, 800, u), z = mix(1.7, 2.75, u);
                  shadowOf(g, 560, { x: 590, s: 1.9, face: 1, a: 0.5 + 1.2 * Math.min(1, come), b: 0.4 + 1.3 * Math.min(1, come), lean: -0.16 * u, bun: "top" });
                  shadowOf(g, 590, { x, s: z, face: -1, a: 0.5, b: mix(1.2, 2.75, Math.min(1, come / 1.3)), stick: 74, lean: 0.14 * u, bun: "top" });
                }} />
              </>
            )}
          </>
        );
      })()}
      <Mist t={t} color={light} n={7} y={1} spread={6} z0={2} z1={-4} size={5} opacity={0.04} />
    </>
  );
};

// ---------------------------------------------------------------- prison

/** state: bars (a cell), open (its door swings open at `eventAt`), rope (a gallows rope in a shaft of light; `eventAt`: it falls away). */
export const Cell = ({ shot, t }: SetProps) => {
  const state = shot.state ?? "bars";
  const cold = shot.tone !== "warm";
  const light = cold ? "#A8D4DC" : "#FFCE92";
  const T = shot.eventAt ?? 99;
  const stone = useRows([28, 30, 30], [86, 88, 84], 12, 7, [2, 1.6]);
  const swingOpen = state === "open" ? 1.75 * ramp(t, T, 2.6, INOUT) : 0;
  const drop = state === "rope" && t > T ? 4.9 * (t - T) ** 2 : 0;
  const sway = 0.045 * Math.sin(t * 1.25);
  const noose = useMemo(() => new THREE.CatmullRomCurve3([[0, 0.02, 0], [-0.14, -0.14, 0], [-0.2, -0.38, 0], [-0.13, -0.6, 0], [0, -0.68, 0], [0.13, -0.6, 0], [0.2, -0.38, 0], [0.14, -0.14, 0], [0, 0.02, 0]].map((p) => new THREE.Vector3(...(p as P3)))), []);
  const hemp = <meshStandardMaterial color="#B08E5A" roughness={0.95} />;
  const iron = <meshStandardMaterial color="#3A3E3E" metalness={0.6} roughness={0.5} />;
  return (
    <>
      <color attach="background" args={["#040708"]} />
      <fog attach="fog" args={[cold ? "#08131A" : "#180D08", 5, 18]} />
      <hemisphereLight args={[cold ? "#6F9CA8" : "#C98A5A", "#0A0808", 0.4]} />
      <mesh position={[0, 2.5, -3.6]}><planeGeometry args={[12, 6]} /><meshStandardMaterial map={stone} bumpMap={stone} bumpScale={2} roughness={1} /></mesh>
      {[-1, 1].map((d) => <mesh key={d} position={[d * 3.7, 2.5, 0]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[9, 6]} /><meshStandardMaterial map={stone} bumpMap={stone} bumpScale={2} roughness={1} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 14]} />{plain("#1E2222", 0.7)}</mesh>
      {state === "rope" ? (
        <>
          <Glow at={[0, 3.6, -3.2]} size={7.5} color={light} opacity={0.42} />
          <Beam from={[0.6, 5.6, -3.2]} to={[0, 0, 0.4]} w={2.4} color={light} k={0.3} />
          <directionalLight position={[1, 5, -4]} color={light} intensity={2.4} />
          <pointLight position={[-1.8, 2.2, 2.2]} color={light} intensity={5} distance={8} decay={1.7} />
          <Log a={[-3.6, 4.05, -0.6]} b={[3.6, 4.05, -0.6]} r={0.13} color="#5A4636" />
          <group position={[0, 4 - drop, -0.6]} rotation={[0, 0.5, sway]}>
            <mesh position={[0, -0.66, 0]}><cylinderGeometry args={[0.026, 0.026, 1.35, 12]} />{hemp}</mesh>
            {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, -1.1 - i * 0.052, 0]} rotation={[Math.PI / 2, 0.12, 0]}><torusGeometry args={[0.04, 0.026, 8, 18]} />{hemp}</mesh>)}
            <group position={[0, -1.5, 0]}><mesh><tubeGeometry args={[noose, 60, 0.026, 10, true]} />{hemp}</mesh></group>
          </group>
        </>
      ) : (
        <>
          {/* the small high window, and what it lets onto the floor */}
          <group position={[1.1, 3.35, -3.52]}>
            <mesh><planeGeometry args={[1.15, 0.85]} /><meshBasicMaterial color={cold ? "#CFE8EC" : "#FFDDA8"} fog={false} /></mesh>
            {[-0.38, -0.13, 0.13, 0.38].map((x) => <mesh key={x} position={[x, 0, 0.06]}><cylinderGeometry args={[0.03, 0.03, 0.95, 10]} />{iron}</mesh>)}
            <Glow at={[0, 0, 0.2]} size={3} color={light} opacity={0.5} />
          </group>
          <Beam from={[1.1, 3.35, -3.4]} to={[-1.1, 0.02, 0.5]} w={1.5} color={light} k={0.34} />
          <pointLight position={[0.5, 2.6, -1.6]} color={light} intensity={11} distance={9} decay={1.6} />
          <mesh position={[2.55, 0.42, -2.5]}><boxGeometry args={[2, 0.1, 0.9]} /><Wood color="#4E3A2C" /></mesh>
          {shot.people !== false && <Person at={[-0.5, 0, -1.7]} turn={Math.PI * 0.94} dress={{ skirt: "#1C1A17", top: "#2C2822", skin: "#1E1510" }} lean={0.08} />}
          <group position={[0, 0, 1.6]}>
            {Array.from({ length: 23 }, (_, i) => (i - 11) * 0.31).filter((x) => x < -1.1 || x > 0.95).map((x) => <mesh key={x} position={[x, 1.75, 0]}><cylinderGeometry args={[0.035, 0.035, 3.5, 12]} />{iron}</mesh>)}
            {[0.35, 1.7, 3.1].map((y) => [[-2.45, 2.7], [2.35, 2.7]].map(([x, w]) => <mesh key={`${y}${x}`} position={[x, y, 0]}><boxGeometry args={[w, 0.09, 0.06]} />{iron}</mesh>))}
            <group position={[-1.08, 0, 0]} rotation={[0, swingOpen, 0]}>
              {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0.05 + i * 0.315, 1.55, 0]}><cylinderGeometry args={[0.035, 0.035, 3, 12]} />{iron}</mesh>)}
              {[0.12, 1.55, 2.98].map((y) => <mesh key={y} position={[1, y, 0]}><boxGeometry args={[2, 0.1, 0.07]} />{iron}</mesh>)}
              <mesh position={[1.86, 1.42, 0.05]}><boxGeometry args={[0.24, 0.32, 0.12]} />{iron}</mesh>
            </group>
          </group>
        </>
      )}
      <Shade at={[0, 0.02, 0]} size={7} k={0.4} />
      <Mist t={t} color={light} n={6} y={0.8} spread={3} z0={0} z1={-3} size={3} opacity={0.05} />
    </>
  );
};

// ---------------------------------------------------------------- the law reports

const YEARS = 27;
const useSpine = (label?: string[]) => useMemo(() => {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = label ? "#7A1A12" : "#ffffff";
  g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.16 * rnd(i)})`; g.fillRect(rnd(i + 3) * 256, rnd(i + 2000) * 1024, 2 + 16 * rnd(i + 70), 2); }
  g.fillStyle = "#E5A62E";
  for (const y of [50, 64, 410, 424, 720, 734, 930, 944]) g.fillRect(0, y, 256, 7);
  if (label) {
    g.textAlign = "center";
    label.forEach((line, i) => { g.font = `700 ${i === 2 || line.length > 5 ? 52 : 62}px ${F.display}`; g.fillText(line, 128, 165 + i * 92); });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}, []);

/** A shelf of law reports by lamplight. At `eventAt` the Upper Burma volume slides out. */
export const LawBooks = ({ shot, t }: SetProps) => {
  const k = ramp(t, shot.eventAt ?? 99, 1.4, INOUT);
  const cold = shot.tone === "cold";
  const spine = useSpine();
  const named = useSpine(shot.state === "gazette" ? ["INDIAN", "MEDICAL", "GAZETTE"] : shot.state === "prisons" ? ["PRISONS", "BRITISH", "BURMA"] : ["UPPER", "BURMA", "RULINGS"]);
  const books = useMemo(() => {
    let x = -3.3;
    return Array.from({ length: YEARS * 2 }, (_, i) => {
      const row = i < YEARS ? 0 : 1;
      if (i === YEARS) x = -3.3;
      const mid = i === 13;
      const w = mid ? 0.32 : 0.17 + 0.12 * rnd(i + 3);
      const b = { x: x + w / 2, w, h: mid ? 1.12 : 0.92 + 0.22 * rnd(i + 90), row, mid, color: ["#6B2A1C", "#3C4A3A", "#7A5628", "#4A2A22", "#2E3E48", "#80402A"][Math.floor(rnd(i + 40) * 6)], tilt: !mid && rnd(i + 7) > 0.9 ? 0.06 : 0 };
      x += w + 0.008;
      return b;
    });
  }, []);
  return (
    <>
      <color attach="background" args={["#0B0605"]} />
      <fog attach="fog" args={[cold ? "#0A161B" : "#1A0D08", 4, 13]} />
      <hemisphereLight args={[cold ? "#7FB0BC" : "#D9A070", "#140906", 0.5]} />
      <directionalLight position={[-3, 4, 5]} color={cold ? "#A6D0D8" : "#FFDCA8"} intensity={1.1} />
      <mesh position={[0, 1.2, -0.62]}><planeGeometry args={[12, 6]} />{plain("#1C0F0A")}</mesh>
      {[-0.06, 1.38, 2.82].map((y) => <mesh key={y} position={[0, y, -0.1]}><boxGeometry args={[8.4, 0.12, 1.1]} /><Wood color="#6B4329" /></mesh>)}
      {books.map((b, i) => (
        <group key={i} position={[b.x, b.row * 1.44 + b.h / 2, b.mid ? 0.95 * k : 0.03 * rnd(i + 60)]} rotation={[b.mid ? 0.05 * k : 0, b.mid ? -0.22 * k : 0, b.tilt]}>
          <mesh><boxGeometry args={[b.w, b.h, 0.78]} /><meshStandardMaterial color={b.mid ? "#7A1A12" : b.color} roughness={0.6} /></mesh>
          <mesh position={[0, 0, 0.392]}><planeGeometry args={[b.w, b.h]} /><meshStandardMaterial map={b.mid ? named : spine} color={b.mid ? "#ffffff" : b.color} emissive={b.mid ? "#7A1A12" : "#000000"} emissiveIntensity={0.25 * k} roughness={0.5} /></mesh>
          <mesh position={[0, b.h / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[b.w * 0.8, 0.72]} />{plain("#CDB78A")}</mesh>
        </group>
      ))}
      <pointLight position={[0.5, 1.3, 2.6]} color={cold ? "#BFE0E4" : "#FFC078"} intensity={6.5 * flicker(t)} distance={9} decay={1.6} />
      <Lamp at={[-2.9, 1.75, 1.2]} t={t} power={6} size={1.5} />
      <Mist t={t} color={cold ? "#8FC0C6" : "#FFB070"} n={5} y={0.8} spread={3} z0={1.6} z1={0} size={2} opacity={0.035} />
    </>
  );
};

