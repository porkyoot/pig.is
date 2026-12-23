import { css } from "../../../styled-system/css";
import {
  resolveBrandIconPath,
  syncBrandIconHost,
  type BrandIconHost,
} from "../../tokens/brandIcons";
import { Icon } from "./Icon";

const glyphHostStyle = css({
  width: "iconSm",
  height: "iconSm",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: "0",
});

export function BrandIcon({
  brandId,
  brand,
  fallbackIcon,
}: {
  readonly brandId: string | undefined;
  readonly brand: string;
  readonly fallbackIcon: string;
}) {
  if (brandId === undefined || resolveBrandIconPath(brandId) === undefined) {
    return <Icon name={fallbackIcon} size="sm" filled />;
  }

  return (
    <span
      role="img"
      aria-label={brand}
      className={glyphHostStyle}
      ref={(el: BrandIconHost | null) =>
        syncBrandIconHost(el, {
          name: brandId,
          styleVariant: "rounded",
          filled: true,
          weight: 500,
          grade: "normal",
        })
      }
    />
  );
}
