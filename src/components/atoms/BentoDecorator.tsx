import { Children, isValidElement, type ReactNode } from "react";
import { bentoDecorator } from "../../../styled-system/recipes";

type BentoFlow = "auto" | "dense" | "chips" | "horizontal";
type BentoGap = "sm" | "md" | "lg";

export function BentoDecorator({
  flow = "auto",
  gap = "md",
  role = "list",
  ariaLabel,
  className,
  children,
}: {
  readonly flow?: BentoFlow;
  readonly gap?: BentoGap;
  readonly role?: "list" | "region" | "group";
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  const styles = bentoDecorator({ flow, gap });
  const rootClass = className ? `${styles.root} ${className}` : styles.root;
  const items = Children.toArray(children);

  if (role === "region") {
    return (
      <div className={rootClass} data-bento-flow={flow}>
        <section aria-label={ariaLabel} className={styles.tracks}>
          {children}
        </section>
      </div>
    );
  }

  return (
    <div className={rootClass} data-bento-flow={flow}>
      <ul aria-label={ariaLabel} className={styles.tracks}>
        {items.map((child, idx) => {
          const itemKey =
            isValidElement(child) && child.key !== null ? String(child.key) : `cell-${String(idx)}`;
          return (
            <li key={itemKey} className={styles.cell}>
              {child}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
