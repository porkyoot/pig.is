import { M3eCarousel, M3eCarouselItem } from "@m3e/react/carousel";
import { useEffect } from "react";
import { css } from "../../../styled-system/css";
import type { SetupItem } from "../../domain/setup";
import type { SetupCopy } from "../../i18n/translator";
import { Badge } from "../atoms/Badge";
import { BentoDecorator } from "../atoms/BentoDecorator";
import { BrandIcon } from "../atoms/BrandIcon";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { Chip } from "../atoms/Chip";
import { IconButton } from "../atoms/IconButton";

const backdropStyle = css({
  position: "fixed",
  inset: "0",
  zIndex: "modal",
  display: "flex",
  flexDirection: "column",
  backgroundColor: "surface",
  color: "onSurface",
  overflowY: "auto",
  padding: "6",
});

const surfaceStyle = css({
  width: "full",
  maxWidth: "contentMax",
  marginInline: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "6",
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
  textStyle: "displayEmphasized",
  color: "onSurface",
  margin: "0",
});

const bodyGridStyle = css({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(22rem, 1fr))",
  gap: "6",
  alignItems: "start",
  paddingInline: "6",
  paddingBlockEnd: "6",
});

const imgStyle = css({
  width: "full",
  maxHeight: "galleryStage",
  objectFit: "contain",
  borderRadius: "large",
});

const specsStackStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: "4",
});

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

function splitSpecTags(features: readonly string[]): readonly string[] {
  return features
    .flatMap((line) => line.split(","))
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

function renderDialogBody(item: SetupItem, copy: SetupCopy) {
  const specTags = splitSpecTags(item.features);
  return (
    <div className={bodyGridStyle}>
      <M3eCarousel variant="hero" aria-label={item.name}>
        {item.images.map((src, idx) => (
          <M3eCarouselItem key={src} aria-label={`${item.name} ${idx + 1}`}>
            <img src={src} alt={`${item.name} ${idx + 1}`} className={imgStyle} loading="lazy" />
          </M3eCarouselItem>
        ))}
      </M3eCarousel>
      <div className={specsStackStyle}>
        <BentoDecorator flow="chips" gap="sm" ariaLabel={copy.specsHeading}>
          {specTags.map((tag) => (
            <Chip key={tag} label={tag} tone="secondary" iconName="check_circle" />
          ))}
        </BentoDecorator>
        {item.productUrl !== undefined && (
          <Button
            label={copy.openProduct}
            ariaLabel={copy.openProduct}
            variant="candy"
            iconName="open_in_new"
            href={item.productUrl}
            target="_blank"
          />
        )}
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
  useEffect(() => {
    if (item === null) {
      return undefined;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (item === null) {
    return null;
  }

  return (
    <div className={backdropStyle} role="dialog" aria-modal="true" aria-label={item.name}>
      <div className={surfaceStyle}>
        <Card variant="glass">
          {renderDialogHeader(item, copy.closeDialog, onClose)}
          {renderDialogBody(item, copy)}
        </Card>
      </div>
    </div>
  );
}
