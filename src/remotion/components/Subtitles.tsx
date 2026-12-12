import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Segment } from "../../types";

// Captions in the storyboard style: a clean rounded card at the bottom centre,
// dark text on a soft cream card, with the word being spoken highlighted.
// Burmese script uses the bundled Noto Sans Myanmar file (no system font is installed on the
// render machine). The font is loaded with delayRender so no frame is captured before it is ready.
const FONT = '"SubtitleMyanmar", "Noto Sans Myanmar", "Noto Serif Myanmar", Helvetica, Arial, sans-serif';

export const Subtitles: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("load subtitle font"));
  useEffect(() => {
    const face = new FontFace("SubtitleMyanmar", `url(${staticFile("fonts/NotoSansMyanmar-Black.ttf")})`);
    face
      .load()
      .then((loaded) => {
        document.fonts.add(loaded);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [handle]);
  const t = frame / fps;
  const seg = segments.find((s) => t >= s.start && t < s.end);
  if (!seg) return null;

  const words = seg.words && seg.words.length > 0 ? seg.words : null;
  const activeIdx = words ? words.findIndex((w) => t >= w.start && t < w.end) : -1;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: height * 0.025, // low enough that the card does not cover the bases of floor props
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 1000, // above every scene layer
      }}
    >
      <div
        style={{
          maxWidth: width * 0.86,
          padding: `${height * 0.022}px ${height * 0.04}px`,
          borderRadius: height * 0.025,
          background: "rgba(255, 252, 244, 0.97)",
          boxShadow: "0 6px 18px rgba(60, 40, 20, 0.18)",
          color: "#2b2b2b",
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: Math.round(height * 0.046),
          lineHeight: 1.4,
          textAlign: "center",
        }}
      >
        {words
          ? words.map((w, i) => (
              <span key={i} style={{ color: i === activeIdx ? "#c0612b" : "#2b2b2b", fontWeight: i === activeIdx ? 700 : 500 }}>
                {w.word}{" "}
              </span>
            ))
          : seg.text}
      </div>
    </div>
  );
};
