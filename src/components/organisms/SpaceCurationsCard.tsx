import { type RefObject, useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { TechSpaceCuration } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";
import { WindowCard } from "./WindowCard";

const headerRowStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const modalBodyStyle = css({ display: "flex", flexDirection: "column", gap: "3", padding: "5" });
const mutedStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "space_finds.exe", en: "space_finds.exe" },
  subtitle: { fr: "Télescopes spatiaux & découvertes", en: "Space Telescopes & Web Curations" },
  openPrefix: { fr: "Inspecter la découverte", en: "Inspect space find" },
  sourceCta: { fr: "Source officielle NASA / ESA", en: "Official NASA / ESA Source" },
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
        <img src={item.image} alt={title} className="pig-tech-thumbImg" loading="lazy" />
      </div>
      <Badge label={item.observatory} tone="primary" variant="glass" />
      <strong className={typography({ role: "title" })}>{title}</strong>
      <p className={`${typography({ role: "body" })} ${mutedStyle}`}>{t(item.commentary, locale)}</p>
      <div className="hub-profile__chipsRow">
        {item.tags.map((tag) => (
          <Chip key={`${item.id}-${tag}`} label={tag} iconName="auto_awesome" tone="accent" />
        ))}
      </div>
    </button>
  );
}

function renderSpaceModal(args: {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly item: TechSpaceCuration | null;
  readonly locale: Locale;
  readonly onClose: () => void;
}) {
  const { dialogRef, item, locale, onClose } = args;
  const label = item !== null ? t(item.title, locale) : t(COPY.title, locale);
  return (
    <dialog ref={dialogRef} className="pig-ref-dialog" aria-label={label} onClose={onClose}>
      {item !== null && (
        <div className={modalBodyStyle}>
          <div className={headerRowStyle}>
            <h3 className={typography({ role: "headline" })}>{label}</h3>
            <Button
              label={t(COPY.close, locale)}
              ariaLabel={t(COPY.close, locale)}
              variant="tonal"
              iconName="close"
              onClick={onClose}
            />
          </div>
          <img src={item.image} alt={label} className="pig-ref-dialog__img" />
          <Badge label={item.observatory} tone="primary" variant="glass" />
          <p className={typography({ role: "body" })}>{t(item.commentary, locale)}</p>
          <p className={`${typography({ role: "mono" })} ${mutedStyle}`}>
            {`${t(COPY.creditPrefix, locale)} ${item.credit}`}
          </p>
          <Button
            label={t(COPY.sourceCta, locale)}
            ariaLabel={`${t(COPY.sourceCta, locale)} — ${item.observatory}`}
            variant="candy"
            iconName="open_in_new"
            href={item.officialUrl}
            target="_blank"
          />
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
      {renderSpaceModal({ dialogRef, item: selected, locale, onClose: () => setSelected(null) })}
    </WindowCard>
  );
}
