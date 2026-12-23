import type { BrandIconKey } from "../lib/brandIcons";
import type { LocalizedString } from "../stores/uiStore";
import type { HubTone } from "../tokens/constellationPalette";

export type ConstellationEntry = {
  readonly id: string;
  readonly kind: "hub" | "satellite";
  readonly label: LocalizedString;
  readonly handle?: string | undefined;
  readonly url?: string | undefined;
  readonly copyText?: string | undefined;
  readonly brandKey?: BrandIconKey | undefined;
  readonly parentHub?: string | undefined;
  readonly secondaryHubs?: readonly string[] | undefined;
  readonly secondaryUrl?: string | undefined;
  readonly hubTone?: HubTone | undefined;
  readonly group: HubTone;
  readonly description?: LocalizedString | undefined;
};

export type ConstellationGraphNode = {
  readonly id: string;
  readonly kind: "hub" | "satellite";
  readonly label: LocalizedString;
  readonly handle: string | undefined;
  readonly url: string | undefined;
  readonly copyText: string | undefined;
  readonly brandKey: BrandIconKey | undefined;
  readonly secondaryUrl: string | undefined;
  readonly hubTone: HubTone;
  readonly radius: number;
  x?: number;
  y?: number;
};

export type ConstellationGraphLink = {
  readonly source: string;
  readonly target: string;
  readonly kind: "backbone" | "primary" | "secondary";
  readonly dashed: boolean;
};

type ConstellationGraphData = {
  readonly nodes: readonly ConstellationGraphNode[];
  readonly links: readonly ConstellationGraphLink[];
};

type SatelliteAction =
  | { readonly kind: "copy"; readonly text: string }
  | { readonly kind: "external"; readonly url: string }
  | { readonly kind: "internal"; readonly url: string }
  | { readonly kind: "none" };

type ConstellationHubGroup = {
  readonly hub: ConstellationEntry;
  readonly satellites: readonly ConstellationEntry[];
};

const HUB_RADIUS = 30;
const SATELLITE_RADIUS = 20;

const HUB_INITIAL_POSITIONS: Readonly<Record<string, { readonly x: number; readonly y: number }>> = {
  "hub-streaming": { x: -56, y: -44 },
  "hub-perso": { x: 56, y: -44 },
  "hub-gaming": { x: 56, y: 44 },
  "hub-creative": { x: -56, y: 44 },
};

const HUB_BACKBONE_PAIRS: readonly (readonly [string, string])[] = [
  ["hub-streaming", "hub-perso"],
  ["hub-perso", "hub-gaming"],
  ["hub-gaming", "hub-creative"],
  ["hub-creative", "hub-streaming"],
  ["hub-streaming", "hub-gaming"],
  ["hub-perso", "hub-creative"],
];

function computeInitialCoords(
  entry: ConstellationEntry,
  siblingIndex: number,
  siblingCount: number,
): { readonly x: number; readonly y: number } {
  const hubPos = HUB_INITIAL_POSITIONS[entry.id];
  if (entry.kind === "hub" && hubPos !== undefined) {
    return hubPos;
  }
  const parentPos = entry.parentHub !== undefined ? HUB_INITIAL_POSITIONS[entry.parentHub] : undefined;
  const baseX = parentPos?.x ?? 0;
  const baseY = parentPos?.y ?? 0;
  const baseAngle = Math.atan2(baseY, baseX);
  const spread = Math.PI * 0.72;
  const ratio = siblingCount <= 1 ? 0 : siblingIndex / (siblingCount - 1) - 0.5;
  const angle = baseAngle + ratio * spread;
  const orbitDist = 86;
  return {
    x: baseX + Math.cos(angle) * orbitDist,
    y: baseY + Math.sin(angle) * orbitDist,
  };
}

function toGraphNode(
  entry: ConstellationEntry,
  siblingIndex: number,
  siblingCount: number,
): ConstellationGraphNode {
  const coords = computeInitialCoords(entry, siblingIndex, siblingCount);
  return {
    id: entry.id,
    kind: entry.kind,
    label: entry.label,
    handle: entry.handle,
    url: entry.url,
    copyText: entry.copyText,
    brandKey: entry.brandKey,
    secondaryUrl: entry.secondaryUrl,
    hubTone: entry.hubTone ?? entry.group,
    radius: entry.kind === "hub" ? HUB_RADIUS : SATELLITE_RADIUS,
    x: coords.x,
    y: coords.y,
  };
}

function collectSatelliteLinks(
  entry: ConstellationEntry,
  nodeIds: ReadonlySet<string>,
): readonly ConstellationGraphLink[] {
  const links: ConstellationGraphLink[] = [];
  if (entry.parentHub !== undefined && nodeIds.has(entry.parentHub)) {
    links.push({
      source: entry.parentHub,
      target: entry.id,
      kind: "primary",
      dashed: false,
    });
  }
  for (const hubId of entry.secondaryHubs ?? []) {
    if (nodeIds.has(hubId)) {
      links.push({
        source: entry.id,
        target: hubId,
        kind: "secondary",
        dashed: true,
      });
    }
  }
  return links;
}

function buildGraphNodes(entries: readonly ConstellationEntry[]): readonly ConstellationGraphNode[] {
  const siblingTotals = new Map<string, number>();
  for (const entry of entries) {
    if (entry.kind === "satellite" && entry.parentHub !== undefined) {
      siblingTotals.set(entry.parentHub, (siblingTotals.get(entry.parentHub) ?? 0) + 1);
    }
  }
  const siblingCursors = new Map<string, number>();
  return entries.map((entry) => {
    const parent = entry.parentHub ?? "";
    const idx = siblingCursors.get(parent) ?? 0;
    const total = siblingTotals.get(parent) ?? 1;
    if (entry.kind === "satellite" && parent.length > 0) {
      siblingCursors.set(parent, idx + 1);
    }
    return toGraphNode(entry, idx, total);
  });
}

function buildBackboneLinks(nodeIds: ReadonlySet<string>): readonly ConstellationGraphLink[] {
  return HUB_BACKBONE_PAIRS.filter(([source, target]) => nodeIds.has(source) && nodeIds.has(target)).map(
    ([source, target]) => ({ source, target, kind: "backbone" as const, dashed: false }),
  );
}

export function buildConstellationGraph(entries: readonly ConstellationEntry[]): ConstellationGraphData {
  const nodes = buildGraphNodes(entries);
  const nodeIds = new Set(nodes.map((node) => node.id));
  const satelliteLinks = entries
    .filter((entry) => entry.kind === "satellite")
    .flatMap((entry) => collectSatelliteLinks(entry, nodeIds));

  return {
    nodes,
    links: [...buildBackboneLinks(nodeIds), ...satelliteLinks],
  };
}

export function groupConstellationByHub(
  entries: readonly ConstellationEntry[],
): readonly ConstellationHubGroup[] {
  const hubs = entries.filter((entry) => entry.kind === "hub");
  return hubs.map((hub) => ({
    hub,
    satellites: entries.filter((entry) => entry.kind === "satellite" && entry.parentHub === hub.id),
  }));
}

export function resolveSatelliteAction(entry: {
  readonly copyText?: string | undefined;
  readonly url?: string | undefined;
}): SatelliteAction {
  if (entry.copyText !== undefined && entry.copyText.length > 0) {
    return { kind: "copy", text: entry.copyText };
  }
  if (entry.url === undefined || entry.url.length === 0) {
    return { kind: "none" };
  }
  if (entry.url.startsWith("https://")) {
    return { kind: "external", url: entry.url };
  }
  if (entry.url.startsWith("/")) {
    return { kind: "internal", url: entry.url };
  }
  return { kind: "none" };
}
