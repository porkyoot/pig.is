import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import { copyTextToClipboard } from "../../runtime/browserShell";
import { $locale, t } from "../../stores/uiStore";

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

const TOAST_COPIED = {
  fr: "Code du badge 88x31 copié !",
  en: "88x31 badge HTML copied!",
} as const;

const TOAST_RESET_MS = 2600;

export function Badge88x31() {
  const locale = useStore($locale);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopied(false), TOAST_RESET_MS);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(BADGE_HTML_SNIPPET);
    if (ok) {
      setCopied(true);
    }
  };

  return (
    <span className="pig-badge-wrap">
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
      {copied && (
        <output className="pig-badge-toast" aria-live="polite">
          {t(TOAST_COPIED, locale)}
        </output>
      )}
    </span>
  );
}
