import enMessages from "../../locales/en.json";
import frMessages from "../../locales/fr.json";

export type Locale = "en" | "fr";

export const SITE_NAME = "pig.is";
export const LOCALES: readonly Locale[] = ["en", "fr"];
export const DEFAULT_LOCALE: Locale = "en";

type Messages = typeof enMessages;

type LeafKey<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? LeafKey<T[K], `${Prefix}${K}.`>
    : `${Prefix}${K}`;
}[keyof T & string];

export type MessageKey = LeafKey<Messages>;

const CATALOGS: Record<Locale, Messages> = {
  en: enMessages,
  fr: frMessages,
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "fr";
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === "en" ? "fr" : "en";
}

function isPlainRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null;
}

function readNestedValue(root: unknown, segments: readonly string[]): string | undefined {
  let current: unknown = root;
  for (const segment of segments) {
    if (!isPlainRecord(current) || !Object.hasOwn(current, segment)) {
      return undefined;
    }
    current = current[segment];
  }
  return typeof current === "string" ? current : undefined;
}

export function translate(locale: Locale, key: MessageKey): string {
  const segments = key.split(".");
  return readNestedValue(CATALOGS[locale], segments) ?? key;
}

export function createTranslator(locale: Locale): (key: MessageKey) => string {
  return (key: MessageKey) => translate(locale, key);
}

export function stripLocalePrefix(pathname: string): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const segments = normalized.split("/").filter((part) => part.length > 0);
  const rest = isLocale(segments[0]) ? segments.slice(1) : segments;
  if (rest.length === 0) {
    return "/";
  }
  return `/${rest.join("/")}/`;
}
