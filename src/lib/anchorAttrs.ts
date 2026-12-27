export type AnchorTarget = "_blank" | "_self";

export function buildAnchorAttrs(args: {
  readonly target?: AnchorTarget | undefined;
  readonly onClick?: (() => void) | undefined;
}): Record<string, unknown> {
  const attrs: Record<string, unknown> = {};
  if (args.target !== undefined) {
    attrs.target = args.target;
  }
  if (args.target === "_blank") {
    attrs.rel = "noopener noreferrer";
  }
  if (args.onClick !== undefined) {
    attrs.onClick = args.onClick;
  }
  return attrs;
}
