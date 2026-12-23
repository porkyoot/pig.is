import {
  buildStarGlyphPath,
  CONSTELLATION_VIEWBOX,
  CORNER_CONSTELLATIONS,
  resolveConstellationSegments,
  type StarTwinklePhase,
} from "../domain/constellations";
import { NIGHT_SKY_DEFAULTS, type ResolvedNightSkyFeatures } from "../domain/nightSky";
import { blendRgb, formatRgba, NIGHT_SKY_CONSTELLATION_PALETTE } from "../tokens/nightSkyPalette";

export type ConstellationsRenderState = {
  readonly morningProgress: number;
  readonly features: ResolvedNightSkyFeatures;
  readonly parallaxX: number;
  readonly parallaxY: number;
  readonly reducedMotion: boolean;
};

type CanvasViewport = {
  readonly width: number;
  readonly height: number;
  readonly elapsedSec: number;
};

const PHASE_SPEED: Readonly<Record<StarTwinklePhase, number>> = {
  fast: 2.15,
  base: 1.65,
  slow: 1.2,
};

function drawStarPolygon(
  ctx: CanvasRenderingContext2D,
  star: { readonly x: number; readonly y: number; readonly radius: number; readonly points: 4 | 5 },
): void {
  if (typeof Path2D !== "undefined") {
    ctx.fill(new Path2D(buildStarGlyphPath(star.x, star.y, star.radius, star.points)));
    return;
  }
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawConstellationStars(
  ctx: CanvasRenderingContext2D,
  viewport: CanvasViewport,
  state: ConstellationsRenderState,
): void {
  const animate = state.features.twinkle && !state.reducedMotion;
  const linePulse = animate ? 0.58 + 0.24 * Math.sin(viewport.elapsedSec * 0.98) : 0.72;
  const lineRgb = blendRgb(
    NIGHT_SKY_CONSTELLATION_PALETTE.lineNight,
    NIGHT_SKY_CONSTELLATION_PALETTE.lineMorning,
    state.morningProgress,
  );
  const starRgb = blendRgb(
    NIGHT_SKY_CONSTELLATION_PALETTE.starNight,
    NIGHT_SKY_CONSTELLATION_PALETTE.starMorning,
    state.morningProgress,
  );
  const glowRgb = blendRgb(
    NIGHT_SKY_CONSTELLATION_PALETTE.glowNight,
    NIGHT_SKY_CONSTELLATION_PALETTE.glowMorning,
    state.morningProgress,
  );

  ctx.strokeStyle = formatRgba(lineRgb, linePulse * (1 - state.morningProgress * 0.22));
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";

  for (const constellation of CORNER_CONSTELLATIONS) {
    for (const seg of resolveConstellationSegments(constellation)) {
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    for (const [idx, star] of constellation.stars.entries()) {
      const wave = animate ? Math.sin(viewport.elapsedSec * PHASE_SPEED[star.phase] + idx * 1.1) : 0;
      const starAlpha = (0.86 + 0.14 * wave) * (1 - state.morningProgress * 0.18);
      ctx.shadowColor = formatRgba(glowRgb, 0.85 * (1 - state.morningProgress * 0.35));
      ctx.shadowBlur = 9 * (1 - state.morningProgress * 0.4);
      ctx.fillStyle = formatRgba(starRgb, starAlpha);
      drawStarPolygon(ctx, {
        x: star.x,
        y: star.y,
        radius: star.radius * (1 + 0.06 * wave),
        points: star.points,
      });
    }
  }
}

function drawConstellationFrame(
  ctx: CanvasRenderingContext2D,
  viewport: CanvasViewport,
  state: ConstellationsRenderState,
): void {
  if (viewport.width <= 0 || viewport.height <= 0 || !state.features.constellations) {
    return;
  }
  const scale = Math.max(
    viewport.width / CONSTELLATION_VIEWBOX.width,
    viewport.height / CONSTELLATION_VIEWBOX.height,
  );
  const offsetX = (viewport.width - CONSTELLATION_VIEWBOX.width * scale) / 2 + state.parallaxX * 8;
  const offsetY = (viewport.height - CONSTELLATION_VIEWBOX.height * scale) / 2 + state.parallaxY * 6;

  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);
  drawConstellationStars(ctx, viewport, state);
  ctx.restore();
}

export class ConstellationsCanvasController {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private state: ConstellationsRenderState;
  private cssWidth = 0;
  private cssHeight = 0;
  private dpr = 1;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsedSec = 0;
  private isActive = true;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, initialState: ConstellationsRenderState) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = initialState;
    this.resize();
    this.renderFrame();
  }

  updateState(next: ConstellationsRenderState): void {
    this.state = next;
    this.renderFrame();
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
    this.renderFrame();
  }

  setActive(active: boolean): void {
    this.isActive = active;
    this.syncLoop();
  }

  dispose(): void {
    this.disposed = true;
    this.stopLoop();
  }

  private syncLoop(): void {
    const animate =
      this.ctx !== null &&
      !this.disposed &&
      this.isActive &&
      !this.state.reducedMotion &&
      this.state.features.constellations &&
      this.state.features.twinkle;
    if (animate) {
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
    this.elapsedSec += deltaMs / 1000;
    this.renderFrame();
    this.syncLoop();
  };

  private renderFrame(): void {
    if (this.ctx === null) {
      return;
    }
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    drawConstellationFrame(
      this.ctx,
      { width: this.cssWidth, height: this.cssHeight, elapsedSec: this.elapsedSec },
      this.state,
    );
  }
}
