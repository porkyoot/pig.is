import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";
import {
  buildConstellationGraph,
  type ConstellationEntry,
  type ConstellationGraphLink,
  type ConstellationGraphNode,
} from "../../domain/constellationGraph";
import type { ThemeMode } from "../../domain/preferences";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import type { Locale } from "../../i18n/translator";
import { drawConstellationNode } from "../../runtime/constellationCanvas";
import {
  configureConstellationForces,
  type FgLink,
  type FgNode,
  observeCanvasTouchScrollUnlock,
  paintConstellationLink,
  paintConstellationPointerArea,
  renderConstellationOverlay,
} from "../../runtime/constellationGraphSetup";
import { ConstellationSparklePool } from "../../runtime/constellationSparkles";
import { getConstellationTheme } from "../../tokens/constellationPalette";

const DEFAULT_SIZE = { width: 560, height: 560 };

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
      configureConstellationForces(fgRef.current);
    }
  }, [fgRef, nodeCount]);

  useEffect(() => {
    if (size.width <= 0 || size.height <= 0) {
      return undefined;
    }
    const raf = window.requestAnimationFrame(() => fgRef.current?.zoomToFit(240, 14));
    return () => window.cancelAnimationFrame(raf);
  }, [fgRef, size.width, size.height]);
}

function useBuiltGraphData(entries: readonly ConstellationEntry[]) {
  return useMemo(() => {
    const built = buildConstellationGraph(entries);
    return { nodes: built.nodes.map((n) => ({ ...n })), links: built.links.map((l) => ({ ...l })) };
  }, [entries]);
}

function useSparklePool(): ConstellationSparklePool {
  const poolRef = useRef<ConstellationSparklePool | null>(null);
  if (poolRef.current === null) {
    poolRef.current = new ConstellationSparklePool();
  }
  return poolRef.current;
}

function detectCoarsePointer(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches
  );
}

type StageDataState = {
  readonly fgRef: RefObject<ForceGraphMethods<FgNode, FgLink> | undefined>;
  readonly size: { readonly width: number; readonly height: number };
  readonly graphData: { readonly nodes: FgNode[]; readonly links: FgLink[] };
  readonly palette: ReturnType<typeof getConstellationTheme>;
  readonly hoveredId: string | null;
  readonly hoveredNode: FgNode | undefined;
  readonly sparklePool: ConstellationSparklePool;
  readonly reducedMotion: boolean;
  readonly isCoarsePointer: boolean;
  readonly locale: Locale;
};

function useReleaseCanvasTouchLock(containerRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    return container === null ? undefined : observeCanvasTouchScrollUnlock(container);
  }, [containerRef]);
}

function renderForceGraphStage(
  state: StageDataState,
  onNodeHover: (node: FgNode | null, prev: FgNode | null) => void,
  onSelectNode: (node: ConstellationGraphNode) => void,
) {
  const paintOverlay = (ctx: CanvasRenderingContext2D) =>
    renderConstellationOverlay({
      ctx,
      nodes: state.graphData.nodes,
      hoveredNode: state.hoveredNode,
      sparklePool: state.sparklePool,
      reducedMotion: state.reducedMotion,
      palette: state.palette,
      locale: state.locale,
    });

  return (
    <ForceGraph2D<ConstellationGraphNode, ConstellationGraphLink>
      ref={state.fgRef}
      width={state.size.width}
      height={state.size.height}
      graphData={state.graphData}
      backgroundColor={state.palette.canvasBg}
      d3VelocityDecay={0.34}
      d3AlphaDecay={0.025}
      warmupTicks={40}
      cooldownTicks={140}
      nodeCanvasObject={(node, ctx) =>
        drawConstellationNode({ ctx, node, theme: state.palette, hoveredId: state.hoveredId })
      }
      nodePointerAreaPaint={paintConstellationPointerArea}
      linkCanvasObject={(link, ctx) => paintConstellationLink(link, ctx, state.palette)}
      onNodeHover={onNodeHover}
      onNodeClick={onSelectNode}
      onNodeDrag={() => state.sparklePool.unlockAudio()}
      onRenderFramePost={paintOverlay}
      onEngineStop={() => state.fgRef.current?.zoomToFit(320, 14)}
      enableNodeDrag={!state.isCoarsePointer}
      enableZoomInteraction={false}
      enablePanInteraction={false}
      showPointerCursor={(obj) => obj !== undefined}
    />
  );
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
  const sparklePool = useSparklePool();
  const reducedMotion = useReducedMotion();
  const [isCoarsePointer] = useState(detectCoarsePointer);
  const size = useContainerSize(containerRef);
  const { hoveredId, onNodeHover } = useHoverFreeze();
  const palette = useMemo(() => getConstellationTheme(theme), [theme]);
  const graphData = useBuiltGraphData(entries);
  const hoveredNode = hoveredId !== null ? graphData.nodes.find((node) => node.id === hoveredId) : undefined;

  useGraphFitEffects(fgRef, graphData.nodes.length, size);
  useReleaseCanvasTouchLock(containerRef);

  return (
    <div
      ref={containerRef}
      className="hub-constellation__stage"
      onPointerDown={() => sparklePool.unlockAudio()}
    >
      {renderForceGraphStage(
        {
          fgRef,
          size,
          graphData,
          palette,
          hoveredId,
          hoveredNode,
          sparklePool,
          reducedMotion,
          isCoarsePointer,
          locale,
        },
        onNodeHover,
        onSelectNode,
      )}
    </div>
  );
}
