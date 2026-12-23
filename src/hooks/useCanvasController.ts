import { useEffect, useRef } from "react";
import { observeCanvasLifecycle } from "../runtime/canvasObservers";

export function useCanvasController<
  TState,
  TController extends {
    resize: () => void;
    setActive: (active: boolean) => void;
    updateState: (next: TState) => void;
    dispose: () => void;
  },
>(createController: (canvas: HTMLCanvasElement, initial: TState) => TController, state: TState) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const controllerRef = useRef<TController | null>(null);
  const initialStateRef = useRef<TState>(state);
  const factoryRef = useRef(createController);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) {
      return undefined;
    }
    const controller = factoryRef.current(canvas, initialStateRef.current);
    controllerRef.current = controller;
    const stopObserving = observeCanvasLifecycle(
      canvas,
      () => controller.resize(),
      (active) => controller.setActive(active),
    );
    return () => {
      stopObserving();
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.updateState(state);
  }, [state]);

  return canvasRef;
}
