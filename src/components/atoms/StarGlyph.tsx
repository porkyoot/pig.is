import type { StarGlyphPoints, StarTwinklePhase } from "../../domain/constellations";

type StarGlyphSize = "sm" | "md" | "lg";

export function StarGlyph({
  points = 4,
  size = "md",
  phase = "base",
  className,
}: {
  readonly points?: StarGlyphPoints;
  readonly size?: StarGlyphSize;
  readonly phase?: StarTwinklePhase;
  readonly className?: string;
}) {
  const glyphClass = className !== undefined ? `night-sky__starGlyph ${className}` : "night-sky__starGlyph";
  return (
    <span
      className={glyphClass}
      aria-hidden="true"
      data-points={points}
      data-size={size}
      data-phase={phase}
    />
  );
}
