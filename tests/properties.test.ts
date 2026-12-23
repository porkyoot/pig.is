import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { pickRandomIndex } from "../src/domain/hub";
import { parseAcceptLanguage, parseCookieLocale, serializeLocaleCookie } from "../src/domain/preferences";
import {
  countItemsByCategory,
  filterSetupItems,
  SETUP_CATEGORIES,
  type SetupCategory,
  type SetupColor,
  type SetupItem,
  wrapGalleryIndex,
} from "../src/domain/setup";
import { type Locale, stripLocalePrefix } from "../src/i18n/translator";

const arbLocale = fc.constantFrom<Locale>("en", "fr");
const arbCategory = fc.constantFrom<SetupCategory>("audio", "peripherals", "compute", "mounts_desk", "decor");
const arbColor = fc.constantFrom<SetupColor>("white", "pink", "black");

const arbSetupItem: fc.Arbitrary<SetupItem> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 32 }),
  brand: fc.string({ minLength: 1, maxLength: 16 }),
  brandId: fc.constant("wobkey" as const),
  category: arbCategory,
  color: arbColor,
  iconName: fc.constant("keyboard"),
  hotspotSlot: fc.constant("keyboard" as const),
  features: fc.array(fc.string({ minLength: 1, maxLength: 24 }), { minLength: 1, maxLength: 3 }),
  productUrl: fc.constant("https://pig.is"),
  images: fc.constant(["/images/setup/items/wobkey-zen-65-01.png"]),
});

describe("algebraic property-based invariants (fast-check)", () => {
  it("pickRandomIndex is total over all floats (incl. NaN/Inf) and never repeats currentIndex", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -10, max: 50 }),
        fc.integer({ min: -10, max: 50 }),
        fc.double({ noDefaultInfinity: false, noNaN: false }),
        (length, current, rand) => {
          const picked = pickRandomIndex(length, current, rand);
          expect(Number.isInteger(picked)).toBe(true);
          if (length <= 1) {
            expect(picked).toBe(0);
          } else {
            expect(picked).toBeGreaterThanOrEqual(0);
            expect(picked).toBeLessThan(length);
            if (current >= 0 && current < length) {
              expect(picked).not.toBe(current);
            }
          }
        },
      ),
    );
  });

  it("pickRandomIndex distributes probability mass uniformly across all N - 1 alternatives", () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 12 }), fc.nat(), (length, rawCurrent) => {
        const current = rawCurrent % length;
        const samplesPerSlot = 8;
        const totalSamples = (length - 1) * samplesPerSlot;
        const histogram = new Map<number, number>();

        for (let i = 0; i < totalSamples; i += 1) {
          const u = (i + 0.5) / totalSamples;
          const chosen = pickRandomIndex(length, current, u);
          histogram.set(chosen, (histogram.get(chosen) ?? 0) + 1);
        }

        expect(histogram.has(current)).toBe(false);
        expect(histogram.size).toBe(length - 1);
        for (const count of histogram.values()) {
          expect(count).toBe(samplesPerSlot);
        }
      }),
    );
  });

  it("wrapGalleryIndex obeys cyclic group bounds, inverse, and additive homomorphism", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -500, max: 500 }),
        fc.integer({ min: -500, max: 500 }),
        fc.integer({ min: -500, max: 500 }),
        fc.integer({ min: 1, max: 60 }),
        (current, d1, d2, total) => {
          const step1 = wrapGalleryIndex(current, d1, total);
          expect(step1).toBeGreaterThanOrEqual(0);
          expect(step1).toBeLessThan(total);
          expect(Object.is(step1, -0)).toBe(false);

          const roundtrip = wrapGalleryIndex(step1, -d1, total);
          expect(roundtrip).toBe(wrapGalleryIndex(current, 0, total));

          const composed = wrapGalleryIndex(step1, d2, total);
          expect(composed).toBe(wrapGalleryIndex(current, d1 + d2, total));
        },
      ),
    );
  });

  it("stripLocalePrefix is idempotent and always produces canonical locale-free paths", () => {
    const arbSegment = fc.stringMatching(/^[a-z0-9_-]{1,12}$/);
    fc.assert(
      fc.property(
        fc.option(arbLocale, { nil: undefined }),
        fc.array(arbSegment, { minLength: 0, maxLength: 4 }),
        (prefix, tail) => {
          const nonLocaleTail = tail.filter((s) => s !== "en" && s !== "fr");
          const raw = `/${[...(prefix ? [prefix] : []), ...nonLocaleTail].join("/")}`;
          const once = stripLocalePrefix(raw);
          const twice = stripLocalePrefix(once);

          expect(twice).toBe(once);
          expect(once.startsWith("/")).toBe(true);
          expect(once.startsWith("/en/")).toBe(false);
          expect(once.startsWith("/fr/")).toBe(false);
        },
      ),
    );
  });

  it("countItemsByCategory partitions items and matches category filter cardinalities", () => {
    fc.assert(
      fc.property(fc.array(arbSetupItem, { maxLength: 30 }), (items) => {
        const counts = countItemsByCategory(items);
        const sumParts =
          counts.audio + counts.peripherals + counts.compute + counts.mounts_desk + counts.decor;

        expect(counts.all).toBe(items.length);
        expect(sumParts).toBe(items.length);

        for (const category of SETUP_CATEGORIES) {
          const filtered = filterSetupItems(items, { category, color: "all", query: "" });
          expect(filtered).toHaveLength(counts[category]);
        }
      }),
    );
  });

  it("serializeLocaleCookie / parseCookieLocale roundtrip and Accept-Language respects weights", () => {
    fc.assert(
      fc.property(
        arbLocale,
        fc.integer({ min: 55, max: 100 }),
        fc.integer({ min: 1, max: 50 }),
        (winner, highPct, lowPct) => {
          expect(parseCookieLocale(serializeLocaleCookie(winner))).toBe(winner);

          const loser: Locale = winner === "fr" ? "en" : "fr";
          const qHigh = (highPct / 100).toFixed(2);
          const qLow = (lowPct / 100).toFixed(2);
          const header = `${loser};q=${qLow}, ${winner};q=${qHigh}`;
          expect(parseAcceptLanguage(header)).toBe(winner);
        },
      ),
    );
  });
});
