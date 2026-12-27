import type { LocalizedString } from "../stores/uiStore";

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
  readonly iconName?: string | undefined;
  readonly value: LocalizedString;
};

export type SoftwareAppEntry = {
  readonly name: string;
  readonly icon?: string | undefined;
  readonly url?: string | undefined;
  readonly source: "flatpak" | "pacman";
  readonly note: LocalizedString;
};

export type SoftwareGroup = {
  readonly id: string;
  readonly iconName: string;
  readonly tone: "primary" | "secondary" | "tertiary" | "accent";
  readonly title: LocalizedString;
  readonly apps: readonly SoftwareAppEntry[];
};

export type SetupVrSystemData = {
  readonly vrItems: readonly VrRigCard[];
  readonly vrNarrative: LocalizedString;
  readonly terminalPrompt: string;
  readonly terminalCommand: string;
  readonly systemEntries: readonly SystemEnvEntry[];
  readonly softwareGroups?: readonly SoftwareGroup[] | undefined;
};
