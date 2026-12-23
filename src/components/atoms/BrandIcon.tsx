import { css } from "../../../styled-system/css";
import { type BrandIconKey, getBrandIcon, resolveBrandCssId } from "../../lib/brandIcons";
import { resolveBrandIconAsset } from "../../tokens/brandIcons";
import { Icon } from "./Icon";

type BrandIconSize = "xs" | "sm" | "md" | "lg" | "xl";

const glyphHostStyle = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: "0",
});

type BrandIconProps = {
  readonly brandKey?: BrandIconKey;
  readonly brandId?: string | undefined;
  readonly brand?: string;
  readonly fallbackIcon?: string;
  readonly useBrandColor?: boolean;
  readonly size?: BrandIconSize;
  readonly className?: string;
};

export function BrandIcon({
  brandKey,
  brandId,
  brand,
  fallbackIcon = "star",
  useBrandColor = false,
  size = "sm",
  className,
}: BrandIconProps) {
  const registryEntry = brandKey !== undefined ? getBrandIcon(brandKey) : undefined;
  const resolvedBrandId = brandKey !== undefined ? resolveBrandCssId(brandKey) : brandId;
  const resolvedLabel = brand ?? registryEntry?.title ?? "Brand";

  if (resolvedBrandId === undefined || resolveBrandIconAsset(resolvedBrandId) === undefined) {
    return (
      <Icon name={fallbackIcon} size={size} filled {...(className !== undefined ? { className } : {})} />
    );
  }

  const hostClass = className
    ? `${glyphHostStyle} pig-brand-glyph ${className}`
    : `${glyphHostStyle} pig-brand-glyph`;

  return (
    <span
      role="img"
      aria-label={resolvedLabel}
      data-brand={resolvedBrandId}
      data-size={size}
      data-use-brand-color={useBrandColor ? "true" : undefined}
      className={hostClass}
    />
  );
}
