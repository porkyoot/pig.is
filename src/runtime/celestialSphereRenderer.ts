import { projectSpherePoint, type SkySphereCamera, type SkySpherePlacement } from "../domain/celestialSphere";
import { CELESTIAL_SPHERE_PALETTE as P } from "../tokens/celestialSpherePalette";
import {
  drawBackgroundStars,
  drawBellyGalaxy,
  drawDomeBackdrop,
  drawSphereGrid,
  type SphereCanvasViewport,
} from "./celestialSphereDome";

export type SkySpriteEntry = {
  readonly id: string;
  readonly label: string;
  readonly image: HTMLImageElement | null;
  readonly placement: SkySpherePlacement;
};

export type HitTarget = {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
};

function drawToastLabel(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly hovered: boolean;
}): void {
  const { ctx, text, x, y, hovered } = args;
  ctx.save();
  ctx.font = '700 12.5px "Sniglet", system-ui, sans-serif';
  const boxW = ctx.measureText(text).width + 18;
  const boxH = 24;
  ctx.fillStyle = hovered ? P.toastHoverBg : P.toastBg;
  ctx.strokeStyle = hovered ? P.toastHoverBorder : P.toastBorder;
  ctx.lineWidth = hovered ? 1.8 : 1.1;
  ctx.beginPath();
  ctx.roundRect(x - boxW * 0.5, y - boxH * 0.5, boxW, boxH, boxH * 0.5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = P.toastInk;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawSpriteImage(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly image: HTMLImageElement | null;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}): void {
  const { ctx, image, x, y, radius } = args;
  if (!image?.complete || image.naturalWidth <= 0) {
    return;
  }
  const aspect = image.naturalWidth / image.naturalHeight;
  const maxSpan = radius * 1.72;
  const drawW = aspect >= 1 ? maxSpan : maxSpan * aspect;
  const drawH = aspect >= 1 ? maxSpan / aspect : maxSpan;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
}

function isWithinViewport(x: number, y: number, radius: number, vp: SphereCanvasViewport): boolean {
  return (
    x + radius >= -40 && x - radius <= vp.width + 40 && y + radius >= -40 && y - radius <= vp.height + 40
  );
}

function drawSkySprite(args: {
  readonly vp: SphereCanvasViewport;
  readonly entry: SkySpriteEntry;
  readonly hovered: boolean;
}): HitTarget | null {
  const { vp, entry, hovered } = args;
  const pt = projectSpherePoint({
    raRad: entry.placement.raRad,
    decRad: entry.placement.decRad,
    camera: vp.camera,
    width: vp.width,
    height: vp.height,
  });
  const radius = Math.max(26, Math.min(92, pt.scale * 0.16 * entry.placement.scale));
  if (!pt.visible || !isWithinViewport(pt.x, pt.y, radius, vp)) {
    return null;
  }
  if (entry.placement.inGalaxy) {
    drawBellyGalaxy(vp.ctx, pt.x, pt.y, radius);
  }
  vp.ctx.save();
  const glow = vp.ctx.createRadialGradient(pt.x, pt.y, radius * 0.15, pt.x, pt.y, radius * 1.18);
  glow.addColorStop(0, P.nodeGlow);
  glow.addColorStop(1, P.galaxyOuter);
  vp.ctx.fillStyle = glow;
  vp.ctx.beginPath();
  vp.ctx.arc(pt.x, pt.y, radius * 1.18, 0, Math.PI * 2);
  vp.ctx.fill();
  drawSpriteImage({ ctx: vp.ctx, image: entry.image, x: pt.x, y: pt.y, radius });
  vp.ctx.strokeStyle = hovered ? P.nodeHoverRing : P.nodeRing;
  vp.ctx.lineWidth = hovered ? 2.2 : 1.1;
  vp.ctx.beginPath();
  vp.ctx.arc(pt.x, pt.y, radius * 0.96, 0, Math.PI * 2);
  vp.ctx.stroke();
  vp.ctx.restore();
  drawToastLabel({ ctx: vp.ctx, text: entry.label, x: pt.x, y: pt.y + radius + 16, hovered });
  return { id: entry.id, x: pt.x, y: pt.y, radius };
}

export function renderCelestialSkySphere(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly camera: SkySphereCamera;
  readonly sprites: readonly SkySpriteEntry[];
  readonly hoveredId: string | null;
}): readonly HitTarget[] {
  const vp: SphereCanvasViewport = {
    ctx: args.ctx,
    camera: args.camera,
    width: args.width,
    height: args.height,
  };
  drawDomeBackdrop(vp.ctx, vp.width, vp.height);
  drawSphereGrid(vp);
  drawBackgroundStars(vp);
  const hits: HitTarget[] = [];
  for (const entry of args.sprites) {
    const hit = drawSkySprite({ vp, entry, hovered: args.hoveredId === entry.id });
    if (hit !== null) {
      hits.push(hit);
    }
  }
  return hits;
}
