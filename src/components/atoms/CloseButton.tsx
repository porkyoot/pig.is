import { ActionTooltip, type TooltipAlign, type TooltipPlacement } from "./ActionTooltip";

type CloseButtonSize = "default" | "compact";

export function CloseButton({
  ariaLabel,
  size = "default",
  tooltipPlacement = "bottom",
  tooltipAlign = "end",
  onClick,
}: {
  readonly ariaLabel: string;
  readonly size?: CloseButtonSize;
  readonly tooltipPlacement?: TooltipPlacement;
  readonly tooltipAlign?: TooltipAlign;
  readonly onClick: () => void;
}) {
  const sizeClass = size === "compact" ? " pig-close-btn--compact" : "";

  return (
    <ActionTooltip text={ariaLabel} placement={tooltipPlacement} align={tooltipAlign}>
      {(tooltipId) => (
        <button
          type="button"
          className={`pig-close-btn${sizeClass}`}
          aria-label={ariaLabel}
          aria-describedby={tooltipId}
          onClick={onClick}
        >
          <span className="pig-close-btn__glyph" aria-hidden="true">
            ×
          </span>
        </button>
      )}
    </ActionTooltip>
  );
}
