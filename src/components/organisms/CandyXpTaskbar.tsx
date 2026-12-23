import { M3eIcon } from "@m3e/react/icon";
import { M3eNavBar, M3eNavItem } from "@m3e/react/nav-bar";
import { M3eNavRail } from "@m3e/react/nav-rail";
import { Fragment, type ReactNode } from "react";
import { candyXpTaskbar } from "../../../styled-system/recipes";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";

type TaskbarNavItem = {
  readonly id: string;
  readonly label: string;
  readonly iconName: string;
  readonly selectedIconName?: string;
  readonly badge?: string | number;
  readonly href?: string;
  readonly separator?: boolean;
  readonly section?: "top" | "bottom";
  readonly disabled?: boolean;
};

type TaskbarOrientation = "horizontal" | "vertical";
type TaskbarMode = "compact" | "expanded";
type TaskbarStyles = ReturnType<typeof candyXpTaskbar>;

type RailDisplayState = {
  readonly orientation: TaskbarOrientation;
  readonly mode: TaskbarMode;
  readonly styles: TaskbarStyles;
  readonly activeId: string | undefined;
  readonly isCompact: boolean;
};

function renderItemLabel(item: TaskbarNavItem, state: RailDisplayState) {
  if (state.orientation === "horizontal") {
    return (
      <span className={state.styles.inlineLabel} data-expanded={String(!state.isCompact)}>
        {item.label}
      </span>
    );
  }
  return state.isCompact ? null : item.label;
}

function renderRailEntry(
  item: TaskbarNavItem,
  state: RailDisplayState,
  onSelect: ((item: TaskbarNavItem) => void) | undefined,
) {
  const isSelected = item.id === state.activeId;
  const iconName = isSelected ? (item.selectedIconName ?? item.iconName) : item.iconName;
  const optionalHref = item.href !== undefined ? { href: item.href } : {};
  const showVerticalPill = state.orientation === "vertical" && state.isCompact && item.disabled !== true;

  return (
    <Fragment key={item.id}>
      {item.separator === true && <span className={state.styles.divider} aria-hidden="true" />}
      <span className={state.styles.entry} data-selected={String(isSelected)}>
        <M3eNavItem
          selected={isSelected}
          disabled={item.disabled === true}
          orientation="horizontal"
          aria-label={item.label}
          {...optionalHref}
          onClick={() => {
            if (item.disabled !== true) {
              onSelect?.(item);
            }
          }}
        >
          <M3eIcon slot="icon" name={iconName} filled={isSelected} />
          {renderItemLabel(item, state)}
        </M3eNavItem>
        {showVerticalPill && (
          <span className={state.styles.pill} role="tooltip" aria-hidden="true" data-pill="true">
            <span>{item.label}</span>
            {item.badge !== undefined && <Badge label={item.badge} tone="primary" size="medium" />}
          </span>
        )}
      </span>
    </Fragment>
  );
}

function renderNavRail(
  items: readonly TaskbarNavItem[],
  state: RailDisplayState,
  onSelect: ((item: TaskbarNavItem) => void) | undefined,
) {
  const topItems = items.filter((item) => item.section !== "bottom");
  const bottomItems = items.filter((item) => item.section === "bottom");
  const entries = (
    <>
      {topItems.map((item) => renderRailEntry(item, state, onSelect))}
      {bottomItems.length > 0 && <span className={state.styles.spacer} aria-hidden="true" />}
      {bottomItems.map((item) => renderRailEntry(item, state, onSelect))}
    </>
  );
  if (state.orientation === "vertical") {
    return <M3eNavRail mode={state.mode} className={state.styles.rail}>{entries}</M3eNavRail>;
  }
  return <M3eNavBar mode="expanded" className={state.styles.rail}>{entries}</M3eNavBar>;
}

export function CandyXpTaskbar({
  ariaLabel,
  placement = "floating",
  orientation = "horizontal",
  mode = "compact",
  startAriaLabel = "Start",
  startIconName = "widgets",
  startOpen = false,
  onStartClick,
  items,
  activeId,
  onSelect,
  traySlot,
  clockLabel,
}: {
  readonly ariaLabel: string;
  readonly placement?: "floating" | "docked";
  readonly orientation?: TaskbarOrientation;
  readonly mode?: TaskbarMode;
  readonly startAriaLabel?: string;
  readonly startIconName?: string;
  readonly startOpen?: boolean;
  readonly onStartClick?: () => void;
  readonly items: readonly TaskbarNavItem[];
  readonly activeId?: string;
  readonly onSelect?: (item: TaskbarNavItem) => void;
  readonly traySlot?: ReactNode;
  readonly clockLabel?: string;
}) {
  const styles = candyXpTaskbar({ placement, orientation });
  const optionalStartClick = onStartClick !== undefined ? { onClick: onStartClick } : {};
  const state: RailDisplayState = { orientation, mode, styles, activeId, isCompact: mode === "compact" };

  return (
    <nav aria-label={ariaLabel} className={styles.root} data-orientation={orientation} data-mode={mode}>
      <Button ariaLabel={startAriaLabel} variant="text" className={styles.vistaOrb} {...optionalStartClick}>
        <Icon name={startIconName} size="lg" filled={startOpen} />
      </Button>
      {renderNavRail(items, state, onSelect)}
      {(traySlot !== undefined || clockLabel !== undefined) && (
        <div className={styles.tray}>
          {traySlot}
          {clockLabel !== undefined && <time className={styles.clock}>{clockLabel}</time>}
        </div>
      )}
    </nav>
  );
}
