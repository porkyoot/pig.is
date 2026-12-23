import type { ReactNode } from "react";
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

  return (
    <div className={rootClass} data-bento-flow={flow}>
      <div role={role} aria-label={ariaLabel} className={styles.tracks}>
        {children}
      </div>
    </div>
  );
}
