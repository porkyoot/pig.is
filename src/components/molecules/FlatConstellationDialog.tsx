import { useEffect, useId, useRef } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { MarkingDetailItem } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { CloseButton } from "../atoms/CloseButton";
import { Icon } from "../atoms/Icon";
import { SnackbarHost } from "./SnackbarHost";

const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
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
  readonly onCopy: () => void;
}) {
  const downloadName = args.item.imageSrc.split("/").pop() ?? args.item.id;
  const copyLabel = t(COPY.copyImage, args.locale);
  const saveLabel = t(COPY.saveImage, args.locale);

  return (
    <div className={actionRowStyle}>
      <ActionTooltip text={copyLabel}>
        {(tooltipId) => (
          <button
            type="button"
            className="pig-action-pill--copy"
            data-action="copy"
            aria-label={`${copyLabel} — ${args.title}`}
            aria-describedby={tooltipId}
            onClick={args.onCopy}
          >
            <Icon name="content_copy" size="sm" filled />
            <span>{copyLabel}</span>
          </button>
        )}
      </ActionTooltip>
      <ActionTooltip text={saveLabel}>
        {(tooltipId) => (
          <a
            href={args.item.imageSrc}
            download={downloadName}
            aria-describedby={tooltipId}
            className="pig-ref-downloadBtn"
          >
            <Icon name="download" size="sm" filled />
            <span>{saveLabel}</span>
          </a>
        )}
      </ActionTooltip>
    </div>
  );
}

function renderDialogBody(args: {
  readonly item: MarkingDetailItem;
  readonly titleId: string;
  readonly title: string;
  readonly locale: Locale;
  readonly onCopy: () => void;
  readonly onClose: () => void;
}) {
  return (
    <div className={modalBodyStyle}>
      <header className="pig-dialog-header">
        <h3 id={args.titleId} className={`${typography({ role: "headline" })} pig-dialog-header__title`}>
          {args.title}
        </h3>
        <span className="pig-dialog-header__close">
          <CloseButton ariaLabel={t(COPY.close, args.locale)} onClick={args.onClose} />
        </span>
      </header>
      <div className="pig-ref-darkGrid">
        <img src={args.item.imageSrc} alt={args.title} className="pig-ref-dialog__img" />
      </div>
      <p className={typography({ role: "body" })}>{t(args.item.description, args.locale)}</p>
      {renderDialogActions({
        item: args.item,
        title: args.title,
        locale: args.locale,
        onCopy: args.onCopy,
      })}
      <SnackbarHost initialLocale={args.locale} inDialog />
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
  const titleId = useId();

  useEffect(() => {
    syncModalOpenState(dialogRef.current, item !== null);
  }, [item]);

  const title = item !== null ? t(item.label, locale) : t(COPY.fallbackTitle, locale);
  const handleCopy = () => {
    if (item === null) {
      return;
    }
    void copyImageToClipboard(item.imageSrc).then((res) => {
      if (res === "image") {
        showSnackbar({ text: t(COPY.copiedImage, locale), iconName: "content_copy", tone: "success" });
        return;
      }
      if (res === "link") {
        showSnackbar({ text: t(COPY.copiedLink, locale), iconName: "content_copy", tone: "success" });
      }
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={item !== null ? titleId : undefined}
      aria-label={item === null ? title : undefined}
      className="pig-ref-dialog"
      onClose={onClose}
    >
      {item !== null && renderDialogBody({ item, titleId, title, locale, onCopy: handleCopy, onClose })}
    </dialog>
  );
}
