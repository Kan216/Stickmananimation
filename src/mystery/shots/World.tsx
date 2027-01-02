import { Delta, Hamlet, Outpost, PweGround, Records } from "./places/Delta";
import { Cantonment, Deserted, HillCemetery, HillField, HillPath, Ravine, RubyMine } from "./places/Hills";
import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mix, ramp, useShot } from "../lib";
import { fontsReady } from "../theme";
import type { WorldShot } from "../types";
import { Forest, Pagodas, River, Underwater } from "./places/Basics";
import { BellFrame, Canal, Crossing, Foundry, Glass, Gramophone, Paya, Tsar, WhitePagoda } from "./places/Mingun";
import { Cell, Court, LawBooks } from "./places/Court";
import { Desk, Jail, JailWell, JailYard, Ward } from "./places/Prison";
import { Betel, House, Village } from "./places/Village";
import { CameraPlace, Monitor, Papers, Tape } from "./places/Nagai";
import { Street } from "./places/Yangon";
import { Airport, Campus, Field, Kandawmin, Procession, UNBuilding, UnionGround } from "./places/UThant";
import { Attic, Creek, Evidence83, Harbour, Hospital, Hut, Kawhmu, Mausoleum, PagodaRoad } from "./places/Rangoon";
import type { P3, SetProps } from "./places/parts";

// Built places lit by one lamp. To add one: write it in a file in places/ using the pieces in
// places/parts.tsx, then add it to SETS here and to WorldShot in types.ts.

const SETS: Record<WorldShot["set"], { El: (p: SetProps) => JSX.Element; from: P3; to: P3; look: P3; lookTo?: P3; fov: number }> = {
  river: { El: River, from: [2.6, 1.55, 8.4], to: [1.3, 1.3, 6.6], look: [-0.9, 1.25, 0], fov: 40 },
  pagodas: { El: Pagodas, from: [0, 2.2, 9], to: [0, 3.4, 1], look: [-1.5, 3, -30], fov: 40 },
  forest: { El: Forest, from: [0.4, 1.5, 4.2], to: [-0.1, 1.45, 1.2], look: [0, 1.7, -12], fov: 44 },
  underwater: { El: Underwater, from: [-2.6, 1.7, 7.2], to: [-0.4, 1.3, 5], look: [0.6, 0.9, -1], fov: 42 },
  glass: { El: Glass, from: [0.5, 0.75, 3.1], to: [0.2, 0.5, 2.5], look: [0, 0.32, 0], fov: 34 },
  "great-bell": { El: BellFrame, from: [-5.6, 1.5, 13.5], to: [-3.4, 1.7, 11], look: [0.6, 3.2, 0], fov: 42 },
  foundry: { El: Foundry, from: [-7, 3.4, 15], to: [-3.5, 2.8, 11.5], look: [0, 1.7, -3], fov: 42 },
  crossing: { El: Crossing, from: [17, 5.5, 27], to: [11, 4.2, 24], look: [0, 2.6, 0], fov: 38 },
  canal: { El: Canal, from: [8.5, 5.6, 25], to: [5, 4.6, 21.5], look: [0, 2.3, -4], fov: 42 },
  tsar: { El: Tsar, from: [-3.5, 2.6, 17], to: [-2, 2.8, 14.5], look: [0, 2.9, 0], fov: 42 },
  "white-pagoda": { El: WhitePagoda, from: [-8, 3, 27], to: [-5.5, 3.2, 24], look: [0, 4.6, 0], fov: 42 },
  gramophone: { El: Gramophone, from: [-1.6, 2.6, 4.2], to: [-1.1, 2, 3.4], look: [0.1, 0, 0], fov: 40 },
  house: { El: House, from: [1.9, 1.35, 5.4], to: [1.2, 1.3, 4.6], look: [0.1, 1.05, -1], fov: 44 },
  village: { El: Village, from: [-3.4, 1.7, 17], to: [-2.4, 1.9, 14.5], look: [0.4, 2.6, -3], fov: 44 },
  betel: { El: Betel, from: [0.7, 2.1, 3.1], to: [0.3, 1.9, 2.6], look: [0, 0.32, 0], fov: 38 },
  court: { El: Court, from: [2.6, 1.9, 9], to: [1.7, 2, 7.8], look: [-0.2, 2.1, -3], fov: 44 },
  cell: { El: Cell, from: [1.5, 1.7, 5.4], to: [0.9, 1.65, 4.6], look: [-0.1, 1.7, -1], fov: 44 },
  lawbooks: { El: LawBooks, from: [1.8, 1.5, 4.4], to: [0.9, 1.3, 3.4], look: [0.1, 0.95, 0], fov: 38 },
  jail: { El: Jail, from: [-6.5, 1.7, 17], to: [-4, 1.8, 13.5], look: [0.4, 3, 0], fov: 44 },
  "jail-yard": { El: JailYard, from: [-2.2, 2.2, 6], to: [-1.2, 2.4, 3.6], look: [0, 3.1, -12], fov: 46 },
  ward: { El: Ward, from: [0.9, 2.1, 5.6], to: [0.3, 1.9, 3.6], look: [0, 1.1, -6], fov: 50 },
  "jail-well": { El: JailWell, from: [1.6, 3.4, 3], to: [0.8, 3, 1.9], look: [0, -1, 0], fov: 46 },
  desk: { El: Desk, from: [1, 1.25, 2.5], to: [0.5, 1.05, 2], look: [0, 0.12, 0], fov: 38 },
  street: { El: Street, from: [-1.6, 2.6, 8.5], to: [-0.8, 2.5, 6], look: [0.3, 3.2, -30], fov: 44 },
  camcorder: { El: CameraPlace, from: [2.6, 2.4, 5.2], to: [1.9, 1.9, 4.3], look: [0, 0.6, 0], fov: 38 },
  tape: { El: Tape, from: [-2.4, 3.6, 5.4], to: [-1.4, 3, 4.4], look: [0.3, 0.1, 0], fov: 40 },
  monitor: { El: Monitor, from: [-1.6, 2.6, 6.6], to: [-0.8, 2.5, 5.2], look: [0, 2.25, -1], fov: 42 },
  papers: { El: Papers, from: [2, 3.7, 5], to: [1.3, 3.3, 4.2], look: [0, 0.3, 0], fov: 40 },
  field: { El: Field, from: [-7, 3.2, 10], to: [-5, 2.9, 7.4], look: [0, 2.1, -5], fov: 44 },
  un: { El: UNBuilding, from: [-3, 3, 19], to: [-1.8, 3.4, 15], look: [0, 10, -20], fov: 48 },
  airport: { El: Airport, from: [-9, 2.4, 12], to: [-7.4, 2.2, 9.6], look: [2, 2.6, -12], fov: 44 },
  procession: { El: Procession, from: [2.6, 2.6, 6.4], to: [2.2, 2.5, 6.9], look: [-0.1, 1.9, -7], fov: 44 },
  campus: { El: Campus, from: [-8, 2.6, 11], to: [-6, 2.5, 8], look: [0, 5.6, -24], fov: 46 },
  "union-ground": { El: UnionGround, from: [-6, 2.6, 8.6], to: [-4.6, 2.4, 6.6], look: [0, 1.5, -7], fov: 44 },
  kandawmin: { El: Kandawmin, from: [-5, 2.8, 10], to: [-3.6, 2.7, 7.8], look: [1.2, 6, -20], fov: 46 },
  mausoleum: { El: Mausoleum, from: [-7, 2.6, 11], to: [-5, 2.5, 8.6], look: [0, 3.4, -10], fov: 46 },
  attic: { El: Attic, from: [1.6, 1.25, 4.4], to: [0.9, 1.1, 3.4], look: [-0.2, 0.5, -1], fov: 46 },
  evidence: { El: Evidence83, from: [1.5, 2.3, 4.2], to: [1, 2, 3.5], look: [0, 0.3, 0], fov: 40 },
  "pagoda-road": { El: PagodaRoad, from: [-3, 2, 9], to: [-1.8, 2, 7.4], look: [2, 6, -30], fov: 46 },
  harbour: { El: Harbour, from: [6, 2.6, 9], to: [4.4, 2.5, 7], look: [-2, 3, -16], fov: 46 },
  creek: { El: Creek, from: [-2.8, 2.2, 6.6], to: [-1.8, 1.9, 5], look: [1.2, 0.4, -5], fov: 46 },
  kawhmu: { El: Kawhmu, from: [-4, 2.2, 8], to: [-2.8, 2, 6.2], look: [1, 0.8, -4], fov: 46 },
  hospital: { El: Hospital, from: [1.5, 2.3, 7.4], to: [0.8, 2.1, 5.4], look: [0, 1.3, -6], fov: 50 },
  hut: { El: Hut, from: [2.6, 1.6, 5], to: [1.8, 1.5, 3.9], look: [0, 1.2, -2.4], fov: 42 },
  delta: { El: Delta, from: [-3.6, 2.2, 7.4], to: [-2.6, 2.1, 5.6], look: [1.6, 1.4, -14], fov: 44 },
  hamlet: { El: Hamlet, from: [0.4, 1.9, 7.4], to: [0.2, 1.8, 5.4], look: [0, 1.5, -10], fov: 46 },
  outpost: { El: Outpost, from: [-3.4, 1.7, 6.4], to: [-2.4, 1.7, 5], look: [0.6, 2.4, -7], fov: 46 },
  records: { El: Records, from: [0.5, 2, 5.6], to: [0.3, 1.9, 2.6], look: [-0.1, 1.8, -12], fov: 50 },
  pwe: { El: PweGround, from: [-2.6, 2.1, 6], to: [-1.8, 2, 4.8], look: [0.2, 2.1, -9], fov: 46 },
  "hill-path": { El: HillPath, from: [-0.3, 2, 7], to: [-0.1, 1.9, 5.4], look: [-0.8, 2, -12], fov: 44 },
  cantonment: { El: Cantonment, from: [-4.6, 2.3, 8], to: [-3.4, 2.2, 6.2], look: [0.6, 2.4, -14], fov: 48 },
  deserted: { El: Deserted, from: [-2.6, 1.6, 6.6], to: [-1.8, 1.5, 4.8], look: [0.6, 1.7, -10], fov: 46 },
  ravine: { El: Ravine, from: [-1.3, 3.1, 5.6], to: [-0.8, 2.8, 4], look: [0.7, 0.9, -5], fov: 46 },
  "hill-field": { El: HillField, from: [-2.6, 2.1, 6], to: [-1.8, 2.1, 4.4], look: [0.8, 2.6, -10], fov: 44 },
  "hill-cemetery": { El: HillCemetery, from: [-3.4, 1.6, 6.4], to: [-2.4, 1.5, 4.6], look: [0.8, 1, -7], fov: 44 },
  "ruby-mine": { El: RubyMine, from: [-4, 2.4, 8.4], to: [-2.8, 2.3, 6.6], look: [0.6, 1.8, -8], fov: 46 },
  paya: { El: Paya, from: [-9, 1.4, 27], to: [-6, 1.8, 23], look: [0, 6, 0], fov: 42 },
};

const Rig = ({ pos, look, roll = 0 }: { pos: P3; look: P3; roll?: number }) => {
  const camera = useThree((s) => s.camera);
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.rotateZ(roll);
  camera.updateMatrixWorld();
  return null;
};

/** Words painted on things are drawn once, so a scene waits for the fonts. */
const useFonts = () => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("fonts for the scene"));
  useEffect(() => { fontsReady.then(() => setReady(true)); }, []);
  useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  return ready;
};

export const World = ({ shot, frozenAt, sharp = 0.6 }: { shot: WorldShot; frozenAt?: number; sharp?: number }) => {
  const ready = useFonts();
  const s = useShot();
  const t = frozenAt ?? s.t;
  const dur = frozenAt === undefined ? s.dur : 6;
  const set = SETS[shot.set];
  const cam = { ...set, ...shot.camera };
  const k = ramp(t, 0, dur, (x) => x * x * (3 - 2 * x) * 0.5 + x * 0.5);
  const lerp3 = (a: P3, b: P3): P3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  const pos = lerp3(cam.from, cam.to);
  pos[1] += 0.015 * Math.sin(t * 1.1);
  const look = lerp3(cam.look, cam.lookTo ?? cam.look);
  // An earthquake moves the camera, hardest at once and then dying away.
  const q = shot.shake;
  const jolt = q && t > q.at ? (q.power ?? 1) * Math.min(1, (t - q.at) * 5) * Math.max(0, 1 - (t - q.at) / q.dur) : 0;
  const sway = (f: number, p: number) => jolt * (Math.sin(t * f + p) + 0.6 * Math.sin(t * f * 2.3 + p * 2)) * 0.09;
  for (const v of [pos, look]) { v[0] += sway(31, 0); v[1] += sway(37, 1.7); }
  if (!ready) return null;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={1920} height={1080} dpr={sharp} camera={{ fov: set.fov, near: 0.1, far: 800, position: pos }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5 }}>
        <Rig pos={pos} look={look} roll={sway(23, 4) * 0.09} />
        <set.El shot={shot} t={t} dur={dur} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
