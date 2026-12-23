import type { LocalizedString } from "../stores/uiStore";

type SetupGearColorCategory = "white" | "pink-gold" | "black" | "grey";
type SetupGearFunctionalCategory = "compute-display" | "audio-stream" | "input-deco";

export type SetupGearEntry = {
  readonly id: string;
  readonly index: number;
  readonly productName: string;
  readonly brand: string;
  readonly colorCategory: SetupGearColorCategory;
  readonly functionalCategory: SetupGearFunctionalCategory;
  readonly featuresList: readonly string[];
  readonly productUrl: string;
  readonly localImage: string;
  readonly hotspotSlot: string;
  readonly hotspot: {
    readonly x: number;
    readonly y: number;
  };
};

export type VrRigCard = {
  readonly id: string;
  readonly iconName: string;
  readonly category: LocalizedString;
  readonly title: string;
  readonly detail: LocalizedString;
};

export type SystemEnvEntry = {
  readonly id: string;
  readonly key: string;
  readonly value: LocalizedString;
};

export type SetupVrSystemData = {
  readonly vrItems: readonly VrRigCard[];
  readonly vrNarrative: LocalizedString;
  readonly terminalPrompt: string;
  readonly terminalCommand: string;
  readonly systemEntries: readonly SystemEnvEntry[];
};
