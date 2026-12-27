import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { MARKINGS_AND_ACCESSORIES, type MarkingDetailItem } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Icon } from "../atoms/Icon";
import { FlatConstellationDialog } from "../molecules/FlatConstellationDialog";
import { WindowCard } from "./WindowCard";

const PAWPAD_ITEMS = MARKINGS_AND_ACCESSORIES.filter(
  (item) => item.id === "pawpads-hand" || item.id === "pawpads-foot",
);

const ACCESSORY_ITEMS = MARKINGS_AND_ACCESSORIES.filter((item) => item.category === "accessory");

const colHeadingStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  margin: "0",
});

const descStyle = css({
  color: "onSurfaceVariant",
  margin: "0",
});

const COPY = {
  title: { fr: "pawpads_items.txt", en: "pawpads_items.txt" },
  subtitle: {
    fr: "Coussinets lumineux & accessoires signature — cliquer pour inspecter / enregistrer",
    en: "Glowing pawpads & signature accessories — click to inspect or save",
  },
  pawpadsHeading: { fr: "Coussinets (Pawpads)", en: "Pawpads" },
  accessoriesHeading: { fr: "Accessoires", en: "Accessories" },
  inspectPrefix: { fr: "Inspecter en grand", en: "Inspect closeup" },
} as const satisfies Record<string, LocalizedString>;

function MarkingThumb({ item, label }: { readonly item: MarkingDetailItem; readonly label: string }) {
  return (
    <span className="pig-ref-splitThumb">
      <img
        src={item.imageSrc}
        alt={label}
        width={240}
        height={240}
        className="pig-ref-splitImg"
        data-item={item.id}
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}

function renderSplitTile(
  item: MarkingDetailItem,
  locale: Locale,
  onSelect: (item: MarkingDetailItem) => void,
) {
  const label = t(item.label, locale);
  const inspectLabel = `${t(COPY.inspectPrefix, locale)} : ${label}`;
  return (
    <ActionTooltip key={item.id} text={inspectLabel}>
      {(tooltipId) => (
        <button
          type="button"
          className="pig-ref-splitTile pig-ref-splitTile--interactive"
          aria-label={inspectLabel}
          aria-describedby={tooltipId}
          onClick={() => onSelect(item)}
        >
          <MarkingThumb item={item} label={label} />
          <strong className={typography({ role: "label" })}>{label}</strong>
          <span className={`${typography({ role: "label" })} ${descStyle}`}>
            {t(item.description, locale)}
          </span>
        </button>
      )}
    </ActionTooltip>
  );
}

function renderSplitColumn(args: {
  readonly iconName: string;
  readonly heading: string;
  readonly items: readonly MarkingDetailItem[];
  readonly locale: Locale;
  readonly onSelect: (item: MarkingDetailItem) => void;
}) {
  return (
    <section className="pig-ref-splitCol" aria-label={args.heading}>
      <h3 className={`${typography({ role: "title" })} ${colHeadingStyle}`}>
        <Icon name={args.iconName} size="sm" filled />
        <span>{args.heading}</span>
      </h3>
      <div className="pig-ref-splitList">
        {args.items.map((item) => renderSplitTile(item, args.locale, args.onSelect))}
      </div>
    </section>
  );
}

export function PawpadsAccessoriesCard({ locale }: { readonly locale: Locale }) {
  const [selectedItem, setSelectedItem] = useState<MarkingDetailItem | null>(null);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="pets"
      tone="primary"
    >
      <div className="pig-ref-splitGrid">
        {renderSplitColumn({
          iconName: "pets",
          heading: t(COPY.pawpadsHeading, locale),
          items: PAWPAD_ITEMS,
          locale,
          onSelect: setSelectedItem,
        })}
        {renderSplitColumn({
          iconName: "checkroom",
          heading: t(COPY.accessoriesHeading, locale),
          items: ACCESSORY_ITEMS,
          locale,
          onSelect: setSelectedItem,
        })}
      </div>
      <FlatConstellationDialog item={selectedItem} locale={locale} onClose={() => setSelectedItem(null)} />
    </WindowCard>
  );
}
