import { cloneElement } from "react";

import { Label } from "./Label";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Field({
  label,
  htmlFor,
  required = false,
  helperText,
  error,
  children,
  className = "",
}) {
  const helperId = helperText ? `${htmlFor ?? "field"}-help` : undefined;
  const errorId = error ? `${htmlFor ?? "field"}-error` : undefined;
  const describedBy =
    [helperId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("space-y-2", className)}>
      {label ? (
        <Label htmlFor={htmlFor} required={required}>
          {label}
        </Label>
      ) : null}

      {children &&
      typeof children === "object" &&
      !Array.isArray(children) &&
      children.props
        ? cloneElement(children, {
            "aria-describedby": children.props["aria-describedby"]
              ? `${children.props["aria-describedby"]} ${describedBy || ""}`.trim()
              : describedBy,
          })
        : children}

      {helperText && !error ? (
        <p id={helperId} className="text-xs text-[var(--ui-text-muted)]">
          {helperText}
        </p>
      ) : null}

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--ui-danger)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
