import { useId } from "react";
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
  _focusWithin: {
    outlineWidth: "thick",
    outlineStyle: "solid",
    outlineColor: "secondary",
    outlineOffset: "0",
  },
});

const labelWrapStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "2",
  flex: "1",
  minWidth: "0",
});

const inputStyle = css({
  width: "full",
  minHeight: "targetMin",
  border: "none",
  backgroundColor: "transparent",
  color: "onSurface",
  textStyle: "body",
  _focusVisible: {
    outline: "none",
  },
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
  const inputId = useId();

  return (
    <div className={wrapStyle}>
      <label htmlFor={inputId} className={labelWrapStyle}>
        <Icon name="search" size="sm" />
        <input
          id={inputId}
          name="setup-search"
          type="search"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          aria-label={ariaLabel}
          className={inputStyle}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      {value.length > 0 ? (
        <button type="button" className={clearBtnStyle} aria-label={clearLabel} onClick={() => onChange("")}>
          <Icon name="close" size="xs" />
        </button>
      ) : null}
    </div>
  );
}
