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
import { useHydratedLocale, useHydratedTheme } from "../../hooks/useHydratedLocale";
import { getSetupCopy, type SetupCopy } from "../../i18n/siteCopy";
import type { Locale } from "../../i18n/translator";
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
  readonly windowTitle?: string;
  readonly windowSubtitle?: string;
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

const SUMMARY_WINDOW_COPY = {
  title: "hardware_specs.cfg",
  subtitle: {
    fr: "Synthèse matérielle PC & Stack VR Linux",
    en: "PC hardware & Linux VR Stack summary",
  },
} as const;

function SetupWindowBody({
  copy,
  filter,
  categoryCounts,
  viewMode,
  fxEnabled,
  stage,
  onViewModeChange,
  onFxChange,
  onFilterChange,
}: {
  readonly copy: SetupCopy;
  readonly filter: SetupFilterState;
  readonly categoryCounts: ReturnType<typeof countItemsByCategory>;
  readonly viewMode: SetupViewMode;
  readonly fxEnabled: boolean;
  readonly stage: ReturnType<typeof renderCatalogStage>;
  readonly onViewModeChange: (mode: SetupViewMode) => void;
  readonly onFxChange: (enabled: boolean) => void;
  readonly onFilterChange: (next: SetupFilterState) => void;
}) {
  return (
    <div className={rootStyle}>
      <SetupFilterBar
        filter={filter}
        categoryCounts={categoryCounts}
        copy={copy}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        fxEnabled={fxEnabled}
        onFxChange={onFxChange}
        onChange={onFilterChange}
      />
      {stage}
    </div>
  );
}

function useSetupShowcaseState(
  catalog: readonly BilingualSetupItem[],
  locale: Locale,
  defaultViewMode: SetupViewMode,
) {
  const activeLocale = useHydratedLocale(locale);
  const activeTheme = useHydratedTheme("dark");
  const copy = useMemo(() => getSetupCopy(activeLocale), [activeLocale]);
  const items = useMemo(() => localizeSetupItems(catalog, activeLocale), [catalog, activeLocale]);
  const [viewMode, setViewMode] = useState<SetupViewMode>(defaultViewMode);
  const [fxEnabled, setFxEnabled] = useState(true);
  const [filter, setFilter] = useState<SetupFilterState>(DEFAULT_SETUP_FILTER);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const categoryCounts = useMemo(() => countItemsByCategory(items), [items]);
  const visibleItems = useMemo(() => filterSetupItems(items, filter), [items, filter]);
  const inspectedItem = inspectedId !== null ? (items.find((item) => item.id === inspectedId) ?? null) : null;
  const mapSrc = activeTheme === "dark" ? SETUP_MAP_NIGHT_SRC : SETUP_MAP_DAY_SRC;
  return {
    activeLocale,
    copy,
    viewMode,
    setViewMode,
    fxEnabled,
    setFxEnabled,
    filter,
    setFilter,
    categoryCounts,
    visibleItems,
    inspectedItem,
    setInspectedId,
    mapSrc,
  };
}

function renderSummaryWindow(locale: Locale, copy: SetupCopy) {
  return (
    <WindowCard
      title={SUMMARY_WINDOW_COPY.title}
      subtitle={SUMMARY_WINDOW_COPY.subtitle[locale]}
      iconName="memory"
      tone="accent"
    >
      <SetupSummaryTabs locale={locale} copy={copy} />
    </WindowCard>
  );
}

export function SetupShowcase({
  catalog = BILINGUAL_SETUP_CATALOG,
  locale = "en",
  defaultViewMode = "grid",
  windowTitle,
  windowSubtitle,
}: SetupShowcaseProps) {
  const state = useSetupShowcaseState(catalog, locale, defaultViewMode);
  const stage = renderCatalogStage({
    viewMode: state.viewMode,
    visibleItems: state.visibleItems,
    mapSrc: state.mapSrc,
    fxEnabled: state.fxEnabled,
    copy: state.copy,
    onReset: () => state.setFilter(DEFAULT_SETUP_FILTER),
    onInspect: state.setInspectedId,
  });

  return (
    <section id="setup" className="pig-setup-showcaseStack" aria-label={state.copy.heading}>
      {renderSummaryWindow(state.activeLocale, state.copy)}
      <WindowCard
        title={windowTitle ?? "desk_view.map"}
        subtitle={windowSubtitle ?? state.copy.subheading}
        iconName="desk"
        tone="tertiary"
      >
        <SetupWindowBody
          copy={state.copy}
          filter={state.filter}
          categoryCounts={state.categoryCounts}
          viewMode={state.viewMode}
          fxEnabled={state.fxEnabled}
          stage={stage}
          onViewModeChange={state.setViewMode}
          onFxChange={state.setFxEnabled}
          onFilterChange={state.setFilter}
        />
      </WindowCard>
      <SetupDetailDialog
        item={state.inspectedItem}
        copy={state.copy}
        onClose={() => state.setInspectedId(null)}
      />
    </section>
  );
}
