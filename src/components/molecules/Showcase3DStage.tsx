import { useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import { getModelPreset, type ModelId } from "../../config/models";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { StageCanvasBox, useElementInViewport, useFullscreenToggle } from "../../runtime/StageCanvasBox";
import { Icon } from "../atoms/Icon";
import { IconButton } from "../atoms/IconButton";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

type SwitcherCopy = {
  readonly tabsAria: string;
  readonly vrchatLabel: string;
  readonly minecraftLabel: string;
};

export type SceneControlsCopy = {
  readonly resetCameraAria: string;
  readonly toggleRotateAria: string;
  readonly fullscreenAria: string;
};

const stageRootStyle = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: "2",
  width: "full",
  minHeight: "galleryStage",
  padding: "2",
  borderRadius: "extraLarge",
  overflow: "hidden",
});

const toolbarStyle = css({
  position: "relative",
  zIndex: "hotspotActive",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "2",
});

const controlsRowStyle = css({
  position: "relative",
  zIndex: "hotspotActive",
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: "2",
});

const placeholderBoxStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "3",
  width: "full",
  height: "galleryStage",
  padding: "5",
  textAlign: "center",
  color: "onSurfaceVariant",
});

const hintStyle = css({ margin: "0", textAlign: "center", textStyle: "label", color: "onSurfaceVariant" });

function renderSwitcherToolbar(
  switcherCopy: SwitcherCopy | undefined,
  resolvedId: ModelId,
  onChange: (id: ModelId) => void,
) {
  if (switcherCopy === undefined) {
    return null;
  }
  return (
    <div className={toolbarStyle}>
      <SegmentedChoice<ModelId>
        ariaLabel={switcherCopy.tabsAria}
        value={resolvedId}
        options={[
          { value: "etoile5-cutepose", label: switcherCopy.vrchatLabel },
          { value: "etoile-minecraft-lantern", label: switcherCopy.minecraftLabel },
        ]}
        onChange={onChange}
      />
    </div>
  );
}

function renderSceneControls(args: {
  readonly copy: SceneControlsCopy | undefined;
  readonly autoRotate: boolean;
  readonly isFullscreen: boolean;
  readonly onReset: () => void;
  readonly onToggleRotate: () => void;
  readonly onToggleFullscreen: () => void;
}) {
  if (args.copy === undefined) {
    return null;
  }
  return (
    <div className={controlsRowStyle}>
      <IconButton
        ariaLabel={args.copy.resetCameraAria}
        iconName="restart_alt"
        variant="tonal"
        onClick={args.onReset}
      />
      <IconButton
        ariaLabel={args.copy.toggleRotateAria}
        pressedState={args.autoRotate ? "true" : "false"}
        iconName={args.autoRotate ? "pause_circle" : "360"}
        variant="tonal"
        onClick={args.onToggleRotate}
      />
      <IconButton
        ariaLabel={args.copy.fullscreenAria}
        pressedState={args.isFullscreen ? "true" : "false"}
        tooltipAlign="end"
        iconName={args.isFullscreen ? "fullscreen_exit" : "fullscreen"}
        variant="tonal"
        onClick={args.onToggleFullscreen}
      />
    </div>
  );
}

function renderMissingPlaceholder(message: string, expectedPath?: string, comingSoonLabel?: string) {
  return (
    <div className={placeholderBoxStyle} role="status" aria-live="polite">
      {comingSoonLabel !== undefined && <span className="pig-coming-soon-banner">{comingSoonLabel}</span>}
      <Icon name="deployed_code" size="xl" />
      <p className={typography({ role: "body" })}>{message}</p>
      {expectedPath !== undefined && comingSoonLabel === undefined && (
        <code className={typography({ role: "mono" })}>{expectedPath}</code>
      )}
    </div>
  );
}

type Showcase3DStageProps = {
  readonly modelId?: ModelId;
  readonly modelUrl?: string | null;
  readonly expectedModelPath?: string;
  readonly placeholderMessage?: string;
  readonly comingSoonLabel?: string;
  readonly frameloop?: "always" | "demand";
  readonly sceneControlsCopy?: SceneControlsCopy;
  readonly ariaLabel: string;
  readonly orbitHintLabel?: string;
  readonly switcherCopy?: SwitcherCopy;
};

function useStageInteraction(defaultModelId: ModelId) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeModel, setActiveModel] = useState<ModelId>(defaultModelId);
  const [hovered, setHovered] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const inViewport = useElementInViewport(sectionRef);
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreenToggle(sectionRef);
  const reducedMotion = useReducedMotion();

  return {
    sectionRef,
    activeModel,
    setActiveModel,
    hovered,
    setHovered,
    autoRotate,
    inViewport,
    toggleRotate: () => setAutoRotate((prev) => !prev),
    resetSignal,
    resetCamera: () => setResetSignal((prev) => prev + 1),
    isFullscreen,
    toggleFullscreen,
    reducedMotion,
  };
}

function renderStageBody(args: {
  readonly props: Showcase3DStageProps;
  readonly state: ReturnType<typeof useStageInteraction>;
  readonly frameloop: "always" | "demand";
  readonly modelId: ModelId;
}) {
  const { props, state, frameloop, modelId } = args;
  const resolvedId = props.switcherCopy !== undefined ? state.activeModel : modelId;
  const preset = getModelPreset(resolvedId);
  const resolvedUrl = props.modelUrl === undefined ? preset.assetPath : props.modelUrl;
  const placeholder = renderMissingPlaceholder(
    props.placeholderMessage ?? props.ariaLabel,
    props.expectedModelPath,
    props.comingSoonLabel,
  );
  if (resolvedUrl === null) {
    return placeholder;
  }
  return (
    <>
      {props.comingSoonLabel !== undefined && (
        <span className="pig-coming-soon-banner pig-coming-soon-banner--overlay">
          {props.comingSoonLabel}
        </span>
      )}
      {renderSceneControls({
        copy: props.sceneControlsCopy,
        autoRotate: state.autoRotate,
        isFullscreen: state.isFullscreen,
        onReset: state.resetCamera,
        onToggleRotate: state.toggleRotate,
        onToggleFullscreen: state.toggleFullscreen,
      })}
      <StageCanvasBox
        preset={preset}
        modelUrl={resolvedUrl}
        frameloop={frameloop}
        animated={state.autoRotate && state.inViewport && !state.reducedMotion && !state.hovered}
        hovered={state.hovered}
        resetSignal={state.resetSignal}
        fallback={placeholder}
        onHoverChange={state.setHovered}
      />
      {props.orbitHintLabel !== undefined ? <p className={hintStyle}>{props.orbitHintLabel}</p> : null}
    </>
  );
}

export function Showcase3DStage(props: Showcase3DStageProps) {
  const frameloop = props.frameloop ?? "always";
  const modelId = props.modelId ?? "etoile5-cutepose";
  const state = useStageInteraction(modelId);
  const resolvedId = props.switcherCopy !== undefined ? state.activeModel : modelId;

  return (
    <section
      ref={state.sectionRef}
      className={`pig-stage-frame ${stageRootStyle}`}
      aria-label={props.ariaLabel}
    >
      {renderSwitcherToolbar(props.switcherCopy, resolvedId, state.setActiveModel)}
      {renderStageBody({ props, state, frameloop, modelId })}
    </section>
  );
}
