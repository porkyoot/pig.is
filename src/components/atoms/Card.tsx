import { M3eCard, type CardOrientation, type CardVariant } from "@m3e/react/card";
import type { ReactNode } from "react";
import { card } from "../../../styled-system/recipes";

type PigCardVariant = CardVariant | "glass";

function resolveNativeVariant(variant: PigCardVariant): CardVariant {
  return variant === "glass" ? "outlined" : variant;
}

export function Card({
  variant = "elevated",
  orientation = "vertical",
  interactive = false,
  ariaLabel,
  ariaLabelledBy,
  className,
  header,
  footer,
  children,
}: {
  readonly variant?: PigCardVariant;
  readonly orientation?: CardOrientation;
  readonly interactive?: boolean;
  readonly ariaLabel?: string;
  readonly ariaLabelledBy?: string;
  readonly className?: string;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  readonly children: ReactNode;
}) {
  const glassClass = variant === "glass" ? " pig-card-glass" : "";
  const composedClass = `${card({ variant, interactive })}${glassClass}${className ? ` ${className}` : ""}`;

  return (
    <M3eCard
      variant={resolveNativeVariant(variant)}
      orientation={orientation}
      actionable={interactive}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={composedClass}
      data-card-variant={variant}
    >
      {header !== undefined && <div slot="header">{header}</div>}
      <div slot="content">{children}</div>
      {footer !== undefined && <div slot="footer">{footer}</div>}
    </M3eCard>
  );
}
