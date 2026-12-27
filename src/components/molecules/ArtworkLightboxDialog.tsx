import { useEffect, useId, useRef } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { ArtworkItem } from "../../domain/creative";
import type { Locale } from "../../i18n/translator";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { BrandIcon } from "../atoms/BrandIcon";
import { CloseButton } from "../atoms/CloseButton";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";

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
  fallbackTitle: { fr: "art_gallery.dat", en: "art_gallery.dat" },
  close: { fr: "Fermer", en: "Close" },
  prev: { fr: "Précédente", en: "Previous" },
  next: { fr: "Suivante", en: "Next" },
  viewOriginalFa: { fr: "Voir sur FurAffinity", en: "View on FurAffinity" },
  viewOriginalDa: { fr: "Voir sur deviantArt", en: "View on deviantArt" },
  viewOriginalGallery: { fr: "Ouvrir l'original", en: "Open Original" },
  viewOriginalVrc: { fr: "Ouvrir la capture VRChat", en: "Open VRChat Screenshot" },
} as const satisfies Record<string, LocalizedString>;

const PLATFORM_CTA: Readonly<Record<ArtworkItem["platform"], LocalizedString>> = {
  furaffinity: COPY.viewOriginalFa,
  deviantart: COPY.viewOriginalDa,
  gallery: COPY.viewOriginalGallery,
  vrchat: COPY.viewOriginalVrc,
};

export function renderArtworkPlatformBadge(platform: ArtworkItem["platform"], size: "xs" | "sm") {
  if (platform === "gallery") {
    return <Icon name="palette" size={size} filled />;
  }
  return <BrandIcon brandKey={platform} useBrandColor={size === "xs"} decorative size={size} />;
}

function renderLightboxFooter(args: {
  readonly item: ArtworkItem;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
}) {
  const cta = t(PLATFORM_CTA[args.item.platform], args.locale);
  return (
    <div className={modalFooterStyle}>
      <IconButton
        ariaLabel={t(COPY.prev, args.locale)}
        tone="secondary"
        iconName="chevron_left"
        onClick={() => args.onStep(-1)}
      />
      {args.item.originalUrl !== undefined && (
        <IconButton
          actionKind="open"
          ariaLabel={cta}
          tooltip={cta}
          href={args.item.originalUrl}
          target="_blank"
        />
      )}
      <IconButton
        ariaLabel={t(COPY.next, args.locale)}
        tone="secondary"
        iconName="chevron_right"
        onClick={() => args.onStep(1)}
      />
    </div>
  );
}

function renderLightboxBody(args: {
  readonly item: ArtworkItem;
  readonly titleId: string;
  readonly label: string;
  readonly index: number;
  readonly total: number;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
  readonly onClose: () => void;
}) {
  return (
    <div className={modalBodyStyle}>
      <header className="pig-dialog-header">
        <h3 id={args.titleId} className={`${typography({ role: "headline" })} pig-dialog-header__title`}>
          {args.label}
        </h3>
        <span className="pig-dialog-header__close">
          <CloseButton ariaLabel={t(COPY.close, args.locale)} onClick={args.onClose} />
        </span>
      </header>
      <img src={args.item.imageSrc} alt={args.label} className="pig-ref-dialog__img" />
      <p className={typography({ role: "body" })}>{t(args.item.caption, args.locale)}</p>
      <div className={metaRowStyle}>
        <p className={`${typography({ role: "mono" })} ${mutedStyle}`}>
          {`${args.item.artist} · ${args.index + 1} / ${args.total}`}
        </p>
        {args.item.version !== undefined && (
          <span className="pig-version-pill" data-version={args.item.version}>
            {args.item.version}
          </span>
        )}
      </div>
      {renderLightboxFooter({ item: args.item, locale: args.locale, onStep: args.onStep })}
    </div>
  );
}

export function ArtworkLightboxDialog({
  item,
  index,
  total,
  locale,
  onStep,
  onClose,
}: {
  readonly item: ArtworkItem | undefined;
  readonly index: number;
  readonly total: number;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const label = item !== undefined ? t(item.title, locale) : t(COPY.fallbackTitle, locale);

  useEffect(() => {
    syncModalOpenState(dialogRef.current, item !== undefined);
  }, [item]);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={item !== undefined ? titleId : undefined}
      aria-label={item === undefined ? label : undefined}
      className="pig-ref-dialog"
      onClose={onClose}
    >
      {item !== undefined &&
        renderLightboxBody({ item, titleId, label, index, total, locale, onStep, onClose })}
    </dialog>
  );
}
