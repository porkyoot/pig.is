import { useEffect, useId, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { EXPRESSION_SHEET_ITEMS, type ExpressionItem } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { CloseButton } from "../atoms/CloseButton";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
const modalNavStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const COPY = {
  title: { fr: "expressions.dat", en: "expressions.dat" },
  subtitle: {
    fr: "12 expressions faciales — cliquer pour agrandir",
    en: "12 facial expressions — click to zoom",
  },
  prev: { fr: "Précédente", en: "Previous" },
  next: { fr: "Suivante", en: "Next" },
  close: { fr: "Fermer", en: "Close" },
  openPrefix: { fr: "Agrandir l'expression", en: "Inspect expression" },
} as const satisfies Record<string, LocalizedString>;

function renderModalNav(index: number, locale: Locale, onStep: (delta: number) => void) {
  return (
    <div className={modalNavStyle}>
      <IconButton
        ariaLabel={t(COPY.prev, locale)}
        tone="secondary"
        iconName="chevron_left"
        onClick={() => onStep(-1)}
      />
      <span className={typography({ role: "mono" })}>
        {`${index + 1} / ${EXPRESSION_SHEET_ITEMS.length}`}
      </span>
      <IconButton
        ariaLabel={t(COPY.next, locale)}
        tone="secondary"
        iconName="chevron_right"
        onClick={() => onStep(1)}
      />
    </div>
  );
}

function renderExpressionModal(args: {
  readonly dialogRef: React.RefObject<HTMLDialogElement | null>;
  readonly titleId: string;
  readonly item: ExpressionItem | undefined;
  readonly index: number;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
  readonly onClose: () => void;
}) {
  const { dialogRef, titleId, item, index, locale, onStep, onClose } = args;
  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={item !== undefined ? titleId : undefined}
      aria-label={item === undefined ? t(COPY.title, locale) : undefined}
      className="pig-ref-dialog"
      onClose={onClose}
    >
      {item !== undefined && (
        <div className={modalBodyStyle}>
          <header className="pig-dialog-header">
            <h3 id={titleId} className={`${typography({ role: "headline" })} pig-dialog-header__title`}>
              {t(item.label, locale)}
            </h3>
            <span className="pig-dialog-header__close">
              <CloseButton ariaLabel={t(COPY.close, locale)} onClick={onClose} />
            </span>
          </header>
          <img src={item.imageSrc} alt={t(item.label, locale)} className="pig-ref-dialog__img" />
          <p className={typography({ role: "body" })}>{t(item.note, locale)}</p>
          {renderModalNav(index, locale, onStep)}
        </div>
      )}
    </dialog>
  );
}

function renderExpressionTile(
  item: ExpressionItem,
  idx: number,
  locale: Locale,
  onSelect: (index: number) => void,
) {
  const label = t(item.label, locale);
  return (
    <button
      key={item.id}
      type="button"
      className="pig-ref-exprCard"
      aria-label={`${t(COPY.openPrefix, locale)}: ${label}`}
      onClick={() => onSelect(idx)}
    >
      <img
        src={item.imageSrc}
        alt={label}
        width={256}
        height={256}
        className="pig-ref-exprCard__img"
        loading="lazy"
        decoding="async"
      />
      <span>{label}</span>
    </button>
  );
}

export function ExpressionsGridCard({ locale }: { readonly locale: Locale }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const activeItem = selectedIndex !== null ? EXPRESSION_SHEET_ITEMS[selectedIndex] : undefined;

  useEffect(() => {
    syncModalOpenState(dialogRef.current, selectedIndex !== null);
  }, [selectedIndex]);

  const stepSelection = (delta: number) => {
    setSelectedIndex((prev) => {
      const total = EXPRESSION_SHEET_ITEMS.length;
      return prev === null ? 0 : (prev + delta + total) % total;
    });
  };

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="mood"
      tone="accent"
    >
      <div className="pig-ref-exprGrid">
        {EXPRESSION_SHEET_ITEMS.map((item, idx) => renderExpressionTile(item, idx, locale, setSelectedIndex))}
      </div>
      {renderExpressionModal({
        dialogRef,
        titleId,
        item: activeItem,
        index: selectedIndex ?? 0,
        locale,
        onStep: stepSelection,
        onClose: () => setSelectedIndex(null),
      })}
    </WindowCard>
  );
}
