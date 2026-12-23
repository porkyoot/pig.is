import { Button, type PigButtonVariant } from "./Button";
import { Icon } from "./Icon";
import { ShapeDecorator, type ShapeName, type ShapeTone } from "./ShapeDecorator";

export function IconButton({
  iconName,
  ariaLabel,
  variant = "text",
  shape = "circle",
  tone = "primary",
  filled = false,
  disabled = false,
  onClick,
}: {
  readonly iconName: string;
  readonly ariaLabel: string;
  readonly variant?: PigButtonVariant;
  readonly shape?: ShapeName;
  readonly tone?: ShapeTone;
  readonly filled?: boolean;
  readonly disabled?: boolean;
  readonly onClick: () => void;
}) {
  return (
    <ShapeDecorator name={shape} size="sm" tone={tone}>
      <Button
        ariaLabel={ariaLabel}
        variant={variant}
        disabled={disabled}
        className="pig-icon-button"
        onClick={onClick}
      >
        <Icon name={iconName} size="md" filled={filled} />
      </Button>
    </ShapeDecorator>
  );
}
