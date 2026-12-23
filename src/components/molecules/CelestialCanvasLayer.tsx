import type { ResolvedNightSkyFeatures } from "../../domain/nightSky";
import { useCanvasController } from "../../hooks/useCanvasController";
import { CelestialCanvasController, type CelestialCanvasState } from "../../runtime/celestialCanvasLoop";

type CelestialCanvasLayerProps = {
  readonly morningProgress: number;
  readonly features: ResolvedNightSkyFeatures;
  readonly starDensity: number;
  readonly meteorFrequency: number;
  readonly meteorAngleDeg: number;
  readonly parallaxX: number;
  readonly parallaxY: number;
  readonly reducedMotion: boolean;
  readonly className?: string;
};

function createCelestialController(canvas: HTMLCanvasElement, initial: CelestialCanvasState) {
  return new CelestialCanvasController(canvas, initial);
}

export function CelestialCanvasLayer({
  morningProgress,
  features,
  starDensity,
  meteorFrequency,
  meteorAngleDeg,
  parallaxX,
  parallaxY,
  reducedMotion,
  className,
}: CelestialCanvasLayerProps) {
  const canvasRef = useCanvasController(createCelestialController, {
    morningProgress,
    features,
    starDensity,
    meteorFrequency,
    meteorAngleDeg,
    parallaxX,
    parallaxY,
    reducedMotion,
  });

  return <canvas ref={canvasRef} className={className} />;
}
