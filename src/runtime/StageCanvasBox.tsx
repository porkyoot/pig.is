import { Canvas } from "@react-three/fiber";
import { type ReactNode, type RefObject, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { css } from "../../styled-system/css";
import type { ModelPreset } from "../config/models";
import { Showcase3DScene } from "./Showcase3DScene";
import { StageErrorBoundary } from "./StageErrorBoundary";
import { toVec3 } from "./threeMaterials";

const canvasBoxStyle = css({
  position: "relative",
  zIndex: "hotspot",
  width: "full",
  height: "galleryStage",
});

export function useElementInViewport(sectionRef: RefObject<HTMLElement | null>): boolean {
  const [inViewport, setInViewport] = useState(true);

  useEffect(() => {
    const target = sectionRef.current;
    if (target === null || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry !== undefined) {
          setInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [sectionRef]);

  return inViewport;
}

export function useFullscreenToggle(sectionRef: RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(document.fullscreenElement === sectionRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [sectionRef]);

  const toggle = () => {
    if (document.fullscreenElement === sectionRef.current) {
      void document.exitFullscreen?.();
      return;
    }
    void sectionRef.current?.requestFullscreen?.();
  };
  return { isFullscreen, toggle };
}

export function StageCanvasBox(args: {
  readonly preset: ModelPreset;
  readonly modelUrl: string;
  readonly frameloop: "always" | "demand";
  readonly animated: boolean;
  readonly hovered: boolean;
  readonly resetSignal: number;
  readonly fallback: ReactNode;
  readonly onHoverChange: (next: boolean) => void;
}) {
  const camPos = useMemo(() => toVec3(args.preset.cameraPos), [args.preset.cameraPos]);
  return (
    <div
      className={canvasBoxStyle}
      data-hovered={String(args.hovered)}
      data-frameloop={args.frameloop}
      onPointerEnter={() => args.onHoverChange(true)}
      onPointerLeave={() => args.onHoverChange(false)}
    >
      <StageErrorBoundary fallback={args.fallback}>
        <Canvas
          frameloop={args.frameloop}
          dpr={[1, 2]}
          camera={{ position: camPos, fov: args.preset.fov, near: 0.05, far: 25 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.NoToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <Showcase3DScene
            preset={args.preset}
            modelUrl={args.modelUrl}
            animated={args.animated}
            onDemand={args.frameloop === "demand"}
            resetSignal={args.resetSignal}
          />
        </Canvas>
      </StageErrorBoundary>
    </div>
  );
}
