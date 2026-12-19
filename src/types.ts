// Shared data contracts between the pipeline (audio -> storyboard) and the
// Remotion renderer (storyboard -> frames). The storyboard JSON is the only
// thing the two halves exchange, so either side can be swapped out.

export interface Word {
  start: number; // seconds, absolute on the audio timeline
  end: number;
  word: string;
}

export interface Segment {
  start: number; // seconds, absolute
  end: number;
  text: string;
  words?: Word[];
}

// phone = holds a phone to the ear; type = hands on a laptop; carry = holds a box at the waist;
// read = holds a book or paper at the chest; hold = holds a phone out at the chest; lie = lying flat (on a bed)
export type Pose = "stand" | "walk" | "point" | "think" | "wave" | "sad" | "happy" | "sit" | "phone" | "type" | "carry" | "read" | "hold" | "lie" | "sleep" | "wide" | "glance" | "stretch";

export type CameraMove = "static" | "push-in" | "pull-out" | "pan-left" | "pan-right";

// cut   = hard cut (the default, as in the reference: most shot changes are cuts)
// black = the outgoing scene fades to black and the new one fades up from it (chapter breaks)
// flash = hard cut with a short white flash, for a reveal (a bulb, a sudden answer)
export type Transition = "fade" | "slide-left" | "slide-up" | "cut" | "black" | "flash";

// room   = interior with perspective floor, counter, hanging lamps (bank/waiting room look)
// street = city block with buildings, road and bike lane
// night  = same street at dusk, darker palette
// sunset = dusk sky with a golden pagoda and river (Yangon/Bagan look)
// sky    = open outdoor park with trees and grass
// plain  = flat colour only
export type BackgroundKind = "sky" | "night" | "room" | "street" | "sunset" | "plain" | "snow" | "hall" | "studio" | "bedroom" | "kitchen" | "nightroom" | "office" | "hospital" | "factory" | "farm" | "classroom" | "sea" | "underwater" | "habitat" | "mars" | "colony" | "space" | "ruins" | "camp" | "oldtown" | "warzone" | "market" | "teashop" | "village" | "powerplant";

export interface PropPlacement {
  kind: string; // key into the prop library (house, tree, coin, phone, ...)
  x: number; // 0..1 of frame width
  y: number; // 0..1 of frame height
  scale: number;
  // seconds from the scene start when the prop pops in, set from the narration word it is cued to.
  // Missing = the prop is there from the start of the scene.
  at?: number;
  // callouts: a label's text (copied from the narration) and the point it points at (0..1 of frame)
  text?: string;
  tx?: number;
  ty?: number;
}

export interface CharacterPlacement {
  id: string;
  x: number; // 0..1 of frame width (start of the scene)
  walkTo?: number; // optional 0..1 target: the figure walks there over the scene
  facing: 1 | -1;
  pose: Pose;
  color: string; // shirt colour
  lower?: string; // longyi base colour (plaid is drawn over it); default green
  backpack?: boolean;
  // cast identity: a cap or helmet in hatColor; size scales the figure (a child is smaller); y = 0..1 of
  // frame height for the ground under this figure (a bed top, a step), default the set's floor line
  hat?: "none" | "cap" | "helmet";
  hatColor?: string;
  size?: number;
  y?: number;
}

export interface Scene {
  id: string;
  start: number; // seconds, absolute
  end: number;
  narration: string;
  background: BackgroundKind;
  palette: { base: string; accent: string };
  props: PropPlacement[];
  characters: CharacterPlacement[];
  camera: { move: CameraMove; amount: number };
  transitionIn: Transition;
  transitionDuration: number; // seconds
}

export interface Storyboard {
  title: string;
  fps: number;
  width: number;
  height: number;
  durationSec: number;
  audioSrc: string; // path under public/, e.g. projects/<name>/audio.mp3
  musicSrc?: string; // optional background music under public/
  musicVolume: number;
  // Letterbox bar height as a fraction of frame height, top and bottom (reference uses ~0.058).
  letterbox: number;
  segments: Segment[]; // absolute-time subtitle segments
  scenes: Scene[];
}
