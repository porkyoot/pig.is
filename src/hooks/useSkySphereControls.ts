import { type PointerEvent, useRef, type WheelEvent } from "react";
import { clampSphereFov, clampSpherePitch, type SkySphereCamera } from "../domain/celestialSphere";
import type { HitTarget } from "../runtime/celestialSphereRenderer";

function findHitTarget(hits: readonly HitTarget[], x: number, y: number): HitTarget | undefined {
  for (let i = hits.length - 1; i >= 0; i -= 1) {
    const h = hits[i];
    if (h === undefined) {
      continue;
    }
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= (h.radius + 10) * (h.radius + 10)) {
      return h;
    }
  }
  return undefined;
}

type DragState = { active: boolean; moved: boolean; x: number; y: number };

function applySphereDrag(
  drag: DragState,
  clientX: number,
  clientY: number,
  setCamera: React.Dispatch<React.SetStateAction<SkySphereCamera>>,
) {
  const dx = clientX - drag.x;
  const dy = clientY - drag.y;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
    drag.moved = true;
  }
  drag.x = clientX;
  drag.y = clientY;
  setCamera((prev) => ({
    ...prev,
    yaw: prev.yaw - dx * 0.0055,
    pitch: clampSpherePitch(prev.pitch + dy * 0.0045),
  }));
}

export function useSkySphereControls(args: {
  readonly hitsRef: { readonly current: readonly HitTarget[] };
  readonly setCamera: React.Dispatch<React.SetStateAction<SkySphereCamera>>;
  readonly setHoveredId: (id: string | null) => void;
  readonly setSelectedId: (id: string) => void;
}) {
  const dragRef = useRef<DragState>({ active: false, moved: false, x: 0, y: 0 });

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { active: true, moved: false, x: event.clientX, y: event.clientY };
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.active) {
      applySphereDrag(dragRef.current, event.clientX, event.clientY, args.setCamera);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const hit = findHitTarget(args.hitsRef.current, event.clientX - rect.left, event.clientY - rect.top);
    args.setHoveredId(hit?.id ?? null);
  };

  const onPointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    const wasClick = dragRef.current.active && !dragRef.current.moved;
    dragRef.current.active = false;
    if (!wasClick) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const hit = findHitTarget(args.hitsRef.current, event.clientX - rect.left, event.clientY - rect.top);
    if (hit !== undefined) {
      args.setSelectedId(hit.id);
    }
  };

  const onWheel = (event: WheelEvent<HTMLCanvasElement>) => {
    if (!event.ctrlKey && !event.metaKey) {
      return;
    }
    event.preventDefault();
    args.setCamera((prev) => ({ ...prev, fovDeg: clampSphereFov(prev.fovDeg + event.deltaY * 0.04) }));
  };

  return { onPointerDown, onPointerMove, onPointerUp, onWheel };
}
