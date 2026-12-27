import { type RefObject, useEffect, useId, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { TechSpaceCuration } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";
import { Chip } from "../atoms/Chip";
import { CloseButton } from "../atoms/CloseButton";
import { IconButton } from "../atoms/IconButton";
import { WindowCard } from "./WindowCard";

const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "space_finds.md", en: "space_finds.md" },
  subtitle: { fr: "Télescopes spatiaux & découvertes", en: "Space Telescopes & Web Curations" },
  openPrefix: { fr: "Inspecter la découverte", en: "Inspect space find" },
  sourceCta: { fr: "Ouvrir la source officielle NASA / ESA", en: "Open Official NASA / ESA Source" },
  creditPrefix: { fr: "Crédit :", en: "Credit:" },
  close: { fr: "Fermer", en: "Close" },
} as const satisfies Record<string, LocalizedString>;

function renderSpaceTile(
  item: TechSpaceCuration,
  locale: Locale,
  onSelect: (entry: TechSpaceCuration) => void,
) {
  const title = t(item.title, locale);
  return (
    <button
      key={item.id}
      type="button"
      className="pig-tech-spaceCard"
      aria-label={`${t(COPY.openPrefix, locale)}: ${title}`}
      onClick={() => onSelect(item)}
    >
      <div className="pig-tech-thumbWrap">
        <img src={item.image} alt={title} className="pig-tech-thumbImg" loading="lazy" decoding="async" />
      </div>
      <Badge label={item.observatory} tone="primary" variant="glass" />
      <strong className={typography({ role: "title" })}>{title}</strong>
      <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(item.commentary, locale)}</p>
      <div className="pig-tech-chipFooter">
        {item.tags.map((tag) => (
          <Chip key={`${item.id}-${tag}`} label={tag} iconName="auto_awesome" tone="accent" />
        ))}
      </div>
    </button>
  );
}

function renderSpaceModal(args: {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly titleId: string;
  readonly item: TechSpaceCuration | null;
  readonly locale: Locale;
  readonly onClose: () => void;
}) {
  const { dialogRef, titleId, item, locale, onClose } = args;
  const label = item !== null ? t(item.title, locale) : t(COPY.title, locale);
  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={item !== null ? titleId : undefined}
      aria-label={item === null ? label : undefined}
      className="pig-ref-dialog"
      onClose={onClose}
    >
      {item !== null && (
        <div className={modalBodyStyle}>
          <header className="pig-dialog-header">
            <h3 id={titleId} className={`${typography({ role: "headline" })} pig-dialog-header__title`}>
              {label}
            </h3>
            <span className="pig-dialog-header__close">
              <CloseButton ariaLabel={t(COPY.close, locale)} onClick={onClose} />
            </span>
          </header>
          <img src={item.image} alt={label} className="pig-ref-dialog__img" />
          <Badge label={item.observatory} tone="primary" variant="glass" />
          <p className={typography({ role: "body" })}>{t(item.commentary, locale)}</p>
          <p className={`${typography({ role: "mono" })} ${mutedStyle}`}>
            {`${t(COPY.creditPrefix, locale)} ${item.credit}`}
          </p>
          <div className="pig-card-footer-actions">
            <IconButton
              actionKind="open"
              ariaLabel={`${t(COPY.sourceCta, locale)} — ${item.observatory}`}
              tooltip={t(COPY.sourceCta, locale)}
              tooltipAlign="end"
              href={item.officialUrl}
              target="_blank"
            />
          </div>
        </div>
      )}
    </dialog>
  );
}

export function SpaceCurationsCard({
  curations,
  initialLocale = "fr",
}: {
  readonly curations: readonly TechSpaceCuration[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [selected, setSelected] = useState<TechSpaceCuration | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    syncModalOpenState(dialogRef.current, selected !== null);
  }, [selected]);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="public"
      tone="primary"
    >
      <div className="pig-tech-mediaGrid">
        {curations.map((item) => renderSpaceTile(item, locale, setSelected))}
      </div>
      {renderSpaceModal({ dialogRef, titleId, item: selected, locale, onClose: () => setSelected(null) })}
    </WindowCard>
  );
}
