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
  readonly decorative?: boolean;
  readonly size?: BrandIconSize;
  readonly className?: string;
};

function renderGlyphSpan(args: {
  readonly hostClass: string;
  readonly brandId: string;
  readonly size: BrandIconSize;
  readonly useBrandColor: boolean;
  readonly decorative: boolean;
  readonly label: string;
}) {
  const shared = {
    "data-brand": args.brandId,
    "data-size": args.size,
    "data-use-brand-color": args.useBrandColor ? "true" : undefined,
    className: args.hostClass,
  };
  if (args.decorative) {
    return <span aria-hidden="true" {...shared} />;
  }
  return <span role="img" aria-label={args.label} {...shared} />;
}

export function BrandIcon({
  brandKey,
  brandId,
  brand,
  fallbackIcon = "star",
  useBrandColor = false,
  decorative = false,
  size = "sm",
  className,
}: BrandIconProps) {
  const resolvedBrandId = brandKey !== undefined ? resolveBrandCssId(brandKey) : brandId;
  if (resolvedBrandId === undefined || resolveBrandIconAsset(resolvedBrandId) === undefined) {
    return (
      <Icon name={fallbackIcon} size={size} filled {...(className !== undefined ? { className } : {})} />
    );
  }
  const registryTitle = brandKey !== undefined ? getBrandIcon(brandKey).title : "Brand";
  const hostClass = className
    ? `${glyphHostStyle} pig-brand-glyph ${className}`
    : `${glyphHostStyle} pig-brand-glyph`;

  return renderGlyphSpan({
    hostClass,
    brandId: resolvedBrandId,
    size,
    useBrandColor,
    decorative,
    label: brand ?? registryTitle,
  });
}
