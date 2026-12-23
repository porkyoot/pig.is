import type { ConstellationGraphLink, ConstellationGraphNode } from "../domain/constellationGraph";
import type { Locale } from "../i18n/translator";
import { type BrandIconKey, getBrandIcon } from "../lib/brandIcons";
import { getHubMdiIcon } from "../lib/hubMdiIcons";
import { type ConstellationCanvasTheme, resolveBrandBubbleColors } from "../tokens/constellationPalette";

const ICON_VIEWBOX_SIZE = 24;
const LABEL_FONT_FAMILY = '"Boogaloo", ui-rounded, system-ui, sans-serif';
const pathCache = new Map<string, Path2D>();

function getCachedPath(cacheKey: string, svgPath: string): Path2D | null {
  if (typeof Path2D === "undefined") {
    return null;
  }
  const existing = pathCache.get(cacheKey);
  if (existing !== undefined) {
    return existing;
  }
  const compiled = new Path2D(svgPath);
  pathCache.set(cacheKey, compiled);
  return compiled;
}

function tracePlumpStarPath(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly cx: number;
  readonly cy: number;
  readonly outerR: number;
  readonly innerR: number;
  readonly points: number;
}) {
  const { ctx, cx, cy, outerR, innerR, points } = args;
  const total = points * 2;
  const verts: { readonly x: number; readonly y: number }[] = [];
  for (let i = 0; i < total; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const radius = i % 2 === 0 ? outerR : innerR;
    verts.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
  }
  const last = verts[total - 1];
  const first = verts[0];
  if (last === undefined || first === undefined) {
    return;
  }
  ctx.beginPath();
  ctx.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);
  for (let i = 0; i < total; i += 1) {
    const curr = verts[i];
    const next = verts[(i + 1) % total];
    if (curr !== undefined && next !== undefined) {
      ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2);
    }
  }
  ctx.closePath();
}

function drawPillLabel(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly theme: ConstellationCanvasTheme;
  readonly fontSize: number;
}) {
  const { ctx, text, x, y, theme, fontSize } = args;
  ctx.font = `400 ${fontSize}px ${LABEL_FONT_FAMILY}`;
  const boxW = ctx.measureText(text).width + 20;
  const boxH = fontSize + 10;
  ctx.save();
  ctx.fillStyle = theme.labelBg;
  ctx.strokeStyle = theme.bubbleStroke;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - boxW / 2, y - boxH / 2, boxW, boxH, boxH / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = theme.labelInk;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawScaledPath(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly path: Path2D | null;
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly fill: string;
}) {
  if (args.path === null) {
    return;
  }
  args.ctx.save();
  args.ctx.translate(args.x, args.y);
  args.ctx.scale(args.scale, args.scale);
  args.ctx.translate(-ICON_VIEWBOX_SIZE / 2, -ICON_VIEWBOX_SIZE / 2);
  args.ctx.fillStyle = args.fill;
  args.ctx.fill(args.path);
  args.ctx.restore();
}

function drawHubStar(
  ctx: CanvasRenderingContext2D,
  node: ConstellationGraphNode,
  theme: ConstellationCanvasTheme,
  hovered: boolean,
) {
  const x = node.x ?? 0;
  const y = node.y ?? 0;
  const r = hovered ? node.radius + 2.5 : node.radius;
  const orb = theme.hubs[node.hubTone];
  const grad = ctx.createRadialGradient(x - r * 0.2, y - r * 0.28, r * 0.14, x, y, r * 1.25);
  grad.addColorStop(0, orb.highlight);
  grad.addColorStop(0.58, orb.base);
  grad.addColorStop(1, orb.edge);

  ctx.save();
  tracePlumpStarPath({ ctx, cx: x, cy: y, outerR: r * 1.36, innerR: r * 0.72, points: 5 });
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = hovered ? 2.6 : 1.9;
  ctx.strokeStyle = hovered ? theme.bubbleHoverRing : theme.bubbleStroke;
  ctx.stroke();
  drawScaledPath({
    ctx,
    path: getCachedPath(`hub:${node.hubTone}`, getHubMdiIcon(node.hubTone).path),
    x,
    y: y + 1,
    scale: (r * 0.96) / ICON_VIEWBOX_SIZE,
    fill: orb.ink,
  });
  ctx.restore();
}

function drawSatelliteStar(
  ctx: CanvasRenderingContext2D,
  node: ConstellationGraphNode,
  theme: ConstellationCanvasTheme,
  hovered: boolean,
) {
  const x = node.x ?? 0;
  const y = node.y ?? 0;
  const r = hovered ? node.radius + 2.5 : node.radius;
  const brand = node.brandKey !== undefined ? getBrandIcon(node.brandKey) : undefined;
  const colors =
    brand !== undefined
      ? resolveBrandBubbleColors(brand.hex, theme)
      : { fill: theme.hubs[node.hubTone].base, glyph: theme.iconGlyphLight };

  ctx.save();
  tracePlumpStarPath({ ctx, cx: x, cy: y, outerR: r * 1.4, innerR: r * 0.64, points: 4 });
  ctx.fillStyle = colors.fill;
  ctx.fill();
  ctx.lineWidth = hovered ? 2.3 : 1.5;
  ctx.strokeStyle = hovered ? theme.bubbleHoverRing : theme.bubbleStroke;
  ctx.stroke();
  const brandPath =
    node.brandKey !== undefined
      ? getCachedPath(`brand:${node.brandKey}`, getBrandIcon(node.brandKey as BrandIconKey).path)
      : null;
  drawScaledPath({ ctx, path: brandPath, x, y, scale: (r * 0.88) / ICON_VIEWBOX_SIZE, fill: colors.glyph });
  ctx.restore();
}

export function drawHoveredNodeToast(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly node: ConstellationGraphNode | undefined;
  readonly theme: ConstellationCanvasTheme;
  readonly locale: Locale;
}) {
  const { ctx, node, theme, locale } = args;
  if (node === undefined) {
    return;
  }
  drawPillLabel({
    ctx,
    text: node.label[locale],
    x: node.x ?? 0,
    y: (node.y ?? 0) + (node.radius + 2.5) * 1.32 + 16,
    theme,
    fontSize: 13.5,
  });
}

export function drawConstellationNode(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly node: ConstellationGraphNode;
  readonly theme: ConstellationCanvasTheme;
  readonly hoveredId: string | null;
}) {
  const hovered = args.hoveredId === args.node.id;
  if (args.node.kind === "hub") {
    drawHubStar(args.ctx, args.node, args.theme, hovered);
    return;
  }
  drawSatelliteStar(args.ctx, args.node, args.theme, hovered);
}

type DrawableConstellationLink = Omit<ConstellationGraphLink, "source" | "target"> & {
  readonly source: ConstellationGraphNode | string | number;
  readonly target: ConstellationGraphNode | string | number;
};

export function drawConstellationLink(
  ctx: CanvasRenderingContext2D,
  link: DrawableConstellationLink,
  theme: ConstellationCanvasTheme,
) {
  if (typeof link.source !== "object" || typeof link.target !== "object") {
    return;
  }
  ctx.save();
  ctx.beginPath();
  if (link.dashed) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = theme.dashedLink;
    ctx.lineWidth = 1.6;
  } else {
    ctx.strokeStyle = theme.primaryLink;
    ctx.lineWidth = link.kind === "backbone" ? 2.1 : 1.5;
  }
  ctx.moveTo(link.source.x ?? 0, link.source.y ?? 0);
  ctx.lineTo(link.target.x ?? 0, link.target.y ?? 0);
  ctx.stroke();
  ctx.restore();
}
