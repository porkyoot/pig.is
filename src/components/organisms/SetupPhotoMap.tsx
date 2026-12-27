import { type RefObject, useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { setupHotspotSlot, setupMapLayout } from "../../../styled-system/recipes";
import type { SetupItem } from "../../domain/setup";
import { useSmoothedHover } from "../../hooks/useSmoothedHover";
import type { SetupCopy } from "../../i18n/siteCopy";
import { Badge } from "../atoms/Badge";
import { Card } from "../atoms/Card";
import { SetupLegendItem } from "../molecules/SetupLegendItem";

const canvasStyle = css({
  position: "relative",
  width: "full",
  borderRadius: "extraExtraLarge",
  overflow: "hidden",
  backgroundColor: "surfaceContainer",
  boxShadow: "elevation.level2",
});

const mapImgStyle = css({ display: "block", width: "full", height: "auto" });
const legendTitleStyle = css({ textStyle: "titleEmphasized", color: "onSurface", margin: "0" });
const legendHintStyle = css({ textStyle: "label", color: "onSurfaceVariant", margin: "0" });

function renderMapHotspots(args: {
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly copy: SetupCopy;
  readonly onHoverEnter: (id: string) => void;
  readonly onHoverLeave: (id: string) => void;
  readonly onSelect: (item: SetupItem) => void;
}) {
  return args.items.map((item, idx) => {
    const isActive = args.activeId === item.id;
    return (
      <span
        key={item.id}
        className={`${setupHotspotSlot({ slot: item.hotspotSlot, active: isActive })} pig-setup-hotspotPin`}
        data-active={String(isActive)}
      >
        <Badge
          label={idx + 1}
          tone={isActive ? "primary" : "accent"}
          variant="glass"
          pulsing={isActive}
          ariaLabel={`${String(idx + 1)}. ${args.copy.hotspotPrefix}: ${item.name}`}
          onHover={(isHover) => (isHover ? args.onHoverEnter(item.id) : args.onHoverLeave(item.id))}
          onClick={() => args.onSelect(item)}
        />
      </span>
    );
  });
}

function scrollLegendItemIntoContainer(
  container: HTMLDivElement | null,
  target: HTMLDivElement | null,
): void {
  if (
    container === null ||
    target === null ||
    typeof container.scrollTo !== "function" ||
    container.scrollHeight <= container.clientHeight + 2
  ) {
    return;
  }
  const topOffset = target.offsetTop - container.offsetTop;
  const targetBottom = topOffset + target.offsetHeight;
  const viewTop = container.scrollTop;
  const viewBottom = viewTop + container.clientHeight;
  if (topOffset < viewTop) {
    container.scrollTo({ top: Math.max(0, topOffset - 8), behavior: "smooth" });
  } else if (targetBottom > viewBottom) {
    container.scrollTo({ top: Math.max(0, targetBottom - container.clientHeight + 8), behavior: "smooth" });
  }
}

function renderLegendColumn(args: {
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly fxEnabled: boolean;
  readonly copy: SetupCopy;
  readonly scrollRef: RefObject<HTMLDivElement | null>;
  readonly itemRefs: RefObject<Record<string, HTMLDivElement | null>>;
  readonly onHoverEnter: (id: string) => void;
  readonly onHoverLeave: (id: string) => void;
  readonly onSelect: (item: SetupItem) => void;
}) {
  return (
    <div className="pig-setup-legendCol">
      <div className="pig-setup-legendStickyCard">
        <Card variant="glass" ariaLabel={args.copy.legendHeading} className="pig-setup-legendCard">
          <div className="pig-setup-legendBody">
            <h3 className={legendTitleStyle}>{args.copy.legendHeading}</h3>
            <p className={legendHintStyle}>{args.copy.legendHint}</p>
            <div ref={args.scrollRef} className="pig-setup-legendScroll">
              {args.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="pig-setup-legendSlot"
                  ref={(el) => {
                    args.itemRefs.current[item.id] = el;
                  }}
                >
                  <SetupLegendItem
                    index={idx + 1}
                    item={item}
                    active={args.activeId === item.id}
                    fxEnabled={args.fxEnabled}
                    copy={args.copy}
                    onHover={(isHover) => (isHover ? args.onHoverEnter(item.id) : args.onHoverLeave(item.id))}
                    onSelect={args.onSelect}
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

function renderMapStage(args: {
  readonly mapSrc: string;
  readonly items: readonly SetupItem[];
  readonly activeId: string | null;
  readonly copy: SetupCopy;
  readonly onHoverEnter: (id: string) => void;
  readonly onHoverLeave: (id: string) => void;
  readonly onSelect: (item: SetupItem) => void;
}) {
  return (
    <div className="pig-setup-mapCol">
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
          onHoverEnter: args.onHoverEnter,
          onHoverLeave: args.onHoverLeave,
          onSelect: args.onSelect,
        })}
      </div>
    </div>
  );
}

export function SetupPhotoMap(props: {
  readonly mapSrc: string;
  readonly items: readonly SetupItem[];
  readonly copy: SetupCopy;
  readonly fxEnabled?: boolean;
  readonly onInspect: (item: SetupItem) => void;
}) {
  const { mapSrc, items, copy, fxEnabled = true, onInspect } = props;
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const { hovered, enter, leave } = useSmoothedHover();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeId = hovered?.id ?? selectedId;

  useEffect(() => {
    if (hovered?.source === "map") {
      scrollLegendItemIntoContainer(scrollRef.current, itemRefs.current[hovered.id] ?? null);
    }
  }, [hovered]);

  const handleSelect = (item: SetupItem) => {
    setSelectedId(item.id);
    onInspect(item);
  };

  return (
    <div className={setupMapLayout()}>
      {renderMapStage({
        mapSrc,
        items,
        activeId,
        copy,
        onHoverEnter: (id) => enter(id, "map"),
        onHoverLeave: leave,
        onSelect: handleSelect,
      })}
      {renderLegendColumn({
        items,
        activeId,
        fxEnabled,
        copy,
        scrollRef,
        itemRefs,
        onHoverEnter: (id) => enter(id, "legend"),
        onHoverLeave: leave,
        onSelect: handleSelect,
      })}
    </div>
  );
}
