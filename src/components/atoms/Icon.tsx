import { M3eIcon } from "@m3e/react/icon";
import { icon } from "../../../styled-system/recipes";

type IconSize = "xs" | "sm" | "md" | "lg" | "xl";

export function Icon({
  name,
  size = "md",
  filled = false,
  ariaLabel,
  className,
}: {
  readonly name: string;
  readonly size?: IconSize;
  readonly filled?: boolean;
  readonly ariaLabel?: string;
  readonly className?: string;
}) {
  const iconClass = className ? `${icon({ size })} ${className}` : icon({ size });

  return (
    <M3eIcon
      name={name}
      filled={filled}
      className={iconClass}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel === undefined ? "true" : undefined}
    />
  );
}
