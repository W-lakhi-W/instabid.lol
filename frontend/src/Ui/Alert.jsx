import { useState } from "react";
import { Tooltip } from "./Tooltip";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const variants = {
  info: "border-sky-200 bg-sky-50 text-sky-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  error: "border-red-200 bg-red-50 text-red-800",
};

export function Alert({
  variant = "info",
  title,
  children,
  dismissible = false,
  onDismiss,
  className = "",
}) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) {
    return null;
  }

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) onDismiss();
  };

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "relative rounded-lg border p-4 text-sm shadow-sm",
        variants[variant] ?? variants.info,
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1">
          {title ? <div className="font-semibold">{title}</div> : null}
          {children ? <div className="mt-1">{children}</div> : null}
        </div>

        {dismissible ? (
          <Tooltip content="Dismiss alert">
            <button
              type="button"
              aria-label="Dismiss alert"
              onClick={handleDismiss}
              className="ui-focus-ring rounded-md p-1 text-current opacity-70 transition-opacity hover:opacity-100"
            >
              ×
            </button>
          </Tooltip>
        ) : null}
      </div>
    </div>
  );
}
