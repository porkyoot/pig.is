import { ActionTooltip, type TooltipPlacement } from "./ActionTooltip";

type CloseButtonSize = "default" | "compact";

export function CloseButton({
  ariaLabel,
  size = "default",
  tooltipPlacement = "top",
  onClick,
}: {
  readonly ariaLabel: string;
  readonly size?: CloseButtonSize;
  readonly tooltipPlacement?: TooltipPlacement;
  readonly onClick: () => void;
}) {
  const sizeClass = size === "compact" ? " pig-close-btn--compact" : "";

  return (
    <ActionTooltip text={ariaLabel} placement={tooltipPlacement}>
      <button type="button" className={`pig-close-btn${sizeClass}`} aria-label={ariaLabel} onClick={onClick}>
        <span className="pig-close-btn__glyph" aria-hidden="true">
          ×
        </span>
      </button>
    </ActionTooltip>
  );
}
