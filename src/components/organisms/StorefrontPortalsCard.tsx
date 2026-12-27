import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { STOREFRONT_PORTALS, type StorefrontPortalItem } from "../../domain/creative";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { BrandIcon } from "../atoms/BrandIcon";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const rowMainStyle = css({ display: "flex", alignItems: "center", gap: "3", minWidth: "0" });
const textColStyle = css({ display: "flex", flexDirection: "column", gap: "1", minWidth: "0" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "storefront_hubs.md", en: "storefront_hubs.md" },
  subtitle: { fr: "Boutiques, commissions & galeries", en: "Stores, commissions & galleries" },
  portalsAria: { fr: "Portails créatifs de @porkyoot", en: "@porkyoot creative portals" },
  openPrefix: { fr: "Ouvrir", en: "Open" },
  aboutTechHeading: { fr: "À propos des créations", en: "About the Creations" },
  aboutTechBody: {
    fr: "4 familles de créations (majoritairement gratuites / $0+) : packs d'animations Galaxy Gadget pour VRChat, shaders HLSL optimisés (trou noir relativiste & aurores boréales), accessoires 3D modulaires, ainsi que logos, badges et dessins sur Gumroad, FurAffinity & deviantArt.",
    en: "4 creation families (mostly free / $0+ PWYW): Galaxy Gadget VRChat animation packs, optimized HLSL shaders (relativistic black hole & aurora borealis), modular 3D accessories, plus logos, badges & drawings across Gumroad, FurAffinity & deviantArt.",
  },
} as const satisfies Record<string, LocalizedString>;

function renderPortalIcon(portal: StorefrontPortalItem) {
  if (portal.brandKey !== undefined) {
    return <BrandIcon brandKey={portal.brandKey} useBrandColor decorative size="md" />;
  }
  return <Icon name={portal.iconName ?? "link"} size="md" filled />;
}

function renderPortalItem(portal: StorefrontPortalItem, locale: Locale) {
  const title = t(portal.title, locale);
  const openAria = `${t(COPY.openPrefix, locale)} ${title} (${portal.handle})`;
  return (
    <li key={portal.id}>
      <ActionTooltip text={openAria}>
        {(tooltipId) => (
          <a
            href={portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pig-creative-portalLink"
            data-action="open"
            aria-label={openAria}
            aria-describedby={tooltipId}
          >
            <span className={rowMainStyle}>
              <span className="pig-creative-portalIcon" aria-hidden="true">
                {renderPortalIcon(portal)}
              </span>
              <span className={textColStyle}>
                <strong className={typography({ role: "title" })}>{title}</strong>
                <span className={typography({ role: "mono" })}>{portal.handle}</span>
                <span className={`${typography({ role: "label" })} ${mutedStyle}`}>
                  {t(portal.note, locale)}
                </span>
              </span>
            </span>
            <span className="pig-action-cue--open" aria-hidden="true">
              <Icon name="open_in_new" size="sm" filled />
            </span>
          </a>
        )}
      </ActionTooltip>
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
