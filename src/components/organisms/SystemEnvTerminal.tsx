import type { SystemEnvEntry } from "../../domain/setupVr";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { WindowCard } from "./WindowCard";

const ASCII_STAR_SNOUT = [
  "      /\\      ",
  "   __/  \\__   ",
  "   \\  ••  /   ",
  "    /(oo)\\    ",
  "   /__/\\__\\   ",
  "  ★ pig.is ★  ",
].join("\n");

const COPY = {
  title: { fr: "system_env.sh", en: "system_env.sh" },
  subtitle: {
    fr: "CachyOS · Hyprland · Caelestia · Solarized Dark",
    en: "CachyOS · Hyprland · Caelestia · Solarized Dark",
  },
  specListAria: {
    fr: "Spécifications système Linux et mobile",
    en: "Linux desktop and mobile environment specifications",
  },
} as const satisfies Record<string, LocalizedString>;

export function SystemEnvTerminal({
  prompt,
  command,
  entries,
  initialLocale = "fr",
}: {
  readonly prompt: string;
  readonly command: string;
  readonly entries: readonly SystemEnvEntry[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="terminal"
      variant="solarized-dark"
    >
      <div className="pig-setup-termBody">
        <p className="pig-setup-termPrompt">
          <span>{prompt}</span>
          <span className="pig-setup-termCmd">{command}</span>
        </p>
        <div className="pig-setup-termSplit">
          <pre className="pig-setup-ascii" aria-hidden="true">
            {ASCII_STAR_SNOUT}
          </pre>
          <ul className="pig-setup-specList" aria-label={t(COPY.specListAria, locale)}>
            {entries.map((entry) => (
              <li key={entry.id} className="pig-setup-specRow">
                <span className="pig-setup-specKey">{entry.key}</span>
                <span className="pig-setup-specVal">{t(entry.value, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </WindowCard>
  );
}
