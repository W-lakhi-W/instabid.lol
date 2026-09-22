import { useId } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Radio({
  label,
  name,
  value,
  checked,
  onChange,
  disabled = false,
  error,
  className = "",
}) {
  const generatedId = useId();
  const radioId = `radio-${generatedId}`;

  return (
    <label
      className={cn(
        "flex items-center gap-3",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <input
        id={radioId}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="h-4 w-4 border-[var(--ui-border)] text-[var(--ui-primary)] focus:ring-[var(--ui-primary)]"
      />
      {label ? (
        <span className="text-sm text-[var(--ui-text)]">{label}</span>
      ) : null}
    </label>
  );
}

export function RadioGroup({
  name,
  value,
  onChange,
  options = [],
  label,
  error,
  disabled = false,
  className = "",
}) {
  const groupId = useId();

  return (
    <fieldset
      className={cn("space-y-3", className)}
      aria-invalid={Boolean(error)}
    >
      {label ? (
        <legend className="mb-2 text-sm font-medium text-[var(--ui-text)]">
          {label}
        </legend>
      ) : null}
      <div className="space-y-2">
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name}
            value={option.value}
            label={option.label}
            checked={value === option.value}
            onChange={onChange}
            disabled={disabled || option.disabled}
            error={error}
          />
        ))}
      </div>
      {error ? (
        <p
          id={`${groupId}-error`}
          role="alert"
          className="text-xs font-medium text-[var(--ui-danger)]"
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
