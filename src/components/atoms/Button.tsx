import { type ButtonShape, type ButtonSize, type ButtonVariant, M3eButton } from "@m3e/react/button";
import { M3eIcon } from "@m3e/react/icon";
import type { ReactNode } from "react";
import { css } from "../../../styled-system/css";
import { button } from "../../../styled-system/recipes";
import { ActionTooltip, type TooltipAlign, type TooltipPlacement } from "./ActionTooltip";
import { Icon } from "./Icon";

export type PigButtonVariant = ButtonVariant | "candy";

type ButtonProps = {
  readonly label?: ReactNode;
  readonly ariaLabel: string;
  readonly tooltip?: string;
  readonly tooltipPlacement?: TooltipPlacement;
  readonly tooltipAlign?: TooltipAlign;
  readonly variant?: PigButtonVariant;
  readonly size?: ButtonSize;
  readonly shape?: ButtonShape;
  readonly iconName?: string | undefined;
  readonly leading?: ReactNode;
  readonly href?: string | undefined;
  readonly target?: "_blank" | "_self" | undefined;
  readonly download?: boolean | string | undefined;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly onClick?: (() => void) | undefined;
  readonly children?: ReactNode;
};

const contentRowStyle = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "2",
});

function resolveNativeVariant(variant: PigButtonVariant): ButtonVariant {
  return variant === "candy" ? "filled" : variant;
}

function renderButtonInner(
  leading: ReactNode,
  iconName: string | undefined,
  label: ReactNode,
  children: ReactNode,
) {
  if (leading === undefined && iconName === undefined && label === undefined) {
    return children;
  }
  return (
    <span className={contentRowStyle}>
      {leading}
      {iconName !== undefined ? <Icon name={iconName} size="sm" filled /> : null}
      {label !== undefined ? <span>{label}</span> : null}
      {children}
    </span>
  );
}

function renderDirectAnchor(args: {
  readonly href: string;
  readonly ariaLabel: string;
  readonly className: string;
  readonly target: "_blank" | "_self" | undefined;
  readonly download: boolean | string | undefined;
  readonly onClick: (() => void) | undefined;
  readonly content: ReactNode;
}) {
  return (
    <a
      href={args.href}
      target={args.target}
      rel={args.target === "_blank" ? "noopener noreferrer" : undefined}
      download={args.download}
      aria-label={args.ariaLabel}
      className={args.className}
      onClick={args.onClick}
    >
      {args.content}
    </a>
  );
}

function renderM3eButtonInner(
  leading: ReactNode,
  iconName: string | undefined,
  label: ReactNode,
  children: ReactNode,
) {
  return (
    <>
      {leading !== undefined ? <span slot="icon">{leading}</span> : null}
      {iconName !== undefined ? <M3eIcon slot="icon" name={iconName} filled aria-hidden="true" /> : null}
      {label}
      {children}
    </>
  );
}

function renderM3eButton(args: { readonly props: ButtonProps; readonly className: string }) {
  const { props, className } = args;
  const variant = props.variant ?? "tonal";
  const optionalAttrs: Record<string, unknown> = {};
  if (props.href !== undefined) {
    optionalAttrs.href = props.href;
  }
  if (props.target !== undefined) {
    optionalAttrs.target = props.target;
  }
  if (props.onClick !== undefined) {
    optionalAttrs.onClick = props.onClick;
  }
  return (
    <M3eButton
      variant={resolveNativeVariant(variant)}
      size={props.size ?? "small"}
      shape={props.shape ?? "rounded"}
      disabled={props.disabled ?? false}
      aria-label={props.ariaLabel}
      className={className}
      {...optionalAttrs}
    >
      {renderM3eButtonInner(props.leading, props.iconName, props.label, props.children)}
    </M3eButton>
  );
}

function renderButtonControl(props: ButtonProps, composedClass: string) {
  const useDirectAnchor =
    props.href !== undefined && (props.target === "_blank" || props.download !== undefined);
  if (useDirectAnchor) {
    return renderDirectAnchor({
      href: props.href ?? "",
      ariaLabel: props.ariaLabel,
      className: composedClass,
      target: props.target,
      download: props.download,
      onClick: props.onClick,
      content: renderButtonInner(props.leading, props.iconName, props.label, props.children),
    });
  }
  return renderM3eButton({ props, className: composedClass });
}

export function Button(props: ButtonProps) {
  const variant = props.variant ?? "tonal";
  const candyClass = variant === "candy" ? " candy-xp-button" : "";
  const composedClass = `${button({ variant })}${candyClass}${props.className ? ` ${props.className}` : ""}`;
  const rendered = renderButtonControl(props, composedClass);

  if (props.tooltip !== undefined) {
    return (
      <ActionTooltip
        text={props.tooltip}
        placement={props.tooltipPlacement ?? "top"}
        align={props.tooltipAlign ?? "center"}
      >
        {rendered}
      </ActionTooltip>
    );
  }
  return rendered;
}
