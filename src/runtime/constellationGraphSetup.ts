import { forceCollide, forceX, forceY } from "d3-force";
import type { ForceGraphMethods, LinkObject, NodeObject } from "react-force-graph-2d";
import type { ConstellationGraphLink, ConstellationGraphNode } from "../domain/constellationGraph";
import type { Locale } from "../i18n/translator";
import type { ConstellationCanvasTheme } from "../tokens/constellationPalette";
import { drawConstellationLink, drawHoveredNodeToast } from "./constellationCanvas";
import type { ConstellationSparklePool } from "./constellationSparkles";

export type FgNode = NodeObject<ConstellationGraphNode>;
export type FgLink = LinkObject<ConstellationGraphNode, ConstellationGraphLink>;

export function configureConstellationForces(fg: ForceGraphMethods<FgNode, FgLink>): void {
  const collideForce = forceCollide<FgNode>((node) => (node.radius ?? 20) + 22).iterations(3);
  fg.d3Force("collide", collideForce);
  fg.d3Force(
    "x",
    forceX<FgNode>(0).strength((node) => (node.kind === "hub" ? 0.24 : 0.03)),
  );
  fg.d3Force(
    "y",
    forceY<FgNode>(0).strength((node) => (node.kind === "hub" ? 0.24 : 0.03)),
  );

  const charge = fg.d3Force("charge");
  if (charge !== undefined && typeof charge.strength === "function") {
    charge.strength(-205);
  }
  const linkForce = fg.d3Force("link");
  if (linkForce !== undefined && typeof linkForce.distance === "function") {
    linkForce.distance((link: FgLink) => {
      if (link.dashed) {
        return 128;
      }
      return link.kind === "backbone" ? 96 : 74;
    });
  }
  fg.d3ReheatSimulation();
}

export function paintConstellationPointerArea(
  node: FgNode,
  color: string,
  ctx: CanvasRenderingContext2D,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(node.x ?? 0, node.y ?? 0, node.radius * 1.25 + 6, 0, Math.PI * 2);
  ctx.fill();
}

export function paintConstellationLink(
  link: FgLink,
  ctx: CanvasRenderingContext2D,
  palette: ConstellationCanvasTheme,
): void {
  drawConstellationLink(
    ctx,
    {
      kind: link.kind,
      dashed: link.dashed,
      source: link.source ?? "",
      target: link.target ?? "",
    },
    palette,
  );
}

export function renderConstellationOverlay(args: {
  readonly ctx: CanvasRenderingContext2D;
  readonly nodes: readonly FgNode[];
  readonly hoveredNode: FgNode | undefined;
  readonly sparklePool: ConstellationSparklePool;
  readonly reducedMotion: boolean;
  readonly palette: ConstellationCanvasTheme;
  readonly locale: Locale;
}): void {
  args.sparklePool.detectCollisions(args.nodes, performance.now(), args.reducedMotion);
  args.sparklePool.renderAndStep(args.ctx);
  drawHoveredNodeToast({ ctx: args.ctx, node: args.hoveredNode, theme: args.palette, locale: args.locale });
}

function stripCanvasTouchAction(container: HTMLElement): void {
  const canvas = container.querySelector("canvas");
  if (canvas === null) {
    return;
  }
  const rawStyle = canvas.getAttribute("style");
  if (rawStyle?.includes("touch-action")) {
    canvas.setAttribute("style", rawStyle.replace(/touch-action\s*:[^;]+;?/gi, ""));
  }
}

export function observeCanvasTouchScrollUnlock(container: HTMLElement): () => void {
  stripCanvasTouchAction(container);
  const observer =
    typeof MutationObserver !== "undefined"
      ? new MutationObserver(() => stripCanvasTouchAction(container))
      : null;
  observer?.observe(container, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
  });
  return () => observer?.disconnect();
}
