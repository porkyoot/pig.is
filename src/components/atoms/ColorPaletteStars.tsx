import { css } from "../../../styled-system/css";
import { colorStars } from "../../../styled-system/recipes";
import { CANDY_XP_STAR_SWATCHES, type CandyStarSwatch } from "../../tokens/candyShapes";

type ColorPaletteStarsVariant = "compact" | "labeled";

const swatchButtonStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minWidth: "targetMin",
  minHeight: "targetMin",
  padding: "1",
  border: "none",
  borderRadius: "large",
  backgroundColor: "transparent",
  color: "inherit",
  cursor: "pointer",
});

function renderStarContent(args: {
  readonly swatch: CandyStarSwatch;
  readonly starClass: string;
  readonly labelClass: string;
  readonly showLabel: boolean;
  readonly copiedHex: string | null;
}) {
  const displayLabel =
    args.copiedHex === args.swatch.hexLabel ? `✓ ${args.swatch.hexLabel}` : args.swatch.hexLabel;
  return (
    <>
      <span className={args.starClass} aria-hidden="true">
        <span data-swatch={args.swatch.id} className="candy-star-shape candy-star-drop" />
      </span>
      {args.showLabel ? <span className={args.labelClass}>{displayLabel}</span> : null}
    </>
  );
}

export function ColorPaletteStars({
  ariaLabel,
  variant = "labeled",
  swatches = CANDY_XP_STAR_SWATCHES,
  copyPrefix,
  copiedHex = null,
  onSelectSwatch,
}: {
  readonly ariaLabel: string;
  readonly variant?: ColorPaletteStarsVariant;
  readonly swatches?: readonly CandyStarSwatch[];
  readonly copyPrefix?: string;
  readonly copiedHex?: string | null;
  readonly onSelectSwatch?: (swatch: CandyStarSwatch) => void;
}) {
  const styles = colorStars({ variant });
  const showLabel = variant !== "compact";

  return (
    <ul aria-label={ariaLabel} className={styles.list}>
      {swatches.map((swatch) => {
        const itemLabel = copyPrefix ? `${copyPrefix} ${swatch.hexLabel}` : swatch.hexLabel;
        const inner = renderStarContent({
          swatch,
          starClass: styles.star,
          labelClass: styles.label,
          showLabel,
          copiedHex,
        });
        return (
          <li key={swatch.id} className={styles.item}>
            {onSelectSwatch !== undefined ? (
              <button
                type="button"
                title={itemLabel}
                aria-label={itemLabel}
                className={swatchButtonStyle}
                onClick={() => onSelectSwatch(swatch)}
              >
                {inner}
              </button>
            ) : (
              <span title={swatch.hexLabel}>{inner}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
