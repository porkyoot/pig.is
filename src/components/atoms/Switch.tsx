import { M3eSwitch } from "@m3e/react/switch";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { switchControl } from "../../../styled-system/recipes";
import { Icon } from "./Icon";

type SwitchSize = "medium" | "large";

type FancySwitchSpec = {
  readonly checked: boolean;
  readonly ariaLabel: string;
  readonly size: SwitchSize;
  readonly disabled: boolean;
  readonly iconName: string | undefined;
  readonly offIconName: string | undefined;
  readonly background: ReactNode | undefined;
  readonly handleContent: ReactNode | undefined;
};

const TRANSITION_MS = 420;

function useTransitionPulse(): readonly [boolean, () => void] {
  const [inTransition, setInTransition] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const trigger = () => {
    setInTransition(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setInTransition(false), TRANSITION_MS);
  };

  return [inTransition, trigger] as const;
}

function renderHandleInner(spec: FancySwitchSpec) {
  if (spec.handleContent !== undefined) {
    return spec.handleContent;
  }
  const activeIcon = spec.checked ? spec.iconName : spec.offIconName;
  if (activeIcon === undefined) {
    return null;
  }
  return <Icon name={activeIcon} filled={spec.checked} size={spec.size === "large" ? "sm" : "xs"} />;
}

function renderFancySwitch(spec: FancySwitchSpec, onToggle: () => void) {
  const styles = switchControl({
    size: spec.size,
    checked: spec.checked,
    disabled: spec.disabled,
    hasBackground: spec.background !== undefined,
    hasCustomHandle: spec.handleContent !== undefined,
  });

  return (
    <button
      type="button"
      role="switch"
      aria-checked={spec.checked}
      aria-label={spec.ariaLabel}
      disabled={spec.disabled}
      className={styles.root}
      onClick={() => {
        if (!spec.disabled) {
          onToggle();
        }
      }}
    >
      <span className={styles.track}>
        {spec.background !== undefined && (
          <span className={styles.background} aria-hidden="true">
            {spec.background}
          </span>
        )}
        <span className={styles.handle} aria-hidden="true">
          <span className={styles.iconWrap}>{renderHandleInner(spec)}</span>
        </span>
      </span>
    </button>
  );
}

export function Switch({
  checked,
  ariaLabel,
  size = "medium",
  disabled = false,
  iconName,
  offIconName,
  background,
  handleContent,
  transitionHandleContent,
  onChange,
}: {
  readonly checked: boolean;
  readonly ariaLabel: string;
  readonly size?: SwitchSize;
  readonly disabled?: boolean;
  readonly iconName?: string;
  readonly offIconName?: string;
  readonly background?: ReactNode;
  readonly handleContent?: ReactNode;
  readonly transitionHandleContent?: ReactNode;
  readonly onChange: (nextChecked: boolean) => void;
}) {
  const [inTransition, triggerTransition] = useTransitionPulse();

  const handleToggle = () => {
    if (transitionHandleContent !== undefined) {
      triggerTransition();
    }
    onChange(!checked);
  };

  const activeHandle =
    inTransition && transitionHandleContent !== undefined ? transitionHandleContent : handleContent;

  if (background !== undefined || handleContent !== undefined) {
    return renderFancySwitch(
      { checked, ariaLabel, size, disabled, iconName, offIconName, background, handleContent: activeHandle },
      handleToggle,
    );
  }

  return (
    <M3eSwitch
      checked={checked}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`pig-switch pig-switch--${size}`}
      icons={iconName !== undefined || offIconName !== undefined ? "both" : "none"}
      onChange={handleToggle}
    />
  );
}
