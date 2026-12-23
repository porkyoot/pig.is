import type { ReactNode } from "react";
import {
  setHostEngaged,
  syncAnimationStage,
  type AnimationDecoratorHost,
  type AnimationPresetName,
  type AnimationSpeed,
  type AnimationStageHost,
  type AnimationTrigger,
} from "../../tokens/animationPresets";

export function AnimationDecorator({
  preset,
  active = false,
  trigger = "state",
  speed = "normal",
  children,
}: {
  readonly preset: AnimationPresetName;
  readonly active?: boolean;
  readonly trigger?: AnimationTrigger;
  readonly speed?: AnimationSpeed;
  readonly children?: ReactNode;
}) {
  return (
    <span
      className="anim_decorator"
      aria-hidden="true"
      data-preset={preset}
      data-active={String(active)}
      data-trigger={trigger}
      data-speed={speed}
      onPointerEnter={(e) => {
        if (trigger === "hover") {
          setHostEngaged(e.currentTarget as AnimationDecoratorHost, true);
        }
      }}
      onPointerLeave={(e) => {
        if (trigger === "hover") {
          setHostEngaged(e.currentTarget as AnimationDecoratorHost, false);
        }
      }}
      onPointerDown={(e) => {
        if (trigger === "press") {
          setHostEngaged(e.currentTarget as AnimationDecoratorHost, true);
        }
      }}
      onPointerUp={(e) => {
        if (trigger === "press") {
          setHostEngaged(e.currentTarget as AnimationDecoratorHost, false);
        }
      }}
    >
      <span
        ref={(el: AnimationStageHost | null) => syncAnimationStage(el, preset)}
        className="anim_decorator_stage"
      />
      {children !== undefined && <span className="anim_decorator_content">{children}</span>}
    </span>
  );
}
