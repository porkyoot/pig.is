export function syncModalOpenState(dialog: HTMLDialogElement | null, isOpen: boolean): void {
  if (dialog === null) {
    return;
  }
  if (isOpen) {
    if (typeof dialog.showModal === "function" && !dialog.open) {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    return;
  }
  if (dialog.open) {
    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }
}
