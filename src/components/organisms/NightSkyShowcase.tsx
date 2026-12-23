import { css } from "../../../styled-system/css";
import { resolveVisualMode, type SkyMode } from "../../domain/nightSky";
import { getNightSkyCopy } from "../../i18n/nightSkyCopy";
import type { Locale } from "../../i18n/translator";
import {
  setNightSkyChannelFeature,
  setNightSkyChannelMode,
  setNightSkyChannelProgress,
  useNightSkyChannel,
} from "../../runtime/nightSkyChannel";
import { StarGlyph } from "../atoms/StarGlyph";
import { NightSky } from "./NightSky";
import { NightSkyControls } from "./NightSkyControls";

const stageLayoutStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "viewportFull",
  padding: "6",
});

const heroCardStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  gap: "4",
  padding: "8",
  borderRadius: "extraExtraLarge",
  borderWidth: "hairline",
  borderStyle: "solid",
});

const headingStyle = css({
  margin: "0",
  textStyle: "displayEmphasized",
});

const subtitleStyle = css({
  margin: "0",
  textStyle: "body",
});

const backLinkStyle = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "targetMin",
  paddingInline: "5",
  borderRadius: "full",
  borderWidth: "hairline",
  borderStyle: "solid",
  borderColor: "outlineVariant",
  color: "inherit",
  textDecoration: "none",
  textStyle: "labelEmphasized",
});

export function NightSkyShowcase({
  initialLocale = "en",
  initialMode = "night",
  standalone = true,
}: {
  readonly initialLocale?: Locale;
  readonly initialMode?: SkyMode;
  readonly standalone?: boolean;
}) {
  const channel = useNightSkyChannel();
  const copy = getNightSkyCopy(initialLocale);
  const activeMode = standalone ? initialMode : channel.mode;
  const effectiveProgress = channel.morningProgressOverride ?? (activeMode === "morning" ? 1 : 0);
  const visualMode = resolveVisualMode(effectiveProgress);

  const foreground = (
    <>
      <main id="main-content" className={stageLayoutStyle}>
        <section className={`${heroCardStyle} night-sky-demo__hero`} data-sky-mode={visualMode}>
          <StarGlyph points={5} size="lg" />
          <h1 className={headingStyle}>{copy.demoHeading}</h1>
          <p className={subtitleStyle}>{copy.demoSubtitle}</p>
          <a href="/" className={backLinkStyle}>
            {copy.demoBackHome}
          </a>
        </section>
      </main>
      <NightSkyControls
        locale={initialLocale}
        mode={channel.mode}
        {...(channel.morningProgressOverride !== undefined
          ? { morningProgressOverride: channel.morningProgressOverride }
          : {})}
        features={channel.features}
        onModeChange={setNightSkyChannelMode}
        onProgressOverrideChange={setNightSkyChannelProgress}
        onFeatureToggle={setNightSkyChannelFeature}
      />
    </>
  );

  if (!standalone) {
    return foreground;
  }

  return (
    <NightSky mode={initialMode} syncChannel backdrop="absolute">
      {foreground}
    </NightSky>
  );
}
