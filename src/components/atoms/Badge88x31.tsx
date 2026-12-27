import { useStore } from "@nanostores/react";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { showSnackbar } from "../../runtime/snackbar";
import { $locale, t } from "../../stores/uiStore";
import { ActionTooltip } from "./ActionTooltip";

const BADGE_HTML_SNIPPET =
  '<a href="https://pig.is"><img src="https://pig.is/badge-88x31.png" width="88" height="31" alt="pig.is — Étoile" /></a>';

const COPY_ARIA = {
  fr: "Copier le code HTML du badge 88x31 pig.is",
  en: "Copy pig.is 88x31 badge HTML snippet",
} as const;

const BADGE_ALT = {
  fr: "pig.is — Étoile",
  en: "pig.is — Étoile",
} as const;

const SNACKBAR_COPIED = {
  fr: "Code du badge 88x31 copié !",
  en: "88x31 badge HTML copied!",
} as const;

export function Badge88x31() {
  const locale = useStore($locale);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(BADGE_HTML_SNIPPET);
    if (ok) {
      showSnackbar({
        text: t(SNACKBAR_COPIED, locale),
        iconName: "content_copy",
        tone: "success",
      });
    }
  };

  return (
    <span className="pig-badge-wrap">
      <ActionTooltip text={t(COPY_ARIA, locale)}>
        <button
          type="button"
          className="pig-badge-button"
          aria-label={t(COPY_ARIA, locale)}
          onClick={() => {
            void handleCopy();
          }}
        >
          <img src="/badge-88x31.svg" width={88} height={31} alt={t(BADGE_ALT, locale)} />
        </button>
      </ActionTooltip>
    </span>
  );
}
