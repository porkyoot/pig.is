import { M3eButtonSegment, M3eSegmentedButton } from "@m3e/react/segmented-button";
import { css } from "../../../styled-system/css";

type SegmentedOption<T extends string> = {
  readonly value: T;
  readonly label: string;
};

const scrollWrapStyle = css({
  maxWidth: "full",
  overflowX: "auto",
});

export function SegmentedChoice<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  readonly ariaLabel: string;
  readonly value: T;
  readonly options: readonly SegmentedOption<T>[];
  readonly onChange: (next: T) => void;
}) {
  return (
    <div className={scrollWrapStyle}>
      <M3eSegmentedButton aria-label={ariaLabel}>
        {options.map((option) => (
          <M3eButtonSegment
            key={option.value}
            value={option.value}
            checked={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </M3eButtonSegment>
        ))}
      </M3eSegmentedButton>
    </div>
  );
}
