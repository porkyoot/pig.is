import { css } from "../../../styled-system/css";
import {
  SETUP_CATEGORIES,
  SETUP_COLORS,
  type SetupCategoryFilter,
  type SetupColorFilter,
  type SetupFilterState,
} from "../../domain/setup";
import type { SetupCopy } from "../../i18n/siteCopy";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Chip } from "../atoms/Chip";
import { SearchInput } from "../atoms/SearchInput";
import { SegmentedChoice } from "../atoms/SegmentedChoice";
import { Switch } from "../atoms/Switch";

export type SetupViewMode = "grid" | "map";

const barStackStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
});

const topRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});

const fxControlStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "2",
  textStyle: "labelEmphasized",
});

const CATEGORY_ICON: Record<SetupCategoryFilter, string> = {
  all: "apps",
  vr: "vrpano",
  audio: "headphones",
  peripherals: "keyboard",
  compute: "laptop_windows",
  displays: "monitor",
  mounts_desk: "desk",
  decor: "auto_awesome",
};

function getCategoryLabel(category: SetupCategoryFilter, copy: SetupCopy): string {
  const labels: Record<SetupCategoryFilter, string> = {
    all: copy.categoryAll,
    vr: copy.categoryVr,
    audio: copy.categoryAudio,
    peripherals: copy.categoryPeripherals,
    compute: copy.categoryCompute,
    displays: copy.categoryDisplays,
    mounts_desk: copy.categoryMountsDesk,
    decor: copy.categoryDecor,
  };
  return labels[category];
}

function getColorLabel(color: SetupColorFilter, copy: SetupCopy): string {
  const labels: Record<SetupColorFilter, string> = {
    all: copy.colorAll,
    white: copy.colorWhite,
    pink: copy.colorPink,
    black: copy.colorBlack,
  };
  return labels[color];
}

function renderTopToolbar(args: {
  readonly copy: SetupCopy;
  readonly viewMode: SetupViewMode | undefined;
  readonly onViewModeChange: ((mode: SetupViewMode) => void) | undefined;
  readonly fxEnabled: boolean | undefined;
  readonly onFxChange: ((enabled: boolean) => void) | undefined;
}) {
  if (args.viewMode === undefined || args.onViewModeChange === undefined) {
    return null;
  }
  const showFx = args.fxEnabled !== undefined && args.onFxChange !== undefined;
  return (
    <div className={topRowStyle}>
      <SegmentedChoice<SetupViewMode>
        ariaLabel={args.copy.viewModeAria}
        value={args.viewMode}
        options={[
          { value: "grid", label: args.copy.viewGrid },
          { value: "map", label: args.copy.viewMap },
        ]}
        onChange={args.onViewModeChange}
      />
      {showFx ? (
        <span className={fxControlStyle}>
          <span>{args.copy.fxLabel}</span>
          <ActionTooltip text={args.copy.fxToggleAria} align="end">
            <Switch
              checked={args.fxEnabled ?? true}
              ariaLabel={args.copy.fxToggleAria}
              onChange={args.onFxChange}
            />
          </ActionTooltip>
        </span>
      ) : null}
    </div>
  );
}

function renderFilterChips(args: {
  readonly filter: SetupFilterState;
  readonly categoryCounts: Record<SetupCategoryFilter, number>;
  readonly copy: SetupCopy;
  readonly onChange: (next: SetupFilterState) => void;
}) {
  return (
    <>
      <BentoDecorator flow="chips" gap="sm" role="group" ariaLabel={args.copy.categoryFilterAria}>
        {SETUP_CATEGORIES.map((category) => (
          <Chip
            key={category}
            label={getCategoryLabel(category, args.copy)}
            iconName={CATEGORY_ICON[category]}
            count={args.categoryCounts[category]}
            selected={args.filter.category === category}
            onClick={() => args.onChange({ ...args.filter, category })}
          />
        ))}
      </BentoDecorator>
      <BentoDecorator flow="chips" gap="sm" role="group" ariaLabel={args.copy.colorFilterAria}>
        {SETUP_COLORS.map((color) => (
          <Chip
            key={color}
            label={getColorLabel(color, args.copy)}
            iconName="palette"
            tone={color === "pink" ? "tertiary" : "default"}
            selected={args.filter.color === color}
            onClick={() => args.onChange({ ...args.filter, color })}
          />
        ))}
      </BentoDecorator>
    </>
  );
}

export function SetupFilterBar({
  filter,
  categoryCounts,
  copy,
  viewMode,
  onViewModeChange,
  fxEnabled,
  onFxChange,
  onChange,
}: {
  readonly filter: SetupFilterState;
  readonly categoryCounts: Record<SetupCategoryFilter, number>;
  readonly copy: SetupCopy;
  readonly viewMode?: SetupViewMode;
  readonly onViewModeChange?: (mode: SetupViewMode) => void;
  readonly fxEnabled?: boolean;
  readonly onFxChange?: (enabled: boolean) => void;
  readonly onChange: (next: SetupFilterState) => void;
}) {
  return (
    <div className={barStackStyle}>
      {renderTopToolbar({ copy, viewMode, onViewModeChange, fxEnabled, onFxChange })}
      <SearchInput
        value={filter.query}
        ariaLabel={copy.searchLabel}
        placeholder={copy.searchPlaceholder}
        clearLabel={copy.clearSearch}
        onChange={(query) => onChange({ ...filter, query })}
      />
      {renderFilterChips({ filter, categoryCounts, copy, onChange })}
    </div>
  );
}
