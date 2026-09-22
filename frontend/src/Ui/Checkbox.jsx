import { useId } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Checkbox({
  label,
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  error,
  helperText,
  className = "",
}) {
  const generatedId = useId();
  const checkboxId = `checkbox-${generatedId}`;
  const describedBy =
    [
      helperText && !error ? `${checkboxId}-help` : undefined,
      error ? `${checkboxId}-error` : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("space-y-2", className)}>
      <label
        className={cn(
          "flex items-start gap-3",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className="mt-0.5 h-4 w-4 rounded border-[var(--ui-border)] text-[var(--ui-primary)] focus:ring-[var(--ui-primary)]"
        />
        {label ? (
          <span className="text-sm text-[var(--ui-text)]">{label}</span>
        ) : null}
      </label>

      {helperText && !error ? (
        <p
          id={`${checkboxId}-help`}
          className="text-xs text-[var(--ui-text-muted)]"
        >
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={`${checkboxId}-error`}
          role="alert"
          className="text-xs font-medium text-[var(--ui-danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
