import { css } from "../../../styled-system/css";
import { colorStars } from "../../../styled-system/recipes";
import { CANDY_XP_STAR_SWATCHES, type CandyStarSwatch } from "../../tokens/candyShapes";
import { ActionTooltip } from "./ActionTooltip";

type ColorPaletteStarsVariant = "compact" | "labeled";

const swatchButtonStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "flex-start",
  minWidth: "targetMin",
  minHeight: "targetMin",
  padding: "1",
  border: "none",
  borderRadius: "large",
  backgroundColor: "transparent",
  color: "inherit",
  cursor: "pointer",
});

const captionStyle = css({
  marginBlockStart: "1",
  textAlign: "center",
  textStyle: "label",
  color: "onSurfaceVariant",
});

function renderStarContent(args: {
  readonly swatch: CandyStarSwatch;
  readonly starClass: string;
  readonly labelClass: string;
  readonly showLabel: boolean;
  readonly copiedHex: string | null;
  readonly caption?: string;
}) {
  const displayLabel =
    args.copiedHex === args.swatch.hexLabel ? `✓ ${args.swatch.hexLabel}` : args.swatch.hexLabel;
  return (
    <>
      <span className={args.starClass} aria-hidden="true">
        <span data-swatch={args.swatch.id} className="candy-star-shape candy-star-drop" />
      </span>
      {args.showLabel ? <span className={args.labelClass}>{displayLabel}</span> : null}
      {args.showLabel && args.caption !== undefined ? (
        <span className={captionStyle}>{args.caption}</span>
      ) : null}
    </>
  );
}

function renderSwatchItem(args: {
  readonly swatch: CandyStarSwatch;
  readonly styles: ReturnType<typeof colorStars>;
  readonly showLabel: boolean;
  readonly caption?: string;
  readonly copyPrefix?: string;
  readonly copiedHex: string | null;
  readonly onSelectSwatch?: (swatch: CandyStarSwatch) => void;
}) {
  const { swatch, styles, showLabel, caption, copyPrefix, copiedHex, onSelectSwatch } = args;
  const baseLabel = copyPrefix ? `${copyPrefix} ${swatch.hexLabel}` : swatch.hexLabel;
  const itemLabel = caption !== undefined ? `${baseLabel} — ${caption}` : baseLabel;
  const inner = renderStarContent({
    swatch,
    starClass: styles.star,
    labelClass: styles.label,
    showLabel,
    copiedHex,
    ...(caption !== undefined ? { caption } : {}),
  });

  return (
    <li key={swatch.id} className={styles.item}>
      {onSelectSwatch !== undefined ? (
        <ActionTooltip text={itemLabel}>
          <button
            type="button"
            aria-label={itemLabel}
            className={swatchButtonStyle}
            onClick={() => onSelectSwatch(swatch)}
          >
            {inner}
          </button>
        </ActionTooltip>
      ) : (
        <ActionTooltip text={itemLabel}>
          <span>{inner}</span>
        </ActionTooltip>
      )}
    </li>
  );
}

export function ColorPaletteStars({
  ariaLabel,
  variant = "labeled",
  swatches = CANDY_XP_STAR_SWATCHES,
  captionById,
  copyPrefix,
  copiedHex = null,
  onSelectSwatch,
}: {
  readonly ariaLabel: string;
  readonly variant?: ColorPaletteStarsVariant;
  readonly swatches?: readonly CandyStarSwatch[];
  readonly captionById?: Readonly<Record<string, string>>;
  readonly copyPrefix?: string;
  readonly copiedHex?: string | null;
  readonly onSelectSwatch?: (swatch: CandyStarSwatch) => void;
}) {
  const styles = colorStars({ variant });
  const showLabel = variant !== "compact";

  return (
    <ul aria-label={ariaLabel} className={styles.list}>
      {swatches.map((swatch) => {
        const caption = captionById?.[swatch.id];
        return renderSwatchItem({
          swatch,
          styles,
          showLabel,
          copiedHex,
          ...(caption !== undefined ? { caption } : {}),
          ...(copyPrefix !== undefined ? { copyPrefix } : {}),
          ...(onSelectSwatch !== undefined ? { onSelectSwatch } : {}),
        });
      })}
    </ul>
  );
}
