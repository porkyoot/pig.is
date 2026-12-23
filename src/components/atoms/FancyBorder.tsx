import type { ReactNode } from "react";
import { css } from "../../../styled-system/css";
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

const inactiveBlockStyle = css({
  display: "flex",
  width: "full",
});

const inactiveInlineStyle = css({
  display: "inline-flex",
});

function resolveRootClassName(isInactive: boolean, display: FancyBorderDisplay, activeRoot: string): string {
  if (!isInactive) {
    return activeRoot;
  }
  return display === "block" ? inactiveBlockStyle : inactiveInlineStyle;
}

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
  const isInactive = mode === "inactive";
  const styles = fancyBorder({ display, radius, paused: mode === "paused" });
  const rootClassName = resolveRootClassName(isInactive, display, styles.root);

  return (
    <span
      className={rootClassName}
      data-fancy-border={isInactive ? "inactive" : "wrapper"}
      data-fancy-palette={isInactive ? undefined : resolveFancyBorderPalette(colors)}
      data-fancy-width={isInactive ? undefined : thickness}
      data-fancy-speed={isInactive ? undefined : speed}
    >
      {!isInactive && dropGlow ? <span className={styles.dropGlow} aria-hidden="true" /> : null}
      {children}
      {!isInactive ? (
        <span className={styles.ring} aria-hidden="true">
          <span className={styles.glow} />
        </span>
      ) : null}
    </span>
  );
}
