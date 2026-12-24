import { useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { MarkingDetailItem } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";

const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
const rowBetweenStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const actionRowStyle = css({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2" });

const COPY = {
  fallbackTitle: { fr: "Constellation", en: "Constellation" },
  copyImage: { fr: "Copier l'image", en: "Copy image" },
  copiedImage: { fr: "Image copiée !", en: "Image copied!" },
  copiedLink: { fr: "Lien de l'image copié !", en: "Image link copied!" },
  saveImage: { fr: "Enregistrer PNG", en: "Save PNG" },
  close: { fr: "Fermer", en: "Close" },
} as const satisfies Record<string, LocalizedString>;

async function copyImageToClipboard(imageSrc: string): Promise<"image" | "link" | "fail"> {
  if (
    typeof ClipboardItem !== "undefined" &&
    typeof navigator !== "undefined" &&
    navigator.clipboard?.write
  ) {
    try {
      const response = await fetch(imageSrc);
      const blob = await response.blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })]);
      return "image";
    } catch {
      // Fallback to URL copy
    }
  }
  const absUrl = typeof window !== "undefined" ? new URL(imageSrc, window.location.origin).href : imageSrc;
  const ok = await copyTextToClipboard(absUrl);
  return ok ? "link" : "fail";
}

function renderDialogActions(args: {
  readonly item: MarkingDetailItem;
  readonly title: string;
  readonly locale: Locale;
  readonly copyToast: string | null;
  readonly onCopy: () => void;
}) {
  const downloadName = args.item.imageSrc.split("/").pop() ?? args.item.id;
  return (
    <div className={actionRowStyle}>
      <Button
        label={t(COPY.copyImage, args.locale)}
        ariaLabel={`${t(COPY.copyImage, args.locale)} — ${args.title}`}
        variant="candy"
        iconName="content_copy"
        onClick={args.onCopy}
      />
      <a href={args.item.imageSrc} download={downloadName} className="pig-ref-downloadBtn">
        <Icon name="download" size="sm" filled />
        <span>{t(COPY.saveImage, args.locale)}</span>
      </a>
      {args.copyToast !== null && (
        <output className="pig-ref-toast" aria-live="polite">
          <Icon name="check_circle" size="sm" filled />
          <span>{args.copyToast}</span>
        </output>
      )}
    </div>
  );
}

function renderDialogBody(args: {
  readonly item: MarkingDetailItem;
  readonly title: string;
  readonly locale: Locale;
  readonly copyToast: string | null;
  readonly onCopy: () => void;
  readonly onClose: () => void;
}) {
  return (
    <div className={modalBodyStyle}>
      <div className={rowBetweenStyle}>
        <h3 className={typography({ role: "headline" })}>{args.title}</h3>
        <Button
          label={t(COPY.close, args.locale)}
          ariaLabel={t(COPY.close, args.locale)}
          variant="tonal"
          iconName="close"
          onClick={args.onClose}
        />
      </div>
      <div className="pig-ref-darkGrid">
        <img src={args.item.imageSrc} alt={args.title} className="pig-ref-dialog__img" />
      </div>
      <p className={typography({ role: "body" })}>{t(args.item.description, args.locale)}</p>
      {renderDialogActions({
        item: args.item,
        title: args.title,
        locale: args.locale,
        copyToast: args.copyToast,
        onCopy: args.onCopy,
      })}
    </div>
  );
}

export function FlatConstellationDialog({
  item,
  locale,
  onClose,
}: {
  readonly item: MarkingDetailItem | null;
  readonly locale: Locale;
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [copyToast, setCopyToast] = useState<string | null>(null);

  useEffect(() => {
    setCopyToast(null);
    syncModalOpenState(dialogRef.current, item !== null);
  }, [item]);

  const title = item !== null ? t(item.label, locale) : t(COPY.fallbackTitle, locale);
  const handleCopy = () => {
    if (item === null) {
      return;
    }
    void copyImageToClipboard(item.imageSrc).then((res) => {
      if (res === "image") {
        setCopyToast(t(COPY.copiedImage, locale));
        return;
      }
      if (res === "link") {
        setCopyToast(t(COPY.copiedLink, locale));
      }
    });
  };

  return (
    <dialog ref={dialogRef} className="pig-ref-dialog" aria-label={title} onClose={onClose}>
      {item !== null && renderDialogBody({ item, title, locale, copyToast, onCopy: handleCopy, onClose })}
    </dialog>
  );
}
