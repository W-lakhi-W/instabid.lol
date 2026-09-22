import { useId } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Switch({
  checked,
  defaultChecked,
  onChange,
  disabled = false,
  label,
  description,
  className = "",
}) {
  const switchId = useId();

  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <div className="space-y-0.5">
        {label ? (
          <label
            htmlFor={switchId}
            className="text-sm font-medium text-[var(--ui-text)]"
          >
            {label}
          </label>
        ) : null}
        {description ? (
          <p className="text-xs text-[var(--ui-text-muted)]">{description}</p>
        ) : null}
      </div>

      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked ?? defaultChecked ?? false}
        disabled={disabled}
        onClick={onChange}
        className={cn(
          "ui-focus-ring relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60",
          (checked ?? defaultChecked)
            ? "bg-[var(--ui-primary)]"
            : "bg-[var(--ui-border)]",
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200",
            (checked ?? defaultChecked) ? "translate-x-5" : "translate-x-1",
          )}
        />
      </button>
    </div>
  );
}
