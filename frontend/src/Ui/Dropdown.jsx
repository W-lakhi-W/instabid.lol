import { useEffect, useId, useRef, useState } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

// `items` supports menu entries, separators, and disabled actions while the trigger
// can be any element or text you want to use as the dropdown opener.
export function Dropdown({
  trigger,
  items = [],
  disabled = false,
  className = "",
  onSelect,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const handleKeyDown = (event) => {
    if (disabled) return;

    if (event.key === "Escape") {
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown" && !open) {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        disabled={disabled}
        onClick={() => !disabled && setOpen((value) => !value)}
        onKeyDown={handleKeyDown}
        className={cn(
          "ui-focus-ring inline-flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium shadow-sm transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60",
          open
            ? "border-[var(--ui-primary)] bg-[var(--ui-surface)] text-[var(--ui-text)] ring-2 ring-[var(--ui-primary)]/15"
            : "border-[var(--ui-border)] bg-[var(--ui-surface)] text-[var(--ui-text)] hover:border-[var(--ui-primary)]/60 hover:shadow-md",
        )}
      >
        <span className="flex items-center gap-2">{trigger}</span>
        <span
          aria-hidden="true"
          className={cn(
            "text-xs transition-transform duration-200",
            open && "rotate-180",
          )}
        >
          ▾
        </span>
      </button>

      {open ? (
        <ul
          id={menuId}
          role="menu"
          className="absolute left-0 z-20 mt-2 min-w-56 rounded-2xl border border-[var(--ui-border)] bg-[var(--ui-surface)] p-1.5 shadow-[0_12px_30px_rgba(38,70,83,0.12)] ring-1 ring-[rgba(38,70,83,0.08)]"
        >
          {items.map((item, index) => {
            if (item.type === "separator") {
              return (
                <li
                  key={`separator-${index}`}
                  role="separator"
                  className="my-1 h-px bg-[var(--ui-border)]"
                />
              );
            }

            const isDisabled = Boolean(item.disabled);

            return (
              <li key={item.key ?? item.label ?? index} role="presentation">
                <button
                  type="button"
                  role="menuitem"
                  disabled={isDisabled}
                  onClick={() => {
                    if (isDisabled) return;
                    onSelect?.(item);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--ui-text)] transition-colors duration-150 hover:bg-[var(--ui-primary-soft)] focus:bg-[var(--ui-primary-soft)] disabled:cursor-not-allowed disabled:opacity-50",
                    item.className,
                  )}
                >
                  {item.icon ? (
                    <span className="flex h-5 w-5 items-center justify-center text-[var(--ui-text-muted)]">
                      {item.icon}
                    </span>
                  ) : null}
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
