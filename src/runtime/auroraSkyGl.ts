import { NIGHT_SKY_DEFAULTS, stepScalarToward } from "../domain/nightSky";
import {
  disposeWebGlResources,
  type GlResources,
  initWebGlResources,
  renderGlFrame,
} from "./auroraSkyGlProgram";

export type AuroraSkyUniformState = {
  readonly morningProgress: number;
  readonly nebulaTarget: number;
  readonly auroraTarget: number;
  readonly auroraIntensity: number;
  readonly parallaxX: number;
  readonly parallaxY: number;
  readonly reducedMotion: boolean;
  readonly isTransitioningMorning: boolean;
};

export class AuroraSkyGlController {
  private readonly canvas: HTMLCanvasElement;
  private readonly resources: GlResources | null;
  private state: AuroraSkyUniformState;
  private nebulaMix: number;
  private auroraMix: number;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedSec = 0;
  private isActive = true;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, initialState: AuroraSkyUniformState) {
    this.canvas = canvas;
    this.state = initialState;
    this.nebulaMix = initialState.nebulaTarget;
    this.auroraMix = initialState.auroraTarget;
    this.resources = initWebGlResources(canvas);
    this.resize();
    this.drawFrame();
  }

  updateState(next: AuroraSkyUniformState): void {
    this.state = next;
    if (this.resources === null || this.disposed) {
      return;
    }
    if (next.reducedMotion) {
      this.nebulaMix = next.nebulaTarget;
      this.auroraMix = next.auroraTarget;
      this.drawFrame();
      this.stopLoop();
      return;
    }
    this.drawFrame();
    this.syncLoop();
  }

  resize(): void {
    if (this.resources === null || this.disposed) {
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, NIGHT_SKY_DEFAULTS.maxDpr);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.resources.gl.viewport(0, 0, width, height);
    this.drawFrame();
  }

  setActive(active: boolean): void {
    this.isActive = active;
    this.syncLoop();
  }

  dispose(): void {
    this.disposed = true;
    this.stopLoop();
    if (this.resources !== null) {
      disposeWebGlResources(this.resources);
    }
  }

  private shouldAnimate(): boolean {
    if (this.resources === null || this.disposed || !this.isActive || this.state.reducedMotion) {
      return false;
    }
    const activeLayers = this.nebulaMix > 0.001 || this.auroraMix > 0.001;
    const fadingNebula = Math.abs(this.nebulaMix - this.state.nebulaTarget) > 0.001;
    const fadingAurora = Math.abs(this.auroraMix - this.state.auroraTarget) > 0.001;
    return activeLayers || fadingNebula || fadingAurora || this.state.isTransitioningMorning;
  }

  private syncLoop(): void {
    if (this.shouldAnimate()) {
      if (this.rafId === null) {
        this.lastTimestamp = 0;
        this.rafId = window.requestAnimationFrame(this.tick);
      }
      return;
    }
    this.stopLoop();
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly tick = (timestamp: number): void => {
    this.rafId = null;
    if (this.disposed || this.resources === null) {
      return;
    }
    const deltaMs =
      this.lastTimestamp === 0 ? 16 : Math.min(100, Math.max(0, timestamp - this.lastTimestamp));
    this.lastTimestamp = timestamp;
    this.elapsedSec += deltaMs / 1000;

    this.nebulaMix = stepScalarToward(
      this.nebulaMix,
      this.state.nebulaTarget,
      deltaMs,
      NIGHT_SKY_DEFAULTS.layerFadeMs,
    );
    this.auroraMix = stepScalarToward(
      this.auroraMix,
      this.state.auroraTarget,
      deltaMs,
      NIGHT_SKY_DEFAULTS.layerFadeMs,
    );

    this.drawFrame();
    this.syncLoop();
  };

  private drawFrame(): void {
    if (this.resources === null) {
      return;
    }
    renderGlFrame(this.resources, this.canvas, {
      elapsedSec: this.elapsedSec,
      morningProgress: this.state.morningProgress,
      nebulaMix: this.nebulaMix,
      auroraMix: this.auroraMix,
      auroraIntensity: this.state.auroraIntensity,
      parallaxX: this.state.parallaxX,
      parallaxY: this.state.parallaxY,
    });
  }
}
