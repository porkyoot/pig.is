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
    readonly pdf: string;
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

declare module "*new-post.mjs" {
  export type ParsedNewPost = {
    readonly body: string;
    readonly title: string | undefined;
    readonly summaryFr: string | undefined;
    readonly tags: readonly string[];
    readonly images: ReadonlyArray<{ readonly src: string; readonly alt: string }>;
    readonly draft: boolean;
    readonly targets: {
      readonly bluesky: boolean;
      readonly discord: boolean;
      readonly telegram: boolean;
    };
  };

  export function formatIsoFilePrefix(date: Date): string;
  export function slugifyText(raw: string): string;
  export function parseNewPostArgs(argv: readonly string[]): ParsedNewPost;
  export function renderPostMarkdown(parsed: ParsedNewPost, now?: Date): string;
  export function createNewPostFile(
    argv: readonly string[],
    options?: { readonly postsDir?: string; readonly now?: Date },
  ): Promise<{ readonly fileName: string; readonly targetPath: string; readonly slug: string }>;
}

declare module "*crosspost-lib.mjs" {
  export const SITE_ORIGIN: string;
  export const PLATFORMS: readonly string[];
  export const BLUESKY_MAX_GRAPHEMES: number;

  export type CrosspostImage = { readonly src: string; readonly alt: string };
  export type CrosspostPost = {
    readonly slug: string;
    readonly publishedAt?: string;
    readonly title?: string | undefined;
    readonly canonicalPath?: string | undefined;
    readonly tags: readonly string[];
    readonly images?: readonly CrosspostImage[];
    readonly targets?: Record<string, boolean>;
    readonly body: string;
  };

  export function countGraphemes(text: string): number;
  export function trimToGraphemes(text: string, maxGraphemes: number): string;
  export function parseFrontmatterDocument(markdown: string): {
    readonly meta: {
      readonly publishedAt: string;
      readonly title: string | undefined;
      readonly summaryFr: string | undefined;
      readonly canonicalPath: string | undefined;
      readonly draft: boolean;
      readonly tags: readonly string[];
      readonly images: readonly CrosspostImage[];
      readonly targets: Record<string, boolean>;
    };
    readonly body: string;
  };
  export function buildCanonicalUrl(slug: string, canonicalPath?: string): string;
  export function formatPlatformMessage(post: CrosspostPost, platform: string): string;
  export function selectPendingTargets(
    post: { readonly slug: string; readonly targets: Record<string, boolean> },
    ledger: Record<string, Record<string, unknown>>,
    availablePlatforms: readonly string[],
  ): string[];
  export function loadMicroblogPostsFromDir(postsDir: string): Promise<CrosspostPost[]>;
  export function loadImageBuffers(
    images: readonly CrosspostImage[],
    publicDir: string,
  ): Promise<Array<{ readonly data: Uint8Array; readonly alt: string }>>;
}

declare module "*crosspost.mjs" {
  export function parseCrosspostCliArgs(argv: readonly string[]): {
    readonly dryRun: boolean;
    readonly slugFilter: string | undefined;
  };
  export function buildConfiguredStrategies(env: Record<string, string | undefined>): Map<string, unknown>;
  export function runCrosspost(options?: {
    readonly argv?: readonly string[];
    readonly env?: Record<string, string | undefined>;
    readonly postsDir?: string;
    readonly publicDir?: string;
    readonly ledgerPath?: string;
  }): Promise<{ readonly processed: number; readonly posted: number; readonly failed: number }>;
}
