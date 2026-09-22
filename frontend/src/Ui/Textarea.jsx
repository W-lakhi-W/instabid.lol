import { useId } from "react";

import { Label } from "./Label";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Textarea({
  label,
  placeholder,
  value,
  onChange,
  rows = 4,
  disabled = false,
  required = false,
  error,
  helperText,
  resize = true,
  className = "",
}) {
  const generatedId = useId();
  const textareaId = `textarea-${generatedId}`;
  const describedBy =
    [
      helperText && !error ? `${textareaId}-help` : undefined,
      error ? `${textareaId}-error` : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <Label htmlFor={textareaId} required={required}>
          {label}
        </Label>
      ) : null}

      <textarea
        id={textareaId}
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          "ui-focus-ring w-full rounded-md border bg-[var(--ui-surface)] px-3 py-2.5 text-sm text-[var(--ui-text)] placeholder:text-[var(--ui-text-muted)] shadow-sm transition-colors duration-200 disabled:cursor-not-allowed disabled:bg-[var(--ui-background)] disabled:text-[var(--ui-text-muted)]",
          error
            ? "border-[var(--ui-danger)] focus:border-[var(--ui-danger)]"
            : "border-[var(--ui-border)] focus:border-[var(--ui-primary)]",
          resize ? "resize-y" : "resize-none",
        )}
      />

      {helperText && !error ? (
        <p
          id={`${textareaId}-help`}
          className="text-xs text-[var(--ui-text-muted)]"
        >
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={`${textareaId}-error`}
          role="alert"
          className="text-xs font-medium text-[var(--ui-danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
