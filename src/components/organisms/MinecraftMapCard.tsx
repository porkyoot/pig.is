import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { GamingMinecraftMapConfig } from "../../domain/gaming";
import { useHydratedLocale } from "../../hooks/useHydratedLocale";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Button } from "../atoms/Button";
import { Chip } from "../atoms/Chip";
import { WindowCard } from "./WindowCard";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });
const metaRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const COPY = {
  title: { fr: "fluff_care_map.exe", en: "fluff_care_map.exe" },
  subtitle: {
    fr: "Carte 3D Minecraft BlueMap en direct · map.fluff.care",
    en: "Live 3D Minecraft BlueMap · map.fluff.care",
  },
  iframeTitle: {
    fr: "Carte interactive 3D Minecraft map.fluff.care",
    en: "Interactive 3D Minecraft map.fluff.care viewer",
  },
  openFull: { fr: "Ouvrir la carte", en: "Open Full Map" },
} as const satisfies Record<string, LocalizedString>;

export function MinecraftMapCard({
  mapConfig,
  initialLocale = "fr",
}: {
  readonly mapConfig: GamingMinecraftMapConfig;
  readonly initialLocale?: Locale;
}) {
  const locale = useHydratedLocale(initialLocale);

  return (
    <WindowCard
      title={t(COPY.title, locale)}
      subtitle={t(COPY.subtitle, locale)}
      iconName="public"
      tone="tertiary"
      trailing={
        <Button
          label={t(COPY.openFull, locale)}
          ariaLabel={t(COPY.openFull, locale)}
          variant="candy"
          iconName="open_in_new"
          href={mapConfig.embedUrl}
          target="_blank"
        />
      }
    >
      <div className={stackStyle}>
        <div className={metaRowStyle}>
          <p className={typography({ role: "body" })}>{t(mapConfig.note, locale)}</p>
          <Chip label={mapConfig.coordsLabel} iconName="location_on" tone="tertiary" />
        </div>
        <iframe
          src={mapConfig.embedUrl}
          title={t(COPY.iframeTitle, locale)}
          className="pig-gaming-mapFrame"
          loading="lazy"
          referrerPolicy="no-referrer"
          allowFullScreen
        />
      </div>
    </WindowCard>
  );
}
