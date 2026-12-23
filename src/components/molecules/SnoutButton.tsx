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

export function SnoutButton({
  boopAriaLabel,
  boopLabel,
  onBoop,
}: {
  readonly boopAriaLabel: string;
  readonly boopLabel: string;
  readonly onBoop?: (count: number) => void;
}) {
  const [boops, setBoops] = useState(0);

  const handleBoop = () => {
    const next = boops + 1;
    setBoops(next);
    onBoop?.(next);
  };

  return (
    <div className={wrapStyle}>
      <FancyBorder
        radius="full"
        display="inline"
        dropGlow
        colors={["primary", "secondary", "tertiary"]}
      >
        <Button
          ariaLabel={boopAriaLabel}
          variant="text"
          className="pig-snout-button"
          onClick={handleBoop}
        >
          <span className={snoutRowStyle} aria-hidden="true">
            <span className={nostrilStyle} />
            <span className={nostrilStyle} />
          </span>
        </Button>
      </FancyBorder>
      <span role="status" aria-live="polite" className={counterStyle}>
        {`${boops} ${boopLabel}`}
      </span>
    </div>
  );
}
