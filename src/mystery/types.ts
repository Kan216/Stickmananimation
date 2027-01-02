// One episode = one list of shots, written by build_episode.py to
// public/mystery/<slug>/episode.json. All times are in seconds; `at` values inside a
// shot count from the start of that shot.
export type Tone = "warm" | "cold"; // warm = documented, cold = unknown or unproven
export type Evidence = "record" | "claim" | "legend";
export type Entrance = "cut" | "dip" | "lantern" | "whip" | "flash";

export type TextLine = { text: string; at?: number; hot?: boolean };

export type ShotBase = {
  id: string;
  start: number;
  end: number;
  tone?: Tone;
  in?: Entrance;
  evidence?: Evidence; // small seal, top right
  recreated?: boolean; // "illustration" label: this is not a real photo, scan or recording
  credit?: string; // source line, bottom right
  text?: TextLine[]; // large words over the picture
  textPos?: "lower-left" | "upper-left" | "lower-right" | "centre";
};

export type ChapterShot = ShotBase & { type: "chapter"; number: string; title: string };
export type KineticShot = ShotBase & { type: "kinetic"; lines: TextLine[][]; size?: number };
export type PhotoShot = ShotBase & {
  type: "photo";
  src: string;
  mode?: "full" | "print";
  front?: string; // transparent cut-out drawn over src, for depth
  focus?: [number, number]; // point the camera moves towards, 0..1
  zoom?: [number, number];
  caption?: string;
  natural?: boolean; // keep the photo's own colour
};
export type ClipShot = ShotBase & { type: "clip"; src: string; startFrom?: number; natural?: boolean };
/** A spot of a scan (0 to 1 across and down) and how wide the whole page is drawn, in screens. */
export type Spot = { x: number; y: number; wide: number };
export type DocumentShot = ShotBase & {
  type: "document";
  kind?: "report" | "newspaper" | "letter";
  masthead?: string;
  date?: string;
  headline?: string;
  quote?: string; // real words only; every other line is drawn as unreadable strokes
  mark?: { text: string; at: number };
  scan?: string; // a real scan replaces the drawn page
  view?: [Spot, Spot]; // the camera on a scan: from one spot to another
  marks?: { x: number; y: number; w: number; h: number; at: number }[]; // lines of the scan to mark, as parts of its size
};
export type MapShot = ShotBase & {
  type: "map";
  from: [number, number, number, number]; // lon0, lat0, lon1, lat1
  to: [number, number, number, number];
  detail?: "50m" | "10m";
  pins?: { lon: number; lat: number; label: string; at: number; hot?: boolean; side?: "left" | "right" | "top" | "bottom" }[];
  route?: { points: [number, number][]; at: number; dur: number };
  rivers?: [number, number][][];
};
export type BoardShot = ShotBase & {
  type: "board";
  items: {
    id: string; x: number; y: number; w?: number; rot?: number;
    title: string; note?: string; src?: string; at?: number; hot?: boolean;
  }[];
  links?: { a: string; b: string; at: number }[];
  focus?: { at: number; x: number; y: number; zoom: number }[];
};
export type TimelineShot = ShotBase & {
  type: "timeline";
  events: { year: string; title: string; at: number; hot?: boolean }[];
};
export type NumberShot = ShotBase & {
  type: "number";
  value: number;
  unit: string;
  label?: string;
  prefix?: string;
  dur?: number;
};
export type WorldShot = ShotBase & {
  type: "world";
  set: "river" | "pagodas" | "forest" | "underwater" | "glass" | "great-bell" | "foundry" | "crossing" | "canal" | "paya" | "tsar" | "white-pagoda" | "gramophone"
    | "house" | "village" | "betel" | "court" | "cell" | "lawbooks"
    | "jail" | "jail-yard" | "ward" | "jail-well" | "desk"
    | "street" | "camcorder" | "tape" | "monitor" | "papers"
    | "field" | "un" | "airport" | "procession" | "campus" | "union-ground" | "kandawmin"
    | "mausoleum" | "attic" | "evidence" | "pagoda-road" | "harbour" | "creek" | "kawhmu" | "hut" | "hospital"
    | "delta" | "hamlet" | "outpost" | "records" | "pwe" | "hill-path" | "cantonment" | "deserted" | "ravine" | "hill-field" | "hill-cemetery" | "ruby-mine";
  /** What a place is doing. great-bell: hung, fall, ground, bare, section, jacks, steel. foundry: offer.
   *  canal: enter, rise, drain. paya: plain, ghost, build, quake. white-pagoda: plain, quake.
   *  house: calm, foot (lamp by the bandaged foot), arrive, point, jump, shadows, morning. village: day, arrive, night. court: dock, bench. cell: bars, open, rope.
   *  jail: wall, leave, shut. jail-yard: yard, count. ward: sleep, spread, out, crowd, empty. jail-well: lime, graves. desk: medicine, order, microscope, ledger. */
  state?: "hung" | "fall" | "ground" | "bare" | "section" | "jacks" | "steel" | "offer" | "enter" | "rise" | "drain" | "plain" | "ghost" | "build" | "quake"
    | "calm" | "foot" | "arrive" | "point" | "jump" | "shadows" | "morning" | "day" | "night" | "dock" | "bench" | "bars" | "open" | "rope"
    | "wall" | "leave" | "shut" | "yard" | "count" | "sleep" | "spread" | "out" | "crowd" | "empty" | "lime" | "graves" | "medicine" | "order" | "microscope" | "ledger" | "gazette" | "prisons"
    | "line" | "trucks" | "run" | "range" | "road" | "held" | "taken" | "table" | "handover" | "hidden" | "stone" | "reels" | "ribbon" | "erase" | "notebook" | "petition" | "message"
    | "quiet" | "full" | "seize" | "half" | "alone" | "march" | "shoulders" | "fire" | "rally" | "raid" | "union" | "tomb" | "break" | "plot" | "sealed" | "today" | "cemetery" | "climb" | "ceremony" | "busy" | "theatre" | "bugle" | "flagcar" | "blast" | "ruin" | "new" | "memorial" | "remote" | "bombs" | "camera" | "dollars" | "grenade" | "honour" | "pass" | "window" | "motorcade" | "city" | "sea" | "sneak" | "blocked" | "wait" | "shop" | "still" | "swim" | "wade" | "surround" | "caught" | "row" | "slip" | "police" | "paddy" | "hide" | "cordon" | "rush" | "after" | "dawn" | "hut" | "bridge" | "nun"
    | "field" | "wide" | "gang" | "walk" | "birds" | "ring" | "torches" | "porch" | "feud" | "dare" | "desk" | "chair" | "shelves" | "file" | "stamp" | "stack" | "pull" | "back" | "three" | "show" | "dark" | "scatter" | "soldier" | "meet" | "reach" | "stick" | "shot" | "flee" | "basket" | "mules" | "patrol" | "pair" | "rifle" | "parade" | "return" | "search" | "gone" | "leaves" | "edge" | "work" | "stop" | "evening" | "dig" | "guard" | "ruby" | "attack" | "witness" | "box" | "scales";
  /** monitor: what is on its screen. */
  show?: "march" | "police" | "army" | "self" | "fall" | "range" | "taken" | "black";
  /** When the thing this shot is about happens: the fall, the pour, the crack. */
  eventAt?: number;
  shake?: { at: number; dur: number; power?: number };
  people?: boolean; // false leaves the figures out
  chip?: boolean; // great-bell: a piece broken from the lip
  rise?: [number, number]; // how much of it this shot shows, 0 to 1. canal: the rising water. village: the night, 10 pm to dawn
  subject?: "boat" | "raft-bell" | "bell" | "none";
  sinkAt?: number;
  /** Keep the light, hide the lamp and its post: for thumbnails where they would sit behind words. */
  hideLamp?: boolean;
  camera?: { from: [number, number, number]; to: [number, number, number]; look: [number, number, number]; lookTo?: [number, number, number] };
};

export type Shot =
  | ChapterShot | KineticShot | PhotoShot | ClipShot | DocumentShot
  | MapShot | BoardShot | TimelineShot | NumberShot | WorldShot;

export type Thumb = {
  hook: string[]; // 2 to 4 words, one string per line
  hotLine?: number;
  world?: Omit<WorldShot, "id" | "start" | "end" | "type">;
  worldTime?: number;
  src?: string;
};

export type Episode = {
  slug: string;
  title: string;
  fps: number;
  width: number;
  height: number;
  durationSec: number;
  shots: Shot[];
  captions?: { start: number; end: number; text: string }[];
  burnCaptions?: boolean;
  thumb?: Thumb;
};
