import { StickFigure } from "../components/StickFigure";

// A queue of standing people, as in the reference's waiting room. Each figure
// reuses the character rig, so they breathe and sway like the main characters.
const CLOTHES = ["#5c6b86", "#d8553b", "#c9783d", "#d9c49a", "#3f8f86"];

export const Crowd: React.FC<{ x: number; groundY: number; count: number; spacing: number; scale: number }> = ({ x, groundY, count, spacing, scale }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <StickFigure
        key={i}
        x={x + i * spacing}
        groundY={groundY}
        facing={-1}
        pose={i % 2 === 0 ? "stand" : "think"}
        color={CLOTHES[i % CLOTHES.length]}
        scale={scale}
      />
    ))}
  </>
);
