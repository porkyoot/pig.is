import { useMemo, useState } from "react";
import { css } from "../../../styled-system/css";
import { BILINGUAL_SETUP_CATALOG, SETUP_MAP_DAY_SRC, SETUP_MAP_NIGHT_SRC } from "../../config/siteCatalog";
import {
  type BilingualSetupItem,
  countItemsByCategory,
  DEFAULT_SETUP_FILTER,
  filterSetupItems,
  localizeSetupItems,
  type SetupFilterState,
  type SetupItem,
} from "../../domain/setup";
import { getSetupCopy, type SetupCopy } from "../../i18n/siteCopy";
import type { Locale } from "../../i18n/translator";
import { usePreferences } from "../../runtime/browserShell";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Button } from "../atoms/Button";
import { SetupFilterBar, type SetupViewMode } from "../molecules/SetupFilterBar";
import { SetupLegendItem } from "../molecules/SetupLegendItem";
import { SetupSummaryTabs } from "../molecules/SetupSummaryTabs";
import { SetupDetailDialog } from "./SetupDetailDialog";
import { SetupPhotoMap } from "./SetupPhotoMap";
import { WindowCard } from "./WindowCard";

type SetupShowcaseProps = {
  readonly catalog?: readonly BilingualSetupItem[];
  readonly locale?: Locale;
  readonly defaultViewMode?: SetupViewMode;
};

const rootStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "5",
  width: "full",
});

const emptyStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "3",
  padding: "8",
  textAlign: "center",
  borderRadius: "large",
  backgroundColor: "surfaceContainerLow",
});

const textResetStyle = css({
  textStyle: "body",
  color: "onSurfaceVariant",
  margin: "0",
});

function renderCatalogStage(args: {
  readonly viewMode: SetupViewMode;
  readonly visibleItems: readonly SetupItem[];
  readonly mapSrc: string;
  readonly fxEnabled: boolean;
  readonly copy: SetupCopy;
  readonly onReset: () => void;
  readonly onInspect: (id: string) => void;
}) {
  if (args.visibleItems.length === 0) {
    return (
      <div className={emptyStyle}>
        <h3 className={textResetStyle}>{args.copy.emptyTitle}</h3>
        <p className={textResetStyle}>{args.copy.emptyDescription}</p>
        <Button
          label={args.copy.resetFilters}
          ariaLabel={args.copy.resetFilters}
          variant="candy"
          onClick={args.onReset}
        />
      </div>
    );
  }
  if (args.viewMode === "map") {
    return (
      <SetupPhotoMap
        mapSrc={args.mapSrc}
        items={args.visibleItems}
        copy={args.copy}
        fxEnabled={args.fxEnabled}
        onInspect={(item) => args.onInspect(item.id)}
      />
    );
  }
  return (
    <BentoDecorator flow="auto" gap="md" ariaLabel={args.copy.heading}>
      {args.visibleItems.map((item) => (
        <SetupLegendItem
          key={item.id}
          item={item}
          copy={args.copy}
          mode="card"
          fxEnabled={args.fxEnabled}
          onSelect={(selected) => args.onInspect(selected.id)}
        />
      ))}
    </BentoDecorator>
  );
}

export function SetupShowcase({
  catalog = BILINGUAL_SETUP_CATALOG,
  locale = "en",
  defaultViewMode = "grid",
}: SetupShowcaseProps) {
  const prefs = usePreferences(locale);
  const copy = useMemo(() => getSetupCopy(prefs.locale), [prefs.locale]);
  const items = useMemo(() => localizeSetupItems(catalog, prefs.locale), [catalog, prefs.locale]);
  const [viewMode, setViewMode] = useState<SetupViewMode>(defaultViewMode);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [filter, setFilter] = useState<SetupFilterState>(DEFAULT_SETUP_FILTER);
  const [inspectedId, setInspectedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => countItemsByCategory(items), [items]);
  const visibleItems = useMemo(() => filterSetupItems(items, filter), [items, filter]);
  const inspectedItem = inspectedId !== null ? (items.find((item) => item.id === inspectedId) ?? null) : null;
  const mapSrc = prefs.theme === "dark" ? SETUP_MAP_NIGHT_SRC : SETUP_MAP_DAY_SRC;

  return (
    <section id="setup" aria-label={copy.heading}>
      <WindowCard title={copy.heading} subtitle={copy.subheading} iconName="desk" tone="tertiary">
        <div className={rootStyle}>
          <SetupSummaryTabs locale={prefs.locale} copy={copy} />
          <SetupFilterBar
            filter={filter}
            categoryCounts={categoryCounts}
            copy={copy}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            fxEnabled={fxEnabled}
            onFxChange={setFxEnabled}
            onChange={setFilter}
          />
          {renderCatalogStage({
            viewMode,
            visibleItems,
            mapSrc,
            fxEnabled,
            copy,
            onReset: () => setFilter(DEFAULT_SETUP_FILTER),
            onInspect: setInspectedId,
          })}
        </div>
      </WindowCard>
      <SetupDetailDialog item={inspectedItem} copy={copy} onClose={() => setInspectedId(null)} />
    </section>
  );
}
