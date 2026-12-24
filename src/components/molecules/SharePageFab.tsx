import { useEffect, useState } from "react";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Icon } from "../atoms/Icon";

const COPY = {
  ariaLabel: { fr: "Partager cette page", en: "Share this page" },
  copiedToast: { fr: "Lien de la page copié !", en: "Page link copied!" },
  sharedToast: { fr: "Page partagée !", en: "Page shared!" },
} as const satisfies Record<string, LocalizedString>;

const TOAST_MS = 2400;

function isMobileShareCapable(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
    return false;
  }
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(pointer: coarse)").matches
    : false;
}

async function performPageShare(locale: Locale): Promise<string | null> {
  const url = typeof window !== "undefined" ? window.location.href : "https://pig.is";
  const title = typeof document !== "undefined" ? document.title : "pig.is";

  if (isMobileShareCapable()) {
    try {
      await navigator.share({ title, url });
      return t(COPY.sharedToast, locale);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return null;
      }
    }
  }
  const ok = await copyTextToClipboard(url);
  return ok ? t(COPY.copiedToast, locale) : null;
}

export function SharePageFab({ initialLocale = "fr" }: { readonly initialLocale?: Locale }) {
  const locale = useHydratedLocale(initialLocale);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (toast === null) {
      return undefined;
    }
    const timer = window.setTimeout(() => setToast(null), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <div className="pig-share-fab-wrap">
      {toast !== null && (
        <output className="pig-share-fab-toast" aria-live="polite">
          <Icon name="check_circle" size="sm" filled />
          <span>{toast}</span>
        </output>
      )}
      <button
        type="button"
        className="pig-share-fab"
        aria-label={t(COPY.ariaLabel, locale)}
        title={t(COPY.ariaLabel, locale)}
        onClick={() => {
          void performPageShare(locale).then((msg) => {
            if (msg !== null) {
              setToast(msg);
            }
          });
        }}
      >
        <Icon name="share" size="md" filled />
      </button>
    </div>
  );
}
