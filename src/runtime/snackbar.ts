type SnackbarTone = "success" | "info" | "accent";

type SnackbarPayload = {
  readonly text: string;
  readonly iconName?: string;
  readonly tone?: SnackbarTone;
  readonly durationMs?: number;
};

export type ResolvedSnackbar = {
  readonly text: string;
  readonly iconName: string;
  readonly tone: SnackbarTone;
  readonly durationMs: number;
};

const SNACKBAR_SHOW_EVENT = "pig:snackbar-show";
const SNACKBAR_DISMISS_EVENT = "pig:snackbar-dismiss";
const DEFAULT_SNACKBAR_MS = 2800;

export function showSnackbar(payload: SnackbarPayload): void {
  if (typeof window === "undefined") {
    return;
  }
  const detail: ResolvedSnackbar = {
    text: payload.text,
    iconName: payload.iconName ?? "check_circle",
    tone: payload.tone ?? "success",
    durationMs: payload.durationMs ?? DEFAULT_SNACKBAR_MS,
  };
  window.dispatchEvent(new CustomEvent<ResolvedSnackbar>(SNACKBAR_SHOW_EVENT, { detail }));
}

export function subscribeSnackbar(args: {
  readonly onShow: (detail: ResolvedSnackbar) => void;
  readonly onDismiss: () => void;
}): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const handleShow = (event: Event) => {
    const custom = event as CustomEvent<ResolvedSnackbar>;
    if (custom.detail !== undefined) {
      args.onShow(custom.detail);
    }
  };
  window.addEventListener(SNACKBAR_SHOW_EVENT, handleShow);
  window.addEventListener(SNACKBAR_DISMISS_EVENT, args.onDismiss);
  return () => {
    window.removeEventListener(SNACKBAR_SHOW_EVENT, handleShow);
    window.removeEventListener(SNACKBAR_DISMISS_EVENT, args.onDismiss);
  };
}
