import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { SoftwareAppEntry, SoftwareGroup } from "../../domain/setupVr";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { resolveSoftwareIconAsset } from "../../tokens/softwareIcons";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

type PackageSourceFilter = "all" | "flatpak" | "pacman";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const headingInnerStyle = css({ display: "flex", alignItems: "center", gap: "2" });

const COPY = {
  title: { fr: "packages.txt", en: "packages.txt" },
  subtitle: {
    fr: "Flatpaks & paquets CachyOS installés sur crowley · Liens officiels",
    en: "Flatpaks & CachyOS packages installed on crowley · Official links",
  },
  filterAria: { fr: "Filtrer par gestionnaire de paquets", en: "Filter by package source" },
  allLabel: { fr: "Tous", en: "All" },
  listAria: {
    fr: "Logiciels et Flatpaks installés sur le poste",
    en: "Installed software and Flatpaks on the workstation",
  },
  openPrefix: { fr: "Site officiel :", en: "Official site:" },
} as const satisfies Record<string, LocalizedString>;

function renderAppIcon(iconId: string | undefined) {
  const src = resolveSoftwareIconAsset(iconId);
  if (src === undefined) {
    return <Icon name="deployed_code" size="xs" filled />;
  }
  return <img src={src} alt="" aria-hidden="true" width={16} height={16} className="pig-setup-swIcon" />;
}

function renderSoftwareChip(groupId: string, app: SoftwareAppEntry, locale: Locale) {
  const note = t(app.note, locale);
  const tooltip = `${note} (${app.source})`;
  const label = `${app.name} — ${t(COPY.openPrefix, locale)} ${note}`;
  const inner = (
    <>
      {renderAppIcon(app.icon)}
      <span>{app.name}</span>
      {app.url !== undefined ? <Icon name="open_in_new" size="xs" /> : null}
    </>
  );

  return (
    <li key={`${groupId}-${app.name}`} className="pig-setup-swChipItem">
      <ActionTooltip text={tooltip}>
        {(tooltipId) =>
          app.url !== undefined ? (
            <a
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pig-setup-swChip"
              data-source={app.source}
              aria-label={label}
              aria-describedby={tooltipId}
            >
              {inner}
            </a>
          ) : (
            <span className="pig-setup-swChip" data-source={app.source} aria-describedby={tooltipId}>
              {inner}
            </span>
          )
        }
      </ActionTooltip>
    </li>
  );
}

function renderSoftwareGroup(group: SoftwareGroup, sourceFilter: PackageSourceFilter, locale: Locale) {
  const apps = sourceFilter === "all" ? group.apps : group.apps.filter((app) => app.source === sourceFilter);
  if (apps.length === 0) {
    return null;
  }
  return (
    <section key={group.id} className="pig-setup-swCard" aria-label={t(group.title, locale)}>
      <div className={headingInnerStyle}>
        <span className="pig-setup-vrIcon" aria-hidden="true">
          <Icon name={group.iconName} size="sm" filled />
        </span>
        <h3 className={typography({ role: "title" })}>{t(group.title, locale)}</h3>
      </div>
      <ul className="pig-setup-swChipGrid">{apps.map((app) => renderSoftwareChip(group.id, app, locale))}</ul>
    </section>
  );
}

export function SoftwareStackCard({
  groups,
  initialLocale = "fr",
}: {
  readonly groups: readonly SoftwareGroup[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [sourceFilter, setSourceFilter] = useState<PackageSourceFilter>("all");

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="apps"
      tone="secondary"
    >
      <div className={stackStyle}>
        <section className="hub-profile__chipsRow" aria-label={t(COPY.filterAria, locale)}>
          <Chip
            label={t(COPY.allLabel, locale)}
            iconName="apps"
            tone="secondary"
            selected={sourceFilter === "all"}
            onClick={() => setSourceFilter("all")}
          />
          <Chip
            label="Flatpak"
            iconName="inventory_2"
            tone="secondary"
            selected={sourceFilter === "flatpak"}
            onClick={() => setSourceFilter("flatpak")}
          />
          <Chip
            label="CachyOS / Pacman"
            iconName="terminal"
            tone="primary"
            selected={sourceFilter === "pacman"}
            onClick={() => setSourceFilter("pacman")}
          />
        </section>
        <section className="pig-setup-swGrid" aria-label={t(COPY.listAria, locale)}>
          {groups.map((group) => renderSoftwareGroup(group, sourceFilter, locale))}
        </section>
      </div>
    </WindowCard>
  );
}
