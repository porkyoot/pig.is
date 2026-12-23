import { M3eCarousel, M3eCarouselItem } from "@m3e/react/carousel";
import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { pickLocalized } from "../../domain/siteContent";
import { getHubCopy } from "../../i18n/hubCopy";
import type { Locale } from "../../i18n/translator";
import { copyTextToClipboard, usePreferences } from "../../runtime/browserShell";
import type { CandyStarSwatch } from "../../tokens/candyShapes";
import { Badge } from "../atoms/Badge";
import { Button } from "../atoms/Button";
import { Card } from "../atoms/Card";
import { ColorPaletteStars } from "../atoms/ColorPaletteStars";
import { Icon } from "../atoms/Icon";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

type RefSlide = {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly iconName: string;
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
  textAlign: "center",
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

const footerRowStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});

function renderSlide(slide: RefSlide) {
  return (
    <M3eCarouselItem key={slide.id} aria-label={slide.label}>
      <div className={slideFrameStyle}>
        {slide.src !== undefined ? (
          <img
            src={slide.src}
            alt={slide.label}
            width={320}
            height={208}
            className={slideImgStyle}
            loading="lazy"
          />
        ) : (
          <Icon name={slide.iconName} size="xl" filled />
        )}
        <strong className={titleStyle}>{slide.label}</strong>
        <span className={subtitleStyle}>{slide.description}</span>
      </div>
    </M3eCarouselItem>
  );
}

function buildDefaultSlides(locale: Locale): readonly RefSlide[] {
  return SITE_CONTENT.characterRef.poses.map((pose) => ({
    id: pose.id,
    label: pickLocalized(pose.name, locale),
    description: pickLocalized(pose.description, locale),
    iconName: pose.iconName,
  }));
}

function renderPreviewHeader(title: string, species: string, fanartTag: string) {
  return (
    <div className={headerStyle}>
      <div>
        <h2 id="character-ref-title" className={titleStyle}>
          {title}
        </h2>
        <p className={subtitleStyle}>{species}</p>
      </div>
      <Badge tone="accent" variant="glass" label={fanartTag} />
    </div>
  );
}

function renderPreviewFooter(args: {
  readonly paletteAria: string;
  readonly copyPrefix: string;
  readonly copiedHex: string | null;
  readonly openAction: string;
  readonly openAria: string;
  readonly onCopySwatch: (swatch: CandyStarSwatch) => void;
}) {
  return (
    <div className={footerRowStyle}>
      <ColorPaletteStars
        ariaLabel={args.paletteAria}
        variant="compact"
        copyPrefix={args.copyPrefix}
        copiedHex={args.copiedHex}
        onSelectSwatch={args.onCopySwatch}
      />
      <Button
        label={args.openAction}
        ariaLabel={args.openAria}
        variant="candy"
        iconName="palette"
        href="/ref/"
      />
    </div>
  );
}

function renderPoseControls(args: {
  readonly title: string;
  readonly previewLabel: string;
  readonly slides: readonly RefSlide[];
  readonly selectedIdx: number;
  readonly onSelect: (idx: number) => void;
}) {
  const activeId = args.slides[args.selectedIdx]?.id ?? args.slides[0]?.id ?? "";
  const options = args.slides.map((slide) => ({ value: slide.id, label: slide.label }));

  return (
    <>
      <M3eCarousel
        variant="hero"
        selectedIndex={args.selectedIdx}
        aria-label={args.title}
        onChange={(event) => args.onSelect(event.detail.index)}
      >
        {args.slides.map(renderSlide)}
      </M3eCarousel>

      <SegmentedChoice
        ariaLabel={args.previewLabel}
        value={activeId}
        options={options}
        onChange={(nextId) => {
          const foundIdx = args.slides.findIndex((slide) => slide.id === nextId);
          if (foundIdx >= 0) {
            args.onSelect(foundIdx);
          }
        }}
      />
    </>
  );
}

export function CharacterRefPreviewCard({
  locale = "en",
  slides,
}: {
  readonly locale?: Locale;
  readonly slides?: readonly RefSlide[];
}) {
  const prefs = usePreferences(locale);
  const refData = SITE_CONTENT.characterRef;
  const copy = getHubCopy(prefs.locale);
  const resolvedSlides = slides ?? buildDefaultSlides(prefs.locale);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const title = pickLocalized(refData.title, prefs.locale);

  const handleCopySwatch = async (swatch: CandyStarSwatch) => {
    const ok = await copyTextToClipboard(swatch.hexLabel);
    if (ok) {
      setCopiedHex(swatch.hexLabel);
    }
  };

  return (
    <Card variant="glass" ariaLabelledBy="character-ref-title">
      <div className={bodyStyle}>
        {renderPreviewHeader(title, pickLocalized(refData.species, prefs.locale), refData.fanartTag)}
        {renderPoseControls({
          title,
          previewLabel: copy.refPreviewLabel,
          slides: resolvedSlides,
          selectedIdx,
          onSelect: setSelectedIdx,
        })}
        {renderPreviewFooter({
          paletteAria: copy.refPaletteAria,
          copyPrefix: copy.refCopySwatchPrefix,
          copiedHex,
          openAction: copy.refOpenAction,
          openAria: copy.refOpenAria,
          onCopySwatch: (swatch) => {
            void handleCopySwatch(swatch);
          },
        })}
      </div>
    </Card>
  );
}
