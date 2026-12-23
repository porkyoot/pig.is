import { socialHalo } from "../../../styled-system/recipes";
import type { FancyBorderSemanticColor } from "../../tokens/fancyBorderStyle";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { ShapeDecorator, type ShapeName } from "./ShapeDecorator";

type SocialHaloGradient = "candy" | "mint" | "sunset" | "aurora";

const GRADIENT_BORDER_COLORS: Record<SocialHaloGradient, readonly FancyBorderSemanticColor[]> = {
  candy: ["primary", "secondary", "tertiary"],
  mint: ["tertiary", "secondary", "primary"],
  sunset: ["primary", "tertiary", "secondary"],
  aurora: ["secondary", "primary", "tertiary"],
};

export function SocialHaloButton({
  label,
  iconName,
  gradient = "candy",
  shape = "12-sided-cookie",
  href,
  onClick,
}: {
  readonly label: string;
  readonly iconName: string;
  readonly gradient?: SocialHaloGradient;
  readonly shape?: ShapeName;
  readonly href?: string;
  readonly onClick?: () => void;
}) {
  const styles = socialHalo({ gradient });
  const optionalProps = {
    ...(href !== undefined ? { href, target: "_blank" } : {}),
    ...(onClick !== undefined ? { onClick } : {}),
  };

  return (
    <div className={`${styles.root} candy-social-halo--${gradient}`}>
      <span className={styles.badge}>
        <ShapeDecorator
          name={shape}
          size="md"
          tone={gradient}
          border="fancy"
          borderColors={GRADIENT_BORDER_COLORS[gradient]}
        >
          <Button
            ariaLabel={label}
            variant="text"
            className="pig-icon-button"
            {...optionalProps}
          >
            <span className={styles.icon} aria-hidden="true">
              <Icon name={iconName} size="lg" filled />
            </span>
          </Button>
        </ShapeDecorator>
      </span>
      <span className={styles.chipWrap}>
        <span className={styles.chip}>{label}</span>
      </span>
    </div>
  );
}
