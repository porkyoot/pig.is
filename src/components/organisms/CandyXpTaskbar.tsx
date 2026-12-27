import { M3eIcon } from "@m3e/react/icon";
import { M3eNavBar, M3eNavItem } from "@m3e/react/nav-bar";
import { M3eNavRail } from "@m3e/react/nav-rail";
import { Fragment, type ReactNode } from "react";
import { candyXpTaskbar } from "../../../styled-system/recipes";
import { ActionTooltip } from "../atoms/ActionTooltip";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";

export type TaskbarNavItem = {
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

function renderVerticalPill(item: TaskbarNavItem, pillClass: string) {
  return (
    <span className={pillClass} role="tooltip" aria-hidden="true" data-pill="true">
      <span>{item.label}</span>
      {item.badge !== undefined ? <Badge label={item.badge} tone="primary" size="medium" /> : null}
    </span>
  );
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
      {item.separator === true ? <span className={state.styles.divider} aria-hidden="true" /> : null}
      <span className={state.styles.entry} data-selected={String(isSelected)} data-nav-id={item.id}>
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
          <M3eIcon slot="icon" name={iconName} filled={isSelected} aria-hidden="true" />
          {renderItemLabel(item, state)}
        </M3eNavItem>
        {showVerticalPill ? renderVerticalPill(item, state.styles.pill) : null}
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
      {bottomItems.length > 0 ? <span className={state.styles.spacer} aria-hidden="true" /> : null}
      {bottomItems.map((item) => renderRailEntry(item, state, onSelect))}
    </>
  );
  if (state.orientation === "vertical") {
    return (
      <M3eNavRail mode={state.mode} className={state.styles.rail}>
        {entries}
      </M3eNavRail>
    );
  }
  return (
    <M3eNavBar mode="expanded" className={state.styles.rail}>
      {entries}
    </M3eNavBar>
  );
}

function renderTaskbarTray(args: {
  readonly traySlot: ReactNode;
  readonly clockLabel: string | undefined;
  readonly clockAriaLabel: string | undefined;
  readonly styles: TaskbarStyles;
}) {
  if (args.traySlot === undefined && args.clockLabel === undefined) {
    return null;
  }
  return (
    <div className={args.styles.tray}>
      {args.traySlot}
      {args.clockLabel !== undefined ? (
        <time dateTime={args.clockLabel} title={args.clockAriaLabel} className={args.styles.clock}>
          {args.clockLabel}
        </time>
      ) : null}
    </div>
  );
}

type CandyXpTaskbarProps = {
  readonly ariaLabel: string;
  readonly placement?: "floating" | "docked";
  readonly orientation?: TaskbarOrientation;
  readonly mode?: TaskbarMode;
  readonly startAriaLabel: string;
  readonly startHref?: string;
  readonly startIconName?: string;
  readonly startContent?: ReactNode;
  readonly startFrameless?: boolean;
  readonly startActive?: boolean;
  readonly startOpen?: boolean;
  readonly onStartClick?: () => void;
  readonly items: readonly TaskbarNavItem[];
  readonly activeId?: string;
  readonly onSelect?: (item: TaskbarNavItem) => void;
  readonly traySlot?: ReactNode;
  readonly clockLabel?: string;
  readonly clockAriaLabel?: string;
};

function renderStartInnerControl(props: CandyXpTaskbarProps, orbClass: string, startInner: ReactNode) {
  if (props.startFrameless && props.startHref !== undefined) {
    return (
      <a
        href={props.startHref}
        aria-label={props.startAriaLabel}
        className={orbClass}
        onClick={props.onStartClick}
      >
        {startInner}
      </a>
    );
  }
  if (props.startFrameless) {
    return (
      <button
        type="button"
        aria-label={props.startAriaLabel}
        className={orbClass}
        onClick={props.onStartClick}
      >
        {startInner}
      </button>
    );
  }
  return (
    <Button
      ariaLabel={props.startAriaLabel}
      variant="text"
      className={orbClass}
      href={props.startHref}
      onClick={props.onStartClick}
    >
      {startInner}
    </Button>
  );
}

function renderStartControl(props: CandyXpTaskbarProps, styles: TaskbarStyles) {
  const orbClass = props.startFrameless ? `${styles.vistaOrb} candy-xp-taskbar__starOrb` : styles.vistaOrb;
  const startInner = props.startContent ?? (
    <Icon name={props.startIconName ?? "widgets"} size="lg" filled={props.startOpen ?? false} />
  );
  return (
    <ActionTooltip text={props.startAriaLabel} placement="bottom">
      {renderStartInnerControl(props, orbClass, startInner)}
    </ActionTooltip>
  );
}

export function CandyXpTaskbar(props: CandyXpTaskbarProps) {
  const placement = props.placement ?? "floating";
  const orientation = props.orientation ?? "horizontal";
  const mode = props.mode ?? "compact";
  const styles = candyXpTaskbar({ placement, orientation });
  const state: RailDisplayState = {
    orientation,
    mode,
    styles,
    activeId: props.activeId,
    isCompact: mode === "compact",
  };

  return (
    <nav aria-label={props.ariaLabel} className={styles.root} data-orientation={orientation} data-mode={mode}>
      {renderStartControl(props, styles)}
      {renderNavRail(props.items, state, props.onSelect)}
      {renderTaskbarTray({
        traySlot: props.traySlot,
        clockLabel: props.clockLabel,
        clockAriaLabel: props.clockAriaLabel,
        styles,
      })}
    </nav>
  );
}
