import { useState } from "react";
import { css } from "../../../styled-system/css";
import { Button } from "../atoms/Button";
import { FancyBorder } from "../atoms/FancyBorder";

const snoutRowStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "3",
});

const nostrilStyle = css({
  width: "2",
  height: "2",
  borderRadius: "full",
  backgroundColor: "onPrimaryContainer",
});

const counterStyle = css({
  textStyle: "labelEmphasized",
  color: "primary",
  fontFamily: "mono",
});

function formatSnoutCounter(boops: number, boopLabel: string): string {
  return `${String(boops)} ${boopLabel}`;
}

export function SnoutButton({
  boopAriaLabel,
  boopLabel,
  ctaLabel,
  onBoop,
}: {
  readonly boopAriaLabel: string;
  readonly boopLabel: string;
  readonly ctaLabel?: string;
  readonly onBoop?: (count: number) => void;
}) {
  const [boops, setBoops] = useState(0);

  const handleBoop = () => {
    const next = boops + 1;
    setBoops(next);
    onBoop?.(next);
  };

  return (
    <div className="pig-snout-wrap">
      <FancyBorder radius="full" display="inline" dropGlow colors={["primary", "secondary", "tertiary"]}>
        <Button ariaLabel={boopAriaLabel} variant="text" className="pig-snout-button" onClick={handleBoop}>
          <span className={snoutRowStyle} aria-hidden="true">
            <span className={nostrilStyle} />
            <span className={nostrilStyle} />
          </span>
        </Button>
      </FancyBorder>
      {ctaLabel !== undefined && <span className={`${counterStyle} pig-snout-cta`}>{ctaLabel}</span>}
      <span role="status" aria-live="polite" className={`${counterStyle} pig-snout-count`}>
        {boops > 0 || ctaLabel === undefined ? formatSnoutCounter(boops, boopLabel) : "\u00A0"}
      </span>
    </div>
  );
}
