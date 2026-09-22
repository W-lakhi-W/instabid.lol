import { useId } from "react";

import { Label } from "./Label";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const roundedClasses = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};

export function Input({
  label,
  placeholder,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  type = "text",
  name,
  id,
  disabled = false,
  readOnly = false,
  required = false,
  rounded = "full",
  error,
  helperText,
  leftIcon,
  rightIcon,
  className = "",
}) {
  const generatedId = useId();
  const inputId = id || name || generatedId;
  const describedBy =
    [
      helperText && !error ? `${inputId}-help` : undefined,
      error ? `${inputId}-error` : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <Label htmlFor={inputId} required={required}>
          {label}
        </Label>
      ) : null}

      <div className="relative">
        {leftIcon ? (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-[var(--ui-text-muted)]">
            {leftIcon}
          </span>
        ) : null}

        <input
          id={inputId}
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          onKeyDown={onKeyDown}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            "ui-focus-ring w-full border bg-[var(--ui-surface)] px-3 py-2.5 text-sm text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] shadow-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:bg-[var(--ui-background)] disabled:text-[var(--ui-text-muted)]",
            error
              ? "border-[var(--ui-danger)] focus:border-[var(--ui-danger)]"
              : "border-[var(--ui-border)] focus:border-[var(--ui-primary)]",
            roundedClasses[rounded] ?? roundedClasses.full,
            leftIcon ? "pl-10" : "",
            rightIcon ? "pr-10" : "",
          )}
        />

        {rightIcon ? (
          <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-[var(--ui-text-muted)]">
            {rightIcon}
          </span>
        ) : null}
      </div>

      {helperText && !error ? (
        <p
          id={`${inputId}-help`}
          className="text-xs text-[var(--ui-text-muted)]"
        >
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-xs font-medium text-[var(--ui-danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
