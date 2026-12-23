import { CONSTELLATION_VIEWBOX } from "../../domain/constellations";
import { type ResolvedNightSkyFeatures, resolveVisualMode } from "../../domain/nightSky";
import { useCanvasController } from "../../hooks/useCanvasController";
import {
  ConstellationsCanvasController,
  type ConstellationsRenderState,
} from "../../runtime/constellationsRenderer";

type ConstellationsSvgLayerProps = {
  readonly morningProgress: number;
  readonly features: ResolvedNightSkyFeatures;
  readonly parallaxX: number;
  readonly parallaxY: number;
  readonly reducedMotion: boolean;
  readonly className: string;
};

function createConstellationsController(canvas: HTMLCanvasElement, initial: ConstellationsRenderState) {
  return new ConstellationsCanvasController(canvas, initial);
}

export function ConstellationsSvgLayer({
  morningProgress,
  features,
  parallaxX,
  parallaxY,
  reducedMotion,
  className,
}: ConstellationsSvgLayerProps) {
  const canvasRef = useCanvasController(createConstellationsController, {
    morningProgress,
    features,
    parallaxX,
    parallaxY,
    reducedMotion,
  });
  const skyMode = resolveVisualMode(morningProgress);
  const animateTwinkle = features.twinkle && !reducedMotion;

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-constellations-layer="true"
      data-viewbox={CONSTELLATION_VIEWBOX.attr}
      data-sky-mode={skyMode}
      data-visible={String(features.constellations)}
      data-twinkle={String(animateTwinkle)}
    />
  );
}
