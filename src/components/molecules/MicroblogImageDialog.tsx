import { type RefObject, useEffect, useId, useRef } from "react";
import type { BlueskyImage } from "../../domain/blueskyFeed";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { CloseButton } from "../atoms/CloseButton";

const COPY = {
  fallbackTitle: {
    fr: "Aperçu de la photo",
    en: "Photo preview",
  },
  closeAria: {
    fr: "Fermer l'aperçu de la photo",
    en: "Close photo preview",
  },
} as const satisfies Record<string, LocalizedString>;

function useSyncDialogOpen(ref: RefObject<HTMLDialogElement | null>, isOpen: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (el === null) return;
    if (isOpen && !el.open) el.showModal();
    else if (!isOpen && el.open) el.close();
  }, [ref, isOpen]);
}

function renderDialogHeader(args: {
  readonly titleId: string;
  readonly caption: string;
  readonly closeAria: string;
  readonly onClose: () => void;
}) {
  return (
    <div className="pig-dialog-header">
      <strong id={args.titleId} className="pig-dialog-header__title hub-feed__lightboxTitle">
        {args.caption}
      </strong>
      <div className="pig-dialog-header__close">
        <CloseButton ariaLabel={args.closeAria} onClick={args.onClose} />
      </div>
    </div>
  );
}

export function MicroblogImageDialog({
  image,
  locale,
  onClose,
}: {
  readonly image: BlueskyImage | null;
  readonly locale: Locale;
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  useSyncDialogOpen(dialogRef, image !== null);

  if (image === null) return null;
  const caption = image.alt.length > 0 ? image.alt : t(COPY.fallbackTitle, locale);

  return (
    <dialog
      ref={dialogRef}
      className="pig-ref-dialog hub-feed__lightbox"
      aria-modal="true"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      {renderDialogHeader({ titleId, caption, closeAria: t(COPY.closeAria, locale), onClose })}
      <div className="hub-feed__lightboxStage">
        <img
          src={image.fullsize}
          alt={caption}
          width={image.width ?? 1024}
          height={image.height ?? 1024}
          className="hub-feed__lightboxImg"
        />
      </div>
    </dialog>
  );
}
