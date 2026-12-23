import { type ReactNode, useState } from "react";
import { css } from "../../../styled-system/css";
import type { SetupItem } from "../../domain/setup";
import type { SetupCopy } from "../../i18n/siteCopy";
import { Badge } from "../atoms/Badge";
import { BrandIcon } from "../atoms/BrandIcon";
import { Card } from "../atoms/Card";
import { FancyBorder } from "../atoms/FancyBorder";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";

type SetupLegendMode = "legend" | "card" | "toast";

const itemLiftStyle = css({
  transitionProperty: "transform",
  transitionDuration: "short",
  transitionTimingFunction: "springSpatialFast",
  _hover: {
    transform: "translateY(-0.1875rem)",
  },
});

const triggerButtonStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  flex: "1",
  minWidth: "0",
  minHeight: "targetMin",
  padding: "4",
  backgroundColor: "transparent",
  color: "onSurface",
  border: "none",
  cursor: "pointer",
  textAlign: "left",
});

const headerRowStyle = css({
  display: "grid",
  gridTemplateColumns: "auto 1fr auto",
  alignItems: "center",
  gap: "3",
  width: "full",
});

const nameStyle = css({
  textStyle: "labelEmphasized",
  color: "onSurface",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

const previewRowStyle = css({
  display: "grid",
  gridTemplateColumns: "auto 1fr",
  gap: "3",
  alignItems: "center",
});

const thumbFrameStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "thumbSm",
  height: "thumbSm",
  padding: "1",
  borderRadius: "medium",
  backgroundColor: "surfaceContainerLowest",
  borderWidth: "hairline",
  borderStyle: "solid",
  borderColor: "outlineVariant",
  overflow: "hidden",
});

const thumbImgStyle = css({
  maxWidth: "full",
  maxHeight: "full",
  objectFit: "contain",
});

const metaStackStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
  minWidth: "0",
});

const featureStyle = css({
  textStyle: "label",
  color: "onSurfaceVariant",
  margin: "0",
});

const toastBarStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  width: "full",
});

const toastDismissWrapStyle = css({
  paddingInlineEnd: "3",
  flexShrink: "0",
});

function renderLeadingIndicator(index: number | undefined, active: boolean, iconName: string) {
  if (index === undefined) {
    return <Icon name={iconName} size="sm" filled />;
  }
  return <Badge label={index} tone={active ? "primary" : "secondary"} />;
}

function renderPreviewBody(item: SetupItem, copy: SetupCopy) {
  const cover = item.images[0] ?? "";
  return (
    <span className={previewRowStyle}>
      <span className={thumbFrameStyle}>
        <img src={cover} alt={item.name} width={64} height={64} className={thumbImgStyle} loading="lazy" />
      </span>
      <span className={metaStackStyle}>
        <span>
          <Badge
            label={item.brand}
            tone="tertiary"
            leading={<BrandIcon brandId={item.brandId} brand={item.brand} fallbackIcon={item.iconName} />}
          />
        </span>
        <span className={featureStyle}>{item.features[0] ?? ""}</span>
        <span className={featureStyle}>{copy.inspectItem}</span>
      </span>
    </span>
  );
}

function renderTriggerButton(args: {
  readonly item: SetupItem;
  readonly copy: SetupCopy;
  readonly mode: SetupLegendMode;
  readonly index: number | undefined;
  readonly active: boolean;
  readonly onHoverState: (hovered: boolean) => void;
  readonly onSelect: (item: SetupItem) => void;
}) {
  const showExpanded = args.mode !== "legend" || args.active;
  const trailingIcon = showExpanded ? "open_in_full" : args.item.iconName;
  return (
    <button
      type="button"
      className={triggerButtonStyle}
      aria-expanded={args.mode === "legend" ? args.active : undefined}
      onPointerEnter={() => args.onHoverState(true)}
      onPointerLeave={() => args.onHoverState(false)}
      onFocus={() => args.onHoverState(true)}
      onBlur={() => args.onHoverState(false)}
      onClick={() => args.onSelect(args.item)}
    >
      <span className={headerRowStyle}>
        {renderLeadingIndicator(args.index, args.active, args.item.iconName)}
        <span className={nameStyle}>{args.item.name}</span>
        <Icon name={trailingIcon} filled={args.active} size="sm" />
      </span>
      {showExpanded ? renderPreviewBody(args.item, args.copy) : null}
    </button>
  );
}

function renderToastDismiss(mode: SetupLegendMode, closeLabel: string, onDismiss: (() => void) | undefined) {
  if (mode !== "toast" || onDismiss === undefined) {
    return null;
  }
  return (
    <span className={toastDismissWrapStyle}>
      <IconButton iconName="close" ariaLabel={closeLabel} variant="text" onClick={onDismiss} />
    </span>
  );
}

function renderLegendSurface(
  borderMode: "active" | "inactive",
  mode: SetupLegendMode,
  trigger: ReactNode,
  dismiss: ReactNode,
) {
  return (
    <FancyBorder
      mode={borderMode}
      display="block"
      radius="extraLarge"
      colors={["tertiary", "primary", "secondary"]}
    >
      <Card variant={mode === "toast" ? "glass" : "elevated"} interactive={false}>
        <div className={toastBarStyle}>
          {trigger}
          {dismiss}
        </div>
      </Card>
    </FancyBorder>
  );
}

export function SetupLegendItem({
  item,
  copy,
  mode = "legend",
  index,
  active = false,
  fxEnabled = true,
  onHover,
  onSelect,
  onDismiss,
}: {
  readonly item: SetupItem;
  readonly copy: SetupCopy;
  readonly mode?: SetupLegendMode;
  readonly index?: number;
  readonly active?: boolean;
  readonly fxEnabled?: boolean;
  readonly onHover?: (hovered: boolean) => void;
  readonly onSelect: (item: SetupItem) => void;
  readonly onDismiss?: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const highlighted = active || hovered;
  const trigger = renderTriggerButton({
    item,
    copy,
    mode,
    index,
    active: highlighted,
    onHoverState: (next) => {
      setHovered(next);
      onHover?.(next);
    },
    onSelect,
  });

  return (
    <div className={mode !== "toast" ? itemLiftStyle : undefined}>
      {renderLegendSurface(
        highlighted && fxEnabled ? "active" : "inactive",
        mode,
        trigger,
        renderToastDismiss(mode, copy.closeToast, onDismiss),
      )}
    </div>
  );
}
