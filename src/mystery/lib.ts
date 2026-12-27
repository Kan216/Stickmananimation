import { createContext, useContext } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);

const ShotDur = createContext(5);
export const ShotDurProvider = ShotDur.Provider;

const Subtitles = createContext(false);
export const SubtitleProvider = Subtitles.Provider;
/** True when subtitles are drawn: words near the bottom edge move up out of their way. */
export const useSubtitles = () => useContext(Subtitles);

/** Seconds since this shot began, and the shot's length. */
export const useShot = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { t: frame / fps, dur: useContext(ShotDur), frame, fps };
};

/** 0 to 1 between `at` and `at + dur`, clamped. */
export const ramp = (t: number, at: number, dur: number, easing = OUT) =>
  interpolate(t, [at, at + Math.max(0.001, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** Repeatable random number in 0..1 for an integer seed. */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const MY = "၀၁၂၃၄၅၆၇၈၉";
export const myNum = (n: number) =>
  Math.round(n).toLocaleString("en-US").replace(/\d/g, (d) => MY[Number(d)]);

/** Roughly how wide a line is in the display face, in ems. Measured from the font: marks above and below take no width. */
export const emWidth = (text: string) =>
  [...text].reduce((n, c) => n + (/[\u102D-\u1030\u1032-\u1037\u1039\u103A\u103D\u103E]/.test(c) ? 0 : c === " " ? 0.34 : "းာြျေ".includes(c) ? 0.4 : "ခဂငစဎဒဓပဖဗမရဝဏ၀၁၂၃၄၅၆၇၈၉".includes(c) ? 0.63 : 0.97), 0);
