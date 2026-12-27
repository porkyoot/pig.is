import { M3eCarousel, M3eCarouselItem } from "@m3e/react/carousel";
import { useEffect, useId, useRef, useState } from "react";
import { setupDetailDialog } from "../../../styled-system/recipes";
import { type SetupItem, wrapGalleryIndex } from "../../domain/setup";
import type { SetupCopy } from "../../i18n/siteCopy";
import { syncModalOpenState } from "../../runtime/dialogModal";
import { Badge } from "../atoms/Badge";
import { BrandIcon } from "../atoms/BrandIcon";
import { Card } from "../atoms/Card";
import { CloseButton } from "../atoms/CloseButton";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";

type DialogStyles = ReturnType<typeof setupDetailDialog>;

function renderDialogHeader(args: {
  readonly item: SetupItem;
  readonly titleId: string;
  readonly closeLabel: string;
  readonly styles: DialogStyles;
  readonly onClose: () => void;
}) {
  return (
    <header className={args.styles.header}>
      <div className={args.styles.titleBlock}>
        <Badge
          label={args.item.brand}
          tone="primary"
          variant="glass"
          size="medium"
          leading={
            <BrandIcon
              brandId={args.item.brandId}
              brand={args.item.brand}
              fallbackIcon={args.item.iconName}
              decorative
            />
          }
        />
        <h2 id={args.titleId} className={args.styles.title}>
          {args.item.name}
        </h2>
      </div>
      <span className="pig-dialog-header__close">
        <CloseButton ariaLabel={args.closeLabel} onClick={args.onClose} />
      </span>
    </header>
  );
}

function renderGalleryStage(args: {
  readonly item: SetupItem;
  readonly angleIndex: number;
  readonly copy: SetupCopy;
  readonly styles: DialogStyles;
  readonly onSelectAngle: (next: number) => void;
  readonly onStep: (delta: number) => void;
}) {
  const total = args.item.images.length;
  return (
    <div className={args.styles.galleryBox}>
      <M3eCarousel
        variant="hero"
        selectedIndex={args.angleIndex}
        aria-label={args.item.name}
        className="pig-detail-carousel"
        onChange={(event) => args.onSelectAngle(event.detail.index)}
      >
        {args.item.images.map((src, idx) => {
          const slideAlt = `${args.item.name} (${String(idx + 1)}/${String(total)})`;
          return (
            <M3eCarouselItem key={src} aria-label={slideAlt}>
              <div className={args.styles.slideFrame}>
                <img src={src} alt={slideAlt} width={480} height={352} className={args.styles.image} />
              </div>
            </M3eCarouselItem>
          );
        })}
      </M3eCarousel>
      {total > 1 ? (
        <div className={args.styles.navRow}>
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

function renderSpecsColumn(item: SetupItem, copy: SetupCopy, styles: DialogStyles) {
  return (
    <div className={styles.specsStack}>
      <ul aria-label={copy.specsHeading} className={styles.specList}>
        {item.features.map((feature) => (
          <li key={feature} className={styles.specItem}>
            <Icon name="check_circle" size="sm" filled />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <div className="pig-card-footer-actions">
        <IconButton
          actionKind="open"
          ariaLabel={`${copy.openProduct} — ${item.name}`}
          tooltip={copy.openProduct}
          tooltipAlign="end"
          href={item.productUrl}
          target="_blank"
        />
      </div>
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
  const titleId = useId();
  const [angleIndex, setAngleIndex] = useState(0);
  const styles = setupDetailDialog();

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
      aria-modal="true"
      aria-labelledby={titleId}
      className={styles.dialog}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <Card variant="glass">
        {renderDialogHeader({ item, titleId, closeLabel: copy.closeDialog, styles, onClose })}
        <div className={styles.bodyGrid}>
          {renderGalleryStage({
            item,
            angleIndex,
            copy,
            styles,
            onSelectAngle: setAngleIndex,
            onStep: (delta) => setAngleIndex((prev) => wrapGalleryIndex(prev, delta, item.images.length)),
          })}
          {renderSpecsColumn(item, copy, styles)}
        </div>
      </Card>
    </dialog>
  );
}
