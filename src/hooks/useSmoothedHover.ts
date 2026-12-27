import { useEffect, useRef, useState } from "react";

type HoverSource = "map" | "legend";
type HoverState = { readonly id: string; readonly source: HoverSource } | null;

const HOVER_LEAVE_DELAY_MS = 55;

export function useSmoothedHover(): {
  readonly hovered: HoverState;
  readonly enter: (id: string, source: HoverSource) => void;
  readonly leave: (id: string) => void;
} {
  const [hovered, setHovered] = useState<HoverState>(null);
  const leaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  const enter = (id: string, source: HoverSource) => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHovered({ id, source });
  };

  const leave = (id: string) => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }
    leaveTimerRef.current = window.setTimeout(() => {
      setHovered((prev) => (prev?.id === id ? null : prev));
      leaveTimerRef.current = null;
    }, HOVER_LEAVE_DELAY_MS);
  };

  return { hovered, enter, leave };
}
