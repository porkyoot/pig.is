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

type LastDispatch = {
  readonly signature: string;
  readonly timestamp: number;
};

const SNACKBAR_SHOW_EVENT = "pig:snackbar-show";
const SNACKBAR_DISMISS_EVENT = "pig:snackbar-dismiss";
const DEFAULT_SNACKBAR_MS = 2800;
const DEDUPE_WINDOW_MS = 250;
const LAST_DISPATCH_BY_WINDOW = new WeakMap<Window, LastDispatch>();

function isDuplicateDispatch(win: Window, detail: ResolvedSnackbar, now: number): boolean {
  const signature = `${detail.tone}|${detail.iconName}|${detail.text}`;
  const prev = LAST_DISPATCH_BY_WINDOW.get(win);
  if (prev !== undefined && prev.signature === signature && now - prev.timestamp < DEDUPE_WINDOW_MS) {
    return true;
  }
  LAST_DISPATCH_BY_WINDOW.set(win, { signature, timestamp: now });
  return false;
}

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
  if (isDuplicateDispatch(window, detail, Date.now())) {
    return;
  }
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
