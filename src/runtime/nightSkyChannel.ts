import { useSyncExternalStore } from "react";
import {
  DEFAULT_NIGHT_SKY_FEATURES,
  NIGHT_SKY_DEFAULTS,
  type NightSkyFeatureKey,
  type ResolvedNightSkyFeatures,
  type SkyMode,
} from "../domain/nightSky";

type NightSkyChannelState = {
  readonly mode: SkyMode;
  readonly morningProgressOverride: number | undefined;
  readonly features: ResolvedNightSkyFeatures;
};

const INITIAL_STATE: NightSkyChannelState = {
  mode: NIGHT_SKY_DEFAULTS.mode,
  morningProgressOverride: undefined,
  features: DEFAULT_NIGHT_SKY_FEATURES,
};

const CHANNEL_EVENT = "pig:night-sky-channel";
const CHANNEL_STORAGE_KEY = Symbol.for("pig.nightSkyChannelState");

function readState(): NightSkyChannelState {
  if (typeof document === "undefined") {
    return INITIAL_STATE;
  }
  const stored = Reflect.get(document.documentElement, CHANNEL_STORAGE_KEY) as
    | NightSkyChannelState
    | undefined;
  return stored ?? INITIAL_STATE;
}

function writeState(next: NightSkyChannelState): void {
  if (typeof document !== "undefined") {
    Reflect.set(document.documentElement, CHANNEL_STORAGE_KEY, next);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CHANNEL_EVENT));
  }
}

function subscribe(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  window.addEventListener(CHANNEL_EVENT, listener);
  return () => window.removeEventListener(CHANNEL_EVENT, listener);
}

export function useNightSkyChannel(): NightSkyChannelState {
  return useSyncExternalStore(subscribe, readState, () => INITIAL_STATE);
}

export function setNightSkyChannelMode(mode: SkyMode): void {
  const prev = readState();
  writeState({ ...prev, mode, morningProgressOverride: undefined });
}

export function setNightSkyChannelProgress(override: number | undefined): void {
  const prev = readState();
  writeState({ ...prev, morningProgressOverride: override });
}

export function setNightSkyChannelFeature(key: NightSkyFeatureKey, enabled: boolean): void {
  const prev = readState();
  writeState({
    ...prev,
    features: { ...prev.features, [key]: enabled },
  });
}

export function resetNightSkyChannel(): void {
  writeState(INITIAL_STATE);
}
