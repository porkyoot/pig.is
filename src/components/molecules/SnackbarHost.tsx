import { useEffect, useState } from "react";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type ResolvedSnackbar, subscribeSnackbar } from "../../runtime/snackbar";
import { CloseButton } from "../atoms/CloseButton";
import { Icon } from "../atoms/Icon";

type ActiveSnackbar = ResolvedSnackbar & { readonly seq: number };

const CLOSE_LABEL: Readonly<Record<Locale, string>> = {
  fr: "Fermer la notification",
  en: "Dismiss notification",
};

function hasOpenModalDialog(): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  return document.querySelector("dialog[open]") !== null;
}

function renderSnackbarBanner(active: ActiveSnackbar, closeLabel: string, onDismiss: () => void) {
  return (
    <div key={active.seq} className="pig-snackbar" data-tone={active.tone}>
      <span className="pig-snackbar__icon" aria-hidden="true">
        <Icon name={active.iconName} size="sm" filled />
      </span>
      <span className="pig-snackbar__text">{active.text}</span>
      <CloseButton
        size="compact"
        tooltipPlacement="top"
        tooltipAlign="end"
        ariaLabel={closeLabel}
        onClick={onDismiss}
      />
    </div>
  );
}

export function SnackbarHost({
  initialLocale = "fr",
  inDialog = false,
  previewMessage,
}: {
  readonly initialLocale?: Locale;
  readonly inDialog?: boolean;
  readonly previewMessage?: ResolvedSnackbar;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [active, setActive] = useState<ActiveSnackbar | null>(
    previewMessage !== undefined ? { ...previewMessage, seq: 1 } : null,
  );

  useEffect(() => {
    return subscribeSnackbar({
      onShow: (detail) => {
        if (!inDialog && hasOpenModalDialog()) {
          return;
        }
        setActive((prev) => ({ ...detail, seq: (prev?.seq ?? 0) + 1 }));
      },
      onDismiss: () => setActive(null),
    });
  }, [inDialog]);

  useEffect(() => {
    if (active === null || previewMessage !== undefined) {
      return undefined;
    }
    const timer = window.setTimeout(() => setActive(null), active.durationMs);
    return () => window.clearTimeout(timer);
  }, [active, previewMessage]);

  const regionClass = inDialog ? "pig-snackbar-region pig-snackbar-region--dialog" : "pig-snackbar-region";

  return (
    <div className={regionClass} role="status" aria-live="polite" aria-atomic="true">
      {active !== null ? renderSnackbarBanner(active, CLOSE_LABEL[locale], () => setActive(null)) : null}
    </div>
  );
}
