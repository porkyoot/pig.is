import type { ResolvedNightSkyFeatures } from "../../domain/nightSky";
import { useCanvasController } from "../../hooks/useCanvasController";
import { AuroraSkyGlController, type AuroraSkyUniformState } from "../../runtime/auroraSkyGl";

type AuroraSkyWebGLLayerProps = {
  readonly morningProgress: number;
  readonly features: ResolvedNightSkyFeatures;
  readonly auroraIntensity: number;
  readonly parallaxX: number;
  readonly parallaxY: number;
  readonly reducedMotion: boolean;
  readonly isTransitioningMorning: boolean;
  readonly className?: string;
};

function createAuroraController(canvas: HTMLCanvasElement, initial: AuroraSkyUniformState) {
  return new AuroraSkyGlController(canvas, initial);
}

export function AuroraSkyWebGLLayer({
  morningProgress,
  features,
  auroraIntensity,
  parallaxX,
  parallaxY,
  reducedMotion,
  isTransitioningMorning,
  className,
}: AuroraSkyWebGLLayerProps) {
  const canvasRef = useCanvasController(createAuroraController, {
    morningProgress,
    nebulaTarget: features.nebula ? 1 : 0,
    auroraTarget: features.aurora ? 1 : 0,
    auroraIntensity,
    parallaxX,
    parallaxY,
    reducedMotion,
    isTransitioningMorning,
  });

  return <canvas ref={canvasRef} className={className} />;
}
