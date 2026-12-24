import { projectSpherePoint, type SkySphereCamera } from "../domain/celestialSphere";
import { CELESTIAL_SPHERE_PALETTE as P } from "../tokens/celestialSpherePalette";

export type SphereCanvasViewport = {
  readonly ctx: CanvasRenderingContext2D;
  readonly camera: SkySphereCamera;
  readonly width: number;
  readonly height: number;
};

type BgStar = { readonly ra: number; readonly dec: number; readonly r: number; readonly color: string };

const BG_STARS: readonly BgStar[] = Array.from({ length: 160 }, (_, i) => {
  const golden = i * 2.399963229728653;
  const z = 1 - ((i + 0.5) / 160) * 2;
  const colors = [P.starTintA, P.starTintB, P.starTintC, P.starTintD];
  return {
    ra: golden % (Math.PI * 2),
    dec: Math.asin(z),
    r: 0.75 + (i % 4) * 0.42,
    color: colors[i % colors.length] ?? P.starTintA,
  };
});

export function drawDomeBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    width * 0.08,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.72,
  );
  grad.addColorStop(0, P.domeCenter);
  grad.addColorStop(0.62, P.domeMid);
  grad.addColorStop(1, P.domeEdge);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function strokeProjectedPolyline(
  vp: SphereCanvasViewport,
  points: readonly { readonly ra: number; readonly dec: number }[],
): void {
  vp.ctx.beginPath();
  let penDown = false;
  for (const pt of points) {
    const p = projectSpherePoint({
      raRad: pt.ra,
      decRad: pt.dec,
      camera: vp.camera,
      width: vp.width,
      height: vp.height,
    });
    if (!p.visible) {
      penDown = false;
      continue;
    }
    if (!penDown) {
      vp.ctx.moveTo(p.x, p.y);
      penDown = true;
    } else {
      vp.ctx.lineTo(p.x, p.y);
    }
  }
  vp.ctx.stroke();
}

export function drawSphereGrid(vp: SphereCanvasViewport): void {
  vp.ctx.save();
  vp.ctx.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    const dec = (lat * Math.PI) / 180;
    vp.ctx.strokeStyle = lat === 0 ? P.equatorStroke : P.gridStroke;
    const pts = Array.from({ length: 49 }, (_, s) => ({ ra: (s / 48) * Math.PI * 2, dec }));
    strokeProjectedPolyline(vp, pts);
  }
  vp.ctx.strokeStyle = P.gridStroke;
  for (let lon = 0; lon < 12; lon += 1) {
    const ra = (lon / 12) * Math.PI * 2;
    const pts = Array.from({ length: 25 }, (_, s) => ({ ra, dec: ((s - 12) / 12) * Math.PI * 0.46 }));
    strokeProjectedPolyline(vp, pts);
  }
  vp.ctx.restore();
}

export function drawBackgroundStars(vp: SphereCanvasViewport): void {
  vp.ctx.save();
  for (const star of BG_STARS) {
    const pt = projectSpherePoint({
      raRad: star.ra,
      decRad: star.dec,
      camera: vp.camera,
      width: vp.width,
      height: vp.height,
    });
    if (!pt.visible || pt.x < -8 || pt.x > vp.width + 8 || pt.y < -8 || pt.y > vp.height + 8) {
      continue;
    }
    vp.ctx.globalAlpha = Math.min(0.95, 0.35 + pt.depth * 0.6);
    vp.ctx.fillStyle = star.color;
    vp.ctx.beginPath();
    vp.ctx.arc(pt.x, pt.y, star.r, 0, Math.PI * 2);
    vp.ctx.fill();
  }
  vp.ctx.restore();
}

function drawSpiralArm(ctx: CanvasRenderingContext2D, arm: number, radius: number): void {
  ctx.strokeStyle = arm === 0 ? P.galaxyArmA : P.galaxyCore;
  ctx.lineWidth = Math.max(2, radius * 0.08);
  ctx.beginPath();
  for (let s = 0; s <= 28; s += 1) {
    const t = s / 28;
    const angle = arm * Math.PI + t * Math.PI * 2.1;
    const r = t * radius * 1.32;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (s === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();
}

export function drawBellyGalaxy(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.34);
  ctx.scale(1.45, 0.72);
  const grad = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius * 1.6);
  grad.addColorStop(0, P.galaxyCore);
  grad.addColorStop(0.38, P.galaxyArmA);
  grad.addColorStop(0.7, P.galaxyArmB);
  grad.addColorStop(1, P.galaxyOuter);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.6, 0, Math.PI * 2);
  ctx.fill();
  drawSpiralArm(ctx, 0, radius);
  drawSpiralArm(ctx, 1, radius);
  ctx.restore();
}
