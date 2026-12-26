import { useMemo } from "react";
import * as THREE from "three";
import { INOUT, mix, ramp, rnd } from "../../lib";
import { Bell, Figure, Glow, Lamp, Mist, Stupa, useGlow, Water, type SetProps } from "./parts";
import { RowBoat } from "./Mingun";

export const River = ({ shot, t }: SetProps) => {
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
          <RowBoat t={t} />
        </group>
      )}
      {power > 0.02 && <Lamp at={lamp} t={t} power={26 * power} size={2.6 * power + 0.2} hidden={shot.hideLamp} />}
    </>
  );
};

export const Pagodas = ({ shot, t }: SetProps) => {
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

export const Forest = ({ t, dur }: SetProps) => {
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

export const Underwater = ({ shot, t, dur }: SetProps) => {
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
