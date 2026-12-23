import { Canvas } from "@react-three/fiber";
import { useMemo, useState } from "react";
import * as THREE from "three";
import { css } from "../../../styled-system/css";
import { getModelPreset, type ModelId } from "../../config/models";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { Showcase3DScene } from "../../runtime/Showcase3DScene";
import { toVec3 } from "../../runtime/threeMaterials";
import { SegmentedChoice } from "../atoms/SegmentedChoice";

type SwitcherCopy = {
  readonly tabsAria: string;
  readonly vrchatLabel: string;
  readonly minecraftLabel: string;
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

const canvasBoxStyle = css({
  position: "relative",
  zIndex: "hotspot",
  width: "full",
  height: "galleryStage",
});

const hintStyle = css({
  margin: "0",
  textAlign: "center",
  textStyle: "label",
  color: "onSurfaceVariant",
});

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

export function Showcase3DStage({
  modelId = "etoile5-cutepose",
  ariaLabel,
  orbitHintLabel,
  switcherCopy,
}: {
  readonly modelId?: ModelId;
  readonly ariaLabel: string;
  readonly orbitHintLabel?: string;
  readonly switcherCopy?: SwitcherCopy;
}) {
  const [activeModel, setActiveModel] = useState<ModelId>(modelId);
  const [hovered, setHovered] = useState(false);
  const resolvedId = switcherCopy !== undefined ? activeModel : modelId;
  const preset = getModelPreset(resolvedId);
  const reducedMotion = useReducedMotion();
  const camPos = useMemo(() => toVec3(preset.cameraPos), [preset.cameraPos]);

  return (
    <section className={`pig-stage-frame ${stageRootStyle}`} aria-label={ariaLabel}>
      {renderSwitcherToolbar(switcherCopy, resolvedId, setActiveModel)}
      <div
        className={canvasBoxStyle}
        data-hovered={String(hovered)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: camPos, fov: preset.fov, near: 0.05, far: 25 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.NoToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <Showcase3DScene preset={preset} paused={reducedMotion || hovered} />
        </Canvas>
      </div>
      {orbitHintLabel !== undefined ? <p className={hintStyle}>{orbitHintLabel}</p> : null}
    </section>
  );
}
