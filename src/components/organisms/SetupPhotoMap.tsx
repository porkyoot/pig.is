import { useState } from "react";
import { css } from "../../../styled-system/css";
import { setupHotspotSlot, setupMapLayout } from "../../../styled-system/recipes";
import { findSetupItemById, type SetupItem } from "../../domain/setup";
import type { SetupCopy } from "../../i18n/siteCopy";
import { Badge } from "../atoms/Badge";
import { Card } from "../atoms/Card";
import { SetupLegendItem } from "../molecules/SetupLegendItem";

const mapColStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
});

const canvasStyle = css({
  position: "relative",
  width: "full",
  borderRadius: "extraExtraLarge",
  overflow: "hidden",
  backgroundColor: "surfaceContainer",
  boxShadow: "elevation.level2",
});

const mapImgStyle = css({
  display: "block",
  width: "full",
  height: "auto",
});

const legendBodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  padding: "4",
});

const legendTitleStyle = css({
  textStyle: "titleEmphasized",
  color: "onSurface",
  margin: "0",
});

const legendHintStyle = css({
  textStyle: "label",
  color: "onSurfaceVariant",
  margin: "0",
});

const legendListStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "2",
});

function renderMapHotspots(args: {
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly copy: SetupCopy;
  readonly onHoverId: (id: string | null) => void;
  readonly onSelect: (item: SetupItem) => void;
}) {
  return args.items.map((item, idx) => {
    const isActive = args.activeId === item.id;
    return (
      <span key={item.id} className={setupHotspotSlot({ slot: item.hotspotSlot, active: isActive })}>
        <Badge
          label={idx + 1}
          tone={isActive ? "primary" : "accent"}
          variant="glass"
          pulsing={isActive}
          ariaLabel={`${String(idx + 1)}. ${args.copy.hotspotPrefix}: ${item.name}`}
          onHover={(hovered) => args.onHoverId(hovered ? item.id : null)}
          onClick={() => args.onSelect(item)}
        />
      </span>
    );
  });
}

function renderLegendPanel(args: {
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly fxEnabled: boolean;
  readonly copy: SetupCopy;
  readonly onHoverId: (id: string | null) => void;
  readonly onInspect: (item: SetupItem) => void;
}) {
  return (
    <Card variant="glass" ariaLabel={args.copy.legendHeading}>
      <div className={legendBodyStyle}>
        <h3 className={legendTitleStyle}>{args.copy.legendHeading}</h3>
        <p className={legendHintStyle}>{args.copy.legendHint}</p>
        <div className={legendListStyle}>
          {args.items.map((item, idx) => (
            <SetupLegendItem
              key={item.id}
              index={idx + 1}
              item={item}
              active={args.activeId === item.id}
              fxEnabled={args.fxEnabled}
              copy={args.copy}
              onHover={(hovered) => args.onHoverId(hovered ? item.id : null)}
              onSelect={args.onInspect}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

function renderMapColumn(args: {
  readonly mapSrc: string;
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly activeItem: SetupItem | undefined;
  readonly fxEnabled: boolean;
  readonly copy: SetupCopy;
  readonly onHoverId: (id: string | null) => void;
  readonly onSelectHotspot: (item: SetupItem) => void;
  readonly onInspect: (item: SetupItem) => void;
  readonly onDismissToast: () => void;
}) {
  return (
    <div className={mapColStyle}>
      <div className={canvasStyle}>
        <img
          src={args.mapSrc}
          alt={args.copy.mapAlt}
          width={1280}
          height={720}
          className={mapImgStyle}
          loading="lazy"
        />
        {renderMapHotspots({
          items: args.items,
          activeId: args.activeId,
          copy: args.copy,
          onHoverId: args.onHoverId,
          onSelect: args.onSelectHotspot,
        })}
      </div>
      {args.activeItem !== undefined ? (
        <SetupLegendItem
          item={args.activeItem}
          copy={args.copy}
          mode="toast"
          active
          fxEnabled={args.fxEnabled}
          onSelect={args.onInspect}
          onDismiss={args.onDismissToast}
        />
      ) : null}
    </div>
  );
}

export function SetupPhotoMap({
  mapSrc,
  items,
  copy,
  fxEnabled = true,
  onInspect,
}: {
  readonly mapSrc: string;
  readonly items: readonly SetupItem[];
  readonly copy: SetupCopy;
  readonly fxEnabled?: boolean;
  readonly onInspect: (item: SetupItem) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeId = hoveredId ?? selectedId;
  const activeItem = findSetupItemById(items, activeId);

  return (
    <div className={setupMapLayout()}>
      {renderMapColumn({
        mapSrc,
        items,
        activeId,
        activeItem,
        fxEnabled,
        copy,
        onHoverId: setHoveredId,
        onSelectHotspot: (item) => {
          setSelectedId(item.id);
          onInspect(item);
        },
        onInspect,
        onDismissToast: () => setSelectedId(null),
      })}
      {renderLegendPanel({ items, activeId, fxEnabled, copy, onHoverId: setHoveredId, onInspect })}
    </div>
  );
}
