import type { ReactNode } from "react";
import { fancyBorder } from "../../../styled-system/recipes";
import {
  type FancyBorderSemanticColor,
  type FancyBorderSpeed,
  type FancyBorderThickness,
  resolveFancyBorderPalette,
} from "../../tokens/fancyBorderStyle";

type FancyBorderMode = "active" | "paused" | "inactive";
type FancyBorderRadius =
  "none" | "extraSmall" | "small" | "medium" | "large" | "extraLarge" | "extraExtraLarge" | "full";
type FancyBorderDisplay = "inline" | "block";

export function FancyBorder({
  children,
  mode = "active",
  dropGlow = false,
  thickness,
  speed,
  colors,
  radius = "full",
  display = "inline",
}: {
  readonly children: ReactNode;
  readonly mode?: FancyBorderMode;
  readonly dropGlow?: boolean;
  readonly thickness?: FancyBorderThickness;
  readonly speed?: FancyBorderSpeed;
  readonly colors?: readonly FancyBorderSemanticColor[];
  readonly radius?: FancyBorderRadius;
  readonly display?: FancyBorderDisplay;
}) {
  if (mode === "inactive") {
    return <span data-fancy-border="inactive">{children}</span>;
  }

  const paused = mode === "paused";
  const styles = fancyBorder({ display, radius, paused });
  const palette = resolveFancyBorderPalette(colors);

  return (
    <span
      className={styles.root}
      data-fancy-border="wrapper"
      data-fancy-palette={palette}
      data-fancy-width={thickness}
      data-fancy-speed={speed}
    >
      {dropGlow ? <span className={styles.dropGlow} aria-hidden="true" /> : null}
      {children}
      <span className={styles.ring} aria-hidden="true">
        <span className={styles.glow} />
      </span>
    </span>
  );
}
