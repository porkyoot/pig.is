import type { SystemEnvEntry } from "../../domain/setupVr";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const ASCII_CAELESTIA = [
  "   ______           __          __  _       ",
  "  / ____/___ ____  / /__  _____/ /_(_)___ _ ",
  " / /   / __ `/ _ \\/ / _ \\/ ___/ __/ / __ `/ ",
  "/ /___/ /_/ /  __/ /  __(__  ) /_/ / /_/ /  ",
  "\\____/\\__,_/\\___/_/\\___/____/\\__/_/\\__,_/   ",
].join("\n");

const FASTFETCH_KEY_ICONS: Readonly<Record<string, string>> = {
  kernel: "dns",
  uptime: "schedule",
  shell: "terminal",
  mem: "memory",
  pkgs: "deployed_code",
  user: "person",
  hname: "computer",
  distro: "developer_board",
};

const PALETTE_SWATCH_IDS = ["pink", "rose", "sky", "blue", "green", "gold", "cyan"] as const;

const COPY = {
  title: { fr: "fastfetch.sh", en: "fastfetch.sh" },
  subtitle: {
    fr: "etoile@crowley · CachyOS · Caelestia · fish",
    en: "etoile@crowley · CachyOS · Caelestia · fish",
  },
  specListAria: {
    fr: "Sortie fastfetch du poste Linux CachyOS",
    en: "CachyOS Linux workstation fastfetch output",
  },
} as const satisfies Record<string, LocalizedString>;

function renderFastfetchRow(entry: SystemEnvEntry, locale: Locale) {
  const iconName = entry.iconName ?? FASTFETCH_KEY_ICONS[entry.key] ?? "terminal";
  return (
    <li key={entry.id} className="pig-setup-specRow">
      <span className="pig-setup-specKey">
        <span className="pig-setup-specIcon" data-key={entry.key} aria-hidden="true">
          <Icon name={iconName} size="xs" filled />
        </span>
        <span>{entry.key}</span>
      </span>
      <span className="pig-setup-specVal" data-key={entry.key}>
        {t(entry.value, locale)}
      </span>
    </li>
  );
}

function renderTerminalBody(args: {
  readonly prompt: string;
  readonly command: string;
  readonly entries: readonly SystemEnvEntry[];
  readonly locale: Locale;
}) {
  return (
    <div className="pig-setup-termBody">
      <pre className="pig-setup-caelestiaAscii" aria-hidden="true">
        {ASCII_CAELESTIA}
      </pre>
      <div className="pig-setup-ffBox">
        <ul className="pig-setup-specList" aria-label={t(COPY.specListAria, args.locale)}>
          {args.entries.map((entry) => renderFastfetchRow(entry, args.locale))}
        </ul>
      </div>
      <div className="pig-setup-termFooter">
        <div className="pig-setup-termSwatches" aria-hidden="true">
          {PALETTE_SWATCH_IDS.map((swatchId) => (
            <span key={swatchId} className="pig-setup-termSwatch" data-swatch={swatchId} />
          ))}
        </div>
        <p className="pig-setup-termPrompt">
          <span>{args.prompt}</span>
          <span className="pig-setup-termCmd">{args.command}</span>
        </p>
      </div>
    </div>
  );
}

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
      tone="primary"
    >
      {renderTerminalBody({ prompt, command, entries, locale })}
    </WindowCard>
  );
}
