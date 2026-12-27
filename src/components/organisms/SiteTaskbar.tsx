import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { formatParisTime } from "../../domain/hub";
import { getHubCopy } from "../../i18n/hubCopy";
import { getSiteCopy } from "../../i18n/siteCopy";
import type { Locale } from "../../i18n/translator";
import { setLocalePreference, setThemePreference, usePreferences } from "../../runtime/browserShell";
import {
  $auroraFx,
  initUiStore,
  type LocalizedString,
  setAuroraFx,
  setLocale,
  setTheme,
  t,
} from "../../stores/uiStore";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { AnimationDecorator } from "../atoms/AnimationDecorator";
import { Switch } from "../atoms/Switch";
import { TwitchLiveIndicator } from "../atoms/TwitchLiveIndicator";
import { CandyXpTaskbar, type TaskbarNavItem } from "./CandyXpTaskbar";

export type ActiveRouteId = "home" | "ref" | "gaming" | "creative" | "tech" | "setup" | "about";

const trayControlsStyle = css({
  display: "inline-flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "2",
});

const START_HOME_ARIA: LocalizedString = {
  fr: "Étoile — Retour à l'accueil",
  en: "Étoile — Back to Home",
};

const AURORA_FX_ARIA: LocalizedString = {
  fr: "Activer ou désactiver le fond WebGL et les animations lourdes",
  en: "Toggle WebGL aurora background and heavy animations",
};

const NAV_COPY = {
  ref: { fr: "Ref Sheet", en: "Ref Sheet" },
  gaming: { fr: "Gaming", en: "Gaming" },
  creative: { fr: "Créatif", en: "Creative" },
  tech: { fr: "Tech & Labo", en: "Tech & Lab" },
  setup: { fr: "Setup & VR", en: "Setup & VR" },
} as const satisfies Record<string, LocalizedString>;

function useParisClock(timeZone: string, locale: Locale): string {
  const [clock, setClock] = useState<string>("--:--");
  useEffect(() => {
    const update = () => setClock(formatParisTime(new Date(), timeZone, locale).slice(0, 5));
    update();
    const handle = window.setInterval(update, 15_000);
    return () => window.clearInterval(handle);
  }, [timeZone, locale]);
  return clock;
}

function renderLocaleSwitch(isFrench: boolean, ariaLabel: string, onChange: (fr: boolean) => void) {
  return (
    <ActionTooltip text={ariaLabel} placement="bottom" align="end">
      <Switch
        checked={isFrench}
        ariaLabel={ariaLabel}
        background={<AnimationDecorator preset="channel-map" active={isFrench} />}
        handleContent={<AnimationDecorator preset="locale-flag-orb" active={isFrench} speed="fast" />}
        transitionHandleContent={<AnimationDecorator preset="channel-plane" active={isFrench} speed="fast" />}
        onChange={onChange}
      />
    </ActionTooltip>
  );
}

function TaskbarTraySwitches({
  locale,
  isDark,
  auroraFx,
}: {
  readonly locale: Locale;
  readonly isDark: boolean;
  readonly auroraFx: boolean;
}) {
  const siteCopy = getSiteCopy(locale);
  const isFrench = locale === "fr";
  const themeLabel = isDark ? siteCopy.toggleToLight : siteCopy.toggleToDark;
  const auroraLabel = t(AURORA_FX_ARIA, locale);

  const handleThemeChange = (dark: boolean) => {
    const next = dark ? "dark" : "light";
    setThemePreference(next);
    setTheme(next);
  };

  const handleLocaleChange = (fr: boolean) => {
    const next: Locale = fr ? "fr" : "en";
    setLocalePreference(next);
    setLocale(next);
  };

  return (
    <div className={trayControlsStyle}>
      <TwitchLiveIndicator />
      <ActionTooltip text={themeLabel} placement="bottom">
        <Switch
          checked={isDark}
          ariaLabel={themeLabel}
          background={<AnimationDecorator preset="celestial-sky" active={isDark} />}
          handleContent={<AnimationDecorator preset="celestial-orb" active={isDark} />}
          onChange={handleThemeChange}
        />
      </ActionTooltip>
      <ActionTooltip text={auroraLabel} placement="bottom">
        <Switch
          checked={auroraFx}
          ariaLabel={auroraLabel}
          background={<AnimationDecorator preset="aurora-waves" active={auroraFx} />}
          handleContent={<AnimationDecorator preset="sparkle-burst" active={auroraFx} />}
          onChange={(enabled) => setAuroraFx(enabled)}
        />
      </ActionTooltip>
      {renderLocaleSwitch(isFrench, siteCopy.switchLocaleAria, handleLocaleChange)}
    </div>
  );
}

function buildTaskbarNavItems(locale: Locale): readonly TaskbarNavItem[] {
  return [
    { id: "ref", label: t(NAV_COPY.ref, locale), iconName: "palette", href: "/ref/" },
    { id: "gaming", label: t(NAV_COPY.gaming, locale), iconName: "sports_esports", href: "/gaming/" },
    { id: "creative", label: t(NAV_COPY.creative, locale), iconName: "brush", href: "/creative/" },
    { id: "tech", label: t(NAV_COPY.tech, locale), iconName: "terminal", href: "/tech/", separator: true },
    { id: "setup", label: t(NAV_COPY.setup, locale), iconName: "desk", href: "/setup/" },
  ];
}

const STAR_PIG_ORB = (
  <img
    src="/icons/star-pig-orb.svg"
    alt=""
    aria-hidden="true"
    className="candy-xp-taskbar__starPig"
    width={64}
    height={64}
  />
);

export function SiteTaskbar({
  activeRoute = "home",
  initialLocale = "en",
}: {
  readonly activeRoute?: ActiveRouteId;
  readonly initialLocale?: Locale;
}) {
  const prefs = usePreferences(initialLocale);
  const auroraFx = useStore($auroraFx);
  const siteCopy = getSiteCopy(prefs.locale);
  const hubCopy = getHubCopy(prefs.locale);
  const clockLabel = useParisClock(SITE_CONTENT.identity.timeZone, prefs.locale);

  useEffect(() => {
    initUiStore();
  }, []);

  return (
    <CandyXpTaskbar
      ariaLabel={siteCopy.navLabel}
      startAriaLabel={t(START_HOME_ARIA, prefs.locale)}
      startHref="/"
      startContent={STAR_PIG_ORB}
      startFrameless
      startActive={activeRoute === "home"}
      mode="expanded"
      items={buildTaskbarNavItems(prefs.locale)}
      activeId={activeRoute}
      traySlot={
        <TaskbarTraySwitches locale={prefs.locale} isDark={prefs.theme === "dark"} auroraFx={auroraFx} />
      }
      clockLabel={clockLabel}
      clockAriaLabel={hubCopy.clockAria}
    />
  );
}
