import { type AnchorTarget, buildAnchorAttrs } from "../../lib/anchorAttrs";
import { ActionTooltip, type TooltipAlign, type TooltipPlacement } from "./ActionTooltip";
import type { PigButtonVariant } from "./Button";
import { Icon } from "./Icon";
import { ShapeDecorator, type ShapeName, type ShapeTone } from "./ShapeDecorator";

type ActionKind = "copy" | "open";

type IconButtonProps = {
  readonly iconName?: string;
  readonly actionKind?: ActionKind;
  readonly ariaLabel: string;
  readonly pressedState?: "true" | "false";
  readonly tooltip?: string;
  readonly tooltipPlacement?: TooltipPlacement;
  readonly tooltipAlign?: TooltipAlign;
  readonly variant?: PigButtonVariant;
  readonly shape?: ShapeName;
  readonly tone?: ShapeTone;
  readonly filled?: boolean;
  readonly disabled?: boolean;
  readonly href?: string;
  readonly target?: AnchorTarget;
  readonly onClick?: () => void;
};

function resolveIconName(props: IconButtonProps): string {
  if (props.actionKind === "copy") {
    return "content_copy";
  }
  if (props.actionKind === "open") {
    return "open_in_new";
  }
  return props.iconName ?? "star";
}

function renderControl(props: IconButtonProps, controlClass: string, tooltipId: string) {
  const icon = (
    <Icon name={resolveIconName(props)} size="md" filled={props.filled ?? props.actionKind !== undefined} />
  );
  const dataAction = props.actionKind;
  if (props.href !== undefined) {
    const attrs = buildAnchorAttrs({ target: props.target, onClick: props.onClick });
    return (
      <a
        href={props.href}
        aria-label={props.ariaLabel}
        aria-describedby={tooltipId}
        data-action={dataAction}
        className={controlClass}
        {...attrs}
      >
        {icon}
      </a>
    );
  }
  return (
    <button
      type="button"
      aria-label={props.ariaLabel}
      aria-describedby={tooltipId}
      aria-pressed={props.pressedState !== undefined ? props.pressedState === "true" : undefined}
      data-action={dataAction}
      disabled={props.disabled ?? false}
      className={controlClass}
      {...(props.onClick !== undefined ? { onClick: props.onClick } : {})}
    >
      {icon}
    </button>
  );
}

export function IconButton(props: IconButtonProps) {
  const tooltipText = props.tooltip ?? props.ariaLabel;
  const placement = props.tooltipPlacement ?? "top";
  const align = props.tooltipAlign ?? "center";

  if (props.actionKind !== undefined) {
    const actionClass = `pig-action-btn pig-action-btn--${props.actionKind}`;
    return (
      <ActionTooltip text={tooltipText} placement={placement} align={align}>
        {(tooltipId) => renderControl(props, actionClass, tooltipId)}
      </ActionTooltip>
    );
  }

  const shape = props.shape ?? "circle";
  const tone = props.tone ?? "primary";
  return (
    <ActionTooltip text={tooltipText} placement={placement} align={align}>
      {(tooltipId) => (
        <ShapeDecorator name={shape} size="sm" tone={tone}>
          {renderControl(props, "pig-icon-button", tooltipId)}
        </ShapeDecorator>
      )}
    </ActionTooltip>
  );
}
