import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { filterGumroadAssets, type GumroadAssetItem, type GumroadFilter } from "../../domain/creative";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionPill } from "../atoms/ActionPill";
import { Chip } from "../atoms/Chip";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const GUMROAD_STORE_URL = "https://porky00t.gumroad.com";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const summaryStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "gumroad_assets.dat", en: "gumroad_assets.dat" },
  subtitle: {
    fr: "Animations, shaders optimisés (trou noir & aurores) & accessoires 3D · $0+ Gratuit / PWYW",
    en: "Animations, optimized shaders (black hole & aurora) & 3D accessories · $0+ Free / PWYW",
  },
  storeBadge: { fr: "Gumroad", en: "Gumroad" },
  storeTooltip: { fr: "Ouvrir la boutique Gumroad @porky00t", en: "Open @porky00t Gumroad store" },
  filterAria: { fr: "Filtrer les créations Gumroad", en: "Filter Gumroad assets" },
  downloadCta: { fr: "Ouvrir sur Gumroad", en: "Open on Gumroad" },
  emptyState: { fr: "Aucun asset dans cette catégorie.", en: "No assets in this category." },
} as const satisfies Record<string, LocalizedString>;

const FILTERS: readonly {
  readonly id: GumroadFilter;
  readonly iconName: string;
  readonly label: LocalizedString;
}[] = [
  { id: "all", iconName: "apps", label: { fr: "Tous", en: "All" } },
  { id: "shader", iconName: "auto_fix_high", label: { fr: "Shaders HLSL", en: "HLSL Shaders" } },
  { id: "animation-vfx", iconName: "animation", label: { fr: "Animations & VFX", en: "Animations & VFX" } },
  { id: "props-3d", iconName: "deployed_code", label: { fr: "Accessoires 3D", en: "3D Accessories" } },
  { id: "free", iconName: "volunteer_activism", label: { fr: "Free / $0+", en: "Free / $0+" } },
];

function AssetCardPreview(args: {
  readonly item: GumroadAssetItem;
  readonly title: string;
  readonly reducedMotion: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const showVideo = hovered && !args.reducedMotion && args.item.previewVideoUrl !== undefined;

  return (
    <div
      className="pig-creative-mediaWrap"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {showVideo ? (
        <video
          src={args.item.previewVideoUrl}
          className="pig-creative-mediaVideo"
          autoPlay
          muted
          loop
          playsInline
        >
          <track kind="captions" />
        </video>
      ) : (
        <img src={args.item.previewImage} alt={args.title} className="pig-creative-mediaImg" loading="lazy" />
      )}
      <span className="pig-creative-pricePill" data-free={String(args.item.isFree)}>
        {args.item.priceLabel}
      </span>
    </div>
  );
}

function renderAssetCard(item: GumroadAssetItem, locale: Locale, reducedMotion: boolean) {
  const title = t(item.title, locale);
  const openLabel = `${t(COPY.downloadCta, locale)} — ${title}`;
  return (
    <li key={item.id} className="pig-creative-assetCard">
      <AssetCardPreview item={item} title={title} reducedMotion={reducedMotion} />
      <div className="pig-creative-cardBody">
        <h3 className={typography({ role: "title" })}>{title}</h3>
        <p className={`${typography({ role: "body" })} ${summaryStyle}`}>{t(item.summary, locale)}</p>
        <div className="hub-profile__chipsRow">
          {item.techTags.map((tag) => (
            <Chip key={`${item.id}-${tag}`} label={tag} tone="secondary" />
          ))}
        </div>
        <div className="pig-card-footer-actions">
          <IconButton
            actionKind="open"
            ariaLabel={openLabel}
            tooltip={t(COPY.downloadCta, locale)}
            tooltipAlign="end"
            href={item.gumroadUrl}
            target="_blank"
          />
        </div>
      </div>
    </li>
  );
}

function renderFilterChips(filter: GumroadFilter, locale: Locale, onSelect: (next: GumroadFilter) => void) {
  return (
    <section className="hub-profile__chipsRow" aria-label={t(COPY.filterAria, locale)}>
      {FILTERS.map((entry) => (
        <Chip
          key={entry.id}
          label={t(entry.label, locale)}
          iconName={entry.iconName}
          tone="primary"
          selected={filter === entry.id}
          onClick={() => onSelect(entry.id)}
        />
      ))}
    </section>
  );
}

export function GumroadAssetGrid({
  assets,
  initialLocale = "fr",
}: {
  readonly assets: readonly GumroadAssetItem[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const reducedMotion = useReducedMotion();
  const [filter, setFilter] = useState<GumroadFilter>("all");
  const visibleAssets = filterGumroadAssets(assets, filter);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="auto_fix_high"
      tone="primary"
      trailing={
        <ActionPill
          actionKind="open"
          label={t(COPY.storeBadge, locale)}
          ariaLabel={t(COPY.storeTooltip, locale)}
          tooltipPlacement="bottom"
          tooltipAlign="end"
          brandKey="gumroad"
          href={GUMROAD_STORE_URL}
          target="_blank"
        />
      }
    >
      <div className={stackStyle}>
        {renderFilterChips(filter, locale, setFilter)}
        {visibleAssets.length === 0 ? (
          <p className={typography({ role: "body" })}>{t(COPY.emptyState, locale)}</p>
        ) : (
          <ul className="pig-creative-assetGrid">
            {visibleAssets.map((item) => renderAssetCard(item, locale, reducedMotion))}
          </ul>
        )}
      </div>
    </WindowCard>
  );
}
