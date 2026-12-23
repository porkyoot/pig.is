import { useStore } from "@nanostores/react";
import { useEffect, useMemo, useState } from "react";
import {
  type NightSkyFeatures,
  type NightSkyProps,
  type ResolvedNightSkyFeatures,
  resolveNightSkyFeatures,
  type SkyMode,
} from "../domain/nightSky";
import { useNightSkyChannel } from "../runtime/nightSkyChannel";
import { $auroraFx, $theme, initUiStore } from "../stores/uiStore";
import { useModeTransition } from "./useModeTransition";
import { useReducedMotion } from "./useReducedMotion";

export type ParallaxOffset = { readonly x: number; readonly y: number };

const ZERO_PARALLAX: ParallaxOffset = { x: 0, y: 0 };

function usePointerParallax(enabled: boolean): ParallaxOffset {
  const [offset, setOffset] = useState<ParallaxOffset>(ZERO_PARALLAX);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      setOffset(ZERO_PARALLAX);
      return undefined;
    }
    const onPointerMove = (event: PointerEvent): void => {
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [enabled]);

  return enabled ? offset : ZERO_PARALLAX;
}

function useResolvedFeatures(source: NightSkyFeatures | undefined): ResolvedNightSkyFeatures {
  const nebula = source?.nebula;
  const aurora = source?.aurora;
  const stars = source?.stars;
  const meteors = source?.meteors;
  const constellations = source?.constellations;
  const twinkle = source?.twinkle;
  const parallax = source?.parallax;

  return useMemo(
    () =>
      resolveNightSkyFeatures({
        ...(nebula !== undefined ? { nebula } : {}),
        ...(aurora !== undefined ? { aurora } : {}),
        ...(stars !== undefined ? { stars } : {}),
        ...(meteors !== undefined ? { meteors } : {}),
        ...(constellations !== undefined ? { constellations } : {}),
        ...(twinkle !== undefined ? { twinkle } : {}),
        ...(parallax !== undefined ? { parallax } : {}),
      }),
    [nebula, aurora, stars, meteors, constellations, twinkle, parallax],
  );
}

function resolveActiveSkyMode(args: {
  readonly syncChannel: boolean;
  readonly syncTheme: boolean;
  readonly channelMode: SkyMode;
  readonly themeMode: SkyMode;
  readonly propMode: SkyMode;
}): SkyMode {
  if (args.syncChannel) {
    return args.channelMode;
  }
  if (args.syncTheme) {
    return args.themeMode;
  }
  return args.propMode;
}

function readInitialThemeMode(storeTheme: "light" | "dark"): SkyMode {
  if (typeof document !== "undefined") {
    const domTheme = document.documentElement.dataset.theme;
    if (domTheme === "light" || domTheme === "dark") {
      return domTheme === "light" ? "morning" : "night";
    }
  }
  return storeTheme === "light" ? "morning" : "night";
}

function resolveSyncedSkyMode(ready: boolean, storeTheme: "light" | "dark"): SkyMode {
  if (ready) {
    return storeTheme === "light" ? "morning" : "night";
  }
  return readInitialThemeMode(storeTheme);
}

function applyHeavyFxMask(base: ResolvedNightSkyFeatures, heavyFxEnabled: boolean): ResolvedNightSkyFeatures {
  if (heavyFxEnabled) {
    return base;
  }
  return {
    nebula: false,
    aurora: false,
    stars: false,
    meteors: false,
    constellations: base.constellations,
    twinkle: false,
    parallax: false,
  };
}

function buildTransitionInput(args: {
  readonly mode: SkyMode;
  readonly durationMs: number;
  readonly heavyFxEnabled: boolean;
  readonly override: number | undefined;
}) {
  if (args.override !== undefined) {
    return { mode: args.mode, durationMs: args.durationMs, override: args.override };
  }
  return { mode: args.mode, durationMs: args.heavyFxEnabled ? args.durationMs : 0 };
}

export function useSyncedNightSkyState(args: {
  readonly syncChannel: boolean;
  readonly syncTheme: boolean;
  readonly mode: SkyMode;
  readonly morningProgressOverride: number | undefined;
  readonly features: NightSkyProps["features"];
  readonly transitionDurationMs: number;
}) {
  const reducedMotion = useReducedMotion();
  const channel = useNightSkyChannel();
  const theme = useStore($theme);
  const auroraFx = useStore($auroraFx);
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    if (args.syncTheme) {
      initUiStore();
      setThemeReady(true);
    }
  }, [args.syncTheme]);

  const heavyFxEnabled = args.syncTheme ? auroraFx : true;
  const activeMode = resolveActiveSkyMode({
    syncChannel: args.syncChannel,
    syncTheme: args.syncTheme,
    channelMode: channel.mode,
    themeMode: resolveSyncedSkyMode(themeReady, theme),
    propMode: args.mode,
  });
  const activeOverride = args.syncChannel ? channel.morningProgressOverride : args.morningProgressOverride;
  const baseFeatures = useResolvedFeatures(args.syncChannel ? channel.features : args.features);
  const resolvedFeatures = applyHeavyFxMask(baseFeatures, heavyFxEnabled);
  const transition = useModeTransition(
    buildTransitionInput({
      mode: activeMode,
      durationMs: args.transitionDurationMs,
      heavyFxEnabled,
      override: activeOverride,
    }),
  );
  const parallax = usePointerParallax(resolvedFeatures.parallax && !reducedMotion && heavyFxEnabled);
  return { reducedMotion, heavyFxEnabled, resolvedFeatures, transition, parallax };
}
