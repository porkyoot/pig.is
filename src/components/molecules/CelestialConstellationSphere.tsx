import { useEffect, useMemo, useRef, useState } from "react";
import { css } from "../../../styled-system/css";
import { typography } from "../../../styled-system/recipes";
import type { MarkingDetailItem } from "../../config/refExpressionsCatalog";
import {
  clampSphereFov,
  clampSpherePitch,
  DEFAULT_SPHERE_CAMERA,
  SKY_SPHERE_PLACEMENTS,
  type SkySphereCamera,
} from "../../domain/celestialSphere";
import { useSkySphereControls } from "../../hooks/useSkySphereControls";
import type { Locale } from "../../i18n/translator";
import {
  type HitTarget,
  renderCelestialSkySphere,
  type SkySpriteEntry,
} from "../../runtime/celestialSphereRenderer";
import { type LocalizedString, t } from "../../stores/uiStore";
import { Chip } from "../atoms/Chip";
import { IconButton } from "../atoms/IconButton";
import { FlatConstellationDialog } from "./FlatConstellationDialog";

const stackStyle = css({ display: "flex", flexDirection: "column", gap: "3" });

const COPY = {
  sphereAria: {
    fr: "Sphère céleste interactive des constellations et de l'étoile ventrale",
    en: "Interactive celestial sky sphere of constellations and belly star",
  },
  hint: {
    fr: "Glisse pour explorer la voûte · Molette ou +/- pour zoomer · Clique une constellation pour copier ou enregistrer l'image à plat.",
    en: "Drag to explore the sky dome · Scroll or +/- to zoom · Click any constellation to copy or save its flat image.",
  },
  zoomIn: { fr: "Zoomer dans la voûte", en: "Zoom into sky sphere" },
  zoomOut: { fr: "Dézoomer la voûte", en: "Zoom out sky sphere" },
  resetView: { fr: "Recentrer sur la galaxie", en: "Recenter on galaxy" },
} as const satisfies Record<string, LocalizedString>;

function useLoadedSpriteImages(items: readonly MarkingDetailItem[]) {
  const [loadedMap, setLoadedMap] = useState<Readonly<Record<string, HTMLImageElement>>>({});
  useEffect(() => {
    let active = true;
    const map: Record<string, HTMLImageElement> = {};
    for (const item of items) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (active) {
          map[item.id] = img;
          setLoadedMap({ ...map });
        }
      };
      img.src = item.imageSrc;
    }
    return () => {
      active = false;
    };
  }, [items]);
  return loadedMap;
}

function useSkySphereCanvas(args: {
  readonly camera: SkySphereCamera;
  readonly sprites: readonly SkySpriteEntry[];
  readonly hoveredId: string | null;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitsRef = useRef<readonly HitTarget[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width || 560));
    const h = Math.max(260, Math.floor(rect.height || 360));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (ctx === null) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hitsRef.current = renderCelestialSkySphere({
      ctx,
      width: w,
      height: h,
      camera: args.camera,
      sprites: args.sprites,
      hoveredId: args.hoveredId,
    });
  }, [args.camera, args.sprites, args.hoveredId]);

  return { canvasRef, hitsRef };
}

function renderSphereControls(
  locale: Locale,
  setCamera: React.Dispatch<React.SetStateAction<SkySphereCamera>>,
) {
  return (
    <div className="pig-ref-skySphereControls">
      <IconButton
        ariaLabel={t(COPY.zoomIn, locale)}
        iconName="add"
        variant="tonal"
        onClick={() => setCamera((p) => ({ ...p, fovDeg: clampSphereFov(p.fovDeg - 12) }))}
      />
      <IconButton
        ariaLabel={t(COPY.zoomOut, locale)}
        iconName="remove"
        variant="tonal"
        onClick={() => setCamera((p) => ({ ...p, fovDeg: clampSphereFov(p.fovDeg + 12) }))}
      />
      <IconButton
        ariaLabel={t(COPY.resetView, locale)}
        iconName="restart_alt"
        variant="tonal"
        onClick={() => setCamera(DEFAULT_SPHERE_CAMERA)}
      />
    </div>
  );
}

function renderQuickJumpChips(args: {
  readonly items: readonly MarkingDetailItem[];
  readonly locale: Locale;
  readonly selectedId: string | null;
  readonly onFocus: (id: string) => void;
}) {
  return (
    <div className="hub-profile__chipsRow">
      {args.items.map((item) => (
        <Chip
          key={item.id}
          label={t(item.label, args.locale)}
          iconName={item.iconName}
          tone={item.id === "belly-star" ? "accent" : "secondary"}
          selected={args.selectedId === item.id}
          onClick={() => args.onFocus(item.id)}
        />
      ))}
    </div>
  );
}

function buildSkySprites(
  items: readonly MarkingDetailItem[],
  locale: Locale,
  loadedImages: Readonly<Record<string, HTMLImageElement>>,
): readonly SkySpriteEntry[] {
  return SKY_SPHERE_PLACEMENTS.flatMap((placement) => {
    const match = items.find((item) => item.id === placement.id);
    if (match === undefined) {
      return [];
    }
    return [
      { id: match.id, label: t(match.label, locale), image: loadedImages[match.id] ?? null, placement },
    ];
  });
}

export function CelestialConstellationSphere({
  items,
  locale,
}: {
  readonly items: readonly MarkingDetailItem[];
  readonly locale: Locale;
}) {
  const [camera, setCamera] = useState<SkySphereCamera>(DEFAULT_SPHERE_CAMERA);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const loadedImages = useLoadedSpriteImages(items);
  const sprites = useMemo(() => buildSkySprites(items, locale, loadedImages), [items, locale, loadedImages]);
  const { canvasRef, hitsRef } = useSkySphereCanvas({ camera, sprites, hoveredId });
  const pointer = useSkySphereControls({ hitsRef, setCamera, setHoveredId, setSelectedId });
  const activeItem = selectedId !== null ? (items.find((item) => item.id === selectedId) ?? null) : null;

  const focusPlacement = (id: string) => {
    const p = SKY_SPHERE_PLACEMENTS.find((entry) => entry.id === id);
    if (p !== undefined) {
      setCamera((prev) => ({ ...prev, yaw: p.raRad, pitch: clampSpherePitch(p.decRad) }));
    }
    setSelectedId(id);
  };

  return (
    <div className={stackStyle}>
      <div className="pig-ref-skySphereWrap">
        <canvas
          ref={canvasRef}
          className="pig-ref-skySphereCanvas"
          data-hovering={String(hoveredId !== null)}
          aria-label={t(COPY.sphereAria, locale)}
          {...pointer}
          onPointerLeave={() => setHoveredId(null)}
        />
        {renderSphereControls(locale, setCamera)}
      </div>
      <p className={typography({ role: "label" })}>{t(COPY.hint, locale)}</p>
      {renderQuickJumpChips({ items, locale, selectedId, onFocus: focusPlacement })}
      <FlatConstellationDialog item={activeItem} locale={locale} onClose={() => setSelectedId(null)} />
    </div>
  );
}
