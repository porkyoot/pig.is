import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import {
  type LocalizedText,
  pickLocalized,
  type SetupSpecField,
  type SetupSpecLayer,
  type SetupSubTabId,
} from "../../domain/siteContent";
import type { SetupCopy } from "../../i18n/siteCopy";
import type { Locale } from "../../i18n/translator";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Icon } from "../atoms/Icon";
import { SegmentedChoice } from "../atoms/SegmentedChoice";
import { SegmentedChip } from "./SegmentedChip";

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

const VR_LAYER_ORDER: readonly {
  readonly id: SetupSpecLayer;
  readonly step: string;
  readonly iconName: string;
  readonly label: LocalizedText;
}[] = [
  {
    id: "hardware",
    step: "01",
    iconName: "hardware",
    label: { fr: "Matériel & Capteurs", en: "Hardware & Sensors" },
  },
  {
    id: "software",
    step: "02",
    iconName: "hub",
    label: { fr: "Suivi & Passerelles", en: "Tracking & Bridges" },
  },
  {
    id: "runtime",
    step: "03",
    iconName: "layers",
    label: { fr: "Runtime OpenXR & Compositeur", en: "OpenXR Runtime & Compositor" },
  },
];

function renderSpecChip(spec: SetupSpecField, locale: Locale) {
  const leftLabel = pickLocalized(spec.left, locale);
  const rightLabel = pickLocalized(spec.right, locale);
  return (
    <SegmentedChip
      key={spec.id}
      tone={spec.color}
      iconName={spec.icon}
      leftLabel={leftLabel}
      rightLabel={rightLabel}
      ariaLabel={`${leftLabel} — ${rightLabel}`}
    />
  );
}

function renderVrOrderedStack(specs: readonly SetupSpecField[], title: string, locale: Locale) {
  return (
    <ol className="pig-setup-vrStack" aria-label={title}>
      {VR_LAYER_ORDER.map((layer) => {
        const layerSpecs = specs.filter((spec) => (spec.layer ?? "hardware") === layer.id);
        if (layerSpecs.length === 0) {
          return null;
        }
        return (
          <li key={layer.id} className="pig-setup-vrStackLayer" data-layer={layer.id}>
            <div className="pig-setup-vrStackHeader">
              <span className="pig-setup-vrStackStep">{layer.step}</span>
              <Icon name={layer.iconName} size="xs" filled />
              <span>{pickLocalized(layer.label, locale)}</span>
            </div>
            <ul className="pig-setup-vrStackList">
              {layerSpecs.map((spec) => (
                <li key={spec.id} className="pig-setup-vrStackItem">
                  {renderSpecChip(spec, locale)}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}

function renderActiveTabContent(
  current: (typeof SITE_CONTENT.setupTabs)[number] | undefined,
  locale: Locale,
) {
  if (current === undefined) {
    return null;
  }
  const title = pickLocalized(current.title, locale);
  return (
    <>
      <p className={summaryTextStyle}>{pickLocalized(current.summary, locale)}</p>
      {current.id === "vrStack" ? (
        renderVrOrderedStack(current.specs, title, locale)
      ) : (
        <BentoDecorator flow="chips" gap="sm" ariaLabel={title}>
          {current.specs.map((spec) => renderSpecChip(spec, locale))}
        </BentoDecorator>
      )}
    </>
  );
}

export function SetupSummaryTabs({ locale, copy }: { readonly locale: Locale; readonly copy: SetupCopy }) {
  const tabs = SITE_CONTENT.setupTabs;
  const [activeTabId, setActiveTabId] = useState<SetupSubTabId>(tabs[0]?.id ?? "pc");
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
      {renderActiveTabContent(current, locale)}
    </div>
  );
}
