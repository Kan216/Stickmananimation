// Stage 3: storyboard generation.
// Turns each scene's narration into a visual plan: background, props,
// character poses, camera move and transition. This is a deterministic
// keyword planner so the engine runs with no API keys. Its output is plain JSON,
// so an LLM planner can replace this file without touching the renderer.
import type {
  BackgroundKind, CameraMove, CharacterPlacement, Pose, PropPlacement, Scene,
  Storyboard, Transition,
} from "../types.js";
import type { RawScene } from "./scenes.js";

// Warm, low-saturation palettes modelled on the reference: orange interiors,
// teal accents, purple-blue city buildings.
// Warm, soft palettes matching the storyboard reference: cream, wood, sunset gold, sky blue.
const PALETTES: Record<BackgroundKind, { base: string; accent: string }> = {
  sky: { base: "#bfe0f2", accent: "#6fae6a" },
  night: { base: "#2b2f52", accent: "#f2c14e" },
  room: { base: "#c98a52", accent: "#6b8f4e" },
  street: { base: "#b8d8ea", accent: "#e9b872" },
  sunset: { base: "#f4a46a", accent: "#f7d27a" },
  plain: { base: "#f3e8d2", accent: "#3b6fd6" },
  snow: { base: "#dfe9f2", accent: "#f2c14e" },
  hall: { base: "#e9e0cf", accent: "#d1473a" },
  studio: { base: "#1d3360", accent: "#e0523a" },
  bedroom: { base: "#a9c2e0", accent: "#e8a33d" },
  nightroom: { base: "#263466", accent: "#fff4c4" },
  kitchen: { base: "#e9e3d6", accent: "#3f8f5a" },
  office: { base: "#dfe4e8", accent: "#3b6fd6" },
  hospital: { base: "#dcefe9", accent: "#d1473a" },
  factory: { base: "#9aa3ad", accent: "#f2a33a" },
  farm: { base: "#bfe0f2", accent: "#6fae6a" },
  underwater: { base: "#1d6b93", accent: "#4fd1a5" },
  habitat: { base: "#c9d3da", accent: "#2f7fb5" },
  mars: { base: "#f0c3b0", accent: "#c4573a" },
  colony: { base: "#d8d2cc", accent: "#c77dff" },
  space: { base: "#0b1026", accent: "#f4e7b5" },
  ruins: { base: "#f5a86e", accent: "#6f8f45" },
  camp: { base: "#1c2540", accent: "#f4e7b5" },
  oldtown: { base: "#f3e3c3", accent: "#c9573a" },
  warzone: { base: "#5a4a48", accent: "#f2793a" },
  market: { base: "#f6e3c0", accent: "#d1473a" },
  teashop: { base: "#cfe3cf", accent: "#a8763e" },
  village: { base: "#f2b98a", accent: "#4f6b3a" },
  powerplant: { base: "#dfe8ef", accent: "#f2c14e" },
  sea: { base: "#bfe0f2", accent: "#2f7fb5" },
  classroom: { base: "#efe3c8", accent: "#2f5d46" },
};

// Clothing colours for characters (the head is always black, as in the reference).
// Shirt colours: the reference uses cream for the lead and warm/cool tops for others.
const CHARACTER_COLORS = ["#f2dca6", "#e7a7a0", "#9fc4d8", "#c7b2e0"];

// Keyword -> prop kind. First match wins per scene, up to 3 props.
const PROP_KEYWORDS: [RegExp, string][] = [
  [/\b(sound|wave|waves|vibrat|echo|noise|listen|hear)(?:s|es|ed|ing)?\b/i, "waves"],
  [/\b(truck|van|delivery|lorry)(?:s|es|ed|ing)?\b/i, "truck"],
  [/\b(queue|line|crowd|people|everyone|waiting)(?:s|es|ed|ing)?\b/i, "crowd"],
  [/\b(house|home|apartment)(?:s|es|ed|ing)?\b/i, "house"],
  [/\b(tree|forest|park|nature)(?:s|es|ed|ing)?\b/i, "tree"],
  [/\b(money|dollar|coin|cash|pay|price)(?:s|es|ed|ing)?\b/i, "coin"],
  [/\b(phone|text|message|call|screen)(?:s|es|ed|ing)?\b/i, "phone"],
  [/\b(car|drive|road|traffic)(?:s|es|ed|ing)?\b/i, "car"],
  [/\b(sun|morning|bright|day)(?:s|es|ed|ing)?\b/i, "sun"],
  [/\b(moon|night|dark|sleep)(?:s|es|ed|ing)?\b/i, "moon"],
  [/\b(heart|love|like|care)(?:s|es|ed|ing)?\b/i, "heart"],
  [/\b(fire|hot|burn|angry)(?:s|es|ed|ing)?\b/i, "flame"],
  [/\b(book|learn|study|read|school)(?:s|es|ed|ing)?\b/i, "book"],
];

const POSE_KEYWORDS: [RegExp, Pose][] = [
  [/\b(run|rush|hurry|walk|go|move|leave)(?:s|es|ed|ing)?\b/i, "walk"],
  [/\b(think|wonder|maybe|idea|consider|guess)(?:s|es|ed|ing)?\b/i, "think"],
  [/\b(hello|hi|hey|wave|bye|goodbye)(?:s|es|ed|ing)?\b/i, "wave"],
  [/\b(look|see|this|here|that|point|check)(?:s|es|ed|ing)?\b/i, "point"],
  [/\b(sad|cry|lost|alone|tired|fail|miss)(?:s|es|ed|ing)?\b/i, "sad"],
  [/\b(happy|win|great|yes|finally|celebrate|fun)(?:s|es|ed|ing)?\b/i, "happy"],
  [/\b(sit|rest|wait|couch|relax)(?:s|es|ed|ing)?\b/i, "sit"],
];

const BG_KEYWORDS: [RegExp, BackgroundKind][] = [
  [/\b(night|dark|sleep|moon)\b/i, "night"],
  [/\b(sunset|temple|pagoda|river|evening|dusk|travel|thailand|bangkok|yangon)\b/i, "sunset"],
  [/\b(home|house|room|kitchen|bed|office|cafe|coffee|laptop|study|work)\b/i, "room"],
  [/\b(city|street|road|car|traffic|train|station|airport|outside)\b/i, "street"],
  [/\b(park|tree|garden|walk|nature)\b/i, "sky"],
];

const CAMERA_CYCLE: CameraMove[] = ["push-in", "pan-right", "pull-out", "pan-left", "static"];
const TRANSITION_CYCLE: Transition[] = ["fade", "slide-left", "fade", "slide-up"];

function firstMatch<T>(text: string, table: [RegExp, T][], fallback: T): T {
  for (const [re, value] of table) if (re.test(text)) return value;
  return fallback;
}

function allMatches(text: string, table: [RegExp, string][], max: number): string[] {
  const out: string[] = [];
  for (const [re, value] of table) {
    if (re.test(text) && !out.includes(value)) out.push(value);
    if (out.length >= max) break;
  }
  return out;
}

function planScene(raw: RawScene, index: number): Scene {
  const text = raw.segments.map((s) => s.text).join(" ");
  const background = firstMatch(text, BG_KEYWORDS, index % 2 === 0 ? "sky" : "plain");
  const pose = firstMatch(text, POSE_KEYWORDS, "stand");
  const kinds = allMatches(text, PROP_KEYWORDS, 3);

  // Props are placed in fixed lanes so they never stack on the protagonist.
  const propSlots: [number, number][] = [[0.18, 0.62], [0.82, 0.58], [0.84, 0.3]];
  const props: PropPlacement[] = kinds.map((kind, i) => ({
    kind,
    x: propSlots[i][0],
    y: propSlots[i][1],
    scale: 1,
  }));

  // Narration that talks about "we", "they", "friends" gets a second character.
  const twoPeople = /\b(we|they|friend|people|everyone|us)\b/i.test(text);
  // The protagonist carries a backpack, as in the reference, and wears a green plaid longyi.
  const characters: CharacterPlacement[] = [
    { id: "protagonist", x: 0.42, facing: 1, pose, color: CHARACTER_COLORS[0], backpack: true },
  ];
  if (twoPeople) {
    characters.push({ id: "companion", x: 0.62, facing: -1, pose: "stand", color: CHARACTER_COLORS[1] });
  }

  const camera = { move: CAMERA_CYCLE[index % CAMERA_CYCLE.length], amount: 0.08 };
  const transitionIn: Transition = index === 0 ? "fade" : TRANSITION_CYCLE[index % TRANSITION_CYCLE.length];

  return {
    id: `scene-${String(index + 1).padStart(2, "0")}`,
    start: raw.start,
    end: raw.end,
    narration: text,
    background,
    palette: PALETTES[background],
    props,
    characters,
    camera,
    transitionIn,
    transitionDuration: 0.5,
  };
}

export function buildStoryboard(params: {
  title: string;
  fps: number;
  width: number;
  height: number;
  durationSec: number;
  audioSrc: string;
  musicSrc?: string;
  musicVolume?: number;
  letterbox: number;
  segments: Storyboard["segments"];
  rawScenes: RawScene[];
}): Storyboard {
  return {
    title: params.title,
    fps: params.fps,
    width: params.width,
    height: params.height,
    durationSec: params.durationSec,
    audioSrc: params.audioSrc,
    musicSrc: params.musicSrc,
    musicVolume: params.musicVolume ?? 0.12,
    letterbox: params.letterbox,
    segments: params.segments,
    scenes: params.rawScenes.map((r, i) => planScene(r, i)),
  };
}
