import { useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import {
  ANATOMY_ANNOTATIONS,
  type AnatomyAnnotationItem,
  type AnatomyPinId,
  TURNAROUND_POSES,
  type TurnaroundPoseId,
} from "../../config/refSheetCatalog";
import type { Locale } from "../../i18n/translator";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Button } from "../atoms/Button";
import { Icon } from "../atoms/Icon";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

type ZoomLevel = "1" | "1.5" | "2";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "4" });
const controlsBarStyle = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "3",
});
const zoomRowStyle = css({ display: "inline-flex", alignItems: "center", gap: "2" });
const captionBoxStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
  padding: "3",
  borderRadius: "large",
  backgroundColor: "surfaceContainerLow",
});

const COPY = {
  posesAria: { fr: "Choisir la vue de référence", en: "Select turnaround view" },
  zoomAria: { fr: "Choisir le niveau de zoom", en: "Select zoom level" },
  showAnnotations: { fr: "Annotations ON", en: "Annotations ON" },
  hideAnnotations: { fr: "Annotations OFF", en: "Annotations OFF" },
  toggleAnnotationsAria: {
    fr: "Afficher ou masquer les annotations anatomiques",
    en: "Toggle anatomical annotations",
  },
  anatomyLegendAria: { fr: "Annotations anatomiques d'Étoile", en: "Étoile anatomical annotations" },
} as const satisfies Record<string, LocalizedString>;

const ZOOM_OPTIONS: readonly { readonly value: ZoomLevel; readonly label: string }[] = [
  { value: "1", label: "1x" },
  { value: "1.5", label: "1.5x" },
  { value: "2", label: "2x" },
];

function renderAnnotationPins(args: {
  readonly pins: readonly AnatomyAnnotationItem[];
  readonly locale: Locale;
  readonly activePin: AnatomyPinId;
  readonly onSelect: (id: AnatomyPinId) => void;
}) {
  return args.pins.map((pin) => (
    <button
      key={pin.id}
      type="button"
      className="pig-ref-pin"
      data-pin={pin.id}
      data-active={String(pin.id === args.activePin)}
      aria-label={`${pin.number}. ${t(pin.label, args.locale)}`}
      aria-pressed={pin.id === args.activePin}
      onClick={() => args.onSelect(pin.id)}
    >
      {pin.number}
    </button>
  ));
}

function renderAnnotationPills(args: {
  readonly visiblePins: readonly AnatomyPinId[];
  readonly locale: Locale;
  readonly activePin: AnatomyPinId;
  readonly onSelect: (id: AnatomyPinId) => void;
}) {
  return (
    <section className="hub-profile__chipsRow" aria-label={t(COPY.anatomyLegendAria, args.locale)}>
      {ANATOMY_ANNOTATIONS.map((pin) => {
        const isVisible = args.visiblePins.includes(pin.id);
        const isActive = pin.id === args.activePin;
        return (
          <button
            key={pin.id}
            type="button"
            className="pig-ref-pinPill"
            data-pin={pin.id}
            data-active={String(isActive)}
            data-visible={String(isVisible)}
            aria-pressed={isActive}
            onClick={() => args.onSelect(pin.id)}
          >
            <span className="pig-ref-pinPill__dot" aria-hidden="true">
              {pin.number}
            </span>
            <Icon name={pin.iconName} size="sm" />
            <span>{t(pin.label, args.locale)}</span>
          </button>
        );
      })}
    </section>
  );
}

function renderDetailCallout(
  activeNote: AnatomyAnnotationItem | undefined,
  poseDescription: string,
  showAnnotations: boolean,
  locale: Locale,
) {
  const showActive = showAnnotations && activeNote !== undefined;
  return (
    <div
      className={`pig-ref-callout ${captionBoxStyle}`}
      data-pin={showActive ? activeNote.id : undefined}
      role="status"
      aria-live="polite"
    >
      {showActive ? (
        <>
          <strong className={typography({ role: "title" })}>
            {`${activeNote.number}. ${t(activeNote.label, locale)}`}
          </strong>
          <p className={typography({ role: "body" })}>{t(activeNote.detail, locale)}</p>
        </>
      ) : (
        <p className={typography({ role: "body" })}>{poseDescription}</p>
      )}
    </div>
  );
}

function renderTurnaroundControls(args: {
  readonly locale: Locale;
  readonly poseId: TurnaroundPoseId;
  readonly zoom: ZoomLevel;
  readonly showAnnotations: boolean;
  readonly onPoseChange: (id: TurnaroundPoseId) => void;
  readonly onZoomChange: (zoom: ZoomLevel) => void;
  readonly onToggleAnnotations: () => void;
}) {
  const { locale, poseId, zoom, showAnnotations, onPoseChange, onZoomChange, onToggleAnnotations } = args;
  const poseOptions = TURNAROUND_POSES.map((pose) => ({ value: pose.id, label: t(pose.label, locale) }));
  return (
    <div className={controlsBarStyle}>
      <SegmentedChoice
        ariaLabel={t(COPY.posesAria, locale)}
        value={poseId}
        options={poseOptions}
        onChange={onPoseChange}
      />
      <div className={zoomRowStyle}>
        <Icon name="zoom_in" size="sm" />
        <SegmentedChoice
          ariaLabel={t(COPY.zoomAria, locale)}
          value={zoom}
          options={ZOOM_OPTIONS}
          onChange={onZoomChange}
        />
        <Button
          label={t(showAnnotations ? COPY.showAnnotations : COPY.hideAnnotations, locale)}
          ariaLabel={t(COPY.toggleAnnotationsAria, locale)}
          variant={showAnnotations ? "candy" : "tonal"}
          iconName={showAnnotations ? "visibility" : "visibility_off"}
          onClick={onToggleAnnotations}
        />
      </div>
    </div>
  );
}

function resolveNextActivePin(nextPoseId: TurnaroundPoseId, current: AnatomyPinId): AnatomyPinId {
  const nextPose = TURNAROUND_POSES.find((p) => p.id === nextPoseId);
  if (nextPose === undefined || nextPose.visiblePins.includes(current)) {
    return current;
  }
  return nextPose.visiblePins[0] ?? current;
}

function resolvePoseForPin(
  pinId: AnatomyPinId,
  visiblePinIds: readonly AnatomyPinId[],
  currentPose: TurnaroundPoseId,
): TurnaroundPoseId {
  if (visiblePinIds.includes(pinId)) {
    return currentPose;
  }
  return ANATOMY_ANNOTATIONS.find((a) => a.id === pinId)?.defaultPose ?? currentPose;
}

export function RefTurnaroundViewer({ locale }: { readonly locale: Locale }) {
  const [poseId, setPoseId] = useState<TurnaroundPoseId>("front");
  const [zoom, setZoom] = useState<ZoomLevel>("1");
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [activePin, setActivePin] = useState<AnatomyPinId>("snout");

  const activePose = TURNAROUND_POSES.find((p) => p.id === poseId) ?? TURNAROUND_POSES[0];
  const visiblePinIds = activePose?.visiblePins ?? [];
  const visibleAnnotations = ANATOMY_ANNOTATIONS.filter((a) => visiblePinIds.includes(a.id));
  const activeNote = ANATOMY_ANNOTATIONS.find((a) => a.id === activePin);

  const handlePoseChange = (nextPoseId: TurnaroundPoseId) => {
    setPoseId(nextPoseId);
    setActivePin((prev) => resolveNextActivePin(nextPoseId, prev));
  };

  const handleSelectPin = (pinId: AnatomyPinId) => {
    setActivePin(pinId);
    setPoseId((prev) => resolvePoseForPin(pinId, visiblePinIds, prev));
  };

  return (
    <div className={stackStyle}>
      {renderTurnaroundControls({
        locale,
        poseId,
        zoom,
        showAnnotations,
        onPoseChange: handlePoseChange,
        onZoomChange: setZoom,
        onToggleAnnotations: () => setShowAnnotations((prev) => !prev),
      })}
      <div className="pig-ref-viewport">
        <div className="pig-ref-media" data-pose={activePose?.id ?? "front"} data-zoom={zoom}>
          {activePose !== undefined && (
            <img
              src={activePose.imageSrc}
              alt={t(activePose.label, locale)}
              className="pig-ref-turnaroundImg"
            />
          )}
          {showAnnotations &&
            renderAnnotationPins({ pins: visibleAnnotations, locale, activePin, onSelect: handleSelectPin })}
        </div>
      </div>
      {showAnnotations &&
        renderAnnotationPills({ visiblePins: visiblePinIds, locale, activePin, onSelect: handleSelectPin })}
      {activePose !== undefined &&
        renderDetailCallout(activeNote, t(activePose.description, locale), showAnnotations, locale)}
    </div>
  );
}
