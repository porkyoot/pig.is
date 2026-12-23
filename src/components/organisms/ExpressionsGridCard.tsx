import { useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { EXPRESSION_SHEET_ITEMS, type ExpressionItem } from "../../config/refExpressionsCatalog";
import type { Locale } from "../../i18n/translator";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Button } from "../atoms/Button";
import { WindowCard } from "./WindowCard";

const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
const modalHeaderStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});
const modalNavStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const COPY = {
  title: { fr: "Expressions.exe", en: "Expressions.exe" },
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
      <Button
        label={t(COPY.prev, locale)}
        ariaLabel={t(COPY.prev, locale)}
        variant="tonal"
        iconName="chevron_left"
        onClick={() => onStep(-1)}
      />
      <span className={typography({ role: "mono" })}>
        {`${index + 1} / ${EXPRESSION_SHEET_ITEMS.length}`}
      </span>
      <Button
        label={t(COPY.next, locale)}
        ariaLabel={t(COPY.next, locale)}
        variant="tonal"
        iconName="chevron_right"
        onClick={() => onStep(1)}
      />
    </div>
  );
}

function renderExpressionModal(args: {
  readonly dialogRef: React.RefObject<HTMLDialogElement | null>;
  readonly item: ExpressionItem | undefined;
  readonly index: number;
  readonly locale: Locale;
  readonly onStep: (delta: number) => void;
  readonly onClose: () => void;
}) {
  const { dialogRef, item, index, locale, onStep, onClose } = args;
  return (
    <dialog
      ref={dialogRef}
      className="pig-ref-dialog"
      aria-label={item !== undefined ? t(item.label, locale) : "Expression"}
      onClose={onClose}
    >
      {item !== undefined && (
        <div className={modalBodyStyle}>
          <div className={modalHeaderStyle}>
            <h3 className={typography({ role: "headline" })}>{t(item.label, locale)}</h3>
            <Button
              label={t(COPY.close, locale)}
              ariaLabel={t(COPY.close, locale)}
              variant="tonal"
              iconName="close"
              onClick={onClose}
            />
          </div>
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
      <img src={item.imageSrc} alt={label} className="pig-ref-exprCard__img" loading="lazy" />
      <span>{label}</span>
    </button>
  );
}

export function ExpressionsGridCard({ locale }: { readonly locale: Locale }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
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
        item: activeItem,
        index: selectedIndex ?? 0,
        locale,
        onStep: stepSelection,
        onClose: () => setSelectedIndex(null),
      })}
    </WindowCard>
  );
}
