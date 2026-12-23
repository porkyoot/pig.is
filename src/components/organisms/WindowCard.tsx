import type { ReactNode } from "react";
import { windowCard } from "../../../styled-system/recipes";
import { Card } from "../atoms/Card";
import { Icon } from "../atoms/Icon";

type WindowCardTone = "primary" | "secondary" | "tertiary" | "accent";

export function WindowCard({
  title,
  subtitle,
  iconName,
  tone = "primary",
  trailing,
  children,
}: {
  readonly title: string;
  readonly subtitle?: string;
  readonly iconName?: string;
  readonly tone?: WindowCardTone;
  readonly trailing?: ReactNode;
  readonly children: ReactNode;
}) {
  const styles = windowCard({ tone });

  const titlebar = (
    <header className={styles.titlebar}>
      <div className={styles.titleGroup}>
        {iconName !== undefined && (
          <span className={styles.titleIcon} aria-hidden="true">
            <Icon name={iconName} size="md" filled />
          </span>
        )}
        <div>
          {subtitle !== undefined && <p className={styles.subtitle}>{subtitle}</p>}
          <h2 className={styles.titleText}>{title}</h2>
        </div>
      </div>
      {trailing !== undefined && <div>{trailing}</div>}
    </header>
  );

  return (
    <Card variant="glass" className={styles.root} header={titlebar}>
      <div className={styles.body}>{children}</div>
    </Card>
  );
}
