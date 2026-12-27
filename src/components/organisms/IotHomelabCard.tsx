import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { TechHomelabService, TechIotData, TechIotSensor } from "../../domain/tech";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Icon } from "../atoms/Icon";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const sensorTextStyle = css({ display: "flex", flexDirection: "column", minWidth: "0" });
const headerRowStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const COPY = {
  title: { fr: "iot_homelab.cfg", en: "iot_homelab.cfg" },
  subtitle: { fr: "IoT Bricolage & Homelab Server", en: "IoT Bricolage & Homelab Server" },
  homelabTitle: { fr: "docker_stack.sh", en: "docker_stack.sh" },
  homelabSubtitle: { fr: "Conteneurs Docker auto-hébergés", en: "Self-hosted Docker stack" },
  neonOn: { fr: "ON", en: "ON" },
  neonOff: { fr: "OFF", en: "OFF" },
  toggleNeonAria: { fr: "Allumer ou éteindre Étoile Neon Sign", en: "Toggle Étoile Neon Sign" },
  dockerPrompt: { fr: "[etoile@homelab ~]$ ", en: "[etoile@homelab ~]$ " },
  dockerCmd: { fr: 'docker ps --format "table"', en: 'docker ps --format "table"' },
} as const satisfies Record<string, LocalizedString>;

function renderSensorTile(args: {
  readonly sensor: TechIotSensor;
  readonly neonOn: boolean;
  readonly locale: Locale;
  readonly onToggleNeon: () => void;
}) {
  const { sensor, neonOn, locale, onToggleNeon } = args;
  const label = t(sensor.label, locale);
  if (sensor.interactive) {
    const stateText = t(neonOn ? COPY.neonOn : COPY.neonOff, locale);
    return (
      <button
        key={sensor.id}
        type="button"
        className="pig-tech-sensorTile pig-tech-sensorBtn"
        data-neon={neonOn ? "on" : "off"}
        aria-pressed={neonOn}
        aria-label={`${t(COPY.toggleNeonAria, locale)}: ${stateText}`}
        onClick={onToggleNeon}
      >
        <Icon name={sensor.iconName} size="md" filled={neonOn} />
        <span className={sensorTextStyle}>
          <strong className={typography({ role: "label" })}>{`${label}: ${stateText}`}</strong>
        </span>
      </button>
    );
  }
  return (
    <div key={sensor.id} className="pig-tech-sensorTile">
      <Icon name={sensor.iconName} size="md" filled />
      <span className={sensorTextStyle}>
        <strong className={typography({ role: "label" })}>{label}</strong>
        <span className={typography({ role: "mono" })}>{t(sensor.value, locale)}</span>
      </span>
    </div>
  );
}

function renderDockerTerminal(services: readonly TechHomelabService[], locale: Locale) {
  return (
    <WindowCard
      title={t(COPY.homelabTitle, locale)}
      subtitle={t(COPY.homelabSubtitle, locale)}
      iconName="terminal"
      variant="solarized-dark"
    >
      <div className="pig-tech-terminal">
        <p className="pig-tech-terminal__prompt">
          <span>{t(COPY.dockerPrompt, locale)}</span>
          <span className="pig-tech-terminal__cmd">{t(COPY.dockerCmd, locale)}</span>
        </p>
        <ul className="pig-tech-dockerList">
          {services.map((svc) => (
            <li key={svc.id} className="pig-tech-dockerRow">
              <span className="pig-tech-dockerName">{svc.name}</span>
              <span className="pig-tech-dockerStatus">{svc.status}</span>
              <span className="pig-tech-dockerRole">{`${svc.image} — ${t(svc.role, locale)}`}</span>
            </li>
          ))}
        </ul>
      </div>
    </WindowCard>
  );
}

export function IotHomelabCard({
  iot,
  services,
  initialLocale = "fr",
}: {
  readonly iot: TechIotData;
  readonly services: readonly TechHomelabService[];
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);
  const [neonOn, setNeonOn] = useState(true);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="memory"
      tone="tertiary"
    >
      <div className={stackStyle}>
        <div className="pig-tech-espBox" data-neon={neonOn ? "on" : "off"}>
          <div className={headerRowStyle}>
            <div>
              <h3 className={typography({ role: "title" })}>{t(iot.boardTitle, locale)}</h3>
              <p className={typography({ role: "label" })}>{t(iot.boardSubtitle, locale)}</p>
            </div>
            <Icon name="developer_board" size="lg" filled={neonOn} />
          </div>
          <img
            src={iot.boardImage}
            alt={t(iot.boardTitle, locale)}
            className="pig-tech-espImg"
            loading="lazy"
          />
          <div className="pig-tech-sensorGrid">
            {iot.sensors.map((sensor) =>
              renderSensorTile({
                sensor,
                neonOn,
                locale,
                onToggleNeon: () => setNeonOn((prev) => !prev),
              }),
            )}
          </div>
        </div>
        {renderDockerTerminal(services, locale)}
      </div>
    </WindowCard>
  );
}
