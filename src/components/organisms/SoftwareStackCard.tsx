import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { SoftwareGroup } from "../../domain/setupVr";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { resolveSoftwareIconAsset } from "../../tokens/softwareIcons";
import { Badge } from "../atoms/Badge";
import { Chip } from "../atoms/Chip";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

type PackageSourceFilter = "all" | "flatpak" | "pacman";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const headerRowStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});
const headingInnerStyle = css({ display: "flex", alignItems: "center", gap: "2" });
const appTitleStyle = css({ display: "inline-flex", alignItems: "center", gap: "2" });
const noteStyle = css({ color: "onSurfaceVariant", margin: "0" });

const COPY = {
  title: { fr: "installed_software.exe", en: "installed_software.exe" },
  subtitle: {
    fr: "Flatpaks & paquets CachyOS scannés sur crowley",
    en: "Flatpaks & CachyOS packages scanned on crowley",
  },
  filterAria: { fr: "Filtrer par gestionnaire de paquets", en: "Filter by package source" },
  allLabel: { fr: "Tous", en: "All" },
  listAria: {
    fr: "Logiciels et Flatpaks installés sur le poste",
    en: "Installed software and Flatpaks on the workstation",
  },
} as const satisfies Record<string, LocalizedString>;

function renderAppIcon(iconId: string | undefined, appName: string) {
  const src = resolveSoftwareIconAsset(iconId);
  if (src === undefined) {
    return <Icon name="deployed_code" size="sm" filled />;
  }
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      width={20}
      height={20}
      className="pig-setup-swIcon"
      title={appName}
    />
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
      <ul className="pig-setup-swList">
        {apps.map((app) => (
          <li key={`${group.id}-${app.name}`} className="pig-setup-swRow">
            <div className={headerRowStyle}>
              <span className={appTitleStyle}>
                {renderAppIcon(app.icon, app.name)}
                <strong className={typography({ role: "label" })}>{app.name}</strong>
              </span>
              <Badge label={app.source} tone={app.source === "flatpak" ? "secondary" : "primary"} />
            </div>
            <p className={`${typography({ role: "label" })} ${noteStyle}`}>{t(app.note, locale)}</p>
          </li>
        ))}
      </ul>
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
