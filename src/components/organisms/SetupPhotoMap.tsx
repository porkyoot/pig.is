import { useState } from "react";
import { css } from "../../../styled-system/css";
import { setupHotspotSlot, setupMapLayout } from "../../../styled-system/recipes";
import { findSetupItemById, type SetupItem } from "../../domain/setup";
import type { SetupCopy } from "../../i18n/translator";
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

function renderMapHotspots({
  items,
  activeId,
  copy,
  onHoverId,
  onSelect,
}: {
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly copy: SetupCopy;
  readonly onHoverId: (id: string | null) => void;
  readonly onSelect: (item: SetupItem) => void;
}) {
  return items.map((item, idx) => {
    const isActive = activeId === item.id;
    return (
      <span key={item.id} className={setupHotspotSlot({ slot: item.hotspotSlot, active: isActive })}>
        <Badge
          label={idx + 1}
          tone={isActive ? "primary" : "accent"}
          variant="glass"
          pulsing={isActive}
          ariaLabel={`${idx + 1}. ${copy.hotspotPrefix}: ${item.name}`}
          onHover={(hovered) => onHoverId(hovered ? item.id : null)}
          onClick={() => onSelect(item)}
        />
      </span>
    );
  });
}

function renderLegendPanel({
  items,
  activeId,
  fxEnabled,
  copy,
  onHoverId,
  onInspect,
}: {
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly fxEnabled: boolean;
  readonly copy: SetupCopy;
  readonly onHoverId: (id: string | null) => void;
  readonly onInspect: (item: SetupItem) => void;
}) {
  return (
    <Card variant="glass" ariaLabel={copy.legendHeading}>
      <div className={legendBodyStyle}>
        <h3 className={legendTitleStyle}>{copy.legendHeading}</h3>
        <p className={legendHintStyle}>{copy.legendHint}</p>
        <div className={legendListStyle}>
          {items.map((item, idx) => (
            <SetupLegendItem
              key={item.id}
              index={idx + 1}
              item={item}
              active={activeId === item.id}
              fxEnabled={fxEnabled}
              copy={copy}
              onHover={(hovered) => onHoverId(hovered ? item.id : null)}
              onSelect={onInspect}
            />
          ))}
        </div>
      </div>
    </Card>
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

  const handleSelect = (item: SetupItem) => {
    setSelectedId(item.id);
    onInspect(item);
  };

  return (
    <div className={setupMapLayout()}>
      <div className={mapColStyle}>
        <div className={canvasStyle}>
          <img src={mapSrc} alt={copy.mapAlt} className={mapImgStyle} />
          {renderMapHotspots({ items, activeId, copy, onHoverId: setHoveredId, onSelect: handleSelect })}
        </div>
        {activeItem !== undefined && (
          <SetupLegendItem
            item={activeItem}
            copy={copy}
            mode="toast"
            active
            fxEnabled={fxEnabled}
            onSelect={onInspect}
            onDismiss={() => setSelectedId(null)}
          />
        )}
      </div>
      {renderLegendPanel({ items, activeId, fxEnabled, copy, onHoverId: setHoveredId, onInspect })}
    </div>
  );
}
