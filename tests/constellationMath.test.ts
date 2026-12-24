import { describe, expect, it } from "vitest";
import {
  buildConstellationGraph,
  type ConstellationEntry,
  groupConstellationByHub,
  resolveSatelliteAction,
} from "../src/domain/constellationGraph";
import {
  buildStarGlyphPath,
  CONSTELLATION_VIEWBOX,
  CORNER_CONSTELLATIONS,
  resolveConstellationSegments,
} from "../src/domain/constellations";

describe("constellations SVG glyph & segment geometry", () => {
  it("builds exact 4-point quadratic star paths and clamps tiny or non-finite radii", () => {
    expect(buildStarGlyphPath(10, 20, 10, 4)).toBe(
      "M 10 10 Q 12.2 17.8 20 20 Q 12.2 22.2 10 30 Q 7.8 22.2 0 20 Q 7.8 17.8 10 10 Z",
    );
    expect(buildStarGlyphPath(0, 0, 0.1, 4)).toBe(
      "M 0 -0.5 Q 0.11 -0.11 0.5 0 Q 0.11 0.11 0 0.5 Q -0.11 0.11 -0.5 0 Q -0.11 -0.11 0 -0.5 Z",
    );
    expect(buildStarGlyphPath(0, 0, Number.NaN, 4)).toBe(
      "M 0 -1 Q 0.22 -0.22 1 0 Q 0.22 0.22 0 1 Q -0.22 0.22 -1 0 Q -0.22 -0.22 0 -1 Z",
    );
  });

  it("builds exact 5-point star polygon paths with 0.42 inner radius", () => {
    const path = buildStarGlyphPath(50, 50, 10, 5);
    const tokens = path.split(" ");
    expect(tokens[0]).toBe("M");
    expect(tokens[1]).toBe("50");
    expect(tokens[2]).toBe("40");
    expect(tokens[3]).toBe("L");
    const expectedX1 = Number((50 + Math.cos(-Math.PI / 2 + Math.PI / 5) * 4.2).toFixed(2));
    const expectedY1 = Number((50 + Math.sin(-Math.PI / 2 + Math.PI / 5) * 4.2).toFixed(2));
    expect(tokens[4]).toBe(String(expectedX1));
    expect(tokens[5]).toBe(String(expectedY1));
    expect(path.endsWith(" Z")).toBe(true);
    expect(path.match(/\bL\b/g)).toHaveLength(9);
  });

  it("resolves valid constellation segments, validates all 4 corner specs, and skips dangling edges", () => {
    expect(CONSTELLATION_VIEWBOX).toEqual({ width: 1000, height: 562, attr: "0 0 1000 562" });
    expect(CORNER_CONSTELLATIONS.map((c) => [c.id, c.corner, c.stars.length, c.edges.length])).toEqual([
      ["ursa-dipper", "top-left", 7, 7],
      ["southern-diamond", "bottom-left", 6, 6],
      ["celestial-crown", "top-right", 12, 11],
      ["dawn-antennas", "bottom-right", 6, 6],
    ]);
    for (const spec of CORNER_CONSTELLATIONS) {
      const phases = new Set(spec.stars.map((s) => s.phase));
      expect(phases).toEqual(new Set(["fast", "base", "slow"]));
      for (const star of spec.stars) {
        expect(star.id.length).toBeGreaterThan(2);
        expect(star.radius).toBeGreaterThan(5);
        expect(star.x).toBeGreaterThan(50);
        expect(star.y).toBeGreaterThan(50);
      }
    }
    const sample = CORNER_CONSTELLATIONS[0];
    expect(sample).toBeDefined();
    if (sample !== undefined) {
      const segs = resolveConstellationSegments({
        ...sample,
        edges: [
          ...sample.edges,
          { id: "missing-from", from: "nope", to: "tl-1" },
          { id: "missing-to", from: "tl-1", to: "nope" },
        ],
      });
      expect(segs).toHaveLength(sample.edges.length);
      expect(segs[0]).toEqual({ id: "tl-e1", x1: 84, y1: 66, x2: 106, y2: 98 });
    }
  });
});

describe("constellationGraph coordinates, links, grouping & actions", () => {
  const entries: readonly ConstellationEntry[] = [
    {
      id: "hub-streaming",
      kind: "hub",
      label: { fr: "Stream", en: "Stream" },
      group: "streaming",
    },
    {
      id: "hub-perso",
      kind: "hub",
      label: { fr: "Perso", en: "Perso" },
      hubTone: "perso",
      group: "perso",
    },
    {
      id: "sat-a",
      kind: "satellite",
      label: { fr: "A", en: "A" },
      parentHub: "hub-streaming",
      secondaryHubs: ["hub-perso", "hub-missing"],
      url: "https://twitch.tv/porkyoot",
      group: "streaming",
    },
    {
      id: "sat-b",
      kind: "satellite",
      label: { fr: "B", en: "B" },
      parentHub: "hub-streaming",
      copyText: "porkyoot",
      group: "streaming",
    },
    {
      id: "sat-orphan",
      kind: "satellite",
      label: { fr: "Orphan", en: "Orphan" },
      parentHub: "hub-unknown",
      group: "perso",
    },
  ];

  it("computes exact hub/satellite coordinates, radii, backbone & secondary links", () => {
    const graph = buildConstellationGraph(entries);
    const byId = new Map(graph.nodes.map((n) => [n.id, n]));

    expect(byId.get("hub-streaming")).toMatchObject({ radius: 30, x: -56, y: -44, hubTone: "streaming" });
    expect(byId.get("hub-perso")).toMatchObject({ radius: 30, x: 56, y: -44, hubTone: "perso" });

    const baseAngle = Math.atan2(-44, -56);
    const halfSpread = (Math.PI * 0.72) / 2;
    const satA = byId.get("sat-a");
    const satB = byId.get("sat-b");
    expect(satA?.radius).toBe(20);
    expect(satA?.x).toBeCloseTo(-56 + Math.cos(baseAngle - halfSpread) * 86, 6);
    expect(satA?.y).toBeCloseTo(-44 + Math.sin(baseAngle - halfSpread) * 86, 6);
    expect(satB?.x).toBeCloseTo(-56 + Math.cos(baseAngle + halfSpread) * 86, 6);
    expect(satB?.y).toBeCloseTo(-44 + Math.sin(baseAngle + halfSpread) * 86, 6);

    const orphan = byId.get("sat-orphan");
    expect(orphan?.x).toBeCloseTo(86, 6);
    expect(orphan?.y).toBeCloseTo(0, 6);

    expect(graph.links).toEqual([
      { source: "hub-streaming", target: "hub-perso", kind: "backbone", dashed: false },
      { source: "hub-streaming", target: "sat-a", kind: "primary", dashed: false },
      { source: "sat-a", target: "hub-perso", kind: "secondary", dashed: true },
      { source: "hub-streaming", target: "sat-b", kind: "primary", dashed: false },
    ]);
  });

  it("groups satellites under their hubs and resolves all satellite action variants", () => {
    const grouped = groupConstellationByHub(entries);
    expect(grouped).toHaveLength(2);
    expect(grouped[0]?.satellites.map((s) => s.id)).toEqual(["sat-a", "sat-b"]);
    expect(grouped[1]?.satellites).toEqual([]);

    expect(resolveSatelliteAction({ copyText: "porkyoot", url: "https://x.com" })).toEqual({
      kind: "copy",
      text: "porkyoot",
    });
    expect(resolveSatelliteAction({ copyText: "", url: "https://pig.is" })).toEqual({
      kind: "external",
      url: "https://pig.is",
    });
    expect(resolveSatelliteAction({ url: "/gaming/" })).toEqual({
      kind: "internal",
      url: "/gaming/",
    });
    expect(resolveSatelliteAction({ url: "http://insecure.test" })).toEqual({ kind: "none" });
    expect(resolveSatelliteAction({ url: "" })).toEqual({ kind: "none" });
    expect(resolveSatelliteAction({})).toEqual({ kind: "none" });
  });
});
