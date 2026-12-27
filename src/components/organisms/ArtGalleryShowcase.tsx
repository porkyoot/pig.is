import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import {
  type ArtworkFilter,
  type ArtworkItem,
  type ArtworkVersion,
  type ArtworkVersionFilter,
  extractArtworkVersions,
  filterArtworks,
} from "../../domain/creative";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Chip } from "../atoms/Chip";
import { ArtworkLightboxDialog, renderArtworkPlatformBadge } from "../molecules/ArtworkLightboxDialog";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const filtersBarStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});
const metaRowStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "art_gallery.dat", en: "art_gallery.dat" },
  subtitle: {
    fr: "Galerie de Références & Commissions · VRChat, FurAffinity & deviantArt",
    en: "Reference & Commission Gallery · VRChat, FurAffinity & deviantArt",
  },
  filterAria: { fr: "Filtrer la galerie 2D", en: "Filter 2D art gallery" },
  versionAria: { fr: "Filtrer par version d'Étoile", en: "Filter by Étoile version" },
  allVersions: { fr: "Toutes", en: "All" },
  openPrefix: { fr: "Ouvrir l'illustration", en: "Inspect artwork" },
} as const satisfies Record<string, LocalizedString>;

const FILTERS: readonly {
  readonly id: ArtworkFilter;
  readonly iconName: string;
  readonly label: LocalizedString;
}[] = [
  { id: "all", iconName: "apps", label: { fr: "Tous", en: "All" } },
  { id: "character-art", iconName: "palette", label: { fr: "Commissions & Art", en: "Commissions & Art" } },
  {
    id: "vrchat-screenshots",
    iconName: "vrpano",
    label: { fr: "Captures VRChat", en: "VRChat Screenshots" },
  },
  { id: "friends-fanart", iconName: "favorite", label: { fr: "Emotes & Fanart", en: "Emotes & Fanart" } },
  { id: "logos-badges", iconName: "verified", label: { fr: "Logos & Badges", en: "Logos & Badges" } },
];

function renderArtworkTile(item: ArtworkItem, idx: number, locale: Locale, onOpen: (index: number) => void) {
  const title = t(item.title, locale);
  return (
    <button
      key={item.id}
      type="button"
      className="pig-creative-artTile"
      aria-label={`${t(COPY.openPrefix, locale)}: ${title}`}
      onClick={() => onOpen(idx)}
    >
      <img src={item.imageSrc} alt={title} className="pig-creative-artThumb" loading="lazy" />
      <div className={metaRowStyle}>
        <strong className={typography({ role: "label" })}>{title}</strong>
        {renderArtworkPlatformBadge(item.platform, "xs")}
      </div>
      <div className={metaRowStyle}>
        <span className={`${typography({ role: "mono" })} ${mutedStyle}`}>{item.artist}</span>
        {item.version !== undefined && (
          <span className="pig-version-pill" data-version={item.version}>
            {item.version}
          </span>
        )}
      </div>
    </button>
  );
}

function renderVersionSegmented(args: {
  readonly versions: readonly ArtworkVersion[];
  readonly selected: ArtworkVersionFilter;
  readonly locale: Locale;
  readonly onSelect: (next: ArtworkVersionFilter) => void;
}) {
  if (args.versions.length === 0) {
    return null;
  }
  const options: readonly ArtworkVersionFilter[] = ["all", ...args.versions];
  return (
    <section className="pig-version-seg" aria-label={t(COPY.versionAria, args.locale)}>
      {options.map((ver) => (
        <button
          key={ver}
          type="button"
          className="pig-version-seg__btn"
          data-version={ver}
          aria-pressed={args.selected === ver}
          onClick={() => args.onSelect(ver)}
        >
          {ver === "all" ? t(COPY.allVersions, args.locale) : ver}
        </button>
      ))}
    </section>
  );
}

function renderGalleryFilterBar(args: {
  readonly filter: ArtworkFilter;
  readonly versionFilter: ArtworkVersionFilter;
  readonly versions: readonly ArtworkVersion[];
  readonly locale: Locale;
  readonly onSelectCategory: (next: ArtworkFilter) => void;
  readonly onSelectVersion: (next: ArtworkVersionFilter) => void;
}) {
  return (
    <div className={filtersBarStyle}>
      <section className="hub-profile__chipsRow" aria-label={t(COPY.filterAria, args.locale)}>
        {FILTERS.map((entry) => (
          <Chip
            key={entry.id}
            label={t(entry.label, args.locale)}
            iconName={entry.iconName}
            tone="secondary"
            selected={args.filter === entry.id}
            onClick={() => args.onSelectCategory(entry.id)}
          />
        ))}
      </section>
      {renderVersionSegmented({
        versions: args.versions,
        selected: args.versionFilter,
        locale: args.locale,
        onSelect: args.onSelectVersion,
      })}
    </div>
  );
}

function stepCircularIndex(prev: number | null, delta: number, total: number): number | null {
  if (total === 0) {
    return null;
  }
  return prev === null ? 0 : (prev + delta + total) % total;
}

function renderGalleryContent(args: {
  readonly filter: ArtworkFilter;
  readonly versionFilter: ArtworkVersionFilter;
  readonly versions: readonly ArtworkVersion[];
  readonly visible: readonly ArtworkItem[];
  readonly locale: Locale;
  readonly onSelectCategory: (next: ArtworkFilter) => void;
  readonly onSelectVersion: (next: ArtworkVersionFilter) => void;
  readonly onOpenTile: (index: number) => void;
}) {
  return (
    <div className={stackStyle}>
      {renderGalleryFilterBar({
        filter: args.filter,
        versionFilter: args.versionFilter,
        versions: args.versions,
        locale: args.locale,
        onSelectCategory: args.onSelectCategory,
        onSelectVersion: args.onSelectVersion,
      })}
      <div className="pig-creative-galleryGrid">
        {args.visible.map((item, idx) => renderArtworkTile(item, idx, args.locale, args.onOpenTile))}
      </div>
    </div>
  );
}

export function ArtGalleryShowcase({
  artworks,
  initialLocale = "fr",
}: {
  readonly artworks: readonly ArtworkItem[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [filter, setFilter] = useState<ArtworkFilter>("all");
  const [versionFilter, setVersionFilter] = useState<ArtworkVersionFilter>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const versions = extractArtworkVersions(artworks);
  const visible = filterArtworks(artworks, filter, versionFilter);
  const activeItem = selectedIndex !== null ? visible[selectedIndex] : undefined;

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="brush"
      tone="secondary"
    >
      {renderGalleryContent({
        filter,
        versionFilter,
        versions,
        visible,
        locale,
        onSelectCategory: (next) => {
          setFilter(next);
          setSelectedIndex(null);
        },
        onSelectVersion: (next) => {
          setVersionFilter(next);
          setSelectedIndex(null);
        },
        onOpenTile: setSelectedIndex,
      })}
      <ArtworkLightboxDialog
        item={activeItem}
        index={selectedIndex ?? 0}
        total={visible.length}
        locale={locale}
        onStep={(delta) => setSelectedIndex((prev) => stepCircularIndex(prev, delta, visible.length))}
        onClose={() => setSelectedIndex(null)}
      />
    </WindowCard>
  );
}
