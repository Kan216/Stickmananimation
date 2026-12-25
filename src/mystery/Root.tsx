import { Composition, staticFile, type CalculateMetadataFunction } from "remotion";
import "./theme";
import { Episode } from "./Episode";
import { Thumb } from "./Thumb";
import type { Episode as EpisodeData } from "./types";

// Which episode to load: REMOTION_EPISODE=<slug> on the command line. Each episode has its own
// folder, so building one never touches another.
const slug = process.env.REMOTION_EPISODE ?? "style-test";

type Props = { episode: EpisodeData | null };

const load = async (): Promise<EpisodeData> => {
  const url = staticFile(`mystery/${slug}/episode.json`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No built episode at public/mystery/${slug}/episode.json. Run build_episode.py ${slug} first.`);
  return res.json();
};

const episodeMeta: CalculateMetadataFunction<Props> = async () => {
  const episode = await load();
  return {
    durationInFrames: Math.max(1, Math.round(episode.durationSec * episode.fps)),
    fps: episode.fps, width: episode.width, height: episode.height,
    props: { episode },
  };
};
const thumbMeta: CalculateMetadataFunction<Props> = async () => ({ props: { episode: await load() } });

export const MysteryRoot = () => (
  <>
    <Composition id="Episode" component={Episode} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ episode: null }} calculateMetadata={episodeMeta} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={30} width={1280} height={720} defaultProps={{ episode: null }} calculateMetadata={thumbMeta} />
  </>
);
