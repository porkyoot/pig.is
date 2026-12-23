import { type RefObject, useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { type ArtworkFilter, type ArtworkItem, filterArtworks } from "../../domain/creative";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const metaRowStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
const modalFooterStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "art_gallery.exe", en: "art_gallery.exe" },
  subtitle: { fr: "Galerie 2D · FurAffinity & deviantArt", en: "2D Art Gallery · FurAffinity & deviantArt" },
  filterAria: { fr: "Filtrer la galerie 2D", en: "Filter 2D art gallery" },
  openPrefix: { fr: "Ouvrir l'illustration", en: "Inspect artwork" },
  close: { fr: "Fermer", en: "Close" },
  prev: { fr: "Précédente", en: "Previous" },
  next: { fr: "Suivante", en: "Next" },
  viewOriginalFa: { fr: "Voir sur FurAffinity", en: "View on FurAffinity" },
  viewOriginalDa: { fr: "Voir sur deviantArt", en: "View on deviantArt" },
} as const satisfies Record<string, LocalizedString>;

const FILTERS: readonly {
  readonly id: ArtworkFilter;
  readonly iconName: string;
  readonly label: LocalizedString;
}[] = [
  { id: "all", iconName: "apps", label: { fr: "Tous", en: "All" } },
  { id: "character-art", iconName: "palette", label: { fr: "Character Art", en: "Character Art" } },
  { id: "friends-fanart", iconName: "favorite", label: { fr: "Friends & Fanart", en: "Friends & Fanart" } },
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
        <BrandIcon brandKey={item.platform} useBrandColor size="xs" />
      </div>
    </button>
  );
}

function renderLightboxFooter(args: {
  readonly item: ArtworkItem;
  readonly index: number;
  readonly total: number;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
}) {
  const cta = args.item.platform === "furaffinity" ? COPY.viewOriginalFa : COPY.viewOriginalDa;
  return (
    <div className={modalFooterStyle}>
      <Button
        label={t(COPY.prev, args.locale)}
        ariaLabel={t(COPY.prev, args.locale)}
        variant="tonal"
        iconName="chevron_left"
        onClick={() => args.onStep(-1)}
      />
      <a
        href={args.item.originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="pig-creative-gumroadBtn"
      >
        <BrandIcon brandKey={args.item.platform} size="sm" />
        <span>{t(cta, args.locale)}</span>
      </a>
      <Button
        label={t(COPY.next, args.locale)}
        ariaLabel={t(COPY.next, args.locale)}
        variant="tonal"
        iconName="chevron_right"
        onClick={() => args.onStep(1)}
      />
    </div>
  );
}

function renderArtworkLightbox(args: {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly item: ArtworkItem | undefined;
  readonly index: number;
  readonly total: number;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
  readonly onClose: () => void;
}) {
  const { dialogRef, item, index, total, locale, onStep, onClose } = args;
  const label = item !== undefined ? t(item.title, locale) : t(COPY.title, locale);
  return (
    <dialog ref={dialogRef} className="pig-ref-dialog" aria-label={label} onClose={onClose}>
      {item !== undefined && (
        <div className={modalBodyStyle}>
          <div className={metaRowStyle}>
            <h3 className={typography({ role: "headline" })}>{label}</h3>
            <Button
              label={t(COPY.close, locale)}
              ariaLabel={t(COPY.close, locale)}
              variant="tonal"
              iconName="close"
              onClick={onClose}
            />
          </div>
          <img src={item.imageSrc} alt={label} className="pig-ref-dialog__img" />
          <p className={typography({ role: "body" })}>{t(item.caption, locale)}</p>
          <p className={`${typography({ role: "mono" })} ${mutedStyle}`}>
            {`${item.artist} · ${index + 1} / ${total}`}
          </p>
          {renderLightboxFooter({ item, index, total, locale, onStep })}
        </div>
      )}
    </dialog>
  );
}

function renderGalleryFilterBar(
  filter: ArtworkFilter,
  locale: Locale,
  onSelect: (next: ArtworkFilter) => void,
) {
  return (
    <section className="hub-profile__chipsRow" aria-label={t(COPY.filterAria, locale)}>
      {FILTERS.map((entry) => (
        <Chip
          key={entry.id}
          label={t(entry.label, locale)}
          iconName={entry.iconName}
          tone="secondary"
          selected={filter === entry.id}
          onClick={() => onSelect(entry.id)}
        />
      ))}
    </section>
  );
}

function stepCircularIndex(prev: number | null, delta: number, total: number): number | null {
  if (total === 0) {
    return null;
  }
  return prev === null ? 0 : (prev + delta + total) % total;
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
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const visible = filterArtworks(artworks, filter);
  const activeItem = selectedIndex !== null ? visible[selectedIndex] : undefined;

  useEffect(() => {
    syncModalOpenState(dialogRef.current, selectedIndex !== null && activeItem !== undefined);
  }, [selectedIndex, activeItem]);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="brush"
      tone="secondary"
    >
      <div className={stackStyle}>
        {renderGalleryFilterBar(filter, locale, (next) => {
          setFilter(next);
          setSelectedIndex(null);
        })}
        <div className="pig-creative-galleryGrid">
          {visible.map((item, idx) => renderArtworkTile(item, idx, locale, setSelectedIndex))}
        </div>
      </div>
      {renderArtworkLightbox({
        dialogRef,
        item: activeItem,
        index: selectedIndex ?? 0,
        total: visible.length,
        locale,
        onStep: (delta) => setSelectedIndex((prev) => stepCircularIndex(prev, delta, visible.length)),
        onClose: () => setSelectedIndex(null),
      })}
    </WindowCard>
  );
}
