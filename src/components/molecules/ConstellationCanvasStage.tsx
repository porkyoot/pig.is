import { forceCollide, forceX, forceY } from "d3-force";
import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D, { type ForceGraphMethods, type LinkObject, type NodeObject } from "react-force-graph-2d";
import {
  buildConstellationGraph,
  type ConstellationEntry,
  type ConstellationGraphLink,
  type ConstellationGraphNode,
} from "../../domain/constellationGraph";
import type { ThemeMode } from "../../domain/preferences";
import type { Locale } from "../../i18n/translator";
import {
  drawConstellationLink,
  drawConstellationNode,
  drawHoveredNodeToast,
} from "../../runtime/constellationCanvas";
import { getConstellationTheme } from "../../tokens/constellationPalette";

type FgNode = NodeObject<ConstellationGraphNode>;
type FgLink = LinkObject<ConstellationGraphNode, ConstellationGraphLink>;

const DEFAULT_SIZE = { width: 560, height: 560 };

function configureSimulationForces(fg: ForceGraphMethods<FgNode, FgLink>) {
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

function useContainerSize(ref: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState(DEFAULT_SIZE);

  useEffect(() => {
    const el = ref.current;
    if (el === null) {
      return undefined;
    }
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    };
    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(el);
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [ref]);

  return size;
}

function paintNodePointerArea(node: FgNode, color: string, ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(node.x ?? 0, node.y ?? 0, node.radius * 1.25 + 6, 0, Math.PI * 2);
  ctx.fill();
}

function useHoverFreeze() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const onNodeHover = useCallback((node: FgNode | null, prev: FgNode | null) => {
    if (prev !== null) {
      delete prev.fx;
      delete prev.fy;
    }
    if (node !== null) {
      if (node.x !== undefined && node.y !== undefined) {
        node.fx = node.x;
        node.fy = node.y;
      }
      setHoveredId(node.id);
      return;
    }
    setHoveredId(null);
  }, []);
  return { hoveredId, onNodeHover };
}

function useGraphFitEffects(
  fgRef: RefObject<ForceGraphMethods<FgNode, FgLink> | undefined>,
  nodeCount: number,
  size: { readonly width: number; readonly height: number },
) {
  useEffect(() => {
    if (fgRef.current !== undefined && nodeCount > 0) {
      configureSimulationForces(fgRef.current);
    }
  }, [fgRef, nodeCount]);

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) {
      return undefined;
    }
    const raf = window.requestAnimationFrame(() => fgRef.current?.zoomToFit(240, 32));
    return () => window.cancelAnimationFrame(raf);
  }, [fgRef, size.width, size.height]);
}

function paintGraphLink(
  link: FgLink,
  ctx: CanvasRenderingContext2D,
  palette: ReturnType<typeof getConstellationTheme>,
) {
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

function useBuiltGraphData(entries: readonly ConstellationEntry[]) {
  return useMemo(() => {
    const built = buildConstellationGraph(entries);
    return { nodes: built.nodes.map((n) => ({ ...n })), links: built.links.map((l) => ({ ...l })) };
  }, [entries]);
}

export function ConstellationCanvasStage({
  entries,
  locale,
  theme,
  onSelectNode,
}: {
  readonly entries: readonly ConstellationEntry[];
  readonly locale: Locale;
  readonly theme: ThemeMode;
  readonly onSelectNode: (node: ConstellationGraphNode) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fgRef = useRef<ForceGraphMethods<FgNode, FgLink> | undefined>(undefined);
  const size = useContainerSize(containerRef);
  const { hoveredId, onNodeHover } = useHoverFreeze();
  const palette = useMemo(() => getConstellationTheme(theme), [theme]);
  const graphData = useBuiltGraphData(entries);
  const hoveredNode = hoveredId !== null ? graphData.nodes.find((node) => node.id === hoveredId) : undefined;

  useGraphFitEffects(fgRef, graphData.nodes.length, size);

  return (
    <div ref={containerRef} className="hub-constellation__stage">
      <ForceGraph2D<ConstellationGraphNode, ConstellationGraphLink>
        ref={fgRef}
        width={size.width}
        height={size.height}
        graphData={graphData}
        backgroundColor={palette.canvasBg}
        d3VelocityDecay={0.34}
        d3AlphaDecay={0.025}
        warmupTicks={40}
        cooldownTicks={140}
        nodeCanvasObject={(node, ctx) => drawConstellationNode({ ctx, node, theme: palette, hoveredId })}
        nodePointerAreaPaint={paintNodePointerArea}
        linkCanvasObject={(link, ctx) => paintGraphLink(link, ctx, palette)}
        onNodeHover={onNodeHover}
        onNodeClick={onSelectNode}
        onRenderFramePost={(ctx) => drawHoveredNodeToast({ ctx, node: hoveredNode, theme: palette, locale })}
        onEngineStop={() => fgRef.current?.zoomToFit(320, 32)}
        showPointerCursor={(obj) => obj !== undefined}
      />
    </div>
  );
}
