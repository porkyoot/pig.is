import { socialHalo } from "../../../styled-system/recipes";
import type { FancyBorderSemanticColor } from "../../tokens/fancyBorderStyle";
import { BrandIcon } from "./BrandIcon";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { ShapeDecorator, type ShapeName } from "./ShapeDecorator";

export type SocialHaloGradient = "candy" | "mint" | "sunset" | "aurora";

const GRADIENT_BORDER_COLORS: Record<SocialHaloGradient, readonly FancyBorderSemanticColor[]> = {
  candy: ["primary", "secondary", "tertiary"],
  mint: ["tertiary", "secondary", "primary"],
  sunset: ["primary", "tertiary", "secondary"],
  aurora: ["secondary", "primary", "tertiary"],
};

function buildButtonActionProps(href?: string, onClick?: () => void) {
  const targetProps = href?.startsWith("http") === true ? { target: "_blank" as const } : {};
  const linkProps = href !== undefined ? { href, ...targetProps } : {};
  const clickProps = onClick !== undefined ? { onClick } : {};
  return { ...linkProps, ...clickProps };
}

export function SocialHaloButton({
  label,
  iconName,
  brandId,
  gradient = "candy",
  shape = "12-sided-cookie",
  href,
  onClick,
}: {
  readonly label: string;
  readonly iconName: string;
  readonly brandId?: string;
  readonly gradient?: SocialHaloGradient;
  readonly shape?: ShapeName;
  readonly href?: string;
  readonly onClick?: () => void;
}) {
  const styles = socialHalo({ gradient });
  const optionalProps = buildButtonActionProps(href, onClick);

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
          <Button ariaLabel={label} variant="text" className="pig-icon-button" {...optionalProps}>
            <span className={styles.icon} aria-hidden="true">
              {brandId !== undefined ? (
                <BrandIcon brandId={brandId} brand={label} fallbackIcon={iconName} />
              ) : (
                <Icon name={iconName} size="lg" filled />
              )}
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
