declare module "*sync-setup-csv.mjs" {
  export type SetupCsvRow = Record<string, string>;

  export type SyncedGearEntry = {
    readonly id: string;
    readonly index: number;
    readonly productName: string;
    readonly brand: string;
    readonly colorCategory: "white" | "pink-gold" | "black" | "grey";
    readonly functionalCategory: "compute-display" | "audio-stream" | "input-deco";
    readonly featuresList: readonly string[];
    readonly productUrl: string;
    readonly localImage: string;
    readonly hotspotSlot: string;
    readonly hotspot: {
      readonly x: number;
      readonly y: number;
    };
  };

  export function parseCsvRows(csvText: string): SetupCsvRow[];
  export function slugifyProduct(name: string): string;
  export function detectColorCategory(productName: string): "white" | "pink-gold" | "black" | "grey";
  export function detectFunctionalCategory(
    productName: string,
  ): "compute-display" | "audio-stream" | "input-deco";
  export function splitFeaturesList(mainFeatures: string): string[];
  export function buildGearCatalog(
    rows: readonly SetupCsvRow[],
    existingGear?: ReadonlyArray<{
      readonly id: string;
      readonly hotspot?: { readonly x: number; readonly y: number };
    }>,
    useDownloadedDir?: boolean,
  ): SyncedGearEntry[];
  export function syncSetupCsv(options?: {
    readonly inputPath?: string;
    readonly outputPath?: string;
    readonly gearDir?: string;
    readonly downloadImages?: boolean;
  }): Promise<SyncedGearEntry[]>;
}
