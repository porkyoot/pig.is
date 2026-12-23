import { M3eButton, type ButtonShape, type ButtonSize, type ButtonVariant } from "@m3e/react/button";
import type { ReactNode } from "react";
import { button } from "../../../styled-system/recipes";
import { Icon } from "./Icon";

export type PigButtonVariant = ButtonVariant | "candy";

function resolveNativeVariant(variant: PigButtonVariant): ButtonVariant {
  return variant === "candy" ? "filled" : variant;
}

export function Button({
  label,
  ariaLabel,
  variant = "tonal",
  size = "small",
  shape = "rounded",
  iconName,
  href,
  target,
  disabled = false,
  className,
  onClick,
  children,
}: {
  readonly label?: ReactNode;
  readonly ariaLabel: string;
  readonly variant?: PigButtonVariant;
  readonly size?: ButtonSize;
  readonly shape?: ButtonShape;
  readonly iconName?: string | undefined;
  readonly href?: string | undefined;
  readonly target?: string | undefined;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly onClick?: (() => void) | undefined;
  readonly children?: ReactNode;
}) {
  const candyClass = variant === "candy" ? " candy-xp-button" : "";
  const composedClass = `${button({ variant })}${candyClass}${className ? ` ${className}` : ""}`;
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
      {iconName !== undefined && <Icon name={iconName} size="sm" filled />}
      {label}
      {children}
    </M3eButton>
  );
}
