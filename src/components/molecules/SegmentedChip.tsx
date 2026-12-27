import type { ReactNode } from "react";
import { type AnchorTarget, buildAnchorAttrs } from "../../lib/anchorAttrs";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Icon } from "../atoms/Icon";

type SegmentedChipTone =
  | "primary"
  | "secondary"
  | "tertiary"
  | "accent"
  | "surface"
  | "pink"
  | "cyan"
  | "mint"
  | "gold"
  | "lavender"
  | "coral";

type SegmentedChipProps = {
  readonly leftLabel: ReactNode;
  readonly rightLabel: ReactNode;
  readonly iconName?: string;
  readonly leading?: ReactNode;
  readonly rightIconName?: string;
  readonly rightLeading?: ReactNode;
  readonly tone?: SegmentedChipTone;
  readonly rightTone?: SegmentedChipTone;
  readonly ariaLabel?: string;
  readonly tooltip?: string;
  readonly href?: string;
  readonly target?: AnchorTarget;
  readonly onClick?: () => void;
};

function renderSegments(props: SegmentedChipProps) {
  return (
    <>
      <span className="pig-seg-chip__left">
        {props.leading}
        {props.iconName !== undefined ? <Icon name={props.iconName} size="sm" filled /> : null}
        <span>{props.leftLabel}</span>
      </span>
      <span className="pig-seg-chip__right">
        {props.rightLeading}
        {props.rightIconName !== undefined ? <Icon name={props.rightIconName} size="sm" filled /> : null}
        <span>{props.rightLabel}</span>
      </span>
    </>
  );
}

function renderChipElement(props: SegmentedChipProps, inner: ReactNode) {
  const commonAttrs: Record<string, string> = {
    className: "pig-seg-chip",
    "data-tone": props.tone ?? "primary",
  };
  if (props.rightTone !== undefined) {
    commonAttrs["data-right-tone"] = props.rightTone;
  }
  if (props.ariaLabel !== undefined) {
    commonAttrs["aria-label"] = props.ariaLabel;
  }

  if (props.href !== undefined) {
    const extra = buildAnchorAttrs({ target: props.target, onClick: props.onClick });
    return (
      <a href={props.href} {...extra} {...commonAttrs}>
        {inner}
      </a>
    );
  }
  if (props.onClick !== undefined) {
    return (
      <button type="button" onClick={props.onClick} {...commonAttrs}>
        {inner}
      </button>
    );
  }
  return <span {...commonAttrs}>{inner}</span>;
}

export function SegmentedChip(props: SegmentedChipProps) {
  const element = renderChipElement(props, renderSegments(props));
  if (props.tooltip !== undefined) {
    return <ActionTooltip text={props.tooltip}>{element}</ActionTooltip>;
  }
  return element;
}
