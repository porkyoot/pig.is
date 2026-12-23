export type FancyBorderSemanticColor =
  | "primary"
  | "secondary"
  | "tertiary"
  | "primaryContainer"
  | "secondaryContainer"
  | "tertiaryContainer"
  | "error";

export type FancyBorderHost = {
  readonly style?: {
    readonly setProperty: (name: string, value: string) => void;
    readonly removeProperty?: (name: string) => string;
  };
};

const COLOR_HEX_VAR: Readonly<Record<FancyBorderSemanticColor, string>> = {
  primary: "var(--colors-primary)",
  secondary: "var(--colors-secondary)",
  tertiary: "var(--colors-tertiary)",
  primaryContainer: "var(--colors-primary-container)",
  secondaryContainer: "var(--colors-secondary-container)",
  tertiaryContainer: "var(--colors-tertiary-container)",
  error: "var(--colors-error)",
};

function setOrRemove(
  style: NonNullable<FancyBorderHost["style"]>,
  key: string,
  value: string | null,
): void {
  if (value === null) {
    style.removeProperty?.(key);
    return;
  }
  style.setProperty(key, value);
}

export function syncFancyBorderHost(
  host: FancyBorderHost | null,
  spec: {
    readonly borderWidth?: number | undefined;
    readonly shineDuration?: number | undefined;
    readonly colors?: readonly FancyBorderSemanticColor[] | undefined;
  },
): void {
  const style = host?.style;
  if (style === undefined) {
    return;
  }
  setOrRemove(
    style,
    "--fancy-border-width",
    spec.borderWidth !== undefined && spec.borderWidth > 0 ? `${spec.borderWidth}px` : null,
  );
  setOrRemove(
    style,
    "--fancy-border-duration",
    spec.shineDuration !== undefined && spec.shineDuration > 0 ? `${spec.shineDuration}s` : null,
  );
  const first = spec.colors?.[0];
  if (first === undefined) {
    setOrRemove(style, "--fancy-border-color-1", null);
    setOrRemove(style, "--fancy-border-color-2", null);
    setOrRemove(style, "--fancy-border-color-3", null);
    return;
  }
  const second = spec.colors?.[1] ?? first;
  const third = spec.colors?.[2] ?? second;
  setOrRemove(style, "--fancy-border-color-1", COLOR_HEX_VAR[first]);
  setOrRemove(style, "--fancy-border-color-2", COLOR_HEX_VAR[second]);
  setOrRemove(style, "--fancy-border-color-3", COLOR_HEX_VAR[third]);
}
