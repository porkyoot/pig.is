import { M3eShape, type ShapeName } from "@m3e/react/shape";
import type { ReactNode } from "react";
import { css } from "../../../styled-system/css";
import { shapeDecorator } from "../../../styled-system/recipes";
import { type FancyBorderSemanticColor, resolveFancyBorderPalette } from "../../tokens/fancyBorderStyle";

export type { ShapeName };
export type ShapeTone =
  "primary" | "secondary" | "tertiary" | "accent" | "surface" | "candy" | "mint" | "sunset" | "aurora";
type ShapeSize = "sm" | "md" | "lg" | "xl";
type ShapeBorderMode = "none" | "outline" | "fancy";

const contentStyle = css({
  position: "relative",
  zIndex: "hotspot",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "full",
  height: "full",
});

const GRADIENT_TONES: ReadonlySet<ShapeTone> = new Set(["candy", "mint", "sunset", "aurora"]);

const shapeStyle = css({
  position: "absolute",
  inset: "0",
  width: "full",
  height: "full",
});

export function ShapeDecorator({
  name = "12-sided-cookie",
  size = "sm",
  tone = "primary",
  border = "none",
  borderColors = ["primary", "secondary", "tertiary"],
  className,
  children,
}: {
  readonly name?: ShapeName;
  readonly size?: ShapeSize;
  readonly tone?: ShapeTone;
  readonly border?: ShapeBorderMode;
  readonly borderColors?: readonly FancyBorderSemanticColor[];
  readonly className?: string;
  readonly children?: ReactNode;
}) {
  const borderClass = border === "none" ? "" : ` pig-shape-border--${border}`;
  const extraClass = className ? ` ${className}` : "";
  const rootClass = `${shapeDecorator({ size, tone })} pig-shape-tone--${tone}${borderClass}${extraClass}`;
  const palette = border === "fancy" ? resolveFancyBorderPalette(borderColors) : undefined;

  return (
    <span
      className={rootClass}
      data-shape={name}
      data-tone={tone}
      data-border={border}
      data-fancy-palette={palette}
    >
      {border === "fancy" ? (
        <M3eShape name={name} className="pig-shape-fancy-ring" aria-hidden="true">
          <span className="pig-shape-fancy-glow" />
        </M3eShape>
      ) : null}
      {border === "outline" ? (
        <M3eShape name={name} className="pig-shape-outline-ring" aria-hidden="true" />
      ) : null}
      <M3eShape
        name={name}
        className={border === "none" ? shapeStyle : "pig-shape-bordered-inner"}
        aria-hidden="true"
      >
        {GRADIENT_TONES.has(tone) ? (
          <span className={`pig-shape-gradient pig-shape-gradient--${tone}`} />
        ) : null}
      </M3eShape>
      {children !== undefined ? <span className={contentStyle}>{children}</span> : null}
    </span>
  );
}
