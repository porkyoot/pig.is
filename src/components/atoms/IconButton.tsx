import { type AnchorTarget, buildAnchorAttrs } from "../../lib/anchorAttrs";
import { ActionTooltip, type TooltipPlacement } from "./ActionTooltip";
import type { PigButtonVariant } from "./Button";
import { Icon } from "./Icon";
import { ShapeDecorator, type ShapeName, type ShapeTone } from "./ShapeDecorator";

type IconButtonProps = {
  readonly iconName: string;
  readonly ariaLabel: string;
  readonly tooltip?: string;
  readonly tooltipPlacement?: TooltipPlacement;
  readonly variant?: PigButtonVariant;
  readonly shape?: ShapeName;
  readonly tone?: ShapeTone;
  readonly filled?: boolean;
  readonly disabled?: boolean;
  readonly href?: string;
  readonly target?: AnchorTarget;
  readonly onClick?: () => void;
};

function renderControl(props: IconButtonProps) {
  const icon = <Icon name={props.iconName} size="md" filled={props.filled ?? false} />;
  if (props.href !== undefined) {
    const attrs = buildAnchorAttrs({ target: props.target, onClick: props.onClick });
    return (
      <a href={props.href} aria-label={props.ariaLabel} className="pig-icon-button" {...attrs}>
        {icon}
      </a>
    );
  }
  return (
    <button
      type="button"
      aria-label={props.ariaLabel}
      disabled={props.disabled ?? false}
      className="pig-icon-button"
      {...(props.onClick !== undefined ? { onClick: props.onClick } : {})}
    >
      {icon}
    </button>
  );
}

export function IconButton(props: IconButtonProps) {
  const shape = props.shape ?? "circle";
  const tone = props.tone ?? "primary";
  const tooltipText = props.tooltip ?? props.ariaLabel;

  return (
    <ActionTooltip text={tooltipText} placement={props.tooltipPlacement ?? "top"}>
      <ShapeDecorator name={shape} size="sm" tone={tone}>
        {renderControl(props)}
      </ShapeDecorator>
    </ActionTooltip>
  );
}
