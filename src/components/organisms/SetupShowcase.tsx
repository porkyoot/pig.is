import { useMemo, useState } from "react";
import { css } from "../../../styled-system/css";
import {
  DEFAULT_SETUP_FILTER,
  countItemsByCategory,
  filterSetupItems,
  type SetupFilterState,
  type SetupItem,
} from "../../domain/setup";
import { getSetupCopy, type Locale } from "../../i18n/translator";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { SetupFilterBar } from "../molecules/SetupFilterBar";
import { SetupLegendItem } from "../molecules/SetupLegendItem";
import { SetupDetailDialog } from "./SetupDetailDialog";

const rootStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "6",
  maxWidth: "contentMax",
  marginInline: "auto",
  padding: "4",
});

const emptyStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "3",
  padding: "8",
  textAlign: "center",
});

const emptyTextStyle = css({
  textStyle: "body",
  color: "onSurfaceVariant",
  margin: "0",
});

function renderEmptyCard(title: string, description: string, resetLabel: string, onReset: () => void) {
  return (
    <Card variant="glass">
      <div className={emptyStyle}>
        <h3 className={emptyTextStyle}>{title}</h3>
        <p className={emptyTextStyle}>{description}</p>
        <Button label={resetLabel} ariaLabel={resetLabel} variant="candy" onClick={onReset} />
      </div>
    </Card>
  );
}

export function SetupShowcase({
  items,
  locale = "en",
  fxEnabled = true,
}: {
  readonly items: readonly SetupItem[];
  readonly locale?: Locale;
  readonly fxEnabled?: boolean;
}) {
  const copy = useMemo(() => getSetupCopy(locale), [locale]);
  const [filter, setFilter] = useState<SetupFilterState>(DEFAULT_SETUP_FILTER);
  const [inspected, setInspected] = useState<SetupItem | null>(null);
  const categoryCounts = useMemo(() => countItemsByCategory(items), [items]);
  const visibleItems = useMemo(() => filterSetupItems(items, filter), [items, filter]);

  return (
    <section className={rootStyle} aria-label={copy.heading}>
      <SetupFilterBar filter={filter} categoryCounts={categoryCounts} copy={copy} onChange={setFilter} />
      {visibleItems.length === 0 ? (
        renderEmptyCard(copy.emptyTitle, copy.emptyDescription, copy.resetFilters, () => setFilter(DEFAULT_SETUP_FILTER))
      ) : (
        <BentoDecorator flow="auto" gap="md" ariaLabel={copy.heading}>
          {visibleItems.map((item) => (
            <SetupLegendItem key={item.id} item={item} copy={copy} mode="card" fxEnabled={fxEnabled} onSelect={setInspected} />
          ))}
        </BentoDecorator>
      )}
      <SetupDetailDialog item={inspected} copy={copy} onClose={() => setInspected(null)} />
    </section>
  );
}
