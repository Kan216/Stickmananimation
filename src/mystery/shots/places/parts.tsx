import { useMemo } from "react";
import * as THREE from "three";
import { mix, rnd } from "../../lib";
import type { WorldShot } from "../../types";

// Pieces that the places share. Everything is a function of the shot time, so frames can be
// rendered in any order.

export type P3 = [number, number, number];
export type SetProps = { shot: WorldShot; t: number; dur: number };

export const V = (x: number, y: number) => new THREE.Vector2(x, y);
const BELL = [V(0, 1.72), V(0.34, 1.7), V(0.52, 1.55), V(0.58, 1.2), V(0.64, 0.7), V(0.78, 0.25), V(0.98, 0.02), V(0.98, -0.08), V(0.86, -0.08), V(0.66, 0.24), V(0.5, 0.7)];
export const STUPA = [V(2.3, 0), V(2.3, 0.35), V(2.0, 0.36), V(2.0, 0.7), V(1.7, 0.72), V(1.7, 1.05), V(1.35, 1.1), V(1.28, 1.5), V(1.0, 2.0), V(0.72, 2.3), V(0.5, 2.55), V(0.42, 2.95), V(0.3, 3.4), V(0.2, 3.9), V(0.24, 4.0), V(0.1, 4.5), V(0.02, 5.2)];

/** Cast bronze: pitted, with green patina gathered in the hollows. */
export const usePatina = (green: number, repeat: [number, number] = [3, 1.5]) =>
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
      m.repeat.set(...repeat);
      m.magFilter = m.minFilter = THREE.LinearFilter;
      if (srgb) m.colorSpace = THREE.SRGBColorSpace;
      m.needsUpdate = true;
      return m;
    };
    return { map: tex(color, true), bump: tex(bump, false) };
  }, [green, repeat[0], repeat[1]]);

export const useGlow = () =>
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

export const Glow = ({ at, size, color, opacity = 1 }: { at: [number, number, number]; size: number; color: string; opacity?: number }) => {
  const map = useGlow();
  return (
    <sprite position={at} scale={[size, size, 1]}>
      <spriteMaterial map={map} color={color} blending={THREE.AdditiveBlending} transparent opacity={opacity} depthWrite={false} fog={false} />
    </sprite>
  );
};

export const flicker = (t: number) => 0.9 + 0.06 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 23.7);

/** Lamp on a boat, in a hand or hung from a post. */
export const Lamp = ({ at, t, power = 26, size = 2.6, hidden = false }: { at: [number, number, number]; t: number; power?: number; size?: number; hidden?: boolean }) => (
  <group>
    <pointLight position={at} color="#FF9A3C" intensity={power * flicker(t)} distance={26} decay={1.7} />
    <mesh position={at} visible={!hidden}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshBasicMaterial color="#FFB95A" fog={false} />
    </mesh>
    {/* A hidden lamp still lights the place, but a glow with no flame in it looks like a smudge. */}
    {!hidden && <Glow at={at} size={size} color="#FF9A3C" opacity={0.85 * flicker(t)} />}
  </group>
);

const BELL_CURVE = new THREE.SplineCurve(BELL).getPoints(90);

export const Bell = ({ rough = 0.42, green = 0.25 }: { rough?: number; green?: number }) => {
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
export const Figure = ({ at, turn = 0 }: { at: [number, number, number]; turn?: number }) => (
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

export const Water = ({ t, lamp, pow, fog, near, far, deep = "#04090B", sky = "#24474F", size = [240, 240], at = [0, 0, 0] }: { t: number; lamp: P3; pow: number; fog: string; near: number; far: number; deep?: string; sky?: string; size?: [number, number]; at?: P3 }) => {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({
      vertexShader: waterVert, fragmentShader: waterFrag,
      uniforms: { uT: { value: 0 }, uLamp: { value: new THREE.Vector3() }, uPow: { value: 1 }, uDeep: { value: new THREE.Color(deep) }, uSky: { value: new THREE.Color(sky) }, uFog: { value: new THREE.Color(fog) }, uNear: { value: near }, uFar: { value: far } },
    }),
    [fog, near, far, deep, sky],
  );
  mat.uniforms.uT.value = t;
  mat.uniforms.uLamp.value.set(...lamp);
  mat.uniforms.uPow.value = pow;
  return (
    <mesh position={at} rotation={[-Math.PI / 2, 0, 0]} material={mat}>
      <planeGeometry args={size} />
    </mesh>
  );
};

/** Hazy layers that give depth to a dark scene. */
export const Mist = ({ t, color, n = 14, y = 0.9, spread = 30, z0 = -4, z1 = -40, size = 16, opacity = 0.12 }: { t: number; color: string; n?: number; y?: number; spread?: number; z0?: number; z1?: number; size?: number; opacity?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Glow key={i} at={[(rnd(i + 1) - 0.5) * spread * 2 + t * (0.1 + 0.2 * rnd(i + 30)), y + rnd(i + 60) * 1.8, mix(z0, z1, rnd(i + 90))]} size={size * (0.6 + rnd(i + 120))} color={color} opacity={opacity} />
    ))}
  </>
);

export const Stupa = ({ at, s, color, hti = true }: { at: [number, number, number]; s: number; color: string; hti?: boolean }) => (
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
