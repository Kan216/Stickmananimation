import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd, useShot } from "../lib";
import type { WorldShot } from "../types";

// Built places lit by one lamp. Everything is a function of the shot time, so frames can be
// rendered in any order. To add a place: write a component, add it to SETS and to WorldShot.

const V = (x: number, y: number) => new THREE.Vector2(x, y);
const BELL = [V(0, 1.72), V(0.34, 1.7), V(0.52, 1.55), V(0.58, 1.2), V(0.64, 0.7), V(0.78, 0.25), V(0.98, 0.02), V(0.98, -0.08), V(0.86, -0.08), V(0.66, 0.24), V(0.5, 0.7)];
const STUPA = [V(2.3, 0), V(2.3, 0.35), V(2.0, 0.36), V(2.0, 0.7), V(1.7, 0.72), V(1.7, 1.05), V(1.35, 1.1), V(1.28, 1.5), V(1.0, 2.0), V(0.72, 2.3), V(0.5, 2.55), V(0.42, 2.95), V(0.3, 3.4), V(0.2, 3.9), V(0.24, 4.0), V(0.1, 4.5), V(0.02, 5.2)];

/** Cast bronze: pitted, with green patina gathered in the hollows. */
const usePatina = (green: number) =>
  useMemo(() => {
    const N = 256;
    const grid = (cell: number, seed: number) => (x: number, y: number) => {
      const cols = N / cell;
      const gx = x / cell, gy = y / cell, ix = Math.floor(gx), iy = Math.floor(gy);
      const fx = gx - ix, fy = gy - iy;
      const at = (a: number, b: number) => rnd(((a % cols) + cols) % cols + (((b % cols) + cols) % cols) * 97 + seed);
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      return mix(mix(at(ix, iy), at(ix + 1, iy), sx), mix(at(ix, iy + 1), at(ix + 1, iy + 1), sx), sy);
    };
    const [big, mid, fine] = [grid(64, 1), grid(16, 500), grid(4, 900)];
    const color = new Uint8Array(N * N * 4);
    const bump = new Uint8Array(N * N * 4);
    const bronze = [122, 82, 38], moss = [92, 122, 98], dark = [44, 34, 24];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const v = 0.5 * big(x, y) + 0.32 * mid(x, y) + 0.18 * fine(x, y);
      const g = Math.min(1, Math.max(0, (v - (0.62 - green * 0.4)) * 5));
      const d = Math.min(1, Math.max(0, (0.42 - v) * 4));
      const i = (y * N + x) * 4;
      for (let c = 0; c < 3; c++) color[i + c] = mix(mix(bronze[c], moss[c], g * green), dark[c], d * 0.8);
      const h = 255 * (0.35 * mid(x, y) + 0.65 * fine(x, y));
      bump[i] = bump[i + 1] = bump[i + 2] = h;
      color[i + 3] = bump[i + 3] = 255;
    }
    const tex = (data: Uint8Array<ArrayBuffer>, srgb: boolean) => {
      const m = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
      m.wrapS = m.wrapT = THREE.RepeatWrapping;
      m.repeat.set(3, 1.5);
      m.magFilter = m.minFilter = THREE.LinearFilter;
      if (srgb) m.colorSpace = THREE.SRGBColorSpace;
      m.needsUpdate = true;
      return m;
    };
    return { map: tex(color, true), bump: tex(bump, false) };
  }, [green]);

const useGlow = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.12, "rgba(255,255,255,0.55)");
    r.addColorStop(0.4, "rgba(255,255,255,0.12)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }, []);

const Glow = ({ at, size, color, opacity = 1 }: { at: [number, number, number]; size: number; color: string; opacity?: number }) => {
  const map = useGlow();
  return (
    <sprite position={at} scale={[size, size, 1]}>
      <spriteMaterial map={map} color={color} blending={THREE.AdditiveBlending} transparent opacity={opacity} depthWrite={false} fog={false} />
    </sprite>
  );
};

const flicker = (t: number) => 0.9 + 0.06 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 23.7);

/** Lamp on a boat, in a hand or hung from a post. */
const Lamp = ({ at, t, power = 26, size = 2.6, hidden = false }: { at: [number, number, number]; t: number; power?: number; size?: number; hidden?: boolean }) => (
  <group>
    <pointLight position={at} color="#FF9A3C" intensity={power * flicker(t)} distance={26} decay={1.7} />
    <mesh position={at} visible={!hidden}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshBasicMaterial color="#FFB95A" fog={false} />
    </mesh>
    <Glow at={at} size={size} color="#FF9A3C" opacity={0.85 * flicker(t)} />
  </group>
);

const BELL_CURVE = new THREE.SplineCurve(BELL).getPoints(90);

const Bell = ({ rough = 0.42, green = 0.25 }: { rough?: number; green?: number }) => {
  const { map, bump } = usePatina(green);
  const metal = <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.7} metalness={mix(0.75, 0.25, green)} roughness={rough} side={THREE.DoubleSide} />;
  return (
    <group>
      <mesh><latheGeometry args={[BELL_CURVE, 96]} />{metal}</mesh>
      {[0.3, 0.36, 0.62, 1.3, 1.36].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[[0.77, 0.748, 0.665, 0.575, 0.568][i], 0.014, 8, 96]} />{metal}
        </mesh>
      ))}
      {[0, 1].map((i) => (
        <mesh key={i} position={[0, 1.84, 0]} rotation={[0, i * (Math.PI / 2), 0]}><torusGeometry args={[0.17, 0.055, 12, 32]} />{metal}</mesh>
      ))}
    </group>
  );
};

const FIGURE = [V(0.27, 0), V(0.25, 0.35), V(0.21, 0.8), V(0.2, 0.98), V(0.25, 1.2), V(0.24, 1.36), V(0.12, 1.45), V(0.07, 1.52), V(0, 1.53)];

/** Someone seen from behind, only as an outline: we never show a face we do not have. */
const Figure = ({ at, turn = 0 }: { at: [number, number, number]; turn?: number }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <mesh scale={[1, 1, 0.68]}><latheGeometry args={[FIGURE, 28]} /><meshStandardMaterial color="#0C0908" roughness={1} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 1.64, 0]} scale={[0.9, 1.1, 1]}><sphereGeometry args={[0.13, 18, 14]} /><meshStandardMaterial color="#0C0908" roughness={1} /></mesh>
    <mesh position={[-0.3, 1.12, 0.04]} rotation={[0, 0, -0.72]}><capsuleGeometry args={[0.05, 0.36, 4, 10]} /><meshStandardMaterial color="#0C0908" roughness={1} /></mesh>
  </group>
);

const waterVert = `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const waterFrag = `
varying vec3 vW; uniform float uT; uniform vec3 uLamp; uniform float uPow; uniform vec3 uDeep; uniform vec3 uSky; uniform vec3 uFog; uniform float uNear; uniform float uFar;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float wave(vec2 p){ return 0.55*n(p*vec2(0.9,2.0)+vec2(uT*0.25,uT*0.5)) + 0.3*n(p*vec2(2.1,4.6)-vec2(uT*0.4,uT*0.3)) + 0.15*n(p*vec2(6.0,11.0)+uT*0.7); }
void main(){
  vec3 v = cameraPosition - vW; float d = length(v); v /= d;
  float e = 0.05; float a = wave(vW.xz);
  float amp = 0.34 / (1.0 + d*0.05);
  vec3 N = normalize(vec3((a-wave(vW.xz+vec2(e,0.0)))/e*amp, 1.0, (a-wave(vW.xz+vec2(0.0,e)))/e*amp));
  float fres = pow(1.0-max(dot(N,v),0.0), 4.0);
  vec3 col = mix(uDeep, uSky, clamp(fres,0.0,1.0)*0.85);
  vec3 L = uLamp - vW; float ld = length(L); L /= ld;
  vec3 R = reflect(-v, N);
  float s = pow(max(dot(R,L),0.0), 90.0)*2.4 + pow(max(dot(R,L),0.0), 14.0)*0.22;
  col += vec3(1.0,0.56,0.2) * uPow * (s/(1.0+ld*0.035) + 0.32/(1.0+ld*ld*0.5));
  col = mix(col, uFog, smoothstep(uNear, uFar, d));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const Water = ({ t, lamp, pow, fog, near, far }: { t: number; lamp: [number, number, number]; pow: number; fog: string; near: number; far: number }) => {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({
      vertexShader: waterVert, fragmentShader: waterFrag,
      uniforms: { uT: { value: 0 }, uLamp: { value: new THREE.Vector3() }, uPow: { value: 1 }, uDeep: { value: new THREE.Color("#04090B") }, uSky: { value: new THREE.Color("#24474F") }, uFog: { value: new THREE.Color(fog) }, uNear: { value: near }, uFar: { value: far } },
    }),
    [fog, near, far],
  );
  mat.uniforms.uT.value = t;
  mat.uniforms.uLamp.value.set(...lamp);
  mat.uniforms.uPow.value = pow;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat}>
      <planeGeometry args={[240, 240]} />
    </mesh>
  );
};

/** Hazy layers that give depth to a dark scene. */
const Mist = ({ t, color, n = 14, y = 0.9, spread = 30, z0 = -4, z1 = -40, size = 16, opacity = 0.12 }: { t: number; color: string; n?: number; y?: number; spread?: number; z0?: number; z1?: number; size?: number; opacity?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Glow key={i} at={[(rnd(i + 1) - 0.5) * spread * 2 + t * (0.1 + 0.2 * rnd(i + 30)), y + rnd(i + 60) * 1.8, mix(z0, z1, rnd(i + 90))]} size={size * (0.6 + rnd(i + 120))} color={color} opacity={opacity} />
    ))}
  </>
);

const Stupa = ({ at, s, color, hti = true }: { at: [number, number, number]; s: number; color: string; hti?: boolean }) => (
  <group position={at} scale={s}>
    <mesh>
      <latheGeometry args={[STUPA, 40]} />
      <meshStandardMaterial color={color} roughness={0.85} metalness={0.08} side={THREE.DoubleSide} />
    </mesh>
    {hti && (
      <mesh position={[0, 4.62, 0]}>
        <coneGeometry args={[0.17, 0.26, 12]} />
        <meshStandardMaterial color="#E5A62E" metalness={0.7} roughness={0.4} />
      </mesh>
    )}
  </group>
);

type SetProps = { shot: WorldShot; t: number; dur: number };

const River = ({ shot, t }: SetProps) => {
  const fog = "#0C1C21";
  const sink = shot.sinkAt === undefined ? 0 : ramp(t, shot.sinkAt, 3.2, INOUT);
  const bob = 0.05 * Math.sin(t * 1.3);
  const raft = shot.subject === "raft-bell";
  const raftAt: [number, number, number] = [0, bob - sink * 3.1, 0];
  const raftTurn: [number, number, number] = [sink * 0.24, 0.35, 0.03 * Math.sin(t) - sink * 0.52];
  // The lamp hangs on the raft's post, so it goes down with the raft and drowns at the waterline.
  const hung = new THREE.Vector3(-1.815, 1.32, -0.13).applyEuler(new THREE.Euler(...raftTurn)).add(new THREE.Vector3(...raftAt));
  const lamp: [number, number, number] = raft ? [hung.x, hung.y, hung.z] : [-0.9, 0.95 + bob, 0];
  const power = raft ? Math.min(1, Math.max(0, (hung.y - 0.02) / 0.3)) : 1;
  return (
    <>
      <color attach="background" args={[fog]} />
      <fog attach="fog" args={[fog, 9, 78]} />
      <hemisphereLight args={["#5E98A3", "#0A0F10", 0.55]} />
      <directionalLight position={[-6, 7, -12]} color="#8FC4CC" intensity={1.1} />
      <Glow at={[7, 8.5, -60]} size={44} color="#8FC0C6" opacity={0.42} />
      <Glow at={[3.2, 12.6, -60]} size={5} color="#E6F4F2" opacity={0.95} />
      <Water t={t} lamp={lamp} pow={power} fog={fog} near={10} far={44} />
      {Array.from({ length: 34 }, (_, i) => (
        <mesh key={i} position={[(i - 17) * 3 + rnd(i) * 2, 0.1, -36 - rnd(i + 7) * 5]} scale={[2.6 + rnd(i + 3) * 2, 0.7 + rnd(i + 5) * 1.9, 1]}>
          <sphereGeometry args={[1, 12, 8]} />
          <meshStandardMaterial color="#0A1416" roughness={1} />
        </mesh>
      ))}
      <Stupa at={[9, 0.6, -40]} s={2.1} color="#0F1A1C" />
      <Stupa at={[14.8, 0.4, -41]} s={1} color="#0F1A1C" />
      <Mist t={t} color="#7FB0B6" y={0.6} opacity={0.1} />
      {raft && (
        <group position={raftAt} rotation={raftTurn}>
          {Array.from({ length: 9 }, (_, i) => (
            <mesh key={i} position={[0, 0.08, (i - 4) * 0.36]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.18, 0.18, 4.6 + rnd(i) * 0.7, 10]} />
              <meshStandardMaterial color="#4A2F1C" roughness={0.95} />
            </mesh>
          ))}
          <group position={[0.35, 0.36, 0]} scale={1.15}><Bell /></group>
          <mesh position={[-1.815, 0.66, -0.13]} visible={!shot.hideLamp}><cylinderGeometry args={[0.03, 0.035, 1.24, 8]} /><meshStandardMaterial color="#3A2417" /></mesh>
        </group>
      )}
      {(shot.subject ?? "boat") === "boat" && (
        <group position={[0, bob, 0]} rotation={[0, 0.5, 0.02 * Math.sin(t * 0.9)]}>
          <mesh scale={[2.3, 0.34, 0.5]} position={[0, 0.12, 0]}>
            <sphereGeometry args={[1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            <meshStandardMaterial color="#3A2318" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.65, 0.62, 0]}><capsuleGeometry args={[0.17, 0.62, 6, 14]} /><meshStandardMaterial color="#1A1210" roughness={1} /></mesh>
          <mesh position={[0.65, 1.14, 0]}><coneGeometry args={[0.36, 0.2, 20]} /><meshStandardMaterial color="#5A3F22" roughness={1} /></mesh>
        </group>
      )}
      {power > 0.02 && <Lamp at={lamp} t={t} power={26 * power} size={2.6 * power + 0.2} hidden={shot.hideLamp} />}
    </>
  );
};

const Pagodas = ({ shot, t }: SetProps) => {
  const cold = shot.tone === "cold";
  const fog = cold ? "#12282E" : "#2A130C";
  return (
    <>
      <color attach="background" args={[fog]} />
      <fog attach="fog" args={[fog, 10, 62]} />
      <hemisphereLight args={[cold ? "#7FB4BC" : "#D88A4A", "#120A08", 0.5]} />
      <directionalLight position={[-14, 5, -20]} color={cold ? "#A9D2D6" : "#FFAE5C"} intensity={2.6} />
      <Glow at={[-13, 7, -58]} size={46} color={cold ? "#8FC0C6" : "#FF8A3A"} opacity={0.5} />
      <Glow at={[-13, 7, -57]} size={7} color={cold ? "#E0F2F2" : "#FFD08A"} opacity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[260, 260]} /><meshStandardMaterial color="#1B0F0B" roughness={1} /></mesh>
      {Array.from({ length: 30 }, (_, i) => {
        const z = -6 - i * 1.75;
        const side = i % 2 ? 1 : -1;
        return <Stupa key={i} at={[side * (3.4 + rnd(i + 2) * (6 + i * 0.75)), -0.05, z]} s={0.55 + rnd(i + 11) * 1.15} color={cold ? "#2C3A3A" : "#5A2C1C"} />;
      })}
      {Array.from({ length: 60 }, (_, i) => (
        <mesh key={i} position={[(rnd(i) - 0.5) * 70, 0.15, -3 - rnd(i + 40) * 48]} scale={0.35 + rnd(i + 80) * 0.75}>
          <icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#160D0A" roughness={1} />
        </mesh>
      ))}
      <Mist t={t} color={cold ? "#8FC0C6" : "#E07A3A"} y={0.4} n={18} z0={-8} z1={-50} size={18} opacity={0.11} />
    </>
  );
};

const Forest = ({ t, dur }: SetProps) => {
  const fog = "#0B1B1D";
  const lamp: [number, number, number] = [mix(-2.2, 1.6, t / dur) + 0.1 * Math.sin(t * 3), 1.05 + 0.06 * Math.sin(t * 5.6), mix(-7, -12, t / dur)];
  return (
    <>
      <color attach="background" args={[fog]} />
      <fog attach="fog" args={[fog, 4, 30]} />
      <hemisphereLight args={["#4F8088", "#050808", 0.45]} />
      <directionalLight position={[5, 9, -14]} color="#86B8BE" intensity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[90, 90]} /><meshStandardMaterial color="#141B16" roughness={1} /></mesh>
      {Array.from({ length: 74 }, (_, i) => {
        const x = (rnd(i + 3) - 0.5) * 38;
        const z = 1 - rnd(i + 51) * 33;
        if (Math.abs(x) < 1.5 && z > -14) return null;
        const r = 0.13 + rnd(i + 9) * 0.3;
        return (
          <group key={i} position={[x, 0, z]} rotation={[(rnd(i + 20) - 0.5) * 0.12, 0, (rnd(i + 21) - 0.5) * 0.16]}>
            <mesh position={[0, 7, 0]}><cylinderGeometry args={[r * 0.6, r, 14, 9]} /><meshStandardMaterial color="#241A14" roughness={1} /></mesh>
            {[0, 1, 2].map((j) => (
              <mesh key={j} rotation={[0, j * 2.1 + i, 1.15]} position={[Math.cos(j * 2.1 + i) * r, 0.18, -Math.sin(j * 2.1 + i) * r]}><coneGeometry args={[r * 0.55, r * 4, 6]} /><meshStandardMaterial color="#1F1712" roughness={1} /></mesh>
            ))}
          </group>
        );
      })}
      <Figure at={[lamp[0] + 0.48, 0, lamp[2] + 0.06]} />
      <Mist t={t} color="#7FAFB2" y={2.6} n={16} z0={-3} z1={-28} spread={16} size={11} opacity={0.1} />
      <Lamp at={lamp} t={t} power={34} size={3.4} />
    </>
  );
};

const Underwater = ({ shot, t, dur }: SetProps) => {
  const fog = "#0A2A30";
  const silt = useMemo(() => {
    const p = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) p.set([(rnd(i) - 0.5) * 16, rnd(i + 1000) * 7, 4 - rnd(i + 2000) * 16], i * 3);
    return p;
  }, []);
  const map = useGlow();
  const beam = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const across = g.createLinearGradient(0, 0, 128, 0);
    across.addColorStop(0, "#000");
    across.addColorStop(0.5, "#fff");
    across.addColorStop(1, "#000");
    g.fillStyle = across;
    g.fillRect(0, 0, 128, 128);
    const down = g.createLinearGradient(0, 0, 0, 128);
    down.addColorStop(0, "rgba(0,0,0,0)");
    down.addColorStop(0.85, "rgba(0,0,0,1)");
    g.fillStyle = down;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const sweep = mix(-3.4, 1.6, ramp(t, 0.2, Math.max(1.5, dur - 1), INOUT));
  return (
    <>
      <color attach="background" args={[fog]} />
      <fog attach="fog" args={[fog, 3, 19]} />
      <hemisphereLight args={["#4FA0A6", "#061214", 0.9]} />
      <spotLight position={[sweep, 5.6, 4.2]} angle={0.42} penumbra={0.9} intensity={190} distance={22} decay={1.6} color="#CFF3EE" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 80, 1, 1]} /><meshStandardMaterial color="#3B4A3E" roughness={1} /></mesh>
      {Array.from({ length: 46 }, (_, i) => (
        <mesh key={i} position={[(rnd(i + 5) - 0.5) * 20, -0.05, 2.5 - rnd(i + 45) * 14]} scale={[0.4 + rnd(i) * 1.5, 0.12 + rnd(i + 9) * 0.34, 0.4 + rnd(i + 70)]}>
          <icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#36453A" roughness={1} />
        </mesh>
      ))}
      {shot.subject !== "none" && (
        <group position={[0.9, -0.42, -1]} rotation={[0.2, 0.4, -0.5]} scale={1.75}><Bell rough={0.92} green={0.8} /></group>
      )}
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[silt, 3]} /></bufferGeometry>
        <pointsMaterial map={map} size={0.075} color="#D6EFE6" transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[-5 + i * 2.7 + Math.sin(t * 0.3 + i) * 0.3, 5, -4 - i]} rotation={[0, 0, 0.32]}>
          <planeGeometry args={[1.6 + rnd(i) * 1.8, 15]} />
          <meshBasicMaterial map={beam} color="#8ED4D0" transparent opacity={0.16 + 0.07 * Math.sin(t * 0.8 + i * 2)} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
};

type P3 = [number, number, number];
const SETS: Record<WorldShot["set"], { El: (p: SetProps) => JSX.Element; from: P3; to: P3; look: P3; lookTo?: P3; fov: number }> = {
  river: { El: River, from: [2.6, 1.55, 8.4], to: [1.3, 1.3, 6.6], look: [-0.9, 1.25, 0], fov: 40 },
  pagodas: { El: Pagodas, from: [0, 2.2, 9], to: [0, 3.4, 1], look: [-1.5, 3, -30], fov: 40 },
  forest: { El: Forest, from: [0.4, 1.5, 4.2], to: [-0.1, 1.45, 1.2], look: [0, 1.7, -12], fov: 44 },
  underwater: { El: Underwater, from: [-2.6, 1.7, 7.2], to: [-0.4, 1.3, 5], look: [0.6, 0.9, -1], fov: 42 },
};

const Rig = ({ pos, look }: { pos: P3; look: P3 }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateMatrixWorld();
  return null;
};

export const World = ({ shot, frozenAt, sharp = 0.6 }: { shot: WorldShot; frozenAt?: number; sharp?: number }) => {
  const s = useShot();
  const t = frozenAt ?? s.t;
  const dur = frozenAt === undefined ? s.dur : 6;
  const set = SETS[shot.set];
  const cam = { ...set, ...shot.camera };
  const k = ramp(t, 0, dur, (x) => x * x * (3 - 2 * x) * 0.5 + x * 0.5);
  const lerp3 = (a: P3, b: P3): P3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const pos = lerp3(cam.from, cam.to);
  pos[1] += 0.015 * Math.sin(t * 1.1);
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1920} height={1080} dpr={sharp} camera={{ fov: set.fov, near: 0.1, far: 120, position: pos }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}>
        <Rig pos={pos} look={lerp3(cam.look, cam.lookTo ?? cam.look)} />
        <set.El shot={shot} t={t} dur={dur} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
