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

declare module "*export-refsheet.mjs" {
  export const VIEWPORT_WIDTH: number;
  export const VIEWPORT_HEIGHT: number;
  export const DEVICE_SCALE_FACTOR: number;
  export const EXPECTED_PNG_WIDTH: number;
  export const EXPECTED_PNG_HEIGHT: number;
  export const EXPORT_LOCALES: readonly string[];

  export type ExportMetrics = {
    readonly scrollWidth: number;
    readonly scrollHeight: number;
    readonly brokenImages: readonly string[];
    readonly swatchCount: number;
    readonly expressionCount: number;
  };

  export type RefsheetAssetEntry = {
    readonly locale: string;
    readonly png: string;
    readonly pngWidth: number;
    readonly pngHeight: number;
    readonly pngBytes: number;
    readonly pdf: string;
    readonly pdfBytes: number;
  };

  export function buildExportFileName(locale: string, ext: "png" | "pdf"): string;
  export function resolveMimeType(filePath: string): string;
  export function resolveSafeDistPath(distDir: string, rawUrlPath: string): string | null;
  export function startStaticDistServer(
    distDir: string,
  ): Promise<{ readonly origin: string; readonly close: () => Promise<void> }>;
  export function parsePngDimensions(pngBuffer: Buffer): { readonly width: number; readonly height: number };
  export function validatePdfBuffer(pdfBuffer: Buffer): void;
  export function validateExportMetrics(locale: string, metrics: ExportMetrics): void;
  export function exportRefSheets(options?: {
    readonly distDir?: string;
    readonly locales?: readonly string[];
    readonly launchBrowser?: () => Promise<unknown>;
  }): Promise<{ readonly aspectRatio: string; readonly assets: readonly RefsheetAssetEntry[] }>;
}
