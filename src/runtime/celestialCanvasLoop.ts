import { NIGHT_SKY_DEFAULTS, type ResolvedNightSkyFeatures } from "../domain/nightSky";
import { MeteorRenderer } from "./meteorRenderer";
import { StarfieldRenderer } from "./starfieldRenderer";

export type CelestialCanvasState = {
  readonly morningProgress: number;
  readonly features: ResolvedNightSkyFeatures;
  readonly starDensity: number;
  readonly meteorFrequency: number;
  readonly meteorAngleDeg: number;
  readonly parallaxX: number;
  readonly parallaxY: number;
  readonly reducedMotion: boolean;
};

export class CelestialCanvasController {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly starfield = new StarfieldRenderer();
  private readonly meteors = new MeteorRenderer();
  private state: CelestialCanvasState;
  private cssWidth = 0;
  private cssHeight = 0;
  private dpr = 1;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedSec = 0;
  private isActive = true;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, initialState: CelestialCanvasState) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = initialState;
    this.resize();
    this.renderFrame(0);
  }

  updateState(next: CelestialCanvasState): void {
    const densityChanged = next.starDensity !== this.state.starDensity;
    const meteorsDisabled = this.state.features.meteors && !next.features.meteors;
    this.state = next;
    if (meteorsDisabled) {
      this.meteors.reset();
    }
    if (densityChanged) {
      this.starfield.resize(this.cssWidth, this.cssHeight, next.starDensity);
    }
    if (!next.features.stars && !next.features.meteors) {
      this.clearCanvas();
      this.stopLoop();
      return;
    }
    this.renderFrame(0);
    this.syncLoop();
  }

  resize(): void {
    if (this.disposed) {
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, NIGHT_SKY_DEFAULTS.maxDpr);
    this.cssWidth = Math.max(0, rect.width);
    this.cssHeight = Math.max(0, rect.height);
    const pixelW = Math.max(1, Math.round(this.cssWidth * this.dpr));
    const pixelH = Math.max(1, Math.round(this.cssHeight * this.dpr));
    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW;
      this.canvas.height = pixelH;
    }
    this.starfield.resize(this.cssWidth, this.cssHeight, this.state.starDensity);
    this.meteors.resize(this.cssWidth, this.cssHeight);
    this.renderFrame(0);
  }

  setActive(active: boolean): void {
    this.isActive = active;
    this.syncLoop();
  }

  dispose(): void {
    this.disposed = true;
    this.stopLoop();
    this.clearCanvas();
  }

  private clearCanvas(): void {
    if (this.ctx === null) {
      return;
    }
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private shouldAnimate(): boolean {
    if (this.ctx === null || this.disposed || !this.isActive || this.state.reducedMotion) {
      return false;
    }
    const { stars, meteors, twinkle } = this.state.features;
    if (!stars && !meteors) {
      return false;
    }
    return meteors || (stars && twinkle);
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
    if (this.disposed) {
      return;
    }
    const deltaMs =
      this.lastTimestamp === 0 ? 16 : Math.min(100, Math.max(0, timestamp - this.lastTimestamp));
    this.lastTimestamp = timestamp;
    const deltaSec = deltaMs / 1000;
    this.elapsedSec += deltaSec;

    this.renderFrame(deltaSec);
    this.syncLoop();
  };

  private renderFrame(deltaSec: number): void {
    if (this.ctx === null) {
      return;
    }
    this.clearCanvas();
    const { stars, meteors, twinkle } = this.state.features;
    if (!stars && !meteors) {
      return;
    }
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (stars) {
      this.starfield.render(this.ctx, {
        timeSec: this.elapsedSec,
        morningProgress: this.state.morningProgress,
        twinkle,
        reducedMotion: this.state.reducedMotion,
        parallaxX: this.state.parallaxX,
        parallaxY: this.state.parallaxY,
      });
    }
    if (meteors) {
      this.meteors.render(this.ctx, {
        deltaSec,
        morningProgress: this.state.morningProgress,
        frequency: this.state.meteorFrequency,
        angleDeg: this.state.meteorAngleDeg,
        reducedMotion: this.state.reducedMotion,
        parallaxX: this.state.parallaxX,
        parallaxY: this.state.parallaxY,
      });
    }
  }
}
