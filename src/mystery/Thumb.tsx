import { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";
import { C, F, fontsReady } from "./theme";
import { World } from "./shots/World";
import type { Episode } from "./types";

const ROOM = 750; // width the words may take: past it they run into the subject
const LARGEST = 224;

/** Sizes each line to fill the room, once the fonts are in. */
const useFit = (lines: string[]) => {
  const [handle] = useState(() => delayRender("thumbnail text"));
  const [sizes, setSizes] = useState<number[] | null>(null);
  useEffect(() => {
    fontsReady.then(() => {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) throw new Error("no canvas");
      ctx.font = `900 100px ${F.display}`;
      setSizes(lines.map((l) => Math.min(LARGEST, (ROOM / ctx.measureText(l).width) * 100)));
    });
  }, [lines]);
  useEffect(() => {
    if (sizes) continueRender(handle);
  }, [sizes, handle]);
  return sizes;
};

const NONE: string[] = [];

/** 1280x720 thumbnail: one lit subject on the right, two to four words on the left. */
export const Thumb = ({ episode }: { episode: Episode | null }) => {
  const thumb = episode?.thumb;
  const sizes = useFit(thumb?.hook ?? NONE);
  if (!thumb) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: C.lacquer }}>
      {/* Brighter than the film: it has to be seen at the size of a stamp. */}
      <AbsoluteFill style={{ width: 1920, height: 1080, scale: "0.66667", transformOrigin: "0 0", filter: "brightness(1.45) saturate(1.12) contrast(1.05)" }}>
        {thumb.src ? (
          <Img src={staticFile(thumb.src)} style={{ width: 1920, height: 1080, objectFit: "cover" }} />
        ) : thumb.world ? (
          <World shot={{ id: "thumb", start: 0, end: 6, type: "world", ...thumb.world }} frozenAt={thumb.worldTime ?? 3} sharp={1} />
        ) : null}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(8,4,3,0.86) 0%, rgba(8,4,3,0.5) 36%, transparent 58%)" }} />
      <div style={{ position: "absolute", left: 56, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {thumb.hook.map((l, i) => (
          <div key={l} style={{ fontFamily: F.display, fontWeight: 900, fontSize: sizes?.[i] ?? 0, lineHeight: 1.6, marginTop: i ? 22 : 0, whiteSpace: "nowrap", color: i === (thumb.hotLine ?? thumb.hook.length - 1) ? C.leaf : C.bone, textShadow: "0 6px 26px #000, 0 2px 5px #000", WebkitTextStroke: "10px #0A0504", paintOrder: "stroke fill" }}>{l}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 14, background: C.cinnabar }} />
    </AbsoluteFill>
  );
};
