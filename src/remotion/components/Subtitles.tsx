import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Segment } from "../../types";

// Burned-in captions. Times are absolute on the audio timeline, so captions
// stay in sync with the narration. When word timings exist, the word being
// spoken is highlighted.
export const Subtitles: React.FC<{ segments: Segment[] }> = ({ segments }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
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
        bottom: height * 0.05,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 1000, // above every scene layer
      }}
    >
      <div
        style={{
          maxWidth: width * 0.8,
          padding: "14px 28px",
          borderRadius: 16,
          background: "rgba(0,0,0,0.72)",
          color: "#fff",
          fontFamily: "Helvetica, Arial, sans-serif",
          fontWeight: 700,
          fontSize: Math.round(height * 0.042),
          lineHeight: 1.25,
          textAlign: "center",
        }}
      >
        {words
          ? words.map((w, i) => (
              <span key={i} style={{ color: i === activeIdx ? "#ffd66b" : "#fff" }}>
                {w.word}{" "}
              </span>
            ))
          : seg.text}
      </div>
    </div>
  );
};
