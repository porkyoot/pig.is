import type { ReactNode } from "react";
import { windowCard } from "../../../styled-system/recipes";
import { Card } from "../atoms/Card";
import { Icon } from "../atoms/Icon";

type WindowCardTone = "primary" | "secondary" | "tertiary" | "accent";
type WindowCardVariant = "glass" | "solarized-dark";

export function WindowCard({
  title,
  subtitle,
  iconName,
  tone = "primary",
  variant = "glass",
  trailing,
  children,
}: {
  readonly title: string;
  readonly subtitle?: string;
  readonly iconName?: string;
  readonly tone?: WindowCardTone;
  readonly variant?: WindowCardVariant;
  readonly trailing?: ReactNode;
  readonly children: ReactNode;
}) {
  const styles = windowCard({ tone });

  const titlebar = (
    <header slot="header" className={styles.titlebar}>
      <div className={styles.titleGroup}>
        {iconName !== undefined && (
          <span className={styles.titleIcon} aria-hidden="true">
            <Icon name={iconName} size="md" filled />
          </span>
        )}
        <div className="candy-window-card__titleStack">
          <h2 className={styles.titleText}>{title}</h2>
          {subtitle !== undefined && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
      </div>
      {trailing !== undefined && <div className="candy-window-card__trailing">{trailing}</div>}
    </header>
  );

  const rootClass =
    variant === "solarized-dark" ? `${styles.root} candy-window-card--solarized-dark` : styles.root;

  return (
    <Card variant="glass" className={rootClass} header={titlebar}>
      <div slot="content" className={styles.body}>
        {children}
      </div>
    </Card>
  );
}
