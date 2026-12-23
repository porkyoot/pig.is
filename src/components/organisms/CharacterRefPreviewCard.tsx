import { M3eCarousel, M3eCarouselItem } from "@m3e/react/carousel";
import { M3eButtonSegment, M3eSegmentedButton } from "@m3e/react/segmented-button";
import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../data/siteContent";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { Badge } from "../atoms/Badge";
import { Card } from "../atoms/Card";
import { ColorPaletteStars } from "../atoms/ColorPaletteStars";
import { Icon } from "../atoms/Icon";

type RefSlide = {
  readonly id: string;
  readonly label: string;
  readonly src?: string;
};

const bodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
  padding: "6",
});

const headerStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});

const titleStyle = css({
  margin: "0",
  textStyle: "titleEmphasized",
  color: "onSurface",
});

const subtitleStyle = css({
  margin: "0",
  textStyle: "body",
  color: "onSurfaceVariant",
});

const slideFrameStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "2",
  padding: "4",
  minHeight: "cardMedia",
  borderRadius: "large",
  backgroundColor: "surfaceContainerLow",
});

const slideImgStyle = css({
  width: "full",
  maxHeight: "galleryStage",
  objectFit: "contain",
  borderRadius: "medium",
});

function renderSlide(slide: RefSlide) {
  return (
    <M3eCarouselItem key={slide.id} aria-label={slide.label}>
      <div className={slideFrameStyle}>
        {slide.src !== undefined ? (
          <img src={slide.src} alt={slide.label} className={slideImgStyle} loading="lazy" />
        ) : (
          <Icon name="palette" size="xl" filled />
        )}
        <span className={subtitleStyle}>{slide.label}</span>
      </div>
    </M3eCarouselItem>
  );
}

export function CharacterRefPreviewCard({
  locale = "fr",
  slides,
}: {
  readonly locale?: Locale;
  readonly slides?: readonly RefSlide[];
}) {
  const refData = SITE_CONTENT.characterRef;
  const copy = getHubCopy(locale);
  const resolvedSlides: readonly RefSlide[] =
    slides ?? refData.poses.map((pose) => ({ id: pose.id, label: pose.name }));
  const [selectedPoseId, setSelectedPoseId] = useState(resolvedSlides[0]?.id ?? "");

  return (
    <Card variant="glass" ariaLabelledBy="character-ref-title">
      <div className={bodyStyle}>
        <div className={headerStyle}>
          <div>
            <h2 id="character-ref-title" className={titleStyle}>{refData.title[locale]}</h2>
            <p className={subtitleStyle}>{refData.species[locale]}</p>
          </div>
          <Badge tone="accent" variant="glass" label={refData.fanartTag} />
        </div>

        <M3eCarousel variant="hero" aria-label={copy.refPreviewLabel}>
          {resolvedSlides.map(renderSlide)}
        </M3eCarousel>

        <M3eSegmentedButton aria-label={copy.refPreviewLabel}>
          {resolvedSlides.map((slide) => (
            <M3eButtonSegment
              key={slide.id}
              value={slide.id}
              checked={selectedPoseId === slide.id}
              onClick={() => setSelectedPoseId(slide.id)}
            >
              {slide.label}
            </M3eButtonSegment>
          ))}
        </M3eSegmentedButton>

        <ColorPaletteStars ariaLabel={copy.refPaletteAria} variant="compact" />
      </div>
    </Card>
  );
}
