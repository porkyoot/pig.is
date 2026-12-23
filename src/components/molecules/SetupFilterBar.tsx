import { css } from "../../../styled-system/css";
import {
  SETUP_CATEGORIES,
  SETUP_COLORS,
  type SetupCategoryFilter,
  type SetupColorFilter,
  type SetupFilterState,
} from "../../domain/setup";
import type { SetupCopy } from "../../i18n/translator";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Chip } from "../atoms/Chip";
import { SearchInput } from "../atoms/SearchInput";

const barStackStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
});

const CATEGORY_ICON: Record<SetupCategoryFilter, string> = {
  all: "apps",
  audio: "headphones",
  peripherals: "keyboard",
  compute: "laptop_windows",
  mounts_desk: "desk",
  decor: "auto_awesome",
};

function getCategoryLabel(category: SetupCategoryFilter, copy: SetupCopy): string {
  const labels: Record<SetupCategoryFilter, string> = {
    all: copy.categoryAll,
    audio: copy.categoryAudio,
    peripherals: copy.categoryPeripherals,
    compute: copy.categoryCompute,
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

export function SetupFilterBar({
  filter,
  categoryCounts,
  copy,
  onChange,
}: {
  readonly filter: SetupFilterState;
  readonly categoryCounts: Record<SetupCategoryFilter, number>;
  readonly copy: SetupCopy;
  readonly onChange: (next: SetupFilterState) => void;
}) {
  return (
    <div className={barStackStyle}>
      <SearchInput
        value={filter.query}
        ariaLabel={copy.searchLabel}
        placeholder={copy.searchPlaceholder}
        clearLabel={copy.clearSearch}
        onChange={(query) => onChange({ ...filter, query })}
      />
      <BentoDecorator flow="chips" gap="sm" role="group" ariaLabel={copy.categoryFilterAria}>
        {SETUP_CATEGORIES.map((category) => (
          <Chip
            key={category}
            label={getCategoryLabel(category, copy)}
            iconName={CATEGORY_ICON[category]}
            count={categoryCounts[category]}
            selected={filter.category === category}
            onClick={() => onChange({ ...filter, category })}
          />
        ))}
      </BentoDecorator>
      <BentoDecorator flow="chips" gap="sm" role="group" ariaLabel={copy.colorFilterAria}>
        {SETUP_COLORS.map((color) => (
          <Chip
            key={color}
            label={getColorLabel(color, copy)}
            iconName="palette"
            tone={color === "pink" ? "tertiary" : "default"}
            selected={filter.color === color}
            onClick={() => onChange({ ...filter, color })}
          />
        ))}
      </BentoDecorator>
    </div>
  );
}
