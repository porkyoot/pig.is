import { nightSky } from "../../../styled-system/recipes";
import {
  NIGHT_SKY_DEFAULTS,
  type NightSkyProps,
  type ResolvedNightSkyFeatures,
  resolveVisualMode,
} from "../../domain/nightSky";
import { type ParallaxOffset, useSyncedNightSkyState } from "../../hooks/useNightSkyState";
import { AuroraSkyWebGLLayer } from "../molecules/AuroraSkyWebGLLayer";
import { CelestialCanvasLayer } from "../molecules/CelestialCanvasLayer";
import { ConstellationsSvgLayer } from "../molecules/ConstellationsSvgLayer";

type SkyBackdropLayersProps = {
  readonly morningProgress: number;
  readonly isTransitioning: boolean;
  readonly features: ResolvedNightSkyFeatures;
  readonly parallax: ParallaxOffset;
  readonly reducedMotion: boolean;
  readonly heavyFxEnabled: boolean;
  readonly starDensity: number;
  readonly meteorFrequency: number;
  readonly meteorAngleDeg: number;
  readonly auroraIntensity: number;
  readonly layerClass: string;
  readonly svgLayerClass: string;
};

function SkyBackdropLayers(props: SkyBackdropLayersProps) {
  return (
    <div aria-hidden="true">
      {props.heavyFxEnabled && (
        <AuroraSkyWebGLLayer
          morningProgress={props.morningProgress}
          features={props.features}
          auroraIntensity={props.auroraIntensity}
          parallaxX={props.parallax.x}
          parallaxY={props.parallax.y}
          reducedMotion={props.reducedMotion}
          isTransitioningMorning={props.isTransitioning}
          className={props.layerClass}
        />
      )}
      {props.heavyFxEnabled && (
        <CelestialCanvasLayer
          morningProgress={props.morningProgress}
          features={props.features}
          starDensity={props.starDensity}
          meteorFrequency={props.meteorFrequency}
          meteorAngleDeg={props.meteorAngleDeg}
          parallaxX={props.parallax.x}
          parallaxY={props.parallax.y}
          reducedMotion={props.reducedMotion}
          className={props.layerClass}
        />
      )}
      <ConstellationsSvgLayer
        morningProgress={props.morningProgress}
        features={props.features}
        parallaxX={props.parallax.x}
        parallaxY={props.parallax.y}
        reducedMotion={props.reducedMotion || !props.heavyFxEnabled}
        className={props.svgLayerClass}
      />
    </div>
  );
}

export function NightSky({
  mode = NIGHT_SKY_DEFAULTS.mode,
  morningProgressOverride,
  features,
  starDensity = NIGHT_SKY_DEFAULTS.starDensity,
  meteorFrequency = NIGHT_SKY_DEFAULTS.meteorFrequency,
  meteorAngleDeg = NIGHT_SKY_DEFAULTS.meteorAngleDeg,
  auroraIntensity = NIGHT_SKY_DEFAULTS.auroraIntensity,
  transitionDurationMs = NIGHT_SKY_DEFAULTS.transitionDurationMs,
  backdrop = NIGHT_SKY_DEFAULTS.backdrop,
  syncChannel = false,
  syncTheme = false,
  className,
  children,
}: NightSkyProps) {
  const state = useSyncedNightSkyState({
    syncChannel,
    syncTheme,
    mode,
    morningProgressOverride,
    features,
    transitionDurationMs,
  });
  const visualMode = resolveVisualMode(state.transition.progress);
  const styles = nightSky({ mode: visualMode, backdrop, layerOnly: children === undefined });
  const rootClass = className !== undefined ? `${styles.root} ${className}` : styles.root;

  return (
    <div className={rootClass} data-sky-mode={visualMode} data-sync-theme={syncTheme ? "true" : undefined}>
      <SkyBackdropLayers
        morningProgress={state.transition.progress}
        isTransitioning={state.transition.isTransitioning}
        features={state.resolvedFeatures}
        parallax={state.parallax}
        reducedMotion={state.reducedMotion}
        heavyFxEnabled={state.heavyFxEnabled}
        starDensity={starDensity}
        meteorFrequency={meteorFrequency}
        meteorAngleDeg={meteorAngleDeg}
        auroraIntensity={auroraIntensity}
        layerClass={styles.layer}
        svgLayerClass={styles.svgLayer}
      />
      {children !== undefined ? <div className={styles.content}>{children}</div> : null}
    </div>
  );
}
