import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { STOREFRONT_PORTALS, type StorefrontPortalItem } from "../../domain/creative";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const rowMainStyle = css({ display: "flex", alignItems: "center", gap: "3", minWidth: "0" });
const textColStyle = css({ display: "flex", flexDirection: "column", gap: "1", minWidth: "0" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "storefront_hubs.exe", en: "storefront_hubs.exe" },
  subtitle: { fr: "Boutiques, commissions & galeries", en: "Stores, commissions & galleries" },
  portalsAria: { fr: "Portails créatifs de @porkyoot", en: "@porkyoot creative portals" },
  aboutTechHeading: { fr: "À propos des créations", en: "About the Creations" },
  aboutTechBody: {
    fr: "Packs d'emotes cartoon Galaxy Gadget pour VRChat, shaders HLSL profilés et archive complète des commissions & illustrations d'Étoile.",
    en: "Galaxy Gadget cartoon emote packs for VRChat, profiled HLSL shaders, and Étoile's complete art commissions & illustrations archive.",
  },
} as const satisfies Record<string, LocalizedString>;

function renderPortalIcon(portal: StorefrontPortalItem) {
  if (portal.brandKey !== undefined) {
    return <BrandIcon brandKey={portal.brandKey} useBrandColor size="md" />;
  }
  return <Icon name={portal.iconName ?? "link"} size="md" filled />;
}

function renderPortalItem(portal: StorefrontPortalItem, locale: Locale) {
  const title = t(portal.title, locale);
  return (
    <li key={portal.id}>
      <a
        href={portal.url}
        target="_blank"
        rel="noopener noreferrer"
        className="pig-creative-portalLink"
        aria-label={`${title} (${portal.handle})`}
      >
        <span className={rowMainStyle}>
          <span className="pig-creative-portalIcon" aria-hidden="true">
            {renderPortalIcon(portal)}
          </span>
          <span className={textColStyle}>
            <strong className={typography({ role: "title" })}>{title}</strong>
            <span className={typography({ role: "mono" })}>{portal.handle}</span>
            <span className={`${typography({ role: "label" })} ${mutedStyle}`}>{t(portal.note, locale)}</span>
          </span>
        </span>
        <Icon name="open_in_new" size="sm" />
      </a>
    </li>
  );
}

export function StorefrontPortalsCard({ initialLocale = "fr" }: { readonly initialLocale?: Locale }) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="storefront"
      tone="accent"
    >
      <div className={stackStyle}>
        <ul className="pig-creative-portalList" aria-label={t(COPY.portalsAria, locale)}>
          {STOREFRONT_PORTALS.map((portal) => renderPortalItem(portal, locale))}
        </ul>
        <div className="pig-creative-techBox">
          <h3 className={typography({ role: "title" })}>{t(COPY.aboutTechHeading, locale)}</h3>
          <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(COPY.aboutTechBody, locale)}</p>
        </div>
      </div>
    </WindowCard>
  );
}
