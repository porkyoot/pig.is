import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Icon } from "../atoms/Icon";

const COPY = {
  ariaLabel: { fr: "Partager ou copier le lien de la page", en: "Share or copy page link" },
  copiedToast: { fr: "Lien de la page copié !", en: "Page link copied!" },
  sharedToast: { fr: "Page partagée !", en: "Page shared!" },
} as const satisfies Record<string, LocalizedString>;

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
  const label = t(COPY.ariaLabel, locale);

  return (
    <div className="pig-share-fab-wrap">
      <ActionTooltip text={label} align="end">
        {(tooltipId) => (
          <button
            type="button"
            className="pig-share-fab"
            aria-label={label}
            aria-describedby={tooltipId}
            onClick={() => {
              void performPageShare(locale).then((msg) => {
                if (msg !== null) {
                  showSnackbar({ text: msg, iconName: "share", tone: "success" });
                }
              });
            }}
          >
            <Icon name="share" size="md" filled />
          </button>
        )}
      </ActionTooltip>
    </div>
  );
}
