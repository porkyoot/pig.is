import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { MARKINGS_AND_ACCESSORIES, type MarkingDetailItem } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Icon } from "../atoms/Icon";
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
  title: { fr: "Coussinets & Accessoires", en: "Pawpads & Accessories" },
  subtitle: {
    fr: "Carte scindée · Coussinets lumineux & accessoires signature",
    en: "Split card · Glowing pawpads & signature accessories",
  },
  pawpadsHeading: { fr: "Coussinets (Pawpads)", en: "Pawpads" },
  accessoriesHeading: { fr: "Accessoires", en: "Accessories" },
} as const satisfies Record<string, LocalizedString>;

function renderSplitColumn(args: {
  readonly iconName: string;
  readonly heading: string;
  readonly items: readonly MarkingDetailItem[];
  readonly locale: Locale;
}) {
  return (
    <section className="pig-ref-splitCol" aria-label={args.heading}>
      <h3 className={`${typography({ role: "title" })} ${colHeadingStyle}`}>
        <Icon name={args.iconName} size="sm" filled />
        <span>{args.heading}</span>
      </h3>
      <div className="pig-ref-splitList">
        {args.items.map((item) => (
          <article key={item.id} className="pig-ref-splitTile">
            <div className="pig-ref-splitThumb">
              <img
                src={item.imageSrc}
                alt={t(item.label, args.locale)}
                className="pig-ref-splitImg"
                loading="lazy"
              />
            </div>
            <strong className={typography({ role: "label" })}>{t(item.label, args.locale)}</strong>
            <p className={`${typography({ role: "label" })} ${descStyle}`}>
              {t(item.description, args.locale)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PawpadsAccessoriesCard({ locale }: { readonly locale: Locale }) {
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
        })}
        {renderSplitColumn({
          iconName: "checkroom",
          heading: t(COPY.accessoriesHeading, locale),
          items: ACCESSORY_ITEMS,
          locale,
        })}
      </div>
    </WindowCard>
  );
}
