import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from "react";

export type TooltipPlacement = "top" | "bottom";

const LONG_PRESS_MS = 450;
const MOBILE_AUTO_HIDE_MS = 2200;

function attachLongPressListeners(element: HTMLElement, onOpenChange: (open: boolean) => void): () => void {
  let pressTimer: number | null = null;
  let hideTimer: number | null = null;
  let triggered = false;

  const clearPending = () => {
    if (pressTimer !== null) {
      window.clearTimeout(pressTimer);
      pressTimer = null;
    }
  };
  const clearAll = () => {
    clearPending();
    if (hideTimer !== null) {
      window.clearTimeout(hideTimer);
      hideTimer = null;
    }
  };
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      return;
    }
    clearAll();
    triggered = false;
    pressTimer = window.setTimeout(() => {
      triggered = true;
      onOpenChange(true);
      hideTimer = window.setTimeout(() => onOpenChange(false), MOBILE_AUTO_HIDE_MS);
    }, LONG_PRESS_MS);
  };
  const onContextMenu = (event: MouseEvent) => {
    if (triggered) {
      event.preventDefault();
      triggered = false;
    }
  };

  element.addEventListener("pointerdown", onPointerDown);
  element.addEventListener("pointerup", clearPending);
  element.addEventListener("pointercancel", clearPending);
  element.addEventListener("contextmenu", onContextMenu);
  return () => {
    element.removeEventListener("pointerdown", onPointerDown);
    element.removeEventListener("pointerup", clearPending);
    element.removeEventListener("pointercancel", clearPending);
    element.removeEventListener("contextmenu", onContextMenu);
    clearAll();
  };
}

function useLongPressState(anchorRef: RefObject<HTMLSpanElement | null>): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = anchorRef.current;
    if (element === null) {
      return;
    }
    return attachLongPressListeners(element, setOpen);
  }, [anchorRef]);

  return open;
}

export function ActionTooltip({
  text,
  placement = "top",
  children,
}: {
  readonly text: string;
  readonly placement?: TooltipPlacement;
  readonly children: ReactNode;
}) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const open = useLongPressState(anchorRef);

  return (
    <span
      ref={anchorRef}
      className="pig-tooltip-anchor"
      data-placement={placement}
      data-open={open ? "true" : undefined}
    >
      {children}
      <span id={tooltipId} role="tooltip" className="pig-tooltip-bubble">
        {text}
      </span>
    </span>
  );
}
