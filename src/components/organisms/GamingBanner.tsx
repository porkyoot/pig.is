import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { type LocalizedString, t } from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Icon } from "../atoms/Icon";

const COPY = {
  title: {
    fr: "ÉTOILE'S ARCADE & GAMING CORNER",
    en: "ÉTOILE'S ARCADE & GAMING CORNER",
  },
  subtitle: {
    fr: "Avatars 3D interactifs, profils porkyoot & soirées multi cosmiques",
    en: "Interactive 3D avatars, porkyoot gaming handles & cosmic co-op nights",
  },
  badge: {
    fr: "@porkyoot",
    en: "@porkyoot",
  },
  copyAria: {
    fr: "Copier le pseudo @porkyoot",
    en: "Copy @porkyoot handle",
  },
  copiedToast: {
    fr: "@porkyoot copié !",
    en: "@porkyoot copied!",
  },
} as const satisfies Record<string, LocalizedString>;

export function GamingBanner({ initialLocale = "fr" }: { readonly initialLocale?: Locale }) {
  const locale = useHydratedLocale(initialLocale);
  const copyAria = t(COPY.copyAria, locale);

  const handleCopy = () => {
    void copyTextToClipboard("@porkyoot").then((ok) => {
      if (ok) {
        showSnackbar({
          text: t(COPY.copiedToast, locale),
          iconName: "content_copy",
          tone: "success",
        });
      }
    });
  };

  return (
    <section className="pig-glass-card pig-ref-banner">
      <div>
        <h1 className="pig-ref-banner__title">{t(COPY.title, locale)}</h1>
        <p className="pig-ref-banner__subtitle">{t(COPY.subtitle, locale)}</p>
      </div>
      <div className="candy-window-card__trailing">
        <ActionTooltip text={copyAria} placement="bottom" align="end">
          {(tooltipId) => (
            <button
              type="button"
              className="pig-action-pill--copy"
              data-action="copy"
              aria-label={copyAria}
              aria-describedby={tooltipId}
              onClick={handleCopy}
            >
              <span>{t(COPY.badge, locale)}</span>
              <Icon name="content_copy" size="sm" filled />
            </button>
          )}
        </ActionTooltip>
      </div>
    </section>
  );
}
