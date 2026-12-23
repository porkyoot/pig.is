import { type BadgeSize, M3eBadge } from "@m3e/react/badge";
import type { ReactNode } from "react";
import { css } from "../../../styled-system/css";
import { badge } from "../../../styled-system/recipes";

export type BadgeTone = "primary" | "secondary" | "tertiary" | "accent" | "error" | "surface";
type BadgeVariant = "solid" | "glass";

type BadgeClassOptions = {
  readonly tone: BadgeTone;
  readonly variant: BadgeVariant;
  readonly pulsing: boolean;
  readonly interactive: boolean;
  readonly isPin: boolean;
  readonly className: string | undefined;
};

const triggerButtonStyle = css({
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0",
  margin: "0",
  border: "none",
  backgroundColor: "transparent",
  cursor: "pointer",
});

const contentRowStyle = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "1",
  paddingInline: "2",
});

const pinContentStyle = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  paddingInline: "1",
});

function composeBadgeClass(opts: BadgeClassOptions): string {
  const toneClass = ` pig-badge-tone--${opts.tone}`;
  const glassClass = opts.variant === "glass" ? ` pig-badge-glass pig-badge-glass--${opts.tone}` : "";
  const pulseClass = opts.pulsing ? " pig-badge-pulsing" : "";
  const pinClass = opts.isPin ? " pig-badge--pin" : "";
  const extra = opts.className ? ` ${opts.className}` : "";
  return `${badge({ tone: opts.tone, variant: opts.variant, pulsing: opts.pulsing, interactive: opts.interactive })}${toneClass}${glassClass}${pulseClass}${pinClass}${extra}`;
}

function renderInteractiveBadge(args: {
  readonly badgeClass: string;
  readonly size: BadgeSize;
  readonly ariaLabel: string | undefined;
  readonly content: ReactNode;
  readonly onHover: ((hovered: boolean) => void) | undefined;
  readonly onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={triggerButtonStyle}
      aria-label={args.ariaLabel}
      onMouseEnter={() => args.onHover?.(true)}
      onMouseLeave={() => args.onHover?.(false)}
      onFocus={() => args.onHover?.(true)}
      onBlur={() => args.onHover?.(false)}
      onClick={args.onClick}
    >
      <M3eBadge size={args.size} className={args.badgeClass}>
        {args.content}
      </M3eBadge>
    </button>
  );
}

export function Badge({
  label,
  tone = "secondary",
  variant = "solid",
  size = "large",
  pulsing = false,
  leading,
  ariaLabel,
  className,
  onHover,
  onClick,
}: {
  readonly label?: ReactNode;
  readonly tone?: BadgeTone;
  readonly variant?: BadgeVariant;
  readonly size?: BadgeSize;
  readonly pulsing?: boolean;
  readonly leading?: ReactNode;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly onHover?: (hovered: boolean) => void;
  readonly onClick?: () => void;
}) {
  const isPin = typeof label === "number" && leading === undefined;
  const badgeClass = composeBadgeClass({
    tone,
    variant,
    pulsing,
    interactive: onClick !== undefined,
    isPin,
    className,
  });
  const content = (
    <span className={isPin ? pinContentStyle : contentRowStyle}>
      {leading}
      {label !== undefined ? <span>{label}</span> : null}
    </span>
  );

  if (onClick !== undefined) {
    return renderInteractiveBadge({ badgeClass, size, ariaLabel, content, onHover, onClick });
  }

  return (
    <M3eBadge size={size} aria-label={ariaLabel} className={badgeClass}>
      {content}
    </M3eBadge>
  );
}
