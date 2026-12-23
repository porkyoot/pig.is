import { css } from "../../../styled-system/css";
import { Icon } from "./Icon";

const wrapStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  minHeight: "targetMin",
  paddingInline: "4",
  borderRadius: "full",
  backgroundColor: "surfaceContainerHigh",
  color: "onSurface",
  borderWidth: "hairline",
  borderStyle: "solid",
  borderColor: "outlineVariant",
  flex: "1",
});

const inputStyle = css({
  width: "full",
  border: "none",
  backgroundColor: "transparent",
  color: "onSurface",
  textStyle: "body",
  outline: "none",
});

const clearBtnStyle = css({
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: "targetMin",
  minHeight: "targetMin",
  border: "none",
  borderRadius: "full",
  backgroundColor: "transparent",
  color: "onSurfaceVariant",
  cursor: "pointer",
});

export function SearchInput({
  value,
  placeholder,
  ariaLabel,
  clearLabel,
  onChange,
}: {
  readonly value: string;
  readonly placeholder: string;
  readonly ariaLabel: string;
  readonly clearLabel: string;
  readonly onChange: (nextValue: string) => void;
}) {
  return (
    <label className={wrapStyle}>
      <Icon name="search" size="sm" />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className={inputStyle}
        onChange={(event) => onChange(event.target.value)}
      />
      {value.length > 0 && (
        <button
          type="button"
          className={clearBtnStyle}
          aria-label={clearLabel}
          onClick={() => onChange("")}
        >
          <Icon name="close" size="xs" />
        </button>
      )}
    </label>
  );
}
