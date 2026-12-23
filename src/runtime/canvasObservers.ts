export function observeCanvasLifecycle(
  canvas: HTMLCanvasElement,
  onResize: () => void,
  onActiveChange: (active: boolean) => void,
): () => void {
  let inViewport = true;
  let pageVisible = typeof document === "undefined" || document.visibilityState !== "hidden";

  const notifyActive = (): void => {
    onActiveChange(inViewport && pageVisible);
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => onResize());
    resizeObserver.observe(canvas);
  }

  let intersectionObserver: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== "undefined") {
    intersectionObserver = new IntersectionObserver((entries) => {
      const first = entries[0];
      if (first !== undefined) {
        inViewport = first.isIntersecting;
        notifyActive();
      }
    });
    intersectionObserver.observe(canvas);
  }

  const onVisibilityChange = (): void => {
    pageVisible = document.visibilityState !== "hidden";
    notifyActive();
  };
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibilityChange);
  }
  notifyActive();

  return () => {
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    }
  };
}
