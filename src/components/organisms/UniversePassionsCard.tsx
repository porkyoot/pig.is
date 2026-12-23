import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { pickLocalized, pickLocalizedList, type UniverseTabId } from "../../domain/siteContent";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { usePreferences } from "../../runtime/browserShell";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Chip } from "../atoms/Chip";
import { SegmentedChoice } from "../atoms/SegmentedChoice";
import { WindowCard } from "./WindowCard";

const stackStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
});

const TAB_ICON: Record<UniverseTabId, string> = {
  whatIDo: "handyman",
  scienceOmnivore: "science",
  playlist: "music_note",
  likes: "favorite",
  dislikes: "block",
};

export function UniversePassionsCard({ locale = "en" }: { readonly locale?: Locale }) {
  const prefs = usePreferences(locale);
  const activeLocale = prefs.locale;
  const copy = getHubCopy(activeLocale);
  const tabs = SITE_CONTENT.universeTabs;
  const [activeTabId, setActiveTabId] = useState<UniverseTabId>(tabs[0]?.id ?? "whatIDo");
  const currentTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const options = tabs.map((tab) => ({
    value: tab.id,
    label: pickLocalized(tab.title, activeLocale),
  }));

  return (
    <WindowCard title={copy.loreTitle} subtitle={copy.loreSubtitle} iconName="auto_awesome" tone="secondary">
      <div className={stackStyle}>
        <SegmentedChoice
          ariaLabel={copy.loreTabsAria}
          value={activeTabId}
          options={options}
          onChange={setActiveTabId}
        />
        {currentTab !== undefined ? (
          <BentoDecorator flow="chips" gap="sm" ariaLabel={pickLocalized(currentTab.title, activeLocale)}>
            {pickLocalizedList(currentTab.items, activeLocale).map((entry) => (
              <Chip
                key={entry}
                label={entry}
                tone={currentTab.id === "dislikes" ? "default" : "secondary"}
                iconName={TAB_ICON[currentTab.id]}
              />
            ))}
          </BentoDecorator>
        ) : null}
      </div>
    </WindowCard>
  );
}
