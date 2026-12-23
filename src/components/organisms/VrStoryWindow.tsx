import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { VrRigCard } from "../../domain/setupVr";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const textMutedStyle = css({ color: "onSurfaceVariant", margin: "0" });
const categoryStyle = css({ color: "primary", margin: "0" });

const COPY = {
  title: { fr: "vr_story.exe", en: "vr_story.exe" },
  subtitle: {
    fr: "Incarnation VR & Streaming natif sous Linux",
    en: "VR Embodiment & Native Linux Streaming",
  },
} as const satisfies Record<string, LocalizedString>;

function VrRigItemList({ items, locale }: { readonly items: readonly VrRigCard[]; readonly locale: Locale }) {
  return (
    <div className="pig-setup-vrGrid">
      {items.map((item) => (
        <section key={item.id} className="pig-setup-vrCard" aria-label={item.title}>
          <header className="pig-setup-vrHeader">
            <span className="pig-setup-vrIcon" aria-hidden="true">
              <Icon name={item.iconName} size="md" filled />
            </span>
            <p className={`${typography({ role: "label" })} ${categoryStyle}`}>{t(item.category, locale)}</p>
          </header>
          <h3 className={typography({ role: "title" })}>{item.title}</h3>
          <p className={`${typography({ role: "body" })} ${textMutedStyle}`}>{t(item.detail, locale)}</p>
        </section>
      ))}
    </div>
  );
}

export function VrStoryWindow({
  items,
  narrative,
  initialLocale = "fr",
}: {
  readonly items: readonly VrRigCard[];
  readonly narrative: LocalizedString;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="view_in_ar"
      tone="primary"
    >
      <div className={stackStyle}>
        <VrRigItemList items={items} locale={locale} />
        <p className={`${typography({ role: "body" })} pig-setup-vrStory`}>{t(narrative, locale)}</p>
      </div>
    </WindowCard>
  );
}
