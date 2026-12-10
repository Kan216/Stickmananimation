import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Segment } from "../../types";

// Captions in the reference style: a small black label in the top-left,
// uppercase, with the word currently being spoken highlighted in cyan.
// Times are absolute on the audio timeline.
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
        left: width * 0.03,
        top: height * 0.085,
        maxWidth: width * 0.42,
        padding: `${height * 0.008}px ${height * 0.014}px`,
        borderRadius: height * 0.01,
        background: "rgba(0,0,0,0.88)",
        color: "#fff",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 700,
        fontSize: Math.round(height * 0.026),
        lineHeight: 1.3,
        letterSpacing: 0.3,
        textTransform: "uppercase",
        pointerEvents: "none",
        zIndex: 1000, // above every scene layer
      }}
    >
      {words
        ? words.map((w, i) => (
            <span key={i} style={{ color: i === activeIdx ? "#4fd1ff" : "#fff" }}>
              {w.word}{" "}
            </span>
          ))
        : seg.text}
    </div>
  );
};
