import { useState } from "react";
import { css } from "../../../styled-system/css";
import { Button } from "../atoms/Button";
import { FancyBorder } from "../atoms/FancyBorder";

const wrapStyle = css({
  display: "inline-flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "2",
});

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

function formatSnoutStatus(ctaLabel: string | undefined, boops: number, boopLabel: string): string {
  if (ctaLabel === undefined) {
    return `${boops} ${boopLabel}`;
  }
  if (boops === 0) {
    return ctaLabel;
  }
  return `${ctaLabel} (${boops} ${boopLabel})`;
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

  const statusText = formatSnoutStatus(ctaLabel, boops, boopLabel);

  return (
    <div className={wrapStyle}>
      <FancyBorder radius="full" display="inline" dropGlow colors={["primary", "secondary", "tertiary"]}>
        <Button ariaLabel={boopAriaLabel} variant="text" className="pig-snout-button" onClick={handleBoop}>
          <span className={snoutRowStyle} aria-hidden="true">
            <span className={nostrilStyle} />
            <span className={nostrilStyle} />
          </span>
        </Button>
      </FancyBorder>
      <span role="status" aria-live="polite" className={counterStyle}>
        {statusText}
      </span>
    </div>
  );
}
