import type { ReactNode } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "./theme";
import { INOUT, mix, OUT, ramp, useShot, useSubtitles } from "./lib";
import type { Entrance, Evidence, ShotBase, TextLine, Tone } from "./types";

/** Lacquer surface with a slow pool of lamplight moving over it. */
export const Lacquer = ({ tone = "warm", light = [0.35, 0.4], strength = 1 }: { tone?: Tone; light?: [number, number]; strength?: number }) => {
  const { t, dur } = useShot();
  const x = (light[0] + 0.1 * Math.sin(t * 0.35)) * 100;
  const y = (light[1] + 0.05 * Math.cos(t * 0.27)) * 100;
  const cold = tone === "cold";
  return (
    <AbsoluteFill style={{ backgroundColor: cold ? C.monsoon0 : C.lacquer }}>
      <Img
        src={staticFile(`mystery-kit/${cold ? "lacquer-cold" : "lacquer"}.webp`)}
        style={{ position: "absolute", inset: "-4%", width: "108%", height: "108%", objectFit: "cover", scale: String(1 + 0.03 * (t / dur)) }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 70% at ${x}% ${y}%, ${cold ? "rgba(120,190,196,0.20)" : "rgba(236,150,60,0.24)"}, transparent 70%)`,
          opacity: strength,
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 85% at ${x}% ${y}%, transparent 35%, rgba(0,0,0,0.72) 100%)` }} />
    </AbsoluteFill>
  );
};

export const Vignette = ({ amount = 0.6 }: { amount?: number }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 82% at 50% 48%, transparent 45%, rgba(5,2,2,${amount}) 100%)` }} />
);

/** One phrase coming into focus. Never split Burmese below a whole phrase: stacked marks break. */
export const Phrase = ({ line, size, weight = 900, base = C.bone, shadow }: { line: TextLine; size: number; weight?: number; base?: string; shadow?: string }) => {
  const { t } = useShot();
  const k = ramp(t, line.at ?? 0, 0.45);
  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "nowrap",
        fontFamily: F.display,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.62,
        color: line.hot ? C.leaf : base,
        textShadow: shadow,
        opacity: k,
        translate: `0px ${mix(size * 0.16, 0, k)}px`,
        filter: k < 1 ? `blur(${mix(10, 0, k)}px)` : undefined,
      }}
    >
      {line.text}
    </span>
  );
};

const POS = {
  "lower-left": { left: 120, bottom: 110, alignItems: "flex-start" },
  "upper-left": { left: 120, top: 110, alignItems: "flex-start" },
  "lower-right": { right: 120, bottom: 110, alignItems: "flex-end" },
  centre: { left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
} as const;

/** Large words over a picture, with a soft shadow bed so they stay readable. */
export const PictureText = ({ lines, pos = "lower-left", tone }: { lines: TextLine[]; pos?: keyof typeof POS; tone?: Tone }) => {
  const { t } = useShot();
  const lift = useSubtitles() && pos.startsWith("lower") ? { bottom: 176 } : null;
  const bed = ramp(t, Math.max(0, (lines[0].at ?? 0) - 0.2), 0.6);
  const [bx, by] = pos === "centre" ? [50, 50] : [pos.endsWith("left") ? 20 : 80, pos.startsWith("lower") ? 82 : 18];
  return (
    <AbsoluteFill>
      {/* Multiplied, so a lamp or a sun under the bed dims in its own colour and does not turn grey. */}
      <AbsoluteFill style={{ opacity: bed, mixBlendMode: "multiply", background: `radial-gradient(ellipse 62% 46% at ${bx}% ${by}%, ${tone === "cold" ? "rgba(8,22,28,0.86)" : "rgba(52,20,9,0.86)"}, transparent 100%)` }} />
      <div style={{ position: "absolute", display: "flex", flexDirection: "column", ...POS[pos], ...lift }}>
        {lines.map((l, i) => (
          <Phrase key={i} line={l} size={l.hot ? 112 : 76} weight={l.hot ? 900 : 500} shadow="0 3px 10px rgba(6,3,3,0.85), 0 0 46px rgba(6,3,3,0.8)" />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SEAL: Record<Evidence, { label: string; color: string }> = {
  record: { label: "မှတ်တမ်းရှိ", color: C.leaf },
  claim: { label: "အဆိုအရ", color: C.mist },
  legend: { label: "ဒဏ္ဍာရီ", color: C.cinnabar },
};

/** Says how sure we are, and whether the picture is a drawing. */
export const Labels = ({ shot }: { shot: ShotBase }) => {
  const { t } = useShot();
  const k = ramp(t, 0.35, 0.4);
  const raised = useSubtitles() && !!shot.credit?.trim(); // a long credit would run into the subtitle
  const seal = shot.evidence ? SEAL[shot.evidence] : null;
  return (
    <AbsoluteFill style={{ opacity: k, fontFamily: F.text }}>
      {seal && (
        <div style={{ position: "absolute", top: 64, right: 76, display: "flex", alignItems: "center", gap: 16, padding: "4px 26px 4px 20px", background: "rgba(10,5,4,0.72)", color: C.bone, fontSize: 32, lineHeight: 1.9, fontWeight: 700 }}>
          <span style={{ width: 16, height: 16, rotate: "45deg", background: seal.color }} />
          {seal.label}
        </div>
      )}
      {(shot.credit || shot.recreated) && (
        <div style={{ position: "absolute", bottom: raised ? 172 : 40, right: 76, color: C.bone, background: "rgba(10,5,4,0.62)", padding: "0 14px", fontSize: 24, lineHeight: 1.8 }}>
          {shot.recreated ? "ပုံဖော်ထားခြင်း" : ""}
          {shot.recreated && shot.credit ? "  ·  " : ""}
          {shot.credit ?? ""}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** How a shot arrives, and how it leaves when the next one whips in. */
export const Entrances = ({ kind = "cut", next, children }: { kind?: Entrance; next?: Entrance; children: ReactNode }) => {
  const { t, dur } = useShot();
  let x = 0;
  let blur = 0;
  if (kind === "whip") {
    const k = ramp(t, 0, 0.3);
    x += mix(26, 0, k);
    blur += mix(26, 0, k);
  }
  if (next === "whip") {
    const k = ramp(t, dur - 0.14, 0.14, INOUT);
    x -= 20 * k;
    blur += 22 * k;
  }
  const lamp = kind === "lantern" ? ramp(t, 0, 1.1, OUT) : 1;
  const dip = kind === "dip" ? 1 - ramp(t, 0, 0.55) : 0;
  const leave = next === "dip" || next === "lantern" ? ramp(t, dur - 0.4, 0.38, INOUT) : 0;
  const flash = kind === "flash" ? 1 - ramp(t, 0, 0.32) : 0;
  const r = lamp * 135;
  const mask = lamp < 1 ? `radial-gradient(circle at 50% 52%, #000 ${Math.max(0, r - 26)}%, transparent ${r}%)` : undefined;
  return (
    <AbsoluteFill style={{ backgroundColor: "#050302" }}>
      <AbsoluteFill style={{ translate: x ? `${x}% 0px` : undefined, scale: x ? String(1 + (2.15 * Math.abs(x)) / 100) : undefined, filter: blur > 0.4 ? `blur(${blur}px)` : undefined, maskImage: mask, WebkitMaskImage: mask }}>
        {children}
      </AbsoluteFill>
      {lamp < 1 && (
        <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 1 - lamp, background: `radial-gradient(circle at 50% 52%, transparent ${Math.max(0, r - 40)}%, rgba(240,150,50,0.5) ${Math.max(0, r - 18)}%, transparent ${r}%)` }} />
      )}
      <AbsoluteFill style={{ backgroundColor: "#050302", opacity: Math.max(dip, leave) }} />
      <AbsoluteFill style={{ backgroundColor: "#FFE9BF", opacity: flash * 0.85 }} />
    </AbsoluteFill>
  );
};
