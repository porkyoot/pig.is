import { type ButtonShape, type ButtonSize, type ButtonVariant, M3eButton } from "@m3e/react/button";
import type { ReactNode } from "react";
import { css } from "../../../styled-system/css";
import { button } from "../../../styled-system/recipes";
import { Icon } from "./Icon";

export type PigButtonVariant = ButtonVariant | "candy";

type ButtonProps = {
  readonly label?: ReactNode;
  readonly ariaLabel: string;
  readonly variant?: PigButtonVariant;
  readonly size?: ButtonSize;
  readonly shape?: ButtonShape;
  readonly iconName?: string | undefined;
  readonly leading?: ReactNode;
  readonly href?: string | undefined;
  readonly target?: "_blank" | "_self" | undefined;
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

function renderExternalAnchor(args: {
  readonly href: string;
  readonly ariaLabel: string;
  readonly className: string;
  readonly onClick: (() => void) | undefined;
  readonly content: ReactNode;
}) {
  return (
    <a
      href={args.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={args.ariaLabel}
      className={args.className}
      onClick={args.onClick}
    >
      {args.content}
    </a>
  );
}

export function Button({
  label,
  ariaLabel,
  variant = "tonal",
  size = "small",
  shape = "rounded",
  iconName,
  leading,
  href,
  target,
  disabled = false,
  className,
  onClick,
  children,
}: ButtonProps) {
  const candyClass = variant === "candy" ? " candy-xp-button" : "";
  const composedClass = `${button({ variant })}${candyClass}${className ? ` ${className}` : ""}`;
  const content = renderButtonInner(leading, iconName, label, children);

  if (href !== undefined && target === "_blank") {
    return renderExternalAnchor({ href, ariaLabel, className: composedClass, onClick, content });
  }

  const optionalProps = {
    ...(href !== undefined ? { href } : {}),
    ...(target !== undefined ? { target } : {}),
    ...(onClick !== undefined ? { onClick } : {}),
  };

  return (
    <M3eButton
      variant={resolveNativeVariant(variant)}
      size={size}
      shape={shape}
      disabled={disabled}
      aria-label={ariaLabel}
      className={composedClass}
      {...optionalProps}
    >
      {content}
    </M3eButton>
  );
}
