import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { pickLocalized, type SetupSubTabId } from "../../domain/siteContent";
import type { SetupCopy } from "../../i18n/siteCopy";
import type { Locale } from "../../i18n/translator";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Chip } from "../atoms/Chip";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

const summaryBoxStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  padding: "4",
  borderRadius: "large",
  backgroundColor: "surfaceContainerLow",
});

const summaryTextStyle = css({
  textStyle: "body",
  color: "onSurfaceVariant",
  margin: "0",
});

export function SetupSummaryTabs({ locale, copy }: { readonly locale: Locale; readonly copy: SetupCopy }) {
  const tabs = SITE_CONTENT.setupTabs;
  const [activeTabId, setActiveTabId] = useState<SetupSubTabId>(tabs[0]?.id ?? "pcAndDisplays");
  const current = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const options = tabs.map((tab) => ({
    value: tab.id,
    label: pickLocalized(tab.title, locale),
  }));

  return (
    <div className={summaryBoxStyle}>
      <SegmentedChoice
        ariaLabel={copy.summaryTabsAria}
        value={activeTabId}
        options={options}
        onChange={setActiveTabId}
      />
      {current !== undefined ? (
        <>
          <p className={summaryTextStyle}>{pickLocalized(current.summary, locale)}</p>
          <BentoDecorator flow="chips" gap="sm" ariaLabel={pickLocalized(current.title, locale)}>
            {current.specs.map((spec) => (
              <Chip
                key={spec.id}
                label={`${pickLocalized(spec.label, locale)}: ${pickLocalized(spec.value, locale)}`}
                tone="primary"
                iconName="memory"
              />
            ))}
          </BentoDecorator>
        </>
      ) : null}
    </div>
  );
}
