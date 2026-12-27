import { AbsoluteFill, Sequence } from "remotion";
import { C, F } from "./theme";
import { ShotDurProvider, SubtitleProvider, useShot } from "./lib";
import { Entrances, Labels, PictureText, Vignette } from "./overlays";
import { Chapter, Kinetic, NumberCount, Timeline } from "./shots/Words";
import { Board, Clip, Document, Photo } from "./shots/Evidence";
import { MapView } from "./shots/Map";
import { World } from "./shots/World";
import type { Episode as EpisodeData, Shot } from "./types";

const Picture = ({ shot }: { shot: Shot }) => {
  switch (shot.type) {
    case "chapter": return <Chapter shot={shot} />;
    case "kinetic": return <Kinetic shot={shot} />;
    case "number": return <NumberCount shot={shot} />;
    case "timeline": return <Timeline shot={shot} />;
    case "photo": return <Photo shot={shot} />;
    case "clip": return <Clip shot={shot} />;
    case "document": return <Document shot={shot} />;
    case "map": return <MapView shot={shot} />;
    case "board": return <Board shot={shot} />;
    case "world": return <World shot={shot} />;
  }
};

const Captions = ({ items }: { items: NonNullable<EpisodeData["captions"]> }) => {
  const { t } = useShot();
  const now = items.find((c) => t >= c.start && t < c.end);
  if (!now) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 42, textAlign: "center", whiteSpace: "nowrap", fontFamily: F.text, fontWeight: 700, fontSize: 52, lineHeight: 1.9, color: "#FFFDF6", WebkitTextStroke: "11px #0A0403", paintOrder: "stroke fill", textShadow: "0 4px 14px rgba(0,0,0,0.85), 0 0 34px rgba(0,0,0,0.6)" }}>{now.text}</div>
  );
};

export const Episode = ({ episode }: { episode: EpisodeData | null }) => {
  if (!episode) return null;
  const { fps, shots } = episode;
  return (
    <SubtitleProvider value={!!episode.burnCaptions}>
    <AbsoluteFill style={{ backgroundColor: "#050302" }}>
      {shots.map((shot, i) => {
        const from = Math.round(shot.start * fps);
        const frames = Math.round(shot.end * fps) - from;
        return (
          <Sequence key={shot.id} from={from} durationInFrames={frames} name={`${shot.id} ${shot.type}`}>
            <ShotDurProvider value={frames / fps}>
              <Entrances kind={shot.in} next={shots[i + 1]?.in}>
                <Picture shot={shot} />
                <Vignette amount={shot.type === "kinetic" ? 0.35 : 0.6} />
                {shot.text && <PictureText lines={shot.text} pos={shot.textPos} tone={shot.tone} />}
                <Labels shot={shot} />
              </Entrances>
            </ShotDurProvider>
          </Sequence>
        );
      })}
      {episode.burnCaptions && episode.captions && <Captions items={episode.captions} />}
    </AbsoluteFill>
    </SubtitleProvider>
  );
};
