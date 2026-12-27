import { M3eChip, M3eFilterChip, M3eInputChip } from "@m3e/react/chips";
import { M3eIcon } from "@m3e/react/icon";
import type { ReactNode } from "react";
import { chip } from "../../../styled-system/recipes";

type ChipTone = "default" | "primary" | "secondary" | "tertiary" | "accent";

function renderChipElement(args: {
  readonly selected: boolean;
  readonly ariaLabel: string;
  readonly className: string;
  readonly inner: ReactNode;
  readonly onClick: (() => void) | undefined;
  readonly onDismiss: (() => void) | undefined;
}) {
  if (args.onDismiss !== undefined) {
    return (
      <M3eInputChip
        removable
        aria-label={args.ariaLabel}
        className={args.className}
        onRemove={args.onDismiss}
      >
        {args.inner}
      </M3eInputChip>
    );
  }
  if (args.onClick !== undefined) {
    return (
      <M3eFilterChip
        selected={args.selected}
        aria-label={args.ariaLabel}
        className={args.className}
        onClick={args.onClick}
      >
        {args.inner}
      </M3eFilterChip>
    );
  }
  return (
    <M3eChip variant="elevated" aria-label={args.ariaLabel} className={args.className}>
      {args.inner}
    </M3eChip>
  );
}

export function Chip({
  label,
  selected = false,
  tone = "default",
  iconName,
  leading,
  count,
  ariaLabel,
  className,
  onClick,
  onDismiss,
}: {
  readonly label: string;
  readonly selected?: boolean;
  readonly tone?: ChipTone;
  readonly iconName?: string;
  readonly leading?: ReactNode;
  readonly count?: number;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly onClick?: () => void;
  readonly onDismiss?: () => void;
}) {
  const toneClass = ` pig-chip-tone--${tone}`;
  const composedClass = `${chip({ selected, tone })} pig-chip-pill${toneClass}${className ? ` ${className}` : ""}`;
  const textLabel = count !== undefined ? `${label} (${count})` : label;
  const inner =
    leading !== undefined ? (
      <span className="pig-chip-inline">
        <span className="pig-chip-leading">{leading}</span>
        <span>{textLabel}</span>
      </span>
    ) : (
      <>
        {iconName !== undefined && (
          <M3eIcon slot="icon" name={iconName} filled={selected} aria-hidden="true" />
        )}
        {textLabel}
      </>
    );

  return renderChipElement({
    selected,
    ariaLabel: ariaLabel ?? label,
    className: composedClass,
    inner,
    onClick,
    onDismiss,
  });
}
