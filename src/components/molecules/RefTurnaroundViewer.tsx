import { useState } from "react";
import { css } from "../../../styled-system/css";
import { SITE_CONTENT } from "../../config/siteCatalog";
import { pickLocalized } from "../../domain/siteContent";
import type { RefCopy } from "../../i18n/refCopy";
import type { Locale } from "../../i18n/translator";
import { Card } from "../atoms/Card";
import { Icon } from "../atoms/Icon";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

type FocusZone = "full" | "smirk" | "belly" | "tail";
type ZoomLevel = "1" | "1.5" | "2";

const bodyStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
  padding: "6",
});

const titleStyle = css({
  margin: "0",
  textStyle: "titleEmphasized",
  color: "onSurface",
});

const subStyle = css({
  margin: "0",
  textStyle: "body",
  color: "onSurfaceVariant",
});

const controlsBarStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});

const ZOOM_OPTIONS: readonly { readonly value: ZoomLevel; readonly label: string }[] = [
  { value: "1", label: "1x" },
  { value: "1.5", label: "1.5x" },
  { value: "2", label: "2x" },
];

function resolveFocusDetail(focus: FocusZone, locale: Locale, copy: RefCopy): string {
  const ref = SITE_CONTENT.characterRef;
  if (focus === "smirk") {
    return pickLocalized(ref.signatureExpression.description, locale);
  }
  if (focus === "belly") {
    return copy.focusBellyDesc;
  }
  if (focus === "tail") {
    return copy.focusTailDesc;
  }
  return pickLocalized(ref.species, locale);
}

export function RefTurnaroundViewer({ locale, copy }: { readonly locale: Locale; readonly copy: RefCopy }) {
  const poses = SITE_CONTENT.characterRef.poses;
  const [poseId, setPoseId] = useState<string>(poses[0]?.id ?? "front");
  const [focus, setFocus] = useState<FocusZone>("full");
  const [zoom, setZoom] = useState<ZoomLevel>("1");
  const activePose = poses.find((p) => p.id === poseId) ?? poses[0];

  const poseOptions = poses.map((pose) => ({
    value: pose.id,
    label: pickLocalized(pose.name, locale),
  }));
  const focusOptions: readonly { readonly value: FocusZone; readonly label: string }[] = [
    { value: "full", label: copy.focusFull },
    { value: "smirk", label: copy.focusSmirk },
    { value: "belly", label: copy.focusBelly },
    { value: "tail", label: copy.focusTail },
  ];
  const caption =
    focus === "full" && activePose !== undefined
      ? pickLocalized(activePose.description, locale)
      : resolveFocusDetail(focus, locale, copy);

  return (
    <Card variant="glass" ariaLabel={copy.viewerTitle}>
      <div className={bodyStyle}>
        <h2 className={titleStyle}>{copy.viewerTitle}</h2>
        <div className={controlsBarStyle}>
          <SegmentedChoice
            ariaLabel={copy.posesAria}
            value={poseId}
            options={poseOptions}
            onChange={setPoseId}
          />
          <SegmentedChoice ariaLabel={copy.zoomAria} value={zoom} options={ZOOM_OPTIONS} onChange={setZoom} />
        </div>
        <SegmentedChoice
          ariaLabel={copy.focusAria}
          value={focus}
          options={focusOptions}
          onChange={setFocus}
        />
        <div className="pig-ref-viewport">
          <div className="pig-ref-media" data-zoom={zoom} data-focus={focus}>
            <Icon name={activePose?.iconName ?? "palette"} size="xl" filled />
          </div>
          {activePose !== undefined ? <strong>{pickLocalized(activePose.name, locale)}</strong> : null}
          <p className={subStyle}>{caption}</p>
        </div>
      </div>
    </Card>
  );
}
