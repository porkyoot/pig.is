import { type AnchorTarget, buildAnchorAttrs } from "../../lib/anchorAttrs";
import type { BrandIconKey } from "../../lib/brandIcons";
import { ActionTooltip, type TooltipAlign, type TooltipPlacement } from "./ActionTooltip";
import { BrandIcon } from "./BrandIcon";
import { Icon } from "./Icon";

type ActionPillProps = {
  readonly actionKind: "copy" | "open";
  readonly label: string;
  readonly ariaLabel: string;
  readonly tooltip?: string;
  readonly tooltipPlacement?: TooltipPlacement;
  readonly tooltipAlign?: TooltipAlign;
  readonly brandKey?: BrandIconKey;
  readonly href?: string;
  readonly target?: AnchorTarget;
  readonly onClick?: () => void;
};

function renderPillInner(props: ActionPillProps) {
  const iconName = props.actionKind === "copy" ? "content_copy" : "open_in_new";
  return (
    <>
      {props.brandKey !== undefined ? <BrandIcon brandKey={props.brandKey} decorative size="sm" /> : null}
      <span>{props.label}</span>
      <Icon name={iconName} size="sm" filled />
    </>
  );
}

export function ActionPill(props: ActionPillProps) {
  const pillClass = `pig-action-pill--${props.actionKind}`;
  const tooltipText = props.tooltip ?? props.ariaLabel;

  return (
    <ActionTooltip
      text={tooltipText}
      placement={props.tooltipPlacement ?? "top"}
      align={props.tooltipAlign ?? "center"}
    >
      {(tooltipId) => {
        if (props.href !== undefined) {
          const attrs = buildAnchorAttrs({ target: props.target, onClick: props.onClick });
          return (
            <a
              href={props.href}
              className={pillClass}
              data-action={props.actionKind}
              aria-label={props.ariaLabel}
              aria-describedby={tooltipId}
              {...attrs}
            >
              {renderPillInner(props)}
            </a>
          );
        }
        return (
          <button
            type="button"
            className={pillClass}
            data-action={props.actionKind}
            aria-label={props.ariaLabel}
            aria-describedby={tooltipId}
            {...(props.onClick !== undefined ? { onClick: props.onClick } : {})}
          >
            {renderPillInner(props)}
          </button>
        );
      }}
    </ActionTooltip>
  );
}
