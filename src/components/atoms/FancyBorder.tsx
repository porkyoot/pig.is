import type { ReactNode } from "react";
import { fancyBorder } from "../../../styled-system/recipes";
import {
  syncFancyBorderHost,
  type FancyBorderHost,
  type FancyBorderSemanticColor,
} from "../../tokens/fancyBorderStyle";

type FancyBorderMode = "active" | "paused" | "inactive";
type FancyBorderRadius =
  | "none"
  | "extraSmall"
  | "small"
  | "medium"
  | "large"
  | "extraLarge"
  | "extraExtraLarge"
  | "full";
type FancyBorderDisplay = "inline" | "block";

export function FancyBorder({
  children,
  mode = "active",
  dropGlow = false,
  borderWidth,
  shineDuration,
  colors,
  radius = "full",
  display = "inline",
}: {
  readonly children: ReactNode;
  readonly mode?: FancyBorderMode;
  readonly dropGlow?: boolean;
  readonly borderWidth?: number;
  readonly shineDuration?: number;
  readonly colors?: readonly FancyBorderSemanticColor[];
  readonly radius?: FancyBorderRadius;
  readonly display?: FancyBorderDisplay;
}) {
  if (mode === "inactive") {
    return <span data-fancy-border="inactive">{children}</span>;
  }

  const paused = mode === "paused";
  const styles = fancyBorder({ display, radius, paused });

  return (
    <span
      ref={(el: FancyBorderHost | null) =>
        syncFancyBorderHost(el, { borderWidth, shineDuration, colors })
      }
      className={styles.root}
      data-fancy-border="wrapper"
    >
      {dropGlow && <span className={styles.dropGlow} aria-hidden="true" />}
      {children}
      <span className={styles.ring} aria-hidden="true">
        <span className={styles.glow} />
      </span>
    </span>
  );
}
