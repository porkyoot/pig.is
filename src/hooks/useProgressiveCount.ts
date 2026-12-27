import { type RefObject, useEffect, useRef, useState } from "react";

export function useProgressiveCount(args: {
  readonly total: number;
  readonly batchSize: number;
  readonly resetKey: string;
}): {
  readonly limit: number;
  readonly viewportRef: RefObject<HTMLDivElement | null>;
  readonly sentinelRef: RefObject<HTMLDivElement | null>;
} {
  const { total, batchSize, resetKey } = args;
  const [state, setState] = useState({ key: resetKey, limit: batchSize });
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const limit = state.key === resetKey ? state.limit : batchSize;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (limit >= total || sentinel === null || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      (records) => {
        if (records.some((rec) => rec.isIntersecting)) {
          setState((prev) => {
            const base = prev.key === resetKey ? prev.limit : batchSize;
            return { key: resetKey, limit: Math.min(total, base + batchSize) };
          });
        }
      },
      { root: viewportRef.current, rootMargin: "160px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [batchSize, limit, resetKey, total]);

  return { limit, viewportRef, sentinelRef };
}
