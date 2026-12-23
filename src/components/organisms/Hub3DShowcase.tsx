import { useStore } from "@nanostores/react";
import { useEffect, useState } from "react";
import type { ModelId } from "../../config/models";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { $locale, initUiStore, type LocalizedString, t } from "../../stores/uiStore";
import { Showcase3DStage } from "../molecules/Showcase3DStage";
import { WindowCard } from "./WindowCard";

const TPOSE_SUBTITLE: LocalizedString = {
  fr: "Modèle 3D T-Pose interactif sur socle étoile néon",
  en: "Interactive T-Pose 3D model on neon star pedestal",
};

export function Hub3DShowcase({
  initialLocale = "en",
  defaultModelId = "etoile5-tpose",
  showSwitcher = false,
  windowTitle,
}: {
  readonly initialLocale?: Locale;
  readonly defaultModelId?: ModelId;
  readonly showSwitcher?: boolean;
  readonly windowTitle?: string;
}) {
  const storeLocale = useStore($locale);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    initUiStore();
    setHydrated(true);
  }, []);

  const locale: Locale = hydrated ? storeLocale : initialLocale;
  const copy = getHubCopy(locale);

  const stage = (
    <Showcase3DStage
      modelId={defaultModelId}
      ariaLabel={copy.showcaseTitle}
      orbitHintLabel={copy.showcaseOrbitHint}
      {...(showSwitcher
        ? {
            switcherCopy: {
              tabsAria: copy.showcaseTabsAria,
              vrchatLabel: copy.showcaseVrchat,
              minecraftLabel: copy.showcaseMinecraft,
            },
          }
        : {})}
    />
  );

  if (windowTitle === undefined) {
    return stage;
  }

  return (
    <WindowCard
      title={windowTitle}
      subtitle={t(TPOSE_SUBTITLE, locale)}
      iconName="view_in_ar"
      tone="secondary"
    >
      {stage}
    </WindowCard>
  );
}
