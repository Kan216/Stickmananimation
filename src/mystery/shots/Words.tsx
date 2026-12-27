import type { CSSProperties } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "../theme";
import { emWidth, INOUT, mix, myNum, OUT, ramp, useShot, useSubtitles } from "../lib";
import { Lacquer, Phrase } from "../overlays";
import type { ChapterShot, KineticShot, NumberShot, TextLine, TimelineShot } from "../types";

const PANELS = 7;

/** Chapter card: a black folding manuscript (parabaik) opens, and its folds carry the title. */
export const Chapter = ({ shot }: { shot: ChapterShot }) => {
  const { t, dur } = useShot();
  const open = ramp(t, 0.1, 1.5);
  const W = 1640;
  const H = 640;
  const pw = W / PANELS;
  const angle = mix(82, 13, open);
  const step = pw * Math.cos((angle * Math.PI) / 180);
  const write = ramp(t, 0.9, 1.1, INOUT) * 112;
  const page = (
    <div style={{ width: W, height: H, position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 96 }}>
      <div style={{ position: "absolute", inset: 30, border: `2px solid ${C.leafDeep}`, opacity: 0.8 }} />
      <div style={{ fontFamily: F.text, fontWeight: 700, fontSize: 58, lineHeight: 1.7, color: C.palm }}>{shot.number}</div>
      <div style={{ fontFamily: F.display, fontWeight: 900, fontSize: shot.title.length > 26 ? 104 : 138, lineHeight: 1.62, color: C.leaf, whiteSpace: "nowrap" }}>{shot.title}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Lacquer light={[0.5, 0.45]} tone={shot.tone} />
      <AbsoluteFill style={{ perspective: 2200, scale: String(mix(1, 1.05, t / dur)) }}>
        <div style={{ position: "absolute", left: 960 - (step * PANELS) / 2, top: 540 - H / 2, width: W, height: H, transformStyle: "preserve-3d", rotate: "x 7deg" }}>
          {Array.from({ length: PANELS }, (_, i) => {
            const dir = i % 2 === 0 ? 1 : -1;
            return (
              <div
                key={i}
                style={{
                  position: "absolute", left: i * step, top: 0, width: pw + 1, height: H, overflow: "hidden",
                  transformOrigin: "0% 50%",
                  transform: `translateZ(${dir > 0 ? 0 : -pw * Math.sin((angle * Math.PI) / 180)}px) rotateY(${dir * angle}deg)`,
                  background: "linear-gradient(180deg, #33241E, #1D1310)",
                }}
              >
                <div style={{ position: "absolute", left: -i * pw, top: 0, maskImage: `linear-gradient(90deg, #000 ${write - 12}%, transparent ${write}%)`, WebkitMaskImage: `linear-gradient(90deg, #000 ${write - 12}%, transparent ${write}%)` }}>{page}</div>
                <div style={{ position: "absolute", inset: 0, background: dir > 0 ? `linear-gradient(90deg, rgba(255,186,104,${0.26 * open}), transparent 70%)` : `linear-gradient(90deg, rgba(0,0,0,${mix(0.8, 0.45, open)}), rgba(0,0,0,0.02))` }} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Words that land as they are spoken, over torn gold leaf. */
export const Kinetic = ({ shot }: { shot: KineticShot }) => {
  const { t, dur } = useShot();
  // A row must fit beside the gold leaf (or across the frame when there is none).
  const wide = (row: TextLine[]) => row.reduce((n, w) => n + emWidth(w.text) * (w.hot ? 1.22 : 1), 0) + 0.32 * (row.length - 1);
  const size = Math.min(shot.size ?? 132, (shot.tone === "cold" ? 1600 : 1130) / Math.max(...shot.lines.map(wide)));
  return (
    <AbsoluteFill>
      <Lacquer tone={shot.tone} light={[0.3, 0.5]} />
      {shot.tone !== "cold" && (
        <AbsoluteFill style={{ opacity: 0.5, maskImage: "radial-gradient(ellipse 48% 95% at 98% 18%, #000 25%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 48% 95% at 98% 18%, #000 25%, transparent 100%)" }}>
          <Img src={staticFile("mystery-kit/leaf.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(mix(1.12, 1.2, t / dur)) }} />
        </AbsoluteFill>
      )}
      <div style={{ position: "absolute", left: 130, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", scale: String(mix(1, 1.035, t / dur)), transformOrigin: "0% 50%" }}>
        {shot.lines.map((row, i) => (
          <div key={i} style={{ display: "flex", flexWrap: "wrap", columnGap: size * 0.32, marginTop: i ? size * 0.2 : 0 }}>
            {row.map((w, j) => (
              <Phrase key={j} line={w} size={w.hot ? size * 1.22 : size} />
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const NumberCount = ({ shot }: { shot: NumberShot }) => {
  const { t, dur } = useShot();
  const k = ramp(t, 0.2, shot.dur ?? 1.6, OUT);
  const figures = myNum(shot.value);
  const commas = figures.split(",").length - 1;
  const subtitles = useSubtitles();
  const size = Math.min(subtitles ? 400 : 470, (1600 - 48 - emWidth(shot.unit ?? "") * 130) / ((figures.length - commas) * 0.66 + commas * 0.28));
  const digits: CSSProperties = {
    gridArea: "1 / 1", fontFamily: F.display, fontWeight: 900, fontSize: size, lineHeight: 1.45, padding: "0 0 0.35em", marginBottom: "-0.35em",
    backgroundImage: `url(${staticFile("mystery-kit/leaf.webp")}), linear-gradient(170deg, #F2BE5A, ${C.leaf} 45%, #A86C1C)`,
    backgroundSize: "1920px 1080px, 100% 100%", backgroundClip: "text", WebkitBackgroundClip: "text", color: "transparent",
  };
  return (
    <AbsoluteFill>
      <Lacquer tone={shot.tone} light={[0.42, 0.5]} />
      <div style={{ position: "absolute", left: 130, top: subtitles ? 120 : 150, fontFamily: F.text, fontWeight: 500, fontSize: 54, lineHeight: 1.8, color: C.palm, opacity: ramp(t, 0.1, 0.5) }}>{shot.label}</div>
      <div style={{ position: "absolute", left: 110, bottom: subtitles ? 170 : 60, display: "flex", alignItems: "baseline", gap: 48, scale: String(mix(1, 1.05, t / dur)), transformOrigin: "0% 100%" }}>
        {/* The final number holds the width, so the unit stays still while the digits run. */}
        <span style={{ display: "inline-grid" }}>
          <span style={{ ...digits, visibility: "hidden" }}>{myNum(shot.value)}</span>
          <span style={digits}>{myNum(shot.value * k)}</span>
        </span>
        <span style={{ fontFamily: F.display, fontWeight: 900, fontSize: 130, lineHeight: 1.6, color: C.bone, opacity: ramp(t, 0.6, 0.5) }}>{shot.unit}</span>
      </div>
    </AbsoluteFill>
  );
};

/** A gold thread through the years; the camera travels to each event as it is named. */
export const Timeline = ({ shot }: { shot: TimelineShot }) => {
  const { t, dur } = useShot();
  const gap = 800;
  const X = 880;
  let cam = 0;
  shot.events.forEach((e, i) => {
    if (i > 0) cam = mix(cam, i, ramp(t, e.at - 0.25, 0.95, INOUT));
  });
  const drift = (t / dur) * 60;
  return (
    <AbsoluteFill>
      <Lacquer tone={shot.tone} light={[0.36, 0.48]} />
      <div style={{ position: "absolute", left: X - cam * gap - drift - 1000, top: 560, height: 3, width: ramp(t, 0, 1.2) * ((shot.events.length - 1) * gap + 3200), background: `linear-gradient(90deg, ${C.leafDeep}, ${C.leaf} 20%)` }} />
      {Array.from({ length: shot.events.length * 10 + 26 }, (_, j) => j - 12).map((i) => (
        <div key={i} style={{ position: "absolute", left: X - cam * gap - drift + i * (gap / 10), top: i % 10 === 0 ? 540 : 552, width: 2, height: i % 10 === 0 ? 40 : 18, background: C.leaf, opacity: 0.55 * ramp(t, (i + 12) * 0.02, 0.4) }} />
      ))}
      {shot.events.map((e, i) => {
        const k = ramp(t, e.at, 0.5);
        const near = 1 - Math.min(1, Math.abs(cam - i));
        return (
          <div key={i} style={{ position: "absolute", left: X - cam * gap - drift + i * gap, top: 0, opacity: k * mix(0.38, 1, near) }}>
            <div style={{ position: "absolute", left: -13, top: 548, width: 27, height: 27, rotate: "45deg", background: e.hot ? C.cinnabar : C.leaf, scale: String(mix(0.4, mix(0.8, 1.25, near), k)) }} />
            <div style={{ position: "absolute", left: -6, bottom: -505, fontFamily: F.display, fontWeight: 900, fontSize: 210, lineHeight: 1.5, whiteSpace: "nowrap", color: e.hot ? C.cinnabar : C.leaf, translate: `0px ${mix(30, 0, k)}px` }}>{e.year}</div>
            <div style={{ position: "absolute", left: 0, top: 612, width: 720, fontFamily: F.text, fontWeight: 700, fontSize: 56, lineHeight: 1.75, color: C.bone }}>{e.title}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
