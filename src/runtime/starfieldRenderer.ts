import {
  computeStarAlpha,
  createStarfieldSpecs,
  NIGHT_SKY_DEFAULTS,
  type StarSpec,
} from "../domain/nightSky";
import {
  blendRgb,
  formatRgba,
  NIGHT_SKY_MORNING_PEARL_RGB,
  NIGHT_SKY_STAR_RGB,
} from "../tokens/nightSkyPalette";

type StarfieldRenderState = {
  readonly timeSec: number;
  readonly morningProgress: number;
  readonly twinkle: boolean;
  readonly reducedMotion: boolean;
  readonly parallaxX: number;
  readonly parallaxY: number;
};

type CrossShape = {
  readonly x: number;
  readonly y: number;
  readonly armLength: number;
};

function drawFourPointCross(ctx: CanvasRenderingContext2D, shape: CrossShape, color: string): void {
  const { x, y, armLength } = shape;
  const inner = armLength * 0.22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - armLength);
  ctx.quadraticCurveTo(x + inner, y - inner, x + armLength, y);
  ctx.quadraticCurveTo(x + inner, y + inner, x, y + armLength);
  ctx.quadraticCurveTo(x - inner, y + inner, x - armLength, y);
  ctx.quadraticCurveTo(x - inner, y - inner, x, y - armLength);
  ctx.closePath();
  ctx.fill();
}

export class StarfieldRenderer {
  private stars: readonly StarSpec[] = [];
  private width = 0;
  private height = 0;
  private density: number = NIGHT_SKY_DEFAULTS.starDensity;

  resize(width: number, height: number, density: number): void {
    const safeWidth = Math.max(0, Math.round(width));
    const safeHeight = Math.max(0, Math.round(height));
    const safeDensity = Number.isFinite(density) ? Math.max(0, density) : NIGHT_SKY_DEFAULTS.starDensity;
    if (safeWidth === this.width && safeHeight === this.height && safeDensity === this.density) {
      return;
    }
    this.width = safeWidth;
    this.height = safeHeight;
    this.density = safeDensity;
    this.stars = createStarfieldSpecs(safeWidth, safeHeight, safeDensity);
  }

  render(ctx: CanvasRenderingContext2D, state: StarfieldRenderState): void {
    if (this.stars.length === 0) {
      return;
    }
    const animateTwinkle = state.twinkle && !state.reducedMotion;
    const effectiveTime = animateTwinkle ? state.timeSec : 0;
    const offsetX = state.parallaxX * 14;
    const offsetY = state.parallaxY * 10;

    for (const star of this.stars) {
      const alpha = computeStarAlpha(star, effectiveTime, state.morningProgress, animateTwinkle);
      if (alpha <= 0.01) {
        continue;
      }
      const baseRgb = NIGHT_SKY_STAR_RGB[star.tint];
      const finalRgb =
        state.morningProgress > 0
          ? blendRgb(baseRgb, NIGHT_SKY_MORNING_PEARL_RGB, state.morningProgress * 0.85)
          : baseRgb;
      const sx = star.x + offsetX * (0.4 + star.brightness * 0.6);
      const sy = star.y + offsetY * (0.4 + star.brightness * 0.6);

      if (star.isCross) {
        drawFourPointCross(ctx, { x: sx, y: sy, armLength: star.radius * 2.8 }, formatRgba(finalRgb, alpha));
        continue;
      }
      ctx.fillStyle = formatRgba(finalRgb, alpha);
      ctx.beginPath();
      ctx.arc(sx, sy, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
