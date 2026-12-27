import { useMemo } from "react";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { F } from "../../theme";
import { flicker, Glow, Lamp, Mist, Stupa, useGlow, usePatina, V, Water, type P3, type SetProps } from "./parts";

// The Mingun bell and the places of its story. One unit is one metre, except in Paya, where it
// is five. Bell: 4.95 m across the lip, 3.66 m high, walls 15 to 30 cm, as published. Its outline,
// the lions on its crown, the shackle, the brick pillars and the iron columns follow photographs
// of 1873, 1896 and 2011 (Wikimedia Commons: "Mingun Bell 1873", "Mingun Bell 1896", "Mingun Bell").

const linear = (x: number) => x;
const OUTER = [V(0, 3.66), V(0.8, 3.66), V(1.12, 3.6), V(1.27, 3.42), V(1.34, 3.1), V(1.47, 2.6), V(1.66, 1.9), V(1.86, 1.35), V(2.03, 1.0), V(2.2, 0.66), V(2.38, 0.28), V(2.48, 0)];
const INNER = [V(2.46, -0.07), V(2.2, -0.05), V(1.96, 0.45), V(1.62, 1.3), V(1.32, 2.4), V(1.02, 3.2)];
const PROFILE = [...new THREE.SplineCurve(OUTER).getPoints(70), ...INNER];
const wallAt = (y: number) => OUTER.reduce((r, p, i) => {
  const q = OUTER[i + 1];
  return q && y <= p.y && y >= q.y ? mix(p.x, q.x, (p.y - y) / Math.max(0.001, p.y - q.y)) : r;
}, 1.6);
const BANDS: [number, number][] = [[0.6, 0.03], [0.98, 0.022], [1.06, 0.022], [1.14, 0.022], [1.22, 0.022], [3.36, 0.03]];
const PIN = 4.85; // the pin that holds the shackle, above the lip
const UNDER = 5.55; // underside of the beam, above the lip

const useMetal = (green: number, repeat: [number, number] = [7, 3]) => {
  const { map, bump } = usePatina(green, repeat);
  return <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.38} color="#C9BBA6" metalness={0.62} roughness={0.46} side={THREE.DoubleSide} />;
};

/** The lotus base, the lug, and a guardian lion on each side. */
const CROWN_REPEAT: [number, number] = [1.5, 0.5]; // small parts: the wall's pattern would look like grit
const Crown = ({ green = 0.12 }: { green?: number }) => {
  const metal = useMetal(green, CROWN_REPEAT);
  return (
  <group>
    {([[3.72, 1.04, 0.16], [3.87, 0.94, 0.14], [4.02, 1.02, 0.14]] as const).map(([y, w, h]) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[w, w * 1.04, h, 48]} />{metal}</mesh>)}
    <mesh position={[0, 4.45, 0]}><boxGeometry args={[0.72, 0.8, 0.62]} />{metal}</mesh>
    <mesh position={[0, PIN, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.42, 0.42, 0.62, 32]} />{metal}</mesh>
    {[0, Math.PI].map((turn) => (
      <group key={turn} rotation={[0, turn, 0]}>
        <group position={[0.62, 4.09, 0]}>
          <mesh position={[0.02, 0.4, 0]} rotation={[0, 0, 0.22]} scale={[0.25, 0.44, 0.24]}><sphereGeometry args={[1, 20, 16]} />{metal}</mesh>
          <mesh position={[-0.12, 0.2, 0]} scale={[0.26, 0.22, 0.32]}><sphereGeometry args={[1, 18, 14]} />{metal}</mesh>
          {[-0.14, 0.14].map((z) => (
            <group key={z}>
              <mesh position={[0.2, 0.26, z]}><capsuleGeometry args={[0.065, 0.36, 4, 10]} />{metal}</mesh>
              <mesh position={[0.26, 0.05, z]} scale={[1.5, 0.7, 1]}><sphereGeometry args={[0.075, 12, 10]} />{metal}</mesh>
              <mesh position={[0.02, 1.12, z * 0.9]} rotation={[z * 1.4, 0, 0.35]}><coneGeometry args={[0.07, 0.24, 8]} />{metal}</mesh>
            </group>
          ))}
          <mesh position={[0.02, 0.86, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1.1, 0.7]}><torusGeometry args={[0.19, 0.085, 10, 24]} />{metal}</mesh>
          <mesh position={[0.12, 0.92, 0]} scale={[1, 1, 0.92]}><sphereGeometry args={[0.2, 18, 14]} />{metal}</mesh>
          <mesh position={[0.31, 0.9, 0]} rotation={[0, 0, 0.18]}><boxGeometry args={[0.2, 0.09, 0.2]} />{metal}</mesh>
          <mesh position={[0.28, 0.79, 0]} rotation={[0, 0, -0.22]}><boxGeometry args={[0.17, 0.05, 0.16]} />{metal}</mesh>
        </group>
      </group>
    ))}
  </group>
  );
};

/** The iron loop over the beam (which runs along x), with its two eyes on the pin. `y` is the bell's lip. */
const Shackle = ({ y = 0, color = "#46362A" }: { y?: number; color?: string }) => {
  const loop = useMemo(() => {
    const arc = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return new THREE.Vector3(0, 6.43 + 0.64 * Math.sin(a), 0.64 * Math.cos(a)); });
    return new THREE.CatmullRomCurve3([new THREE.Vector3(0, PIN + 0.3, 0.6), new THREE.Vector3(0, 5.8, 0.64), ...arc, new THREE.Vector3(0, 5.8, -0.64), new THREE.Vector3(0, PIN + 0.3, -0.6)]);
  }, []);
  const iron = <meshStandardMaterial color={color} metalness={0.5} roughness={0.6} />;
  return (
    <group position={[0, y, 0]}>
      <mesh scale={[1.5, 1, 1]}><tubeGeometry args={[loop, 60, 0.17, 14]} />{iron}</mesh>
      {[0.6, -0.6].map((z) => (
        <group key={z} position={[0, PIN, z]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh><cylinderGeometry args={[0.52, 0.52, 0.3, 40]} />{iron}</mesh>
          <mesh position={[0, Math.sign(z) * 0.2, 0]}><cylinderGeometry args={[0.23, 0.25, 0.16, 28]} />{iron}</mesh>
        </group>
      ))}
    </group>
  );
};

/** The words painted on the bell today: the rhyme for its weight, and the weight. */
const Words = () => {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 640;
    const g = c.getContext("2d")!;
    g.fillStyle = "#EFE6CE";
    g.textAlign = "center";
    g.font = `700 128px ${F.text}`;
    g.fillText("မင်းဖြူမှန်မှန်ပြော", 512, 250);
    g.font = `700 150px ${F.text}`;
    g.fillText("၅၅၅၅၅", 512, 500);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
  const patch = useMemo(() => {
    const pts = Array.from({ length: 12 }, (_, i) => { const y = mix(1.75, 2.8, i / 11); return V(wallAt(y) + 0.045, y); });
    return new THREE.LatheGeometry(pts, 40, -0.52, 1.04);
  }, []);
  return <mesh geometry={patch} renderOrder={2}><meshStandardMaterial map={map} transparent roughness={0.9} side={THREE.DoubleSide} depthWrite={false} /></mesh>;
};

export const GreatBell = ({ green = 0.12, words = false }: { green?: number; words?: boolean }) => {
  const metal = useMetal(green);
  return (
    <group>
      <mesh><latheGeometry args={[PROFILE, 128]} />{metal}</mesh>
      {BANDS.map(([y, w]) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[wallAt(y) + 0.005, w, 8, 128]} />{metal}</mesh>)}
      <Crown green={green} />
      {words && <Words />}
    </group>
  );
};

export const useGrain = () =>
  useMemo(() => {
    const [W, H] = [64, 256];
    const data = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const bend = 2.2 * Math.sin(y / 41) + 1.3 * Math.sin(y / 17 + 2);
      const line = rnd(Math.floor(((x + bend + W) % W) / 1.6));
      const v = 118 + 100 * line + 34 * (rnd(x * 7 + Math.floor(y / 9) * 131) - 0.5);
      const i = (y * W + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = Math.min(255, v);
      data[i + 3] = 255;
    }
    const m = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
    m.wrapS = m.wrapT = THREE.RepeatWrapping;
    m.repeat.set(2, 1);
    m.magFilter = THREE.LinearFilter;
    m.minFilter = THREE.LinearMipmapLinearFilter;
    m.generateMipmaps = true;
    m.needsUpdate = true;
    return m;
  }, []);
const CLOSED = [...PROFILE, V(0, 3.2)];
/** The bell with a slice taken out, so the walls can be seen: `open` radians, facing `at`. */
const CutBell = ({ at, open }: { at: number; open: number }) => {
  const metal = useMetal(0.12);
  const [from, len] = [at + open / 2, Math.PI * 2 - open];
  const face = useMemo(() => new THREE.ShapeGeometry(new THREE.Shape(CLOSED)), []);
  return (
    <group>
      <mesh><latheGeometry args={[CLOSED, 128, from, len]} />{metal}</mesh>
      {BANDS.map(([y, w]) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2 - from - len]}><torusGeometry args={[wallAt(y) + 0.005, w, 8, 128, len]} />{metal}</mesh>)}
      {[from, from + len].map((a) => (
        <mesh key={a} geometry={face} rotation={[0, a - Math.PI / 2, 0]}><meshStandardMaterial color="#F0B23C" emissive="#D98A1E" emissiveIntensity={0.55} metalness={0.3} roughness={0.5} side={THREE.DoubleSide} /></mesh>
      ))}
      <Crown />
    </group>
  );
};

export const Wood = ({ color = "#77583F" }: { color?: string }) => {
  const grain = useGrain();
  return <meshStandardMaterial map={grain} bumpMap={grain} bumpScale={1.2} color={color} roughness={0.94} />;
};
export const Log = ({ a, b, r = 0.3, color }: { a: P3; b: P3; r?: number; color?: string }) => {
  const [A, B] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q}><cylinderGeometry args={[r * 0.94, r, A.distanceTo(B), 14]} /><Wood color={color} /></mesh>;
};

const MAN = [V(0.25, 0.04), V(0.26, 0.3), V(0.25, 0.62), V(0.2, 0.93), V(0.18, 1.02), V(0.235, 1.26), V(0.23, 1.38), V(0.1, 1.46), V(0.062, 1.5), V(0.06, 1.58)];
/** A workman of the time, from behind: longyi, bare shoulders, hair tied up. Never a face. */
const Man = ({ at, turn, to = [0, 0], pose = "stand", s = 1 }: { at: P3; turn?: number; to?: [number, number]; pose?: "stand" | "raise" | "push"; s?: number }) => {
  const skin = <meshStandardMaterial color="#3A2217" roughness={0.85} />;
  const arm = pose === "raise" ? 2.5 : pose === "push" ? 1.45 : 0.16;
  return (
    <group position={at} rotation={[0, turn ?? Math.atan2(to[0] - at[0], to[1] - at[2]), 0]} scale={s}>
      <mesh scale={[1, 1, 0.66]}><latheGeometry args={[MAN.slice(0, 5), 24]} /><meshStandardMaterial color="#1D1210" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh scale={[1, 1, 0.62]}><latheGeometry args={[MAN.slice(4), 24]} />{skin}</mesh>
      <mesh position={[0, 1.68, 0]} scale={[0.86, 1.08, 0.95]}><sphereGeometry args={[0.125, 18, 14]} /><meshStandardMaterial color="#0B0706" roughness={0.9} /></mesh>
      <mesh position={[0, 1.83, 0.02]}><sphereGeometry args={[0.058, 12, 10]} /><meshStandardMaterial color="#0B0706" roughness={0.9} /></mesh>
      {[-1, 1].map((d) => (
        <group key={d} position={[d * 0.235, 1.36, 0]} rotation={[-arm, 0, d * (pose === "stand" ? 0.12 : 0.05)]}><mesh position={[0, -0.29, 0]}><capsuleGeometry args={[0.046, 0.5, 4, 10]} />{skin}</mesh></group>
      ))}
      <Shade at={[0, 0.02, 0]} size={1.3} k={0.75} />
    </group>
  );
};

/** Soft shadow on the ground, so things stand on it. */
export const Shade = ({ at, size, k = 0.7 }: { at: P3; size: number; k?: number }) => {
  const map = useGlow();
  return <mesh position={at} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}><planeGeometry args={[size, size]} /><meshBasicMaterial color="#000000" alphaMap={undefined} map={null} transparent opacity={k} depthWrite={false} onBeforeCompile={(sh) => {
    sh.uniforms.uM = { value: map };
    sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec2 vQ;\nvoid main() {\nvQ = uv;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying vec2 vQ;\nvoid main() {").replace("#include <opaque_fragment>", "float q = smoothstep(1.0, 0.0, length(vQ - 0.5) * 2.0); diffuseColor.a *= q;\n#include <opaque_fragment>");
  }} /></mesh>;
};

/** Sky: light at the horizon, a few long clouds, dark overhead. */
export const Sky = ({ cold }: { cold: boolean }) => {
  const map = useMemo(() => {
    const [W, H] = [1024, 512];
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    const down = g.createLinearGradient(0, 0, 0, H);
    (cold ? ["#071014", "#0B1D24", "#1B3C45", "#4A7A80"] : ["#0A0607", "#22120E", "#5B2F1B", "#B8692F"]).forEach((col, i) => down.addColorStop([0, 0.45, 0.8, 1][i], col));
    g.fillStyle = down;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) {
      const [x, y, w] = [rnd(i + 1) * W, H * (0.38 + 0.56 * rnd(i + 60)), 90 + 260 * rnd(i + 120)];
      const h = 5 + 13 * rnd(i + 180);
      const col = i % 3 ? (cold ? "6,16,20" : "24,9,6") : (cold ? "120,170,176" : "226,120,58");
      for (const wrap of [-W, 0, W]) { // the sky joins up with itself
        g.save();
        g.translate(x + wrap, y);
        g.scale(w, h);
        const r = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        r.addColorStop(0, `rgba(${col},${i % 3 ? 0.34 : 0.2})`);
        r.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = r;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    return t;
  }, [cold]);
  return (
    <group renderOrder={-2}>
      <mesh position={[0, 44, 0]} renderOrder={-2}><cylinderGeometry args={[150, 150, 100, 64, 1, true]} /><meshBasicMaterial map={map} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
      <mesh position={[0, 93.9, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={-3}><circleGeometry args={[151, 64]} /><meshBasicMaterial color={cold ? "#071014" : "#0A0607"} fog={false} depthWrite={false} /></mesh>
    </group>
  );
};

/** Toddy palm, the tree of Upper Burma. */
export const Palm = ({ at, h = 9, seed = 1, color = "#0E0B09" }: { at: P3; h?: number; seed?: number; color?: string }) => (
  <group position={at} rotation={[0, seed, (rnd(seed) - 0.5) * 0.12]}>
    <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.14, 0.24, h, 8]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
    {Array.from({ length: 22 }, (_, i) => {
      const [a, up] = [i * 2.4, mix(-0.5, 1.35, rnd(seed * 7 + i))];
      return (
        <group key={i} position={[0, h, 0]} rotation={[0, a, 0]}>
          <mesh position={[Math.cos(up) * 0.95, Math.sin(up) * 0.95, 0]} rotation={[0, 0, up - Math.PI / 2]} scale={[1, 1, 0.12]}><coneGeometry args={[0.42, 1.9, 5]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
        </group>
      );
    })}
  </group>
);

/** Earth or brick: rows of slightly different colour, with grain. */
export const useRows = (dark: [number, number, number], light: [number, number, number], rows: number, bricks: number, repeat: [number, number]) =>
  useMemo(() => {
    const N = 256;
    const data = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) {
      const row = Math.floor((y / N) * rows);
      for (let x = 0; x < N; x++) {
        const col = bricks ? Math.floor((x / N) * bricks + (row % 2) * 0.5) % bricks : 0;
        const inRow = ((y / N) * rows) % 1;
        const inBrick = bricks ? ((x / N) * bricks + (row % 2) * 0.5) % 1 : 0.5;
        const joint = bricks && (inRow < 0.13 || inBrick < 0.05) ? 0.62 : 1;
        const v = (0.3 + 0.4 * rnd(row * 31 + col * 7 + 3) + 0.3 * rnd(Math.floor(x / 3) + Math.floor(y / 3) * 91)) * joint;
        const i = (y * N + x) * 4;
        for (let c = 0; c < 3; c++) data[i + c] = mix(dark[c], light[c], v);
        data[i + 3] = 255;
      }
    }
    const m = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    m.wrapS = m.wrapT = THREE.RepeatWrapping;
    m.repeat.set(...repeat);
    m.magFilter = THREE.LinearFilter;
    m.minFilter = THREE.LinearMipmapLinearFilter;
    m.generateMipmaps = true;
    m.anisotropy = 4;
    m.colorSpace = THREE.SRGBColorSpace;
    m.needsUpdate = true;
    return m;
  }, []);

const pal = (cold: boolean) => (cold ? { fog: "#10252B", sky: "#7FB4BC", sun: "#A9D2D6", glow: "#8FC0C6", haze: "#8FC0C6", ground: "#141A17" } : { fog: "#2A150D", sky: "#C99A72", sun: "#FFC48C", glow: "#FF8A3A", haze: "#D9803F", ground: "#20130D" });

/** Low sun behind haze, hills and palms: the west bank at the end of the day. */
export const Evening = ({ cold, near = 14, far = 90, sun = [-16, 9, -80] as P3, hills = true, size = 60 }: { cold: boolean; near?: number; far?: number; sun?: P3; hills?: boolean; size?: number }) => {
  const c = pal(cold);
  return (
    <>
      <color attach="background" args={[cold ? "#071014" : "#0A0607"]} />
      <fog attach="fog" args={[c.fog, near, far]} />
      <hemisphereLight args={[c.sky, "#1A0E09", 0.7]} />
      <directionalLight position={[sun[0], sun[1] + 6, sun[2] * 0.4]} color={c.sun} intensity={2.2} />
      <Sky cold={cold} />
      <Glow at={sun} size={size} color={c.glow} opacity={0.5} />
      <Glow at={[sun[0], sun[1], sun[2] + 1]} size={size * 0.14} color={cold ? "#E0F2F2" : "#FFD9A0"} opacity={0.9} />
      {hills && Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[(i - 8) * 13 + rnd(i) * 6, -2, -76 - rnd(i + 5) * 8]} scale={[13 + rnd(i + 2) * 9, 5 + rnd(i + 9) * 6, 6]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color={cold ? "#0D1A1D" : "#1C0F0B"} roughness={1} /></mesh>
      ))}
    </>
  );
};

/** Dust thrown out along the ground from an impact, `s` seconds after it. */
const Dust = ({ s, color = "#C98E5C", r = 3, n = 30, reach = 7, y = 0.3 }: { s: number; color?: string; r?: number; n?: number; reach?: number; y?: number }) =>
  s <= 0 ? null : (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + rnd(i) * 0.4;
        const d = r + reach * (0.5 + rnd(i + 50) * 0.7) * (1 - Math.exp(-1.5 * s));
        const size = 2 + 5.5 * (1 - Math.exp(-1.2 * s)) * (0.6 + rnd(i + 80));
        return <Glow key={i} at={[Math.cos(a) * d, y + size * 0.36 + rnd(i + 9) * Math.min(1.6, s), Math.sin(a) * d * 0.8]} size={size} color={color} opacity={0.3 * Math.exp(-0.55 * s) * Math.min(1, s * 9)} />;
      })}
    </>
  );

/** Many small upright things, drawn in one go. */
export const useField = (n: number, place: (i: number) => { at: P3; s: P3; tilt?: number } | null, geometry: THREE.BufferGeometry, color: string) =>
  useMemo(() => {
    const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide }), n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const p = place(i);
      o.position.set(...(p?.at ?? [0, -50, 0]));
      o.scale.set(...(p?.s ?? [0.001, 0.001, 0.001]));
      o.rotation.set((rnd(i + 700) - 0.5) * (p?.tilt ?? 0), rnd(i + 300) * 6, (rnd(i + 500) - 0.5) * (p?.tilt ?? 0));
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.frustumCulled = false;
    return mesh;
  }, []);

// ---------------------------------------------------------------- the bell in its frame

const HANG = 0.95; // the lip above the ground
const REST = 0.42; // the same, on the low supports it stood on from 1839 to 1896
const FALL = 0.545; // slow motion: seconds of story per second of film

/** Old lime plaster over brick; `worn` is how much has come off. */
const usePlaster = (worn: number) =>
  useMemo(() => {
    const [W, H] = [256, 512];
    const data = new Uint8Array(W * H * 4);
    const soft = (x: number, y: number, c: number, k: number) => {
      const [i, j, u, v] = [Math.floor(x / c), Math.floor(y / c), (x / c) % 1, (y / c) % 1];
      const at = (a: number, b: number) => rnd(a * 13 + b * 71 + k);
      return mix(mix(at(i, j), at(i + 1, j), u * u * (3 - 2 * u)), mix(at(i, j + 1), at(i + 1, j + 1), u * u * (3 - 2 * u)), v * v * (3 - 2 * v));
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = 0.6 * soft(x, y, 64, 3) + 0.28 * soft(x, y, 21, 90) + 0.12 * soft(x, y, 7, 400);
      const bare = n < worn * 0.62;
      const edge = !bare && n < worn * 0.62 + 0.025;
      const row = Math.floor(y / 11);
      const joint = y % 11 < 2 || (x + (row % 2) * 13) % 26 < 2;
      const grit = 0.86 + 0.14 * rnd(x * 3 + y * 517);
      const stain = 0.72 + 0.28 * soft(x, y / 3, 30, 800);
      const c = bare ? (joint ? [58, 40, 30] : [96 + 22 * rnd(row * 31 + Math.floor((x + (row % 2) * 13) / 26)), 68, 52]) : edge ? [52, 40, 32] : [168 * stain, 154 * stain, 132 * stain];
      const i = (y * W + x) * 4;
      for (let k = 0; k < 3; k++) data[i + k] = c[k] * grit;
      data[i + 3] = 255;
    }
    const m = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
    m.magFilter = THREE.LinearFilter;
    m.minFilter = THREE.LinearMipmapLinearFilter;
    m.generateMipmaps = true;
    m.anisotropy = 4;
    m.colorSpace = THREE.SRGBColorSpace;
    m.needsUpdate = true;
    return m;
  }, [worn]);

const WAIST = 5.3; // where a pillar breaks
/** Brick pillars on both sides and the logs across them. `give` is how far they have broken. */
const Pillars = ({ give, old, drop }: { give: number; old: boolean; drop: number }) => {
  const skin = usePlaster(old ? 0.8 : 0.3);
  const plaster = <meshStandardMaterial map={skin} color="#A89880" roughness={0.95} />;
  return (
    <>
      {[-1, 1].map((d) => {
        const k = give * (d < 0 ? 1 : 0.7);
        return (
          <group key={d} position={[d * 4.55, 0, 0]}>
            <mesh position={[0, 0.2, 0]}><boxGeometry args={[2.5, 0.4, 2.9]} />{plaster}</mesh>
            <mesh position={[0, WAIST / 2, 0]}><boxGeometry args={[1.95, WAIST, 2.35]} />{plaster}</mesh>
            <group position={[d * 0.75 * k, WAIST - 0.55 * k, 0]} rotation={[0.05 * k * d, 0, -d * 0.2 * k]}>
              <mesh position={[0, (8.2 - WAIST) / 2, 0]}><boxGeometry args={[1.95, 8.2 - WAIST, 2.35]} />{plaster}</mesh>
              {!old && <mesh position={[0, 8.2 - WAIST + 0.1, 0]}><boxGeometry args={[2.3, 0.28, 2.7]} />{plaster}</mesh>}
            </group>
          </group>
        );
      })}
      {[0.34, 1.0].map((h, i) => (
        <Log key={h} a={[-5.9, HANG + UNDER + h - drop * 1.04 - 0.1 * give, 0]} b={[5.9, HANG + UNDER + h - drop * 0.96 + 0.1 * give, 0]} r={0.33} color={i ? "#6B4C35" : "#7E5C40"} />
      ))}
    </>
  );
};

/** Bricks thrown from the pillars, `s` seconds after they give way. */
const Bricks = ({ s }: { s: number }) =>
  s <= 0 ? null : (
    <>
      {Array.from({ length: 80 }, (_, i) => {
        const d = i % 2 ? 1 : -1;
        const [vx, vy, vz] = [(rnd(i) - 0.62) * 3.4 * d, 0.6 + 2.2 * rnd(i + 20), 0.2 + 1.5 * rnd(i + 40)];
        const k = 0.07 + 0.11 * rnd(i + 60);
        const y0 = 4.4 + 3.2 * rnd(i + 80);
        const land = (vy + Math.sqrt(vy * vy + 19.6 * (y0 - k * 0.5))) / 9.8;
        const u = Math.min(s, land);
        return <mesh key={i} position={[d * 3.9 + vx * u, Math.max(k * 0.5, y0 + vy * u - 4.9 * u * u), 1.0 + vz * u]} rotation={[u * 5 * rnd(i + 5), u * 4 + i, u * 6 * rnd(i + 7)]} scale={[k * 1.7, k * 0.8, k]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color={i % 3 ? "#6B4534" : "#8F826E"} roughness={1} /></mesh>;
      })}
    </>
  );

export const BellFrame = ({ shot, t }: SetProps) => {
  const cold = shot.tone === "cold";
  const state = shot.state ?? "hung";
  const steel = state === "steel" || state === "jacks";
  const lift = state === "jacks" ? ramp(t, shot.eventAt ?? 0.6, 3.4, INOUT) : 0;
  const bare = state === "bare" || state === "section";
  const T = shot.eventAt ?? 1.2;
  const s = state === "fall" ? Math.max(0, t - T) * FALL : 0;
  const down = Math.sqrt((2 * HANG) / 9.8);
  const landed = state === "fall" ? (t - T) - down / FALL : -1;
  const y = state === "ground" ? REST : state === "jacks" ? mix(REST, HANG, lift) : bare ? 0.08 : state !== "fall" ? HANG : s < down ? HANG - 4.9 * s * s : 0.08 * Math.abs(Math.sin(landed * 7)) * Math.exp(-landed * 5);
  const tilt = state === "fall" ? -0.03 * Math.min(1, Math.max(0, landed) * 6) : state === "ground" ? -0.012 : bare || state === "jacks" ? 0 : 0.003 * Math.sin(t * 0.7);
  const give = state === "ground" ? 0.12 : Math.min(1, s * s * 5.2); // the tops of the pillars break outwards
  const grass = useField(1500, (i) => {
    const [a, d] = [rnd(i) * 6.283, 2.9 + rnd(i + 40) ** 1.6 * 15];
    return { at: [Math.cos(a) * d, 0, Math.sin(a) * d], s: [1, 0.35 + rnd(i + 90) * 0.75, 1], tilt: 0.7 };
  }, useMemo(() => new THREE.ConeGeometry(0.03, 1, 3).translate(0, 0.5, 0), []), "#4B4A26");
  const leaves = useField(2600, (i) => { // fig trees have taken the pillars
    const d = i % 2 ? 1 : -1;
    const [cx, cy, cz, w] = [[4.9, 7.6, 0.2, 1.9], [5.6, 5.6, 0.9, 1.5], [4.3, 8.6, -0.3, 1.3], [5.9, 3.4, 1.1, 1.3], [6.4, 1.2, 1.4, 1.6]][i % 5];
    const [a, b, q] = [rnd(i) * 6.283, Math.acos(2 * rnd(i + 3000) - 1), Math.cbrt(rnd(i + 6000)) * w];
    return { at: [d * cx + Math.sin(b) * Math.cos(a) * q, Math.max(0.1, cy + Math.cos(b) * q * 0.9), cz + Math.sin(b) * Math.sin(a) * q * 0.8], s: [0.6 + rnd(i + 90), 0.6 + rnd(i + 90), 1], tilt: 3 };
  }, useMemo(() => new THREE.CircleGeometry(0.1, 7), []), "#3A4524");
  const lamp: P3 = shot.hideLamp ? [-4.6, 2.4, 5.2] : state === "ground" ? [-4.3, 0.75, 3.2] : [-4.1, 0.55, 3.4];
  return (
    <>
      <Evening cold={cold} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color={pal(cold).ground} roughness={1} /></mesh>
      <group position={[24, 0, -62]}><mesh position={[0, 11, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[20, 23, 22, 4]} /><meshStandardMaterial color={cold ? "#122023" : "#2A150D"} roughness={1} /></mesh></group>
      {[[-13, -17, 11], [-17, -23, 9], [15, -26, 12], [-26, -34, 13], [30, -30, 10], [9, -38, 10]].map(([x, z, h], i) => <Palm key={i} at={[x, 0, z]} h={h} seed={i + 2} />)}
      <pointLight position={[5, 4.5, 7]} color={cold ? "#A8D4D8" : "#FFE0BE"} intensity={cold ? 46 : 60} distance={26} decay={1.7} />
      <Shade at={[0, 0.03, 0]} size={mix(10.5, 8, y / HANG)} k={mix(0.95, 0.7, y / HANG)} />
      {!steel && !bare && [-1, 1].map((d) => <Shade key={d} at={[d * 4.55, 0.025, 0]} size={5.6} k={0.7} />)}
      <group position={[0, y, 0]} rotation={[tilt * 0.5, 0, tilt]}>{state === "section" ? <CutBell at={-0.25} open={1.5} /> : <GreatBell green={state === "ground" ? 0.34 : steel ? 0.3 : 0.12} words={state === "steel"} />}
        {!bare && state !== "jacks" && <Shackle color={steel ? "#3B342F" : undefined} />}
        {shot.chip && <mesh position={[Math.sin(-0.32) * 2.44, 0.02, Math.cos(-0.32) * 2.44]} rotation={[0.3, -0.32, 0.2]} scale={[0.36, 0.17, 0.16]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#170B05" roughness={1} /></mesh>}
      </group>
      {shot.chip && [[-1.75, 3.6, 0.2], [-1.3, 3.95, 0.11], [-2.25, 3.35, 0.08]].map(([x, z, k], i) => <group key={i}><Shade at={[x, 0.03, z]} size={k * 5} k={0.8} /><mesh position={[x, k * 0.45, z]} rotation={[0.4, i, 0.2]} scale={[k * 1.6, k * 0.6, k]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#C98A3A" metalness={0.6} roughness={0.4} /></mesh></group>)}

      {(state === "hung" || state === "fall" || state === "ground") && <Pillars give={give} old={state === "ground"} drop={HANG - y} />}
      {state === "fall" && <Bricks s={s} />}
      {steel && (
        <>
          {[-3.65, 3.65].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              {([[0.12, 0.85, 0.95, 0.24], [0.42, 0.52, 0.6, 0.4], [3.4, 0.36, 0.42, 6.2], [2.1, 0.5, 0.5, 0.14], [6.2, 0.52, 0.38, 0.34], [6.43, 0.62, 0.58, 0.14]] as const).map(([h, a, b, l], i) => <mesh key={i} position={[0, h, 0]}><cylinderGeometry args={[a, b, l, 36]} /><meshStandardMaterial color="#6A4A3A" metalness={0.35} roughness={0.62} /></mesh>)}
              <Shade at={[0, 0.03, 0]} size={3} />
            </group>
          ))}
          {[0.21, -0.21].map((z) => (
            <group key={z} position={[0, HANG + UNDER + 0.55, z]}>
              {[0.5, -0.5].map((h) => <mesh key={h} position={[0, h, 0]}><boxGeometry args={[8.9, 0.09, 0.36]} /><meshStandardMaterial color="#403831" roughness={0.75} metalness={0.2} /></mesh>)}
              <mesh><boxGeometry args={[8.9, 0.95, 0.07]} /><meshStandardMaterial color="#403831" roughness={0.75} metalness={0.2} /></mesh>
            </group>
          ))}
          {state === "jacks" && <Shackle y={HANG} color="#3B342F" />}
        </>
      )}
      {state === "jacks" && (
        <>
          {[-1.35, 1.35].map((z) => <Log key={z} a={[-3.55, y - 0.24, z]} b={[3.55, y - 0.24, z]} r={0.19} />)}
          {[-3.25, 3.25].flatMap((x) => [-1.35, 1.35].map((z) => (
            <group key={`${x}${z}`} position={[x, 0, z]}>
              <mesh position={[0, 0.02 + (y - 0.4) * 0.2, 0]}><cylinderGeometry args={[0.24, 0.32, Math.max(0.06, (y - 0.4) * 0.5), 20]} /><meshStandardMaterial color="#2B3130" metalness={0.75} roughness={0.45} /></mesh>
              <mesh position={[0, (y - 0.4) / 2, 0]}><cylinderGeometry args={[0.1, 0.1, Math.max(0.05, y - 0.4), 16]} /><meshStandardMaterial color="#8D9391" metalness={0.85} roughness={0.3} /></mesh>
              <mesh position={[0, Math.max(0.05, (y - 0.4) * 0.55), 0]} rotation={[0, lift * 14, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 1.3, 8]} /><meshStandardMaterial color="#8D9391" metalness={0.85} roughness={0.3} /></mesh>
              <Shade at={[0, 0.03, 0]} size={1.6} />
            </group>
          )))}
          {[[-3.9, 2.4], [3.95, 2.3], [-4.2, -2], [4.3, -1.9]].map(([x, z], i) => <Man key={i} at={[x, 0, z]} to={[Math.sign(x) * 3.2, Math.sign(z) * 1.3]} pose="push" />)}
        </>
      )}
      {state === "ground" && (
        <>
          <primitive object={grass} />
          <primitive object={leaves} />
          {Array.from({ length: 8 }, (_, i) => { const a = i * 0.785 + 0.2; return <mesh key={i} position={[Math.sin(a) * 2.2, REST / 2, Math.cos(a) * 2.2]} rotation={[0, a, 0]}><cylinderGeometry args={[0.24, 0.17, REST, 10]} /><meshStandardMaterial color="#8A7D69" roughness={1} /></mesh>; })}
        </>
      )}
      {state === "bare" && shot.people !== false && Array.from({ length: 9 }, (_, i) => { const a = -1.75 + i * 0.44; return Math.abs(a + 0.1) < 0.35 ? null : <Man key={i} at={[Math.sin(a) * 3.05, 0, Math.cos(a) * 3.05]} pose="push" />; })}
      {shot.people !== false && state !== "fall" && state !== "bare" && state !== "jacks" && (
        <>
          <Man at={[-3.5, 0, 2.7]} />
          {state !== "ground" && <><Man at={[3.5, 0, 2.2]} /><Man at={[4.2, 0, 2.7]} /></>}
        </>
      )}
      <Dust s={landed} />
      <Mist t={t} color={pal(cold).haze} y={0.4} n={14} z0={-10} z1={-52} size={22} opacity={0.09} />
      <Lamp at={lamp} t={t} power={shot.hideLamp ? 42 : steel ? 17 : 30} size={steel ? 1.1 : 2.4} hidden={shot.hideLamp} />
    </>
  );
};

// ---------------------------------------------------------------- casting

const SPOUTS: P3[] = [-1.25, -0.8, -0.35, 0.15, 0.6, 1.05].map((a) => [Math.sin(a) * 8.4, 2.35, -Math.cos(a) * 8.4]);

export const Foundry = ({ shot, t }: SetProps) => {
  const T = shot.eventAt ?? 0.8;
  const dead = shot.tone === "cold"; // the fires are out
  const offer = shot.state === "offer";
  const run = dead ? 0 : offer ? 1 : ramp(t, T, 2.4, INOUT);
  const heat = dead ? 0.05 : 0.35 + 0.65 * run;
  const clay = useRows([48, 28, 18], [104, 66, 42], 40, 0, [3, 1]);
  const map = useGlow();
  const flows = useMemo(() => SPOUTS.map(([x, y, z]) => new THREE.CatmullRomCurve3([[x, y, z], [x * 0.7, y - 0.35, z * 0.7], [x * 0.36, 1.62, z * 0.36], [x * 0.06, 1.42, z * 0.06]].map((p) => new THREE.Vector3(...(p as P3))))), []);
  const sparks = useMemo(() => new Float32Array(260 * 3), []);
  for (let i = 0; i < 260; i++) {
    const src = SPOUTS[i % 6];
    const life = (t * (0.35 + 0.4 * rnd(i)) + rnd(i + 70)) % 1;
    const mid = i % 3 === 0;
    sparks.set([(mid ? 0 : src[0]) + (rnd(i + 5) - 0.5) * 2.4 * life + Math.sin(t * 2 + i) * 0.16, (mid ? 1.5 : 2.5) + life * (3 + 3 * rnd(i + 8)), (mid ? 0 : src[2]) + (rnd(i + 11) - 0.5) * 2.4 * life], i * 3);
  }
  const hot = new THREE.Color("#FF7A1E").multiplyScalar(1.6);
  return (
    <>
      <color attach="background" args={["#120907"]} />
      <fog attach="fog" args={["#1C0D08", 12, 60]} />
      <hemisphereLight args={[dead ? "#6E9AA2" : "#7A4326", "#0A0504", dead ? 1.7 : 0.5]} />
      <directionalLight position={[-8, 9, -12]} color="#7FA9B4" intensity={dead ? 4.5 : 0.5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[160, 160]} /><meshStandardMaterial color="#24150E" roughness={1} /></mesh>
      <Shade at={[0, 0.02, 0]} size={13} k={0.8} />
      {flows.map((f, i) => { const p = f.getPoint(0.42); return <Log key={i} a={[p.x, 0, p.z]} b={[p.x, p.y - 0.15, p.z]} r={0.09} />; })}
      <mesh><latheGeometry args={[[V(3.6, -0.1), V(3.3, 0.35), V(2.8, 0.95), V(2.1, 1.32), V(0.9, 1.46), V(0.75, 1.36), V(0, 1.34)], 64]} /><meshStandardMaterial map={clay} roughness={1} /></mesh>
      <mesh position={[0, 1.43, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.78 * run + 0.01, 32]} /><meshBasicMaterial color={hot} fog={false} /></mesh>
      {SPOUTS.map(([x, y, z], i) => (
        <group key={i}>
          <group position={[x * 1.12, 0, z * 1.12]}>
            <mesh position={[0, 1.55, 0]}><cylinderGeometry args={[0.95, 1.35, 3.1, 24]} /><meshStandardMaterial map={clay} roughness={1} /></mesh>
            <Glow at={[0, 3.4, 0]} size={3.8} color="#FF8A2E" opacity={(dead ? 0.1 : 0.75) * flicker(t + i * 1.7)} />
            <mesh position={[0, 3.12, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.72, 24]} /><meshBasicMaterial color={dead ? "#2A0E07" : "#FFB45A"} fog={false} /></mesh>
          </group>
          <mesh position={[0, -0.1, 0]}><tubeGeometry args={[flows[i], 24, 0.24, 8]} /><meshStandardMaterial color="#3A2316" roughness={1} /></mesh>
          {run > 0.01 && <mesh position={[0, 0.08, 0]}><tubeGeometry args={[new THREE.CatmullRomCurve3(flows[i].getPoints(30).slice(0, Math.max(2, Math.round(31 * Math.min(1, run * 1.25))))), 26, 0.13, 8]} /><meshBasicMaterial color={hot} fog={false} /></mesh>}
        </group>
      ))}
      <pointLight position={[-5, 6, 12]} color="#FFC89A" intensity={dead ? 0 : 70} distance={30} decay={1.6} />
      <pointLight position={[0, 2.6, 0.4]} color="#FF7A22" intensity={150 * run * flicker(t)} distance={30} decay={1.7} />
      <pointLight position={[-4, 4.6, -5.5]} color="#FF8A35" intensity={90 * heat * flicker(t + 3)} distance={30} decay={1.7} />
      <pointLight position={[5, 4.6, -5]} color="#FF8A35" intensity={90 * heat * flicker(t + 7)} distance={30} decay={1.7} />
      <Glow at={[0, 1.8, 0]} size={7 * run + 0.1} color="#FF7A22" opacity={0.55 * run} />
      {([[-3.9, 2.6], [-4.7, 1.7], [3.8, 2.4], [-5.6, -3], [5.8, -1.6], [2.7, -6.2], [-2.6, -5.8]] as const).slice(0, dead ? 1 : 7).map(([x, z], i) => <Man key={i} at={[x, 0, z]} pose={offer && i % 2 === 0 ? "push" : "stand"} />)}
      {Array.from({ length: 16 }, (_, i) => <Glow key={i} at={[(rnd(i) - 0.5) * 22, 4 + ((t * 0.7 + rnd(i + 3) * 9) % 9), -7 - rnd(i + 6) * 9]} size={9 + 5 * rnd(i + 2)} color="#8A4A2A" opacity={0.09} />)}
      {offer && Array.from({ length: 34 }, (_, i) => {
        const life = (t * 0.42 + rnd(i + 21)) % 1;
        const a = -1.5 + 3 * rnd(i + 33);
        const d = mix(4.6, 0.25, life);
        return (
          <group key={i} position={[Math.sin(a) * d, mix(1.35, 1.5, life) + 3.4 * life * (1 - life), Math.cos(a) * d]} rotation={[t * 5 + i, t * 4 + i * 2, i]} scale={0.8 + 0.5 * rnd(i)}>
            <mesh>{i % 3 === 0 ? <cylinderGeometry args={[0.13, 0.13, 0.03, 20]} /> : <torusGeometry args={[0.13, i % 3 === 1 ? 0.032 : 0.018, 10, 28]} />}<meshStandardMaterial color="#FFC94A" emissive="#C77A12" emissiveIntensity={0.6} metalness={0.8} roughness={0.25} /></mesh>
          </group>
        );
      })}
      {dead && <Lamp at={[-3.4, 0.5, 3.4]} t={t} power={16} size={2} />}
      <points visible={!dead}><bufferGeometry><bufferAttribute attach="attributes-position" args={[sparks.slice(), 3]} /></bufferGeometry><pointsMaterial map={map} size={0.17} color="#FFB050" transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} /></points>
    </>
  );
};

// ---------------------------------------------------------------- the two boats

const L = 22;
/** A river boat: full amidships, both ends drawn up, the stern higher. Runs along z. */
const useHull = () =>
  useMemo(() => {
    const [U, W] = [44, 14];
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= U; i++) {
      const k = (i / U) * 2 - 1;
      const w = 1.75 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 2.6)), 0.6) + 0.05;
      const rim = 0.75 + (k < 0 ? 2.7 : 1.7) * Math.pow(Math.abs(k), 3.6);
      const keel = -0.95 + 1.7 * Math.pow(Math.abs(k), 4) + (k < 0 ? 1.4 : 0.7) * Math.pow(Math.abs(k), 9);
      for (let j = 0; j <= W; j++) {
        const a = (j / W) * Math.PI;
        pos.push(Math.cos(a) * w, mix(rim, keel, Math.pow(Math.sin(a), 0.8)), (k * L) / 2);
        if (i < U && j < W) { const q = i * (W + 1) + j; idx.push(q, q + 1, q + W + 1, q + 1, q + W + 2, q + W + 1); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

/** The floor inside the hull. */
const useFloor = () =>
  useMemo(() => {
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= 40; i++) {
      const k = ((i / 40) * 2 - 1) * 0.97;
      const w = (1.75 * Math.pow(1 - Math.pow(Math.abs(k), 2.6), 0.6) + 0.05) * 0.95 * (1 - 0.75 * Math.pow(Math.abs(k), 8));
      const y = 0.4 + 1.5 * Math.pow(Math.abs(k), 5);
      pos.push(-w, y, (k * L) / 2, w, y, (k * L) / 2);
      if (i < 40) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

const DECK = 1.5; // the bell's lip above the water
const TwinBoats = ({ crew = true, bell = true, rowing = 0 }: { crew?: boolean; bell?: boolean; rowing?: number }) => {
  const hull = useHull();
  const floor = useFloor();
  return (
    <group>
      {[-2.35, 2.35].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh geometry={hull}><meshStandardMaterial color="#5A3D29" roughness={0.85} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={floor}><meshStandardMaterial color="#38261A" roughness={1} side={THREE.DoubleSide} /></mesh>
          {crew && [-8, -6.2, 6, 7.8].map((z, i) => (
            <group key={z} position={[Math.sign(x) * 0.35, 0.45 + (Math.abs(z) > 7 ? 0.35 : 0), z]}>
              <Man at={[0, 0, 0]} turn={0} pose="push" />
              <Log a={[Math.sign(x) * 0.2, 1.5, 0.1]} b={[Math.sign(x) * (2.3 + 0.2 * Math.sin(rowing + i)), -1, 0.8 + 0.7 * Math.sin(rowing + i)]} r={0.045} color="#2A1A11" />
            </group>
          ))}
        </group>
      ))}
      {[-3, -1.5, 0, 1.5, 3].map((z) => <Log key={z} a={[-4.1, 1.05, z]} b={[4.1, 1.05, z]} r={0.21} />)}
      {[-2, 0, 2].map((x) => <Log key={x} a={[x, 1.32, -2.9]} b={[x, 1.32, 2.9]} r={0.13} color="#7A5232" />)}
      {bell && <group position={[0, DECK, 0]}><GreatBell /></group>}
    </group>
  );
};

/** One man and a small boat, for the quiet river. */
export const RowBoat = ({ t }: { t: number }) => {
  const hull = useHull();
  const floor = useFloor();
  return (
    <group position={[0, -0.09, 0]} rotation={[0, Math.PI / 2, 0]}>
      <group scale={[0.3, 0.36, 0.25]}>
        <mesh geometry={hull}><meshStandardMaterial color="#4A3020" roughness={0.9} side={THREE.DoubleSide} /></mesh>
        <mesh geometry={floor}><meshStandardMaterial color="#2C1D14" roughness={1} side={THREE.DoubleSide} /></mesh>
      </group>
      <Man at={[0, 0.16, 1.45]} turn={Math.PI} pose="push" s={0.72} />
      <Log a={[0.12, 1.25, 1.1]} b={[0.62, -0.4, 1.5 + 0.35 * Math.sin(t * 1.6)]} r={0.03} color="#5A3F28" />
    </group>
  );
};

export const Crossing = ({ shot, t }: SetProps) => {
  const cold = shot.tone === "cold";
  const c = pal(cold);
  const bob = 0.07 * Math.sin(t * 1.1);
  const lamp: P3 = [-8.4 + t * 0.5, 2.7 + bob, 2.6];
  return (
    <>
      <Evening cold={cold} near={26} far={120} sun={[-10, 11, -100]} size={78} />
      <Water t={t} lamp={lamp} pow={0.75} fog={c.fog} near={24} far={86} deep={cold ? "#04090B" : "#0D0705"} sky={cold ? "#2C565F" : "#9A5226"} />
      {[[-32, 11], [-37, 9], [31, 12], [36, 10], [42, 13], [-45, 12]].map(([x, h], i) => <Palm key={i} at={[x, 0, -62 + i * 2]} h={h} seed={i + 1} />)}
      {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[(i - 20) * 5.6 + rnd(i) * 3, 0, -66]} scale={[4.4, 1.2 + rnd(i + 4) * 2.4, 2]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={cold ? "#0D1A1D" : "#1A0D09"} roughness={1} /></mesh>)}
      <group position={[t * 0.5, bob, 0]} rotation={[0.012 * Math.sin(t * 0.8), Math.PI / 2 + 0.16, 0.012 * Math.sin(t * 0.9)]}><TwinBoats rowing={t * 2.1} /></group>
      <pointLight position={[8, 6, 12]} color={cold ? "#A8D4D8" : "#FFE0BE"} intensity={150} distance={40} decay={1.6} />
      <Mist t={t} color={c.haze} y={0.4} n={16} z0={-14} z1={-60} spread={42} size={26} opacity={0.09} />
      <Lamp at={lamp} t={t} power={34} size={2.6} hidden={shot.hideLamp} />
    </>
  );
};

// ---------------------------------------------------------------- lifting it with water

const HALF = 7, FLOOR = -3.2, CUT = 5, MOUTH = -30;
const LOW = -1.3, HIGH = 1.75, BEAM = HIGH + DECK + UNDER - 0.35;

/** One arm of the earth dam, built out from its bank; `w` is how far it has come. The people who build it walk on it. */
const DamArm = ({ d, w, t, moving, earth }: { d: number; w: number; t: number; moving: boolean; earth: JSX.Element }) => {
  const top = 1.4 * Math.min(1, w / 1.2);
  const g = useMemo(() => {
    const s = new THREE.Shape([V(-2.4, 0), V(0, top), V(w, top), V(w + 1.9, FLOOR), V(-2.4, FLOOR)]);
    return new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false }).translate(0, 0, -1.3);
  }, [w, top]);
  return (
    <group position={[d * HALF, 0, MOUTH + 1.5]}>
      {w > 0.05 && <mesh geometry={g} scale={[-d, 1, 1]}>{earth}</mesh>}
      {[-0.7, -3.1].map((back, i) => {
        const x = Math.max(-2.6 + back * 0.5, w + back - 0.2 * i);
        const y = x < -2.4 ? 0 : top * Math.min(1, (x + 2.4) / 2.4);
        return <Man key={i} at={[-d * x, y + (moving ? 0.07 * Math.abs(Math.sin(t * 8 + i * 2)) : 0), i ? 0.5 : -0.3]} turn={-d * Math.PI / 2} />;
      })}
    </group>
  );
};

/** The canal, cut open: water is let in, the boats rise, and the bell meets the beam. */
export const Canal = ({ shot, t, dur }: SetProps) => {
  const cold = shot.tone === "cold";
  const c = pal(cold);
  const state = shot.state ?? "rise";
  const T = shot.eventAt ?? (state === "drain" ? dur * 0.4 : 0.8);
  const span = Math.max(1, dur - T - 0.5);
  const [r0, r1] = shot.rise ?? [0, 1];
  const up = state === "rise" ? mix(r0, r1, ramp(t, T, span, INOUT)) : state === "drain" ? 1 : 0;
  const out = state === "drain" ? ramp(t, T, Math.min(3.4, span), INOUT) : 0;
  const level = mix(mix(LOW, HIGH, up), FLOOR + 0.25, out);
  const float = Math.max(level, FLOOR + 0.95) + 0.03 * Math.sin(t * 1.4) * (1 - out);
  const bank = state === "enter" ? 0 : 0.25 + Math.max(0, level + 0.6) * (1 - out) + 2.35 * out;
  const z = state === "enter" ? mix(-44, -6, ramp(t, 0, Math.max(1.5, T), (x) => x * (2 - x))) : -6;
  const dam = state === "enter" ? ramp(t, T - 0.8, Math.max(1.4, dur - T + 0.3), INOUT) : 1;
  const soil = useRows([40, 25, 17], [92, 60, 38], 26, 0, [4, 1]);
  const mound = useMemo(() => {
    const s = new THREE.Shape([V(0, 0), V(0.15, 1), V(1.7, 1), V(4.6, 0)]);
    return new THREE.ExtrudeGeometry(s, { depth: CUT - MOUTH, bevelEnabled: false }).translate(0, 0, MOUTH);
  }, []);
  const earth = <meshStandardMaterial map={soil} roughness={1} />;
  const lamp: P3 = [-8.7, 4.3, -2.6];
  return (
    <>
      <Evening cold={cold} near={30} far={110} sun={[-20, 14, -100]} size={74} />
      <Water t={t} lamp={[-6, 6, -40]} pow={0.35} fog={c.fog} near={40} far={96} deep={cold ? "#04090B" : "#0D0705"} sky={cold ? "#2C565F" : "#9A5226"} at={[0, LOW, MOUTH - 60]} size={[240, 120]} />
      {[-1, 1].map((d) => (
        <group key={d}>
          <mesh position={[d * (HALF + 30), -6, (CUT + MOUTH) / 2]}><boxGeometry args={[60, 12, CUT - MOUTH]} />{earth}</mesh>
          <mesh position={[d * (HALF + 30), 0.01, (CUT + MOUTH) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, CUT - MOUTH]} /><meshStandardMaterial color={c.ground} roughness={1} /></mesh>
          {bank > 0.02 && <mesh geometry={mound} position={[d * HALF, 0, 0]} scale={[d, bank, 1]}><meshStandardMaterial map={soil} roughness={1} side={THREE.DoubleSide} /></mesh>}
          {[-3.6, -8.4].map((pz) => <Log key={pz} a={[d * 9.3, -0.4, pz]} b={[d * 9.1, BEAM + 0.5, pz]} r={0.46} />)}
          <Log a={[d * 9.2, BEAM - 0.1, -9.6]} b={[d * 9.2, BEAM - 0.1, -2.4]} r={0.42} color="#583823" />
          <Log a={[d * 13.6, 0, -6]} b={[d * 9.3, BEAM * 0.72, -6]} r={0.26} color="#583823" />
        </group>
      ))}
      <mesh position={[0, FLOOR - 4.4, (CUT + MOUTH) / 2]}><boxGeometry args={[HALF * 2, 8.8, CUT - MOUTH]} />{earth}</mesh>
      {[0.68, 1.34].map((h) => <Log key={h} a={[-10.8, BEAM + h, -6]} b={[10.8, BEAM + h, -6]} r={0.33} color="#866446" />)}

      {/* The dam closing the mouth */}
      {state === "enter" && [-1, 1].map((d) => <DamArm key={d} d={d} w={HALF * dam} t={t} moving={dam > 0.01 && dam < 0.99} earth={earth} />)}
      {state !== "enter" && <group position={[0, 0, MOUTH + 1.5]}>
        <mesh position={[0, -0.9, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]}><cylinderGeometry args={[3.2, 6.4, 4.8 + bank * 1.6, 4]} />{earth}</mesh>
        <mesh position={[0, -0.9 + bank * 0.4, 0]}><boxGeometry args={[HALF * 2, 4.6 + bank * 0.9, 2.6]} />{earth}</mesh>
      </group>}

      {/* Water in the canal: its surface, and the cut face at the front */}
      {level > FLOOR + 0.3 && <Water t={t * 0.6} lamp={[lamp[0] + 2, lamp[1], lamp[2]]} pow={0.7} fog={c.fog} near={34} far={96} deep="#0A2A2E" sky="#5E9A98" at={[0, level, (CUT + MOUTH) / 2]} size={[HALF * 2 - 0.02, CUT - MOUTH - 0.05]} />}
      <mesh position={[0, (level + FLOOR) / 2, CUT - 0.03]}><planeGeometry args={[HALF * 2 - 0.02, Math.max(0.02, level - FLOOR)]} /><meshBasicMaterial color="#1B5F63" transparent opacity={0.6} depthWrite={false} fog={false} /></mesh>
      <mesh position={[0, level, CUT]}><boxGeometry args={[HALF * 2, 0.05, 0.05]} /><meshBasicMaterial color="#A6E2DC" fog={false} /></mesh>

      <group position={[0, float, z]}><TwinBoats bell={state !== "drain"} crew={state === "enter"} rowing={t * 2} /></group>
      {state === "drain" && <group position={[0, HIGH + DECK, -6]} rotation={[0, 0, 0.006 * Math.sin(t * 1.3)]}><GreatBell /></group>}
      <group position={[0, HIGH + DECK, -6]} rotation={[0, 0, out * 0.006 * Math.sin(t * 1.3)]}><Shackle color="#3F352D" /></group>

      {([[-12.4, 2.6], [-13.4, 0.8], [12.6, 1.6], [13.8, 3.2], [11.9, -12], [-12, -14]] as const).map(([x, pz], i) => <Man key={i} at={[x, 0, pz]} to={[0, z]} pose={i === 2 ? "raise" : "stand"} />)}
      {[[-26, -20, 11], [-31, -26, 13], [27, -24, 12], [33, -18, 10]].map(([x, pz, h], i) => <Palm key={i} at={[x, 0, pz]} h={h} seed={i + 3} />)}
      <pointLight position={[7, 9, 13]} color={cold ? "#A8D4D8" : "#FFE4C6"} intensity={cold ? 190 : 330} distance={50} decay={1.6} />
      <Mist t={t} color={c.haze} y={1} n={12} z0={-26} z1={-70} spread={44} size={26} opacity={0.08} />
      <Lamp at={lamp} t={t} power={40} size={2.4} hidden={shot.hideLamp} />
    </>
  );
};

// ---------------------------------------------------------------- the unfinished pagoda (1 unit = 5 m)

const TOP = 10;
const sideAt = (y: number) => mix(7.35, 6.65, y / TOP);
const GHOST: [number, number][] = [[6.2, 10], [6.0, 11.2], [5.5, 13], [4.7, 15.2], [3.6, 17.6], [2.6, 20], [1.7, 22.6], [1.0, 25.4], [0.45, 28], [0.02, 30.4]];
const CRACKS: [number, number][][] = [
  [[-2.6, 10], [-2.2, 8.7], [-2.9, 7.3], [-2.3, 6.1], [-2.8, 4.6], [-2.2, 3.2], [-2.5, 1.6], [-2.1, 0.2]],
  [[3.1, 10], [2.7, 8.4], [3.4, 7], [2.8, 5.4], [3.5, 3.7], [3.1, 2.2], [3.6, 0.4]],
  [[-5.6, 10], [-5.1, 8.8], [-5.6, 7.2], [-5, 5.5]],
  [[5.6, 10], [5.9, 8.2], [5.3, 6.6], [5.8, 5.2]],
  [[-2.3, 6.1], [-1.1, 5.4], [-0.2, 5.9]],
];

const Cracks = ({ k, wide }: { k: number; wide: number }) => {
  if (k <= 0) return null;
  const pos: number[] = [];
  CRACKS.forEach((line, c) => {
    const pts: [number, number, number][] = [];
    line.slice(0, -1).forEach(([x, y], i) => {
      const [u, v] = line[i + 1];
      for (let j = 0; j < 7; j++) pts.push([mix(x, u, j / 7) + (rnd(c * 90 + i * 9 + j) - 0.5) * 0.3, mix(y, v, j / 7), wide * (0.35 + 0.65 * rnd(c * 40 + i * 7 + j)) * (1 - 0.6 * ((i + j / 7) / line.length))]);
    });
    const n = Math.floor(pts.length * k);
    for (let i = 0; i + 1 < n; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      const p = (x: number, y: number) => [x, y, sideAt(y) + 0.03];
      pos.push(...p(a[0] - a[2], a[1]), ...p(b[0] - b[2], b[1]), ...p(a[0] + a[2], a[1]), ...p(a[0] + a[2], a[1]), ...p(b[0] - b[2], b[1]), ...p(b[0] + b[2], b[1]));
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return <mesh geometry={g}><meshBasicMaterial color="#070302" side={THREE.DoubleSide} /></mesh>;
};

const Block = ({ y, h, a, b, mat }: { y: number; h: number; a: number; b: number; mat: JSX.Element }) => (
  <mesh position={[0, y + h / 2, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[b * Math.SQRT2, a * Math.SQRT2, h, 4, 1]} />{mat}</mesh>
);

export const Paya = ({ shot, t, dur }: SetProps) => {
  const cold = shot.tone === "cold";
  const c = pal(cold);
  const state = shot.state ?? "plain";
  const T = shot.eventAt ?? 0.8;
  const brick = useRows([84, 44, 28], [170, 98, 62], 34, 14, [6, 4]);
  const grow = state === "build" ? ramp(t, T, Math.max(1.5, dur - T - 1.2), INOUT) : 1;
  const ghost = state === "ghost" ? ramp(t, T, 2.6, INOUT) : state === "build" ? 0.45 * ramp(t, dur - 1.4, 1) : 0;
  const crack = state === "quake" ? ramp(t, T, 1.7, linear) : state === "plain" ? 1 : 0;
  const mat = <meshStandardMaterial map={brick} color={cold ? "#8FA6A6" : "#FFFFFF"} roughness={0.95} />;
  const trim = <meshStandardMaterial color={cold ? "#6E8283" : "#B77A50"} roughness={0.95} />;
  const reach = mix(TOP, 30.4, ghost);
  const lamp: P3 = [-3.4, 0.55, 10.4];
  const line = (k: number) => <meshBasicMaterial color="#FFC04A" transparent opacity={0.85 * k} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />;
  return (
    <>
      <Evening cold={cold} near={30} far={120} sun={[-26, 14, -90]} size={70} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color={c.ground} roughness={1} /></mesh>
      <group position={[0, (grow - 1) * TOP, 0]}>
        <Block y={0} h={TOP} a={7.35} b={6.65} mat={mat} />
        {[2.2, 4.9, 7.4, 9.75].map((y) => <Block key={y} y={y} h={0.2} a={sideAt(y) + 0.13} b={sideAt(y) + 0.13} mat={trim} />)}
        <Cracks k={crack} wide={state === "plain" ? 0.14 : 0.17} />
        <group position={[0, 0, 7.35]}>
          <mesh position={[0, 1.6, 0]}><boxGeometry args={[2.7, 3.2, 0.5]} />{trim}</mesh>
          {[[0, 1.75], [0.42, 1.25], [0.84, 0.78], [1.26, 0.36]].map(([h, w]) => <mesh key={h} position={[0, 3.41 + h, 0]}><boxGeometry args={[w * 1.7, 0.42, 0.46]} />{trim}</mesh>)}
          <mesh position={[0, 1, 0.27]}><planeGeometry args={[0.95, 2]} /><meshBasicMaterial color="#080403" /></mesh>
        </group>
      </group>
      {[[0, 8.7, 0.5], [0.5, 9.6, 0.35], [1, 10.4, 0.2]].map(([, a, h], i) => <Block key={i} y={0} h={h} a={a} b={a} mat={trim} />)}
      {ghost > 0.01 && (
        <group>
          {GHOST.map(([r, y], i) => reach >= y && r > 0.1 ? <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.045, 6, 72]} />{line(ramp(reach, y, 1.5, linear))}</mesh> : null)}
          {Array.from({ length: 12 }, (_, j) => {
            const pts = GHOST.map(([r, y]) => [r, Math.min(y, reach)] as const).filter(([, y], i, all) => i === 0 || y > all[i - 1][1]);
            if (pts.length < 2) return null;
            const a = (j / 12) * Math.PI * 2;
            return <mesh key={j}><tubeGeometry args={[new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))), 40, 0.035, 5]} />{line(1)}</mesh>;
          })}
          <Glow at={[0, reach, 0]} size={7} color="#FFB03A" opacity={0.6} />
        </group>
      )}
      {state === "quake" && <Dust s={t - T - 0.3} r={7.5} reach={6} n={26} color="#B9794C" />}
      {state === "quake" && t > T && Array.from({ length: 26 }, (_, i) => {
        const s = (t - T - rnd(i) * 1.6) * 0.6;
        if (s <= 0) return null;
        const y = TOP - 0.3 - 0.98 * s * s * 5;
        return <mesh key={i} position={[(rnd(i + 3) - 0.5) * 13, Math.max(0.12, y), 7.4 + s * 1.3 * rnd(i + 5)]} rotation={[s * 5 * rnd(i), s * 4, i]}><boxGeometry args={[0.2 + 0.4 * rnd(i + 8), 0.2 + 0.2 * rnd(i + 9), 0.3]} />{trim}</mesh>;
      })}
      {[[-13, -4, 3.4], [-15.5, 1, 2.8], [14, -3, 3.6], [16.5, 2, 2.6], [-20, -14, 4], [22, -12, 4]].map(([x, z, h], i) => <group key={i} position={[x, 0, z]} scale={0.34}><Palm at={[0, 0, 0]} h={h * 3} seed={i + 1} /></group>)}
      {shot.people !== false && [[-2.6, 10.6], [-2.1, 10.9], [2.9, 11.2], [0.5, 9.3]].map(([x, z], i) => <group key={i} position={[x, 0, z]} scale={0.24}><Man at={[0, 0, 0]} turn={Math.PI + i * 0.3} /></group>)}
      <pointLight position={[6, 7, 20]} color={cold ? "#A8D4D8" : "#FFE0BE"} intensity={210} distance={44} decay={1.6} />
      <Mist t={t} color={c.haze} y={0.5} n={14} z0={-14} z1={-60} size={26} spread={40} opacity={0.09} />
      <Lamp at={lamp} t={t} power={14} size={1.5} hidden={shot.hideLamp} />
    </>
  );
};

// ---------------------------------------------------------------- a glass that breaks

const ROWS = 6, COLS = 14, GH = 0.62;
const rad = (y: number) => 0.2 + 0.06 * (y / GH);

export const Glass = ({ shot, t }: SetProps) => {
  const T = shot.eventAt ?? 1.4;
  const s = (t - T) * (t < T ? 1 : 0.24); // the fall at full speed, the break slowed down
  const drop = t < T ? Math.min(1.7, 4.9 * s * s) : 0;
  const lacquer = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2A0805", roughness: 0.34, metalness: 0.05 }), []);
  const pieces = useMemo(() => {
    const out: { g: THREE.BufferGeometry; c: P3; v: P3; w: P3 }[] = [];
    const corner = (i: number, j: number): [number, number] => [((i + (j > 0 && j < ROWS ? (rnd(i % COLS * 9 + j * 31) - 0.5) * 0.7 : 0)) / COLS) * Math.PI * 2, (Math.min(ROWS, Math.max(0, j + (j > 0 && j < ROWS ? (rnd((i % COLS) * 5 + j * 17) - 0.5) * 0.7 : 0))) / ROWS) * GH];
    const at = ([a, y]: [number, number], r = 0): THREE.Vector3 => new THREE.Vector3(Math.cos(a) * (rad(y) - r), y, Math.sin(a) * (rad(y) - r));
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const q = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)];
      for (const tri of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
        const [o, n] = [tri.map((p) => at(p)), tri.map((p) => at(p, 0.016))];
        const c = o[0].clone().add(o[1]).add(o[2]).divideScalar(3);
        const f = [o[0], o[1], o[2], n[2], n[1], n[0], o[0], n[0], o[1], o[1], n[0], n[1], o[1], n[1], o[2], o[2], n[1], n[2], o[2], n[2], o[0], o[0], n[2], n[0]].map((p) => p.clone().sub(c));
        const g = new THREE.BufferGeometry().setFromPoints(f);
        g.computeVertexNormals();
        const id = out.length;
        const push = 0.4 + 2.6 * rnd(id + 4) ** 1.6;
        out.push({ g, c: [c.x, c.y, c.z], v: [c.x * 5 * push, 0.4 + 2.1 * rnd(id + 8) + c.y * 1.4, c.z * 5 * push], w: [(rnd(id) - 0.5) * 22, (rnd(id + 1) - 0.5) * 22, (rnd(id + 2) - 0.5) * 22] });
      }
    }
    return out;
  }, []);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#DDF3F0", emissive: "#6FB4B0", emissiveIntensity: 0.2, roughness: 0.04, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false }), []);
  const broken = t >= T;
  return (
    <>
      <color attach="background" args={["#140907"]} />
      <fog attach="fog" args={["#140907", 5, 14]} />
      <hemisphereLight args={["#D9A070", "#1A0806", 0.5]} />
      <directionalLight position={[-3, 4, -3]} color="#FFE2B8" intensity={2.2} />
      <directionalLight position={[3, 2, -2]} color="#9FD6D8" intensity={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={lacquer}><planeGeometry args={[30, 30]} /></mesh>
      <Glow at={[-2.2, 1.8, -5]} size={6} color="#FF9A3C" opacity={0.5} />
      <Glow at={[2.6, 2.6, -7]} size={5} color="#FF7A2A" opacity={0.3} />
      <group position={[0, drop, 0]} rotation={broken ? [0, 0.4, 0] : [0.16 * Math.min(1, -s), 0.4, 0.2 * Math.min(1, -s)]}>
        {pieces.map(({ g, c, v, w }, i) => {
          const u = broken ? s : 0;
          const y = c[1] + v[1] * u - 4.9 * u * u;
          const land = y < 0.012;
          const stop = land ? (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * c[1])) / 9.8 : u;
          return <mesh key={i} geometry={g} material={glass} position={[c[0] + v[0] * stop, Math.max(0.012, y), c[2] + v[2] * stop]} rotation={[w[0] * stop, w[1] * stop, w[2] * stop]} />;
        })}
        {!broken && <mesh position={[0, 0.03, 0]} material={glass}><cylinderGeometry args={[0.198, 0.2, 0.06, 40]} /></mesh>}
      </group>
      <pointLight position={[1.4, 1.2, 1.8]} color="#FFD9A8" intensity={7} distance={8} decay={1.8} />
      <Lamp at={[-1.9, 0.75, -2.6]} t={t} power={6} size={1.5} />
    </>
  );
};

// ---------------------------------------------------------------- the Tsar Bell, Moscow, 1737

const CUT_Y = 1.95;
const UPPER = PROFILE.filter((p) => p.y >= CUT_Y);
const LOWER = [V(wallAt(CUT_Y), CUT_Y), ...PROFILE.filter((p) => p.y < CUT_Y), V(1.6, CUT_Y)];

/** A burning yard: tongues of flame, each a tall soft light that rises and thins. */
const Flames = ({ t }: { t: number }) => {
  const map = useGlow();
  return (
    <>
      {Array.from({ length: 150 }, (_, i) => {
        const life = (t * (0.8 + 0.7 * rnd(i)) + rnd(i + 40)) % 1;
        const x = (rnd(i + 80) - 0.5) * 24;
        const z = -6.5 - 4 * rnd(i + 90);
        const tall = 2.4 + 3.4 * Math.abs(Math.sin(x * 0.7 + 1)) * (0.6 + 0.4 * Math.sin(t * 2 + x));
        const w = (1.5 + rnd(i + 3)) * (1 - 0.75 * life);
        return (
          <sprite key={i} position={[x + 0.4 * Math.sin(t * 3 + i) * life, 0.55 * w + life * tall, z]} scale={[w, w * 2.3, 1]}>
            <spriteMaterial map={map} color={life < 0.3 ? "#FFC860" : life < 0.65 ? "#FF7A22" : "#C93A12"} blending={THREE.AdditiveBlending} transparent opacity={0.75 * (1 - life) * Math.min(1, life * 8)} depthWrite={false} fog={false} />
          </sprite>
        );
      })}
    </>
  );
};

export const Tsar = ({ shot, t }: SetProps) => {
  const T = shot.eventAt ?? 1.6;
  const k = ramp(t, T, 1.2, INOUT);
  const { map, bump } = usePatina(0.05, [7, 3]);
  const metal = <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.3} color="#A9A298" metalness={0.6} roughness={0.5} side={THREE.DoubleSide} />;
  const [at, gap] = [-0.2, 0.62];
  const steam = Math.max(0, t - T);
  return (
    <>
      <color attach="background" args={["#150A07"]} />
      <fog attach="fog" args={["#1B0D08", 14, 60]} />
      <hemisphereLight args={["#A2705A", "#0A0504", 0.5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[160, 160]} /><meshStandardMaterial color="#211712" roughness={1} /></mesh>
      <Flames t={t} />
      {Array.from({ length: 40 }, (_, i) => {
        const life = (t * (0.3 + 0.3 * rnd(i)) + rnd(i + 40)) % 1;
        const a = Math.PI + (rnd(i + 80) - 0.5) * 3.6;
        const d = 7.5 + 3 * rnd(i + 90);
        return <Glow key={i} at={[Math.sin(a) * d, 0.6 + life * 6.5, Math.cos(a) * d]} size={9 * (0.7 + rnd(i + 3))} color="#C2481A" opacity={0.16 * (1 - life)} />;
      })}
      {Array.from({ length: 9 }, (_, i) => <Log key={i} a={[-9 + i * 2.3, 0, -6 - 2 * rnd(i)]} b={[-8.4 + i * 2.3 + (rnd(i + 4) - 0.5) * 5, 4 + 4 * rnd(i + 7), -7 - 2 * rnd(i + 2)]} r={0.2} color="#1C120D" />)}
      <pointLight position={[-6, 4, -5]} color="#FF7A2A" intensity={190 * flicker(t)} distance={34} decay={1.7} />
      <pointLight position={[7, 5, -3]} color="#FF8A3A" intensity={150 * flicker(t + 4)} distance={34} decay={1.7} />
      <pointLight position={[-4, 5, 10]} color="#FFD2A6" intensity={95} distance={30} decay={1.7} />
      <Shade at={[0, 0.03, 0]} size={13} k={0.9} />
      <group scale={1.33}>
        <mesh><latheGeometry args={[UPPER, 128]} />{metal}</mesh>
        <mesh><latheGeometry args={[LOWER, 110, at + gap / 2, Math.PI * 2 - gap]} />{metal}</mesh>
        {[2.5, 2.6, 2.98, 3.08].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[wallAt(y) + 0.005, 0.034, 8, 128]} />{metal}</mesh>)}
        <mesh position={[0, 3.82, 0]}><cylinderGeometry args={[0.52, 0.72, 0.36, 40]} />{metal}</mesh>
        {[0, 1].map((i) => <mesh key={i} position={[0, 4.3, 0]} rotation={[0, i * (Math.PI / 2), 0]}><torusGeometry args={[0.46, 0.17, 14, 40]} />{metal}</mesh>)}
        <group position={[Math.sin(at) * 1.35 * k, 0.05 * k, Math.cos(at) * 1.35 * k]} rotation={[0.2 * k, -0.16 * k, 0]}><mesh><latheGeometry args={[LOWER, 24, at - gap / 2, gap]} /><meshStandardMaterial color="#573821" metalness={0.55} roughness={0.55} side={THREE.DoubleSide} /></mesh></group>
      </group>
      {Array.from({ length: 30 }, (_, i) => {
        const s = steam - rnd(i) * 1.4;
        if (s <= 0) return null;
        return <Glow key={i} at={[(rnd(i + 7) - 0.5) * 6, 1 + s * (1.4 + rnd(i + 5)) + 2 * rnd(i + 2), 2.4 + rnd(i + 6)]} size={2 + 3 * s} color="#D9CFC6" opacity={0.2 * Math.exp(-0.7 * s) * Math.min(1, s * 5)} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- the white pagoda of Mingun

// Modelled on photographs of 2006 and 2014 (Wikimedia Commons, "Hsinbyume"): seven white terraces
// with waving rails and little shrines, and a tall round drum with a spire above them.

const TERRACES = Array.from({ length: 7 }, (_, i) => ({ r: 10.6 - i * 1.0, waves: 44 - i * 4, shrines: 18 - i * 1 }));
const RISE = 0.5;

/** One waving rail: a thick white rope of plaster that runs up and down round the terrace. */
const railCurve = (r: number, waves: number) => {
  const n = waves * 8;
  const points = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return new THREE.Vector3(Math.sin(a) * r, 0.37 + 0.25 * Math.cos(a * waves), Math.cos(a) * r);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), waves * 12, 0.13, 7, true);
};

const copies = (geo: THREE.BufferGeometry, color: string, n: number, place: (i: number) => { a: number; r: number; y: number }) => {
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.92 }), n);
  const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) {
    const { a, r, y } = place(i);
    o.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    o.rotation.set(0, a, 0);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
  m.frustumCulled = false;
  return m;
};

const Terrace = ({ r, waves, shrines, color }: { r: number; waves: number; shrines: number; color: string }) => {
  const parts = useMemo(() => {
    const at = (y: number, out = 0) => (i: number) => ({ a: ((i + 0.5) / shrines) * Math.PI * 2, r: r - 0.1 + out, y });
    const roof = new THREE.ConeGeometry(0.44, 0.34, 4).rotateY(Math.PI / 4);
    return [
      new THREE.Mesh(railCurve(r, waves), new THREE.MeshStandardMaterial({ color, roughness: 0.92 })),
      copies(new THREE.BoxGeometry(0.56, 0.94, 0.5), color, shrines, at(0.5)),
      copies(roof, color, shrines, at(1.12)),
      copies(new THREE.ConeGeometry(0.08, 0.34, 8), color, shrines, at(1.4)),
      copies(new THREE.PlaneGeometry(0.24, 0.52), "#1A1614", shrines, at(0.5, 0.256)),
      copies(new THREE.CircleGeometry(0.12, 3, Math.PI / 6 + Math.PI / 3), "#1A1614", shrines, at(0.79, 0.256)),
    ];
  }, [r, waves, shrines, color]);
  return (
    <>
      {parts.map((m, i) => <primitive key={i} object={m} />)}
      <mesh position={[0, RISE / 2, 0]}><cylinderGeometry args={[r - 0.3, r - 0.3, RISE, 96]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
    </>
  );
};

const DRUM = [V(0, 0), V(2.35, 0), V(2.35, 1.5), V(2.5, 1.56), V(2.5, 1.7), V(1.86, 1.72), V(1.86, 2.5), V(1.98, 2.56), V(1.98, 2.66), V(1.62, 2.7), V(1.62, 2.86), V(1.42, 2.9), V(1.42, 3.04), V(1.24, 3.08)];
const DOME = new THREE.SplineCurve([V(1.24, 3.08), V(1.16, 3.5), V(0.92, 3.86), V(0.58, 4.12), V(0.42, 4.4), V(0.32, 4.9), V(0.2, 5.6), V(0.13, 6.0)]).getPoints(40);

/** The round tower above the terraces, with its crown of small spires. */
const Drum = ({ color }: { color: string }) => {
  const parts = useMemo(() => [
    copies(new THREE.ConeGeometry(0.1, 0.46, 8), color, 34, (i) => ({ a: (i / 34) * Math.PI * 2, r: 2.42, y: 1.92 })),
    copies(new THREE.ConeGeometry(0.08, 0.36, 8), color, 26, (i) => ({ a: (i / 26) * Math.PI * 2, r: 1.9, y: 2.84 })),
    copies(new THREE.PlaneGeometry(0.16, 0.3), "#4B4A48", 34, (i) => ({ a: ((i + 0.5) / 34) * Math.PI * 2, r: 2.36, y: 1.24 })),
  ], [color]);
  return (
    <>
      <mesh><latheGeometry args={[[...DRUM, ...DOME], 72]} /><meshStandardMaterial color={color} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {parts.map((m, i) => <primitive key={i} object={m} />)}
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 6.0 + i * 0.17, 0]}><cylinderGeometry args={[0.17 - i * 0.028, 0.24 - i * 0.036, 0.12, 20]} /><meshStandardMaterial color="#C9952E" metalness={0.7} roughness={0.35} /></mesh>)}
      <mesh position={[0, 7.1, 0]}><coneGeometry args={[0.035, 0.7, 8]} /><meshStandardMaterial color="#C9952E" metalness={0.7} roughness={0.35} /></mesh>
    </>
  );
};

/** A gable with flame-shaped edges, as over Burmese gates and stairs. */
const flameGable = (w: number, h: number) => {
  const g = new THREE.Shape();
  const n = 6;
  g.moveTo(-w / 2, 0);
  for (let i = 0; i < n; i++) {
    const [u, v] = [i / n, (i + 1) / n];
    const x = (k: number) => (-w / 2) * (1 - k) ** 1.15;
    g.quadraticCurveTo(x(u) - w * 0.07, h * (u + 0.09), x(u) - w * 0.035, h * (u + 0.2));
    g.lineTo(x(v), h * v);
  }
  for (let i = n; i > 0; i--) {
    const [u, v] = [i / n, (i - 1) / n];
    const x = (k: number) => (w / 2) * (1 - k) ** 1.15;
    g.lineTo(x(v) + w * 0.035, h * (v + 0.2));
    g.quadraticCurveTo(x(v) + w * 0.07, h * (v + 0.09), x(v), h * v);
    void u;
  }
  return new THREE.ExtrudeGeometry(g, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 1 });
};

const Gate = ({ color }: { color: string }) => {
  const gables = useMemo(() => [flameGable(2.5, 1.9), flameGable(1.9, 1.7), flameGable(1.5, 1.5)], []);
  const white = <meshStandardMaterial color={color} roughness={0.92} />;
  return (
    <group position={[0, 0, 10.9]} scale={[0.84, 0.92, 1]}>
      {[-0.92, 0.92].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.95, 0]}><boxGeometry args={[0.44, 1.9, 0.9]} />{white}</mesh>
          <mesh position={[x, 1.92, 0]}><boxGeometry args={[0.6, 0.14, 1.04]} />{white}</mesh>
          <mesh position={[x, 0.1, 0]}><boxGeometry args={[0.62, 0.2, 1.06]} />{white}</mesh>
        </group>
      ))}
      <mesh position={[0, 1.86, 0]}><boxGeometry args={[1.5, 0.3, 0.8]} />{white}</mesh>
      <mesh position={[0, 0.86, -0.2]}><planeGeometry args={[1.45, 1.75]} /><meshBasicMaterial color="#0B0908" /></mesh>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.1 + i * 0.16, 0.1 - i * 0.1]}><boxGeometry args={[1.36, 0.2, 0.3]} /><meshStandardMaterial color={color} roughness={1} /></mesh>)}
      {gables.map((g, i) => <mesh key={i} geometry={g} position={[0, 1.96 + i * 0.95, 0.1 - i * 2.1]}>{white}</mesh>)}
      {[1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[0, 0.9 + i * 0.5, -i * 1.05]}><boxGeometry args={[1.5, 1.6, 1.1]} />{white}</mesh>)}
    </group>
  );
};

export const WhitePagoda = ({ shot, t }: SetProps) => {
  const cold = shot.tone === "cold";
  const c = pal(cold);
  const quake = shot.state === "quake";
  const T = shot.eventAt ?? 1.2;
  const s = quake ? Math.max(0, t - T) : 0;
  const drop = Math.min(1, (s * 0.62) ** 2);
  const plaster = cold ? "#A9B8B8" : "#CDBFA8";
  const white = <meshStandardMaterial color={plaster} roughness={0.92} />;
  const lamp: P3 = [-3.4, 0.7, 13.6];
  return (
    <>
      <Evening cold={cold} near={26} far={110} sun={[-26, 14, -90]} size={70} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color={c.ground} roughness={1} /></mesh>
      <Shade at={[0, 0.03, 0]} size={30} k={0.7} />
      {TERRACES.map((k, i) => {
        const fall = i > 2 ? drop * (i - 2) * 0.36 : 0;
        return (
          <group key={i} position={[drop * (i > 2 ? 0.12 * i * Math.sin(i) : 0), i * RISE - fall, 0]} rotation={[drop * (i > 2 ? 0.02 * i : 0), 0, drop * (i > 2 ? -0.026 * i : 0)]}>
            <Terrace {...k} color={plaster} />
          </group>
        );
      })}
      <group position={[drop * 1.5, 7 * RISE - drop * 3.1, drop * 0.9]} rotation={[drop * 0.24, 0, -drop * 0.62]}><Drum color={plaster} /></group>
      <Gate color={plaster} />
      {quake && Array.from({ length: 60 }, (_, i) => {
        const u = s - rnd(i) * 1.5;
        if (u <= 0) return null;
        const a = rnd(i + 5) * 3.14;
        const d = 2.5 + rnd(i + 9) * 3 + u * (1 + 1.8 * rnd(i + 12));
        const y = 4.4 + rnd(i + 14) * 3 + 0.6 * u - 3.4 * u * u;
        return <mesh key={i} position={[Math.cos(a) * d, Math.max(0.15 + Math.max(0, (9 - d) * 0.45), y), Math.sin(a) * d]} rotation={[u * 4 * rnd(i), u * 3, i]}><boxGeometry args={[0.25 + 0.5 * rnd(i + 8), 0.2 + 0.25 * rnd(i + 3), 0.3]} />{white}</mesh>;
      })}
      <Dust s={s - 0.5} r={4} reach={8} n={40} y={1.2} color={cold ? "#9DB4B4" : "#CDB79A"} />
      {shot.people !== false && [[-2.7, 14.4], [2.6, 14.9]].map(([x, z], i) => <Man key={i} at={[x, 0, z]} s={0.62} turn={Math.PI} />)}
      <pointLight position={[6, 8, 19]} color={cold ? "#CFE6E8" : "#FFE6CC"} intensity={200} distance={44} decay={1.6} />
      <Mist t={t} color={c.haze} y={0.5} n={14} z0={-14} z1={-60} size={26} spread={40} opacity={0.08} />
      <Lamp at={lamp} t={t} power={16} size={1.8} hidden={shot.hideLamp} />
    </>
  );
};

// ---------------------------------------------------------------- a shellac record playing

export const Gramophone = ({ t }: SetProps) => {
  const disc = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0E0B0A";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 150; i++) {
      g.strokeStyle = `rgba(255,225,190,${i % 25 === 0 ? 0.02 : 0.05 + 0.1 * rnd(i)})`;
      g.lineWidth = i % 25 === 0 ? 4 : 1;
      g.beginPath();
      g.arc(512, 512, 196 + i * 2.05, 0, 7);
      g.stroke();
    }
    g.fillStyle = "#9C2413";
    g.beginPath(); g.arc(512, 512, 172, 0, 7); g.fill();
    g.strokeStyle = "#E5A62E";
    for (const [r, w] of [[160, 5], [148, 2], [60, 2]]) { g.lineWidth = w; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }
    g.fillStyle = "#E5A62E";
    for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; g.beginPath(); g.arc(512 + Math.cos(a) * 104, 512 + Math.sin(a) * 104, i % 6 === 0 ? 13 : 6, 0, 7); g.fill(); }
    g.fillStyle = "#0E0B0A";
    g.beginPath(); g.arc(512, 512, 10, 0, 7); g.fill();
    const m = new THREE.CanvasTexture(c);
    m.colorSpace = THREE.SRGBColorSpace;
    m.anisotropy = 8;
    return m;
  }, []);
  const sheen = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    const r = g.createConicGradient(0.6, 256, 256);
    ([[0, 0], [0.06, 0.5], [0.12, 0], [0.45, 0], [0.55, 0.6], [0.64, 0], [1, 0]] as const).forEach(([p, v]) => r.addColorStop(p, `rgba(255,190,120,${v})`));
    g.fillStyle = r;
    g.beginPath(); g.arc(256, 256, 252, 0, 7); g.arc(256, 256, 90, 0, 7, true); g.fill();
    return new THREE.CanvasTexture(c);
  }, []);
  const steel = <meshStandardMaterial color="#B08A4A" metalness={0.85} roughness={0.3} />;
  const swing = 0.62 + 0.012 * t;
  return (
    <>
      <color attach="background" args={["#0E0706"]} />
      <fog attach="fog" args={["#0E0706", 5, 15]} />
      <hemisphereLight args={["#B58A66", "#150805", 0.55]} />
      <pointLight position={[-2.2, 2.6, -1.6]} color="#FFC58A" intensity={22} distance={12} decay={1.8} />
      <pointLight position={[2.4, 2.2, 2.4]} color="#FFE2C2" intensity={9} distance={10} decay={1.8} />
      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#2C0C07" roughness={0.5} /></mesh>
      <mesh position={[0, -0.1, 0]}><boxGeometry args={[4.5, 0.2, 3.9]} /><meshStandardMaterial color="#4A2A18" roughness={0.6} /></mesh>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[1.62, 1.62, 0.05, 96]} /><meshStandardMaterial color="#17100D" roughness={0.6} /></mesh>
      <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, -t * 2.6]}><circleGeometry args={[1.56, 128]} /><meshStandardMaterial map={disc} roughness={0.42} metalness={0.1} /></mesh>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.56, 96]} /><meshBasicMaterial map={sheen} transparent opacity={0.4} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.025, 0.025, 0.12, 12]} />{steel}</mesh>
      <group position={[1.95, 0, -1.4]} rotation={[0, swing, 0]}>
        <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.16, 0.22, 0.46, 28]} />{steel}</mesh>
        <mesh position={[-1.02, 0.42, 0.24]} rotation={[0, 0.23, Math.PI / 2]}><cylinderGeometry args={[0.055, 0.075, 2.1, 18]} />{steel}</mesh>
        <mesh position={[-2.02, 0.31, 0.47]} rotation={[Math.PI / 2, 0, 0.3]}><cylinderGeometry args={[0.2, 0.2, 0.09, 32]} />{steel}</mesh>
        <mesh position={[-2.05, 0.16, 0.48]}><cylinderGeometry args={[0.012, 0.006, 0.17, 8]} />{steel}</mesh>
      </group>
      <Glow at={[-3.4, 2.3, -5]} size={6} color="#FF9A3C" opacity={0.45 * flicker(t)} />
      <Glow at={[3.6, 1.7, -6]} size={4} color="#FF7A2A" opacity={0.25} />
    </>
  );
};
