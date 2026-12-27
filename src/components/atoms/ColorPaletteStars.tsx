import { css } from "../../../styled-system/css";
import { colorStars } from "../../../styled-system/recipes";
import { CANDY_XP_STAR_SWATCHES, type CandyStarSwatch } from "../../tokens/candyShapes";
import { ActionTooltip } from "./ActionTooltip";
import { Icon } from "./Icon";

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

function renderHexPill(labelClass: string, hexLabel: string, interactive: boolean) {
  return (
    <span className={labelClass}>
      <span className="pig-star-copy-row">
        <span>{hexLabel}</span>
        {interactive ? <Icon name="content_copy" size="xs" /> : null}
      </span>
    </span>
  );
}

function renderStarContent(args: {
  readonly swatch: CandyStarSwatch;
  readonly starClass: string;
  readonly labelClass: string;
  readonly showLabel: boolean;
  readonly interactive: boolean;
  readonly caption?: string;
}) {
  return (
    <>
      <span className={args.starClass} aria-hidden="true">
        <span data-swatch={args.swatch.id} className="candy-star-shape candy-star-drop" />
      </span>
      {args.showLabel ? renderHexPill(args.labelClass, args.swatch.hexLabel, args.interactive) : null}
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
  readonly onSelectSwatch?: (swatch: CandyStarSwatch) => void;
}) {
  const { swatch, styles, showLabel, caption, copyPrefix, onSelectSwatch } = args;
  const swatchName = caption ?? swatch.id;
  const baseLabel = copyPrefix
    ? `${copyPrefix} ${swatchName} (${swatch.hexLabel})`
    : `${swatchName} (${swatch.hexLabel})`;
  const inner = renderStarContent({
    swatch,
    starClass: styles.star,
    labelClass: styles.label,
    showLabel,
    interactive: onSelectSwatch !== undefined,
    ...(caption !== undefined ? { caption } : {}),
  });

  return (
    <li key={swatch.id} className={styles.item}>
      {onSelectSwatch !== undefined ? (
        <ActionTooltip text={baseLabel}>
          {(tooltipId) => (
            <button
              type="button"
              aria-label={baseLabel}
              aria-describedby={tooltipId}
              data-action="copy"
              className={swatchButtonStyle}
              onClick={() => onSelectSwatch(swatch)}
            >
              {inner}
            </button>
          )}
        </ActionTooltip>
      ) : (
        <ActionTooltip text={baseLabel}>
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
          ...(caption !== undefined ? { caption } : {}),
          ...(copyPrefix !== undefined ? { copyPrefix } : {}),
          ...(onSelectSwatch !== undefined ? { onSelectSwatch } : {}),
        });
      })}
    </ul>
  );
}
