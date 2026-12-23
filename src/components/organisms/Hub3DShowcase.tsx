import type { ModelId } from "../../config/models";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { usePreferences } from "../../runtime/browserShell";
import { Showcase3DStage } from "../molecules/Showcase3DStage";

export function Hub3DShowcase({
  initialLocale = "en",
  defaultModelId = "etoile5-cutepose",
}: {
  readonly initialLocale?: Locale;
  readonly defaultModelId?: ModelId;
}) {
  const prefs = usePreferences(initialLocale);
  const copy = getHubCopy(prefs.locale);

  return (
    <Showcase3DStage
      modelId={defaultModelId}
      ariaLabel={copy.showcaseTitle}
      orbitHintLabel={copy.showcaseOrbitHint}
      switcherCopy={{
        tabsAria: copy.showcaseTabsAria,
        vrchatLabel: copy.showcaseVrchat,
        minecraftLabel: copy.showcaseMinecraft,
      }}
    />
  );
}
