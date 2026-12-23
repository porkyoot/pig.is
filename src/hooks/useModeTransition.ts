import { useEffect, useRef, useState } from "react";
import {
  clampUnit,
  easeInOutCubic,
  NIGHT_SKY_DEFAULTS,
  resolveTargetProgress,
  type SkyMode,
} from "../domain/nightSky";
import { useReducedMotion } from "./useReducedMotion";

type ModeTransitionOptions = {
  readonly mode: SkyMode;
  readonly durationMs?: number;
  readonly override?: number;
};

type ModeTransitionResult = {
  readonly progress: number;
  readonly isTransitioning: boolean;
};

function startProgressRaf(
  startValue: number,
  target: number,
  durationMs: number,
  onTick: (value: number, done: boolean) => void,
): () => void {
  let rafId = 0;
  let startTime: number | null = null;

  const step = (timestamp: number): void => {
    if (startTime === null) {
      startTime = timestamp;
    }
    const raw = clampUnit((timestamp - startTime) / durationMs);
    if (raw < 1) {
      onTick(startValue + (target - startValue) * easeInOutCubic(raw), false);
      rafId = window.requestAnimationFrame(step);
      return;
    }
    onTick(target, true);
  };

  rafId = window.requestAnimationFrame(step);
  return () => window.cancelAnimationFrame(rafId);
}

export function useModeTransition(options: ModeTransitionOptions): ModeTransitionResult {
  const { mode, durationMs = NIGHT_SKY_DEFAULTS.transitionDurationMs, override } = options;
  const reducedMotion = useReducedMotion();
  const target = resolveTargetProgress(mode);
  const initialValue = override !== undefined ? clampUnit(override) : target;

  const [progress, setProgress] = useState<number>(initialValue);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const currentRef = useRef<number>(initialValue);

  useEffect(() => {
    if (override !== undefined) {
      const clamped = clampUnit(override);
      currentRef.current = clamped;
      setProgress(clamped);
      setIsTransitioning(false);
      return undefined;
    }

    const startValue = currentRef.current;
    if (reducedMotion || durationMs <= 0 || Math.abs(target - startValue) < 0.0005) {
      currentRef.current = target;
      setProgress(target);
      setIsTransitioning(false);
      return undefined;
    }

    setIsTransitioning(true);
    return startProgressRaf(startValue, target, durationMs, (next, done) => {
      currentRef.current = next;
      setProgress(next);
      if (done) {
        setIsTransitioning(false);
      }
    });
  }, [target, durationMs, override, reducedMotion]);

  if (override !== undefined) {
    return { progress: clampUnit(override), isTransitioning: false };
  }
  return { progress, isTransitioning };
}
