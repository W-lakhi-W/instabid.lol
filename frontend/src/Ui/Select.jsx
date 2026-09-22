import { useEffect, useId, useRef, useState } from "react";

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

export function Select({
  label,
  options = [],
  placeholder = "Select an option",
  value,
  defaultValue,
  onChange,
  disabled = false,
  required = false,
  rounded = "full",
  error,
  helperText,
  leftIcon,
  className = "",
}) {
  const generatedId = useId();
  const selectId = `select-${generatedId}`;
  const containerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const selectedValue = value !== undefined ? value : (defaultValue ?? "");
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const currentValue = value !== undefined ? value : internalValue;

  const selectedOption =
    options.find((option) => String(option.value) === String(currentValue)) ??
    null;

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const describedBy =
    [
      helperText && !error ? `${selectId}-help` : undefined,
      error ? `${selectId}-error` : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const handleSelect = (optionValue) => {
    if (value === undefined) {
      setInternalValue(optionValue);
    }

    onChange?.({
      target: { value: optionValue },
      currentTarget: { value: optionValue },
    });

    setIsOpen(false);
  };

  return (
    <div className={cn("space-y-2", className)} ref={containerRef}>
      {label ? (
        <Label htmlFor={selectId} required={required}>
          {label}
        </Label>
      ) : null}

      <div className="relative">
        <button
          id={selectId}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          disabled={disabled}
          required={required}
          onClick={() => !disabled && setIsOpen((open) => !open)}
          className={cn(
            "ui-focus-ring relative flex w-full items-center justify-between gap-3 border bg-[var(--ui-surface)] px-3 py-2.5 text-left text-sm text-[var(--ui-text)] shadow-sm transition-all duration-200 disabled:cursor-not-allowed disabled:bg-[var(--ui-background)] disabled:text-[var(--ui-text-muted)]",
            error
              ? "border-[var(--ui-danger)] focus:border-[var(--ui-danger)]"
              : "border-[var(--ui-border)] focus:border-[var(--ui-primary)]",
            roundedClasses[rounded] ?? roundedClasses.full,
            isOpen &&
              "border-[var(--ui-primary)] ring-2 ring-[var(--ui-primary)]/15",
          )}
        >
          <span className="flex items-center gap-2">
            {leftIcon ? (
              <span className="flex h-4 w-4 items-center justify-center text-[var(--ui-text-muted)]">
                {leftIcon}
              </span>
            ) : null}

            {selectedOption?.icon ? (
              <span className="flex h-4 w-4 items-center justify-center text-[var(--ui-primary)]">
                {selectedOption.icon}
              </span>
            ) : null}

            <span
              className={cn(
                "truncate",
                !selectedOption && "text-[var(--ui-text-muted)]",
              )}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </span>

          <span
            aria-hidden="true"
            className={cn(
              "flex h-5 w-5 items-center justify-center text-xs text-[var(--ui-text-muted)] transition-transform duration-200",
              isOpen && "rotate-180",
            )}
          >
            <span className="text-2xl">▾</span>
          </span>
        </button>

        {isOpen && !disabled ? (
          <ul
            role="listbox"
            className="absolute left-0 z-30 mt-2 w-full overflow-hidden rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-1.5 shadow-[0_12px_30px_rgba(38,70,83,0.12)] ring-1 ring-[rgba(38,70,83,0.08)]"
          >
            {options.map((option) => {
              const isSelected = String(option.value) === String(currentValue);

              return (
                <li
                  key={option.value ?? option.label}
                  role="option"
                  aria-selected={isSelected}
                >
                  <button
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors duration-150",
                      isSelected
                        ? "bg-[var(--ui-primary-soft)] text-[var(--ui-text)]"
                        : "text-[var(--ui-text)] hover:bg-[var(--ui-primary-soft)]",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      {option.icon ? (
                        <span className="flex h-5 w-5 items-center justify-center text-[var(--ui-primary)]">
                          {option.icon}
                        </span>
                      ) : null}
                      <span>{option.label}</span>
                    </span>
                    {isSelected ? (
                      <span className="text-[var(--ui-primary)]">✓</span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      {helperText && !error ? (
        <p
          id={`${selectId}-help`}
          className="text-xs text-[var(--ui-text-muted)]"
        >
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={`${selectId}-error`}
          role="alert"
          className="text-xs font-medium text-[var(--ui-danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
