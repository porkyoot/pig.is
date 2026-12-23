import { computeMeteorVector, type MeteorVector, NIGHT_SKY_DEFAULTS } from "../domain/nightSky";
import { blendRgb, formatRgba, NIGHT_SKY_METEOR_PALETTE } from "../tokens/nightSkyPalette";

type MeteorRenderState = {
  readonly deltaSec: number;
  readonly morningProgress: number;
  readonly frequency: number;
  readonly angleDeg: number;
  readonly reducedMotion: boolean;
  readonly parallaxX: number;
  readonly parallaxY: number;
};

type PooledMeteor = {
  active: boolean;
  x: number;
  y: number;
  speed: number;
  length: number;
  headRadius: number;
  age: number;
  lifetime: number;
  peakOpacity: number;
};

type HeadPoint = {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
};

type TailGeometry = {
  readonly hx: number;
  readonly hy: number;
  readonly tx: number;
  readonly ty: number;
  readonly headRadius: number;
  readonly alpha: number;
  readonly morningProgress: number;
};

const POOL_SIZE = 10;

function createEmptyMeteor(): PooledMeteor {
  return {
    active: false,
    x: 0,
    y: 0,
    speed: 0,
    length: 0,
    headRadius: 0,
    age: 0,
    lifetime: 1,
    peakOpacity: 0.9,
  };
}

function drawFourPointHead(ctx: CanvasRenderingContext2D, head: HeadPoint, fill: string): void {
  const { x, y, radius } = head;
  const inner = radius * 0.22;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + inner, y - inner, x + radius, y);
  ctx.quadraticCurveTo(x + inner, y + inner, x, y + radius);
  ctx.quadraticCurveTo(x - inner, y + inner, x - radius, y);
  ctx.quadraticCurveTo(x - inner, y - inner, x, y - radius);
  ctx.closePath();
  ctx.fill();
}

function drawMeteorTail(ctx: CanvasRenderingContext2D, tail: TailGeometry): void {
  const tailBright = blendRgb(
    NIGHT_SKY_METEOR_PALETTE.tailBrightNight,
    NIGHT_SKY_METEOR_PALETTE.tailBrightMorning,
    tail.morningProgress,
  );
  const tailMid = blendRgb(
    NIGHT_SKY_METEOR_PALETTE.tailMidNight,
    NIGHT_SKY_METEOR_PALETTE.tailMidMorning,
    tail.morningProgress,
  );
  const tailGrad = ctx.createLinearGradient(tail.hx, tail.hy, tail.tx, tail.ty);
  tailGrad.addColorStop(0, formatRgba(tailBright, tail.alpha * 0.92));
  tailGrad.addColorStop(0.28, formatRgba(tailMid, tail.alpha * 0.48));
  tailGrad.addColorStop(1, formatRgba(tailMid, 0));

  ctx.strokeStyle = tailGrad;
  ctx.lineWidth = Math.max(1.4, tail.headRadius * 0.34);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tail.hx, tail.hy);
  ctx.lineTo(tail.tx, tail.ty);
  ctx.stroke();
}

function drawMeteorHalo(
  ctx: CanvasRenderingContext2D,
  head: HeadPoint,
  alpha: number,
  morningProgress: number,
): void {
  const haloRgb = blendRgb(
    NIGHT_SKY_METEOR_PALETTE.headGlowNight,
    NIGHT_SKY_METEOR_PALETTE.headGlowMorning,
    morningProgress,
  );
  const haloRadius = head.radius * 2.8;
  const haloGrad = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, haloRadius);
  haloGrad.addColorStop(0, formatRgba(NIGHT_SKY_METEOR_PALETTE.headCore, alpha * 0.9));
  haloGrad.addColorStop(0.4, formatRgba(haloRgb, alpha * 0.42));
  haloGrad.addColorStop(1, formatRgba(haloRgb, 0));
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(head.x, head.y, haloRadius, 0, Math.PI * 2);
  ctx.fill();
}

function computeSpawnOrigin(
  width: number,
  height: number,
  vector: MeteorVector,
): { readonly x: number; readonly y: number } {
  if (Math.random() < 0.7) {
    const yBand = vector.dy > 0 ? 0.04 + Math.random() * 0.24 : 0.72 + Math.random() * 0.24;
    return { x: width * (0.25 + Math.random() * 0.82), y: height * yBand };
  }
  const xEdge = vector.dx < 0 ? 1.04 : -0.04;
  return { x: width * xEdge, y: height * (0.1 + Math.random() * 0.52) };
}

export class MeteorRenderer {
  private readonly pool: readonly PooledMeteor[];
  private width = 0;
  private height = 0;
  private spawnCooldownSec = 0.6;

  constructor() {
    this.pool = Array.from({ length: POOL_SIZE }, createEmptyMeteor);
  }

  resize(width: number, height: number): void {
    this.width = Math.max(0, width);
    this.height = Math.max(0, height);
  }

  reset(): void {
    for (const meteor of this.pool) {
      meteor.active = false;
    }
    this.spawnCooldownSec = 0.4;
  }

  render(ctx: CanvasRenderingContext2D, state: MeteorRenderState): void {
    if (this.width <= 0 || this.height <= 0 || state.reducedMotion) {
      return;
    }
    const vector = computeMeteorVector(state.angleDeg);
    this.tickSpawn(state.deltaSec, state.frequency, vector);
    for (const meteor of this.pool) {
      this.stepAndDrawMeteor(ctx, meteor, vector, state);
    }
  }

  private tickSpawn(deltaSec: number, frequency: number, vector: MeteorVector): void {
    const safeFreq = Number.isFinite(frequency) ? Math.max(0, frequency) : NIGHT_SKY_DEFAULTS.meteorFrequency;
    if (safeFreq <= 0) {
      return;
    }
    this.spawnCooldownSec -= deltaSec;
    if (this.spawnCooldownSec > 0) {
      return;
    }
    this.spawnNext(vector);
    const baseInterval = 1.65 / Math.max(0.15, safeFreq);
    this.spawnCooldownSec = baseInterval * (0.65 + Math.random() * 0.85);
  }

  private spawnNext(vector: MeteorVector): void {
    const slot = this.pool.find((item) => !item.active);
    if (slot === undefined) {
      return;
    }
    const origin = computeSpawnOrigin(this.width, this.height, vector);
    slot.active = true;
    slot.x = origin.x;
    slot.y = origin.y;
    slot.speed = 310 + Math.random() * 230;
    slot.length = 120 + Math.random() * 145;
    slot.headRadius = 5.2 + Math.random() * 4.4;
    slot.age = 0;
    slot.lifetime = 1.15 + Math.random() * 0.85;
    slot.peakOpacity = 0.76 + Math.random() * 0.24;
  }

  private stepAndDrawMeteor(
    ctx: CanvasRenderingContext2D,
    meteor: PooledMeteor,
    vector: MeteorVector,
    state: MeteorRenderState,
  ): void {
    if (!meteor.active) {
      return;
    }
    meteor.age += state.deltaSec;
    meteor.x += vector.dx * meteor.speed * state.deltaSec;
    meteor.y += vector.dy * meteor.speed * state.deltaSec;
    if (this.isExpired(meteor)) {
      meteor.active = false;
      return;
    }
    const progress = meteor.age / meteor.lifetime;
    const fadeIn = Math.min(1, progress / 0.16);
    const fadeOut = Math.min(1, (1 - progress) / 0.34);
    const alpha = meteor.peakOpacity * fadeIn * fadeOut * (1 - state.morningProgress * 0.42);
    if (alpha <= 0.01) {
      return;
    }
    const hx = meteor.x + state.parallaxX * 22;
    const hy = meteor.y + state.parallaxY * 16;
    const head: HeadPoint = { x: hx, y: hy, radius: meteor.headRadius };
    drawMeteorTail(ctx, {
      hx,
      hy,
      tx: hx - vector.dx * meteor.length,
      ty: hy - vector.dy * meteor.length,
      headRadius: meteor.headRadius,
      alpha,
      morningProgress: state.morningProgress,
    });
    drawMeteorHalo(ctx, head, alpha, state.morningProgress);
    drawFourPointHead(ctx, head, formatRgba(NIGHT_SKY_METEOR_PALETTE.headCore, alpha));
  }

  private isExpired(meteor: PooledMeteor): boolean {
    const margin = meteor.length + 40;
    return (
      meteor.age >= meteor.lifetime ||
      meteor.x < -margin ||
      meteor.x > this.width + margin ||
      meteor.y < -margin ||
      meteor.y > this.height + margin
    );
  }
}
