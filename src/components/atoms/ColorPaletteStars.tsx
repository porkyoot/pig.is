import { colorStars } from "../../../styled-system/recipes";
import {
  buildStarSwatchSvg,
  CANDY_XP_STAR_SWATCHES,
  syncCandyShapeHost,
  type CandyShapeHost,
  type CandyStarSwatch,
} from "../../tokens/candyShapes";

type ColorPaletteStarsVariant = "compact" | "labeled";

export function ColorPaletteStars({
  ariaLabel,
  variant = "labeled",
  swatches = CANDY_XP_STAR_SWATCHES,
}: {
  readonly ariaLabel: string;
  readonly variant?: ColorPaletteStarsVariant;
  readonly swatches?: readonly CandyStarSwatch[];
}) {
  const styles = colorStars({ variant });
  const isCompact = variant === "compact";

  return (
    <div role="list" aria-label={ariaLabel} className={styles.list}>
      {swatches.map((swatch) => {
        const starSvg = buildStarSwatchSvg(swatch, isCompact);
        return (
          <div
            key={swatch.id}
            role="listitem"
            title={swatch.hexLabel}
            aria-label={swatch.hexLabel}
            className={styles.item}
          >
            <span
              ref={(el: CandyShapeHost | null) => syncCandyShapeHost(el, starSvg)}
              className={styles.star}
              aria-hidden="true"
            />
            {!isCompact && <span className={styles.label}>{swatch.hexLabel}</span>}
          </div>
        );
      })}
    </div>
  );
}
