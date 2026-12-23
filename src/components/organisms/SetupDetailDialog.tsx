import { useEffect, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { type SetupItem, wrapGalleryIndex } from "../../domain/setup";
import type { SetupCopy } from "../../i18n/siteCopy";
import { Badge } from "../atoms/Badge";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { BrandIcon } from "../atoms/BrandIcon";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { Chip } from "../atoms/Chip";
import { IconButton } from "../atoms/IconButton";

const dialogResetStyle = css({
  width: "full",
  maxWidth: "dialogMax",
  margin: "auto",
  padding: "4",
  border: "none",
  borderRadius: "extraExtraLarge",
  backgroundColor: "transparent",
  color: "onSurface",
  overscrollBehavior: "contain",
});

const headerStyle = css({
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "4",
  padding: "6",
});

const titleBlockStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "2",
});

const titleStyle = css({
  textStyle: "headlineEmphasized",
  color: "onSurface",
  margin: "0",
});

const bodyGridStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(18rem, 1fr))",
  gap: "6",
  alignItems: "start",
  paddingInline: "6",
  paddingBlockEnd: "6",
});

const galleryBoxStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "3",
});

const imgStyle = css({
  width: "full",
  maxHeight: "galleryStage",
  objectFit: "contain",
  borderRadius: "large",
});

const navRowStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "3",
});

const specsStackStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "4",
});

function syncModalOpenState(dialog: HTMLDialogElement | null, isOpen: boolean): void {
  if (dialog === null) {
    return;
  }
  if (isOpen) {
    if (typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    return;
  }
  if (dialog.open) {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }
}

function renderDialogHeader(item: SetupItem, closeLabel: string, onClose: () => void) {
  return (
    <header className={headerStyle}>
      <div className={titleBlockStyle}>
        <Badge
          label={item.brand}
          tone="primary"
          variant="glass"
          size="medium"
          leading={<BrandIcon brandId={item.brandId} brand={item.brand} fallbackIcon={item.iconName} />}
        />
        <h2 className={titleStyle}>{item.name}</h2>
      </div>
      <IconButton iconName="close" ariaLabel={closeLabel} filled onClick={onClose} />
    </header>
  );
}

function renderGalleryStage(args: {
  readonly item: SetupItem;
  readonly angleIndex: number;
  readonly copy: SetupCopy;
  readonly onStep: (delta: number) => void;
}) {
  const total = args.item.images.length;
  const currentSrc = args.item.images[args.angleIndex] ?? args.item.images[0] ?? "";
  return (
    <div className={galleryBoxStyle}>
      <img
        src={currentSrc}
        alt={`${args.item.name} (${String(args.angleIndex + 1)}/${String(total)})`}
        width={480}
        height={352}
        className={imgStyle}
      />
      {total > 1 ? (
        <div className={navRowStyle}>
          <IconButton
            iconName="chevron_left"
            ariaLabel={args.copy.prevAngle}
            variant="tonal"
            onClick={() => args.onStep(-1)}
          />
          <Badge label={`${String(args.angleIndex + 1)} / ${String(total)}`} tone="secondary" />
          <IconButton
            iconName="chevron_right"
            ariaLabel={args.copy.nextAngle}
            variant="tonal"
            onClick={() => args.onStep(1)}
          />
        </div>
      ) : null}
    </div>
  );
}

function renderSpecsColumn(item: SetupItem, copy: SetupCopy) {
  return (
    <div className={specsStackStyle}>
      <BentoDecorator flow="chips" gap="sm" ariaLabel={copy.specsHeading}>
        {item.features.map((feature) => (
          <Chip key={feature} label={feature} tone="secondary" iconName="check_circle" />
        ))}
      </BentoDecorator>
      <Button
        label={copy.openProduct}
        ariaLabel={copy.openProduct}
        variant="candy"
        iconName="open_in_new"
        href={item.productUrl}
        target="_blank"
      />
    </div>
  );
}

export function SetupDetailDialog({
  item,
  copy,
  onClose,
}: {
  readonly item: SetupItem | null;
  readonly copy: SetupCopy;
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [angleIndex, setAngleIndex] = useState(0);

  useEffect(() => {
    setAngleIndex(0);
    syncModalOpenState(dialogRef.current, item !== null);
  }, [item]);

  if (item === null) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={item.name}
      className={dialogResetStyle}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <Card variant="glass">
        {renderDialogHeader(item, copy.closeDialog, onClose)}
        <div className={bodyGridStyle}>
          {renderGalleryStage({
            item,
            angleIndex,
            copy,
            onStep: (delta) => setAngleIndex((prev) => wrapGalleryIndex(prev, delta, item.images.length)),
          })}
          {renderSpecsColumn(item, copy)}
        </div>
      </Card>
    </dialog>
  );
}
