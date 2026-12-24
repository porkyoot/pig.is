import { CONSTELLATION_SPARKLE_COLORS } from "../tokens/constellationPalette";

type SparkleParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  rot: number;
};

type CollidableBubble = {
  readonly id: string;
  readonly radius: number;
  readonly x?: number | undefined;
  readonly y?: number | undefined;
  readonly vx?: number | undefined;
  readonly vy?: number | undefined;
};

type PositionedBubble = CollidableBubble & {
  readonly x: number;
  readonly y: number;
};

type StarDrawSpec = {
  readonly ctx: CanvasRenderingContext2D;
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly rot: number;
};

const MAX_PARTICLES = 48;
const PAIR_COOLDOWN_MS = 450;
const SOUND_COOLDOWN_MS = 115;
const MIN_CLOSING_SPEED = 0.28;
const CHIME_NOTES_HZ = [1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32, 2637.02] as const;

function isPositionedBubble(node: CollidableBubble | undefined): node is PositionedBubble {
  return node !== undefined && node.x !== undefined && node.y !== undefined;
}

function computeBumpCollision(
  a: PositionedBubble,
  b: PositionedBubble,
): { readonly midX: number; readonly midY: number; readonly speed: number } | null {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const contactDist = a.radius + b.radius + 14;
  const distSq = dx * dx + dy * dy;
  if (distSq >= contactDist * contactDist || distSq < 0.01) {
    return null;
  }
  const rvx = (b.vx ?? 0) - (a.vx ?? 0);
  const rvy = (b.vy ?? 0) - (a.vy ?? 0);
  const speed = -(dx * rvx + dy * rvy) / Math.sqrt(distSq);
  if (speed < MIN_CLOSING_SPEED) {
    return null;
  }
  return { midX: a.x + dx * 0.5, midY: a.y + dy * 0.5, speed };
}

function drawFourPointStar(spec: StarDrawSpec): void {
  const { ctx, x, y, r, rot } = spec;
  const inner = r * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = rot + (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : inner;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
}

export class ConstellationSparklePool {
  private readonly pool: SparkleParticle[] = [];
  private cursor = 0;
  private readonly pairCooldowns = new Map<string, number>();
  private audioCtx: AudioContext | null = null;
  private audioUnlocked = false;
  private lastChimeAt = 0;

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      this.pool.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 3,
        color: CONSTELLATION_SPARKLE_COLORS[0],
        rot: 0,
      });
    }
  }

  unlockAudio(): void {
    this.audioUnlocked = true;
    if (typeof window === "undefined") {
      return;
    }
    if (this.audioCtx === null && typeof window.AudioContext === "function") {
      this.audioCtx = new window.AudioContext();
    }
    if (this.audioCtx !== null && this.audioCtx.state === "suspended") {
      void this.audioCtx.resume();
    }
  }

  private playChime(nowMs: number, intensity: number): void {
    if (!this.audioUnlocked || this.audioCtx === null || this.audioCtx.state !== "running") {
      return;
    }
    if (nowMs - this.lastChimeAt < SOUND_COOLDOWN_MS) {
      return;
    }
    this.lastChimeAt = nowMs;
    const ctx = this.audioCtx;
    const t0 = ctx.currentTime;
    const baseFreq = CHIME_NOTES_HZ[Math.floor(nowMs) % CHIME_NOTES_HZ.length] ?? 1567.98;
    const peakGain = Math.min(0.045, 0.018 + intensity * 0.012);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, t0);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, t0 + 0.09);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.15);
  }

  spawnBurst(cx: number, cy: number, count = 5): void {
    for (let i = 0; i < count; i += 1) {
      const slot = this.pool[this.cursor];
      this.cursor = (this.cursor + 1) % MAX_PARTICLES;
      if (slot === undefined) {
        continue;
      }
      const angle = (Math.PI * 2 * i) / count + ((this.cursor * 0.73) % 1);
      const speed = 0.65 + ((this.cursor * 19) % 10) * 0.11;
      slot.x = cx;
      slot.y = cy;
      slot.vx = Math.cos(angle) * speed;
      slot.vy = Math.sin(angle) * speed;
      slot.maxLife = 24 + ((this.cursor * 7) % 14);
      slot.life = slot.maxLife;
      slot.size = 3.2 + ((this.cursor * 5) % 4) * 0.75;
      slot.color =
        CONSTELLATION_SPARKLE_COLORS[this.cursor % CONSTELLATION_SPARKLE_COLORS.length] ??
        CONSTELLATION_SPARKLE_COLORS[0];
      slot.rot = angle;
    }
  }

  detectCollisions(nodes: readonly CollidableBubble[], nowMs: number, reducedMotion: boolean): void {
    const active = nodes.filter(isPositionedBubble);
    for (let i = 0; i < active.length; i += 1) {
      const a = active[i];
      if (a === undefined) {
        continue;
      }
      this.scanNeighbors(a, active, i + 1, { nowMs, reducedMotion });
    }
  }

  private scanNeighbors(
    a: PositionedBubble,
    active: readonly PositionedBubble[],
    startIdx: number,
    opts: { readonly nowMs: number; readonly reducedMotion: boolean },
  ): void {
    for (let j = startIdx; j < active.length; j += 1) {
      const b = active[j];
      if (b !== undefined) {
        this.handlePair(a, b, opts);
      }
    }
  }

  private handlePair(
    a: PositionedBubble,
    b: PositionedBubble,
    opts: { readonly nowMs: number; readonly reducedMotion: boolean },
  ): void {
    const hit = computeBumpCollision(a, b);
    if (hit === null) {
      return;
    }
    const key = a.id < b.id ? `${a.id}|${b.id}` : `${b.id}|${a.id}`;
    if (opts.nowMs - (this.pairCooldowns.get(key) ?? 0) < PAIR_COOLDOWN_MS) {
      return;
    }
    this.pairCooldowns.set(key, opts.nowMs);
    if (!opts.reducedMotion) {
      this.spawnBurst(hit.midX, hit.midY, 5);
    }
    this.playChime(opts.nowMs, hit.speed);
  }

  renderAndStep(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const p of this.pool) {
      if (p.life <= 0) {
        continue;
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.rot += 0.06;
      p.life -= 1;
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      drawFourPointStar({ ctx, x: p.x, y: p.y, r: p.size * (0.65 + alpha * 0.55), rot: p.rot });
    }
    ctx.restore();
  }
}
