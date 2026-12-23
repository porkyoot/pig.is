import { Fragment } from "react";
import { splitChip } from "../../../styled-system/recipes";
import { Icon } from "../atoms/Icon";

type SplitChipTone = "surface" | "primary" | "secondary" | "tertiary" | "accent";

type SplitChipSegment = {
  readonly id: string;
  readonly label: string;
  readonly iconName?: string;
  readonly href?: string;
  readonly target?: "_blank" | "_self";
  readonly ariaLabel?: string;
  readonly onClick?: () => void;
};

function renderSegmentContent(segment: SplitChipSegment, linkClass: string) {
  const inner = (
    <>
      {segment.iconName !== undefined && <Icon name={segment.iconName} size="sm" filled />}
      <span>{segment.label}</span>
    </>
  );

  if (segment.href !== undefined) {
    const rel = segment.target === "_blank" ? "noopener noreferrer" : undefined;
    return (
      <a
        href={segment.href}
        target={segment.target}
        rel={rel}
        aria-label={segment.ariaLabel ?? segment.label}
        className={linkClass}
        onClick={segment.onClick}
      >
        {inner}
      </a>
    );
  }

  if (segment.onClick !== undefined) {
    return (
      <button
        type="button"
        aria-label={segment.ariaLabel ?? segment.label}
        className={linkClass}
        onClick={segment.onClick}
      >
        {inner}
      </button>
    );
  }

  return inner;
}

export function SplitChip({
  segments,
  tone = "surface",
  ariaLabel,
  showDividers = false,
}: {
  readonly segments: readonly SplitChipSegment[];
  readonly tone?: SplitChipTone;
  readonly ariaLabel: string;
  readonly showDividers?: boolean;
}) {
  const styles = splitChip({ tone });

  return (
    <div role="group" aria-label={ariaLabel} className={styles.root}>
      {segments.map((segment, index) => (
        <Fragment key={segment.id}>
          {showDividers && index > 0 && <span className={styles.divider} aria-hidden="true" />}
          <span className={styles.segment}>{renderSegmentContent(segment, styles.link)}</span>
        </Fragment>
      ))}
    </div>
  );
}
