import { type ReactNode, useState } from "react";
import {
  type AnimationPresetName,
  type AnimationSpeed,
  type AnimationTrigger,
  resolveAnimationPresetGlyph,
} from "../../tokens/animationPresets";
import { Icon } from "./Icon";

function buildEngagementHandlers(trigger: AnimationTrigger, setEngaged: (value: boolean) => void) {
  return {
    onPointerEnter: () => {
      if (trigger === "hover") {
        setEngaged(true);
      }
    },
    onPointerLeave: () => {
      if (trigger === "hover" || trigger === "press") {
        setEngaged(false);
      }
    },
    onPointerDown: () => {
      if (trigger === "press") {
        setEngaged(true);
      }
    },
    onPointerUp: () => {
      if (trigger === "press") {
        setEngaged(false);
      }
    },
  };
}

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
  const [engaged, setEngaged] = useState(false);
  const visualActive = active || engaged || trigger === "always";
  const glyph = resolveAnimationPresetGlyph(preset, visualActive);
  const handlers = buildEngagementHandlers(trigger, setEngaged);

  return (
    <span
      className="anim_decorator"
      aria-hidden="true"
      data-preset={preset}
      data-active={String(active)}
      data-engaged={engaged ? "true" : undefined}
      data-trigger={trigger}
      data-speed={speed}
      {...handlers}
    >
      <span className="anim_decorator_stage">
        <Icon name={glyph} size="xs" filled={visualActive} />
      </span>
      {children !== undefined ? <span className="anim_decorator_content">{children}</span> : null}
    </span>
  );
}
