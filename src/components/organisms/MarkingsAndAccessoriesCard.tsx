import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import {
  MARKINGS_AND_ACCESSORIES,
  type MarkingCategory,
  type MarkingDetailItem,
} from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { SegmentedChoice } from "../atoms/SegmentedChoice";
import { WindowCard } from "./WindowCard";

type ZoomLevel = "1" | "1.5" | "2";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const zoomRowStyle = css({ display: "inline-flex", alignItems: "center", gap: "2" });
const groupBoxStyle = css({ display: "flex", flexDirection: "column", gap: "2" });
const groupTitleStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "Constellations, Marquages & Accessoires", en: "Constellations, Markings & Accessories" },
  subtitle: {
    fr: "6 constellations · coussinets · accessoires sur fond sombre quadrillé",
    en: "6 constellations · paw pads · accessories on dark grid",
  },
  zoomAria: { fr: "Niveau de zoom des détails", en: "Detail zoom level" },
  constellationsGroup: { fr: "Constellations & emplacements (6)", en: "Constellations & Body Locations (6)" },
  markingsGroup: { fr: "Coussinets & Étoile ventrale (3)", en: "Pawpads & Belly Star (3)" },
  accessoriesGroup: { fr: "Accessoires (2)", en: "Accessories (2)" },
} as const satisfies Record<string, LocalizedString>;

const GROUPS: readonly {
  readonly category: MarkingCategory;
  readonly label: LocalizedString;
}[] = [
  { category: "constellation", label: COPY.constellationsGroup },
  { category: "marking", label: COPY.markingsGroup },
  { category: "accessory", label: COPY.accessoriesGroup },
];

const ZOOM_OPTIONS: readonly { readonly value: ZoomLevel; readonly label: string }[] = [
  { value: "1", label: "1x" },
  { value: "1.5", label: "1.5x" },
  { value: "2", label: "2x" },
];

function renderCategoryGroup(args: {
  readonly category: MarkingCategory;
  readonly title: string;
  readonly items: readonly MarkingDetailItem[];
  readonly selectedId: string;
  readonly locale: Locale;
  readonly onSelect: (id: string) => void;
}) {
  return (
    <section key={args.category} className={groupBoxStyle} aria-label={args.title}>
      <h3 className={`${typography({ role: "label" })} ${groupTitleStyle}`}>{args.title}</h3>
      <div className="hub-profile__chipsRow">
        {args.items.map((item) => (
          <Chip
            key={item.id}
            label={t(item.label, args.locale)}
            iconName={item.iconName}
            tone="secondary"
            selected={item.id === args.selectedId}
            onClick={() => args.onSelect(item.id)}
          />
        ))}
      </div>
    </section>
  );
}

function renderZoomControl(locale: Locale, zoom: ZoomLevel, onZoomChange: (z: ZoomLevel) => void) {
  return (
    <div className={zoomRowStyle}>
      <Icon name="zoom_in" size="sm" />
      <SegmentedChoice
        ariaLabel={t(COPY.zoomAria, locale)}
        value={zoom}
        options={ZOOM_OPTIONS}
        onChange={onZoomChange}
      />
    </div>
  );
}

export function MarkingsAndAccessoriesCard({ locale }: { readonly locale: Locale }) {
  const [selectedId, setSelectedId] = useState<string>(
    MARKINGS_AND_ACCESSORIES[0]?.id ?? "constellations-right-arm",
  );
  const [zoom, setZoom] = useState<ZoomLevel>("1");
  const activeItem =
    MARKINGS_AND_ACCESSORIES.find((item) => item.id === selectedId) ?? MARKINGS_AND_ACCESSORIES[0];

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="auto_awesome"
      tone="secondary"
      trailing={renderZoomControl(locale, zoom, setZoom)}
    >
      <div className={stackStyle}>
        <div className="pig-ref-darkGrid">
          {activeItem !== undefined && (
            <img
              src={activeItem.imageSrc}
              alt={t(activeItem.label, locale)}
              className="pig-ref-darkGrid__img"
              data-zoom={zoom}
              loading="lazy"
            />
          )}
        </div>
        {GROUPS.map((group) =>
          renderCategoryGroup({
            category: group.category,
            title: t(group.label, locale),
            items: MARKINGS_AND_ACCESSORIES.filter((item) => item.category === group.category),
            selectedId,
            locale,
            onSelect: setSelectedId,
          }),
        )}
        {activeItem !== undefined && (
          <p className={typography({ role: "body" })} role="status" aria-live="polite">
            {t(activeItem.description, locale)}
          </p>
        )}
      </div>
    </WindowCard>
  );
}
