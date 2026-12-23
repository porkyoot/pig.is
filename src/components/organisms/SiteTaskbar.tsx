import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { formatParisTime } from "../../domain/hub";
import { getHubCopy } from "../../i18n/hubCopy";
import { getSiteCopy } from "../../i18n/siteCopy";
import type { Locale } from "../../i18n/translator";
import {
  setLocalePreference,
  setThemePreference,
  setVibePreference,
  usePreferences,
} from "../../runtime/browserShell";
import { AnimationDecorator } from "../atoms/AnimationDecorator";
import { Badge } from "../atoms/Badge";
import { Switch } from "../atoms/Switch";
import { CandyXpTaskbar, type TaskbarNavItem } from "./CandyXpTaskbar";

export type ActiveRouteId = "home" | "ref" | "about";

const trayControlsStyle = css({
  display: "inline-flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "2",
});

function useParisClock(timeZone: string, locale: Locale): string {
  const [clock, setClock] = useState<string>("--:--:--");
  useEffect(() => {
    const update = () => setClock(formatParisTime(new Date(), timeZone, locale));
    update();
    const handle = window.setInterval(update, 1000);
    return () => window.clearInterval(handle);
  }, [timeZone, locale]);
  return clock;
}

function TaskbarTraySwitches({
  locale,
  isDark,
  isGremlin,
}: {
  readonly locale: Locale;
  readonly isDark: boolean;
  readonly isGremlin: boolean;
}) {
  const siteCopy = getSiteCopy(locale);
  const hubCopy = getHubCopy(locale);
  const isFrench = locale === "fr";

  return (
    <div className={trayControlsStyle}>
      <Badge
        label={isGremlin ? hubCopy.vibeGremlin : hubCopy.statusLive}
        tone="tertiary"
        variant="glass"
        pulsing
      />
      <Switch
        checked={isDark}
        ariaLabel={isDark ? siteCopy.toggleToLight : siteCopy.toggleToDark}
        background={<AnimationDecorator preset="celestial-sky" active={isDark} />}
        handleContent={<AnimationDecorator preset="celestial-orb" active={isDark} />}
        onChange={(dark) => setThemePreference(dark ? "dark" : "light")}
      />
      <Switch
        checked={isGremlin}
        ariaLabel={hubCopy.vibeToggleAria}
        background={<AnimationDecorator preset="aurora-waves" active={isGremlin} />}
        handleContent={<AnimationDecorator preset="sparkle-burst" active={isGremlin} />}
        onChange={(gremlin) => setVibePreference(gremlin ? "gremlin" : "cozy")}
      />
      <Switch
        checked={isFrench}
        ariaLabel={siteCopy.switchLocaleAria}
        background={<AnimationDecorator preset="channel-map" active={isFrench} />}
        handleContent={<AnimationDecorator preset="locale-flag-orb" active={isFrench} speed="fast" />}
        transitionHandleContent={<AnimationDecorator preset="channel-plane" active={isFrench} speed="fast" />}
        onChange={(fr) => setLocalePreference(fr ? "fr" : "en")}
      />
    </div>
  );
}

export function SiteTaskbar({
  activeRoute = "home",
  initialLocale = "en",
}: {
  readonly activeRoute?: ActiveRouteId;
  readonly initialLocale?: Locale;
}) {
  const prefs = usePreferences(initialLocale);
  const siteCopy = getSiteCopy(prefs.locale);
  const hubCopy = getHubCopy(prefs.locale);
  const clockLabel = useParisClock(SITE_CONTENT.identity.timeZone, prefs.locale);

  const items: readonly TaskbarNavItem[] = [
    { id: "home", label: siteCopy.home, iconName: "home", href: "/" },
    { id: "ref", label: siteCopy.ref, iconName: "palette", href: "/ref/" },
    { id: "setup", label: siteCopy.setup, iconName: "desk", href: "/#setup", separator: true },
    { id: "about", label: siteCopy.about, iconName: "info", href: "/about/" },
  ];

  return (
    <CandyXpTaskbar
      ariaLabel={siteCopy.navLabel}
      startAriaLabel={siteCopy.startAria}
      startHref="/"
      mode="expanded"
      items={items}
      activeId={activeRoute}
      traySlot={
        <TaskbarTraySwitches
          locale={prefs.locale}
          isDark={prefs.theme === "dark"}
          isGremlin={prefs.vibe === "gremlin"}
        />
      }
      clockLabel={clockLabel}
      clockAriaLabel={hubCopy.clockAria}
    />
  );
}
