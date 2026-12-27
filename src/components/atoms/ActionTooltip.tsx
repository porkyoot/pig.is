import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export type TooltipPlacement = "top" | "bottom";
export type TooltipAlign = "center" | "end";

const LONG_PRESS_MS = 450;
const MOBILE_AUTO_HIDE_MS = 2200;
const TRIGGER_SELECTOR =
  'button, a[href], [role="switch"], m3e-button, m3e-switch, m3e-filter-chip, input, [tabindex="0"]';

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

function useSyncTriggerDescribedBy(anchorRef: RefObject<HTMLSpanElement | null>, tooltipId: string): void {
  useEffect(() => {
    const anchor = anchorRef.current;
    if (anchor === null) {
      return undefined;
    }
    const trigger = anchor.querySelector<HTMLElement>(TRIGGER_SELECTOR);
    if (trigger === null) {
      return undefined;
    }
    const existing = trigger.getAttribute("aria-describedby") ?? "";
    const tokens = existing.split(/\s+/).filter(Boolean);
    if (tokens.includes(tooltipId)) {
      return undefined;
    }
    trigger.setAttribute("aria-describedby", [...tokens, tooltipId].join(" "));
    return () => {
      const current = (trigger.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter((token) => token.length > 0 && token !== tooltipId);
      if (current.length > 0) {
        trigger.setAttribute("aria-describedby", current.join(" "));
      } else {
        trigger.removeAttribute("aria-describedby");
      }
    };
  }, [anchorRef, tooltipId]);
}

function bindDescribedByChild(
  children: ReactNode | ((tooltipId: string) => ReactNode),
  tooltipId: string,
): ReactNode {
  if (typeof children === "function") {
    return children(tooltipId);
  }
  if (!isValidElement(children) || typeof children.type !== "string") {
    return children;
  }
  const el = children as ReactElement<{ readonly "aria-describedby"?: string }>;
  const existing = el.props["aria-describedby"];
  const describedBy = existing ? `${existing} ${tooltipId}` : tooltipId;
  return cloneElement(el, { "aria-describedby": describedBy });
}

export function ActionTooltip({
  text,
  placement = "top",
  align = "center",
  children,
}: {
  readonly text: string;
  readonly placement?: TooltipPlacement;
  readonly align?: TooltipAlign;
  readonly children: ReactNode | ((tooltipId: string) => ReactNode);
}) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const open = useLongPressState(anchorRef);
  useSyncTriggerDescribedBy(anchorRef, tooltipId);

  return (
    <span
      ref={anchorRef}
      className="pig-tooltip-anchor"
      data-placement={placement}
      data-align={align === "end" ? "end" : undefined}
      data-open={open ? "true" : undefined}
    >
      {bindDescribedByChild(children, tooltipId)}
      <span id={tooltipId} role="tooltip" className="pig-tooltip-bubble">
        {text}
      </span>
    </span>
  );
}
