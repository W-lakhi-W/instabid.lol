import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const sizes = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

// Use the `open` + `onClose` pair to control modal visibility, and pass `footer`
// when a custom action area is needed beneath the content.
export function Modal({
  open = false,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;

    const previousActiveElement = document.activeElement;
    const focusableSelector =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(focusableSelector);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--ui-secondary)]/50 p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={cn(
          "w-full rounded-xl border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-2xl outline-none",
          sizes[size] ?? sizes.md,
        )}
        onClick={(event) => event.stopPropagation()}
      >
        {(title || description) && (
          <div className="px-5 py-4">
            {title ? (
              <h2
                id={titleId}
                className="text-lg font-semibold text-[var(--ui-text)]"
              >
                {title}
              </h2>
            ) : null}
            {description ? (
              <p
                id={descriptionId}
                className="mt-1 text-sm text-[var(--ui-text-muted)]"
              >
                {description}
              </p>
            ) : null}
          </div>
        )}

        <div className="px-5 py-4">{children}</div>

        {footer ? <div className="px-5 py-4">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
