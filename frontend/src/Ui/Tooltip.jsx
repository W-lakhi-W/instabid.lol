import { useEffect, useId, useRef, useState } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const positions = {
  top: "bottom-full left-1/2 -translate-x-1/2 -translate-y-2",
  right: "left-full top-1/2 -translate-y-1/2 translate-x-2",
  bottom: "top-full left-1/2 -translate-x-1/2 translate-y-2",
  left: "right-full top-1/2 -translate-y-1/2 -translate-x-2",
};

const tails = {
  top: "absolute top-full left-1/2 -translate-x-1/2 border-x-4 border-t-4 border-x-transparent border-t-[var(--ui-secondary)]",
  right:
    "absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-r-4 border-y-transparent border-r-[var(--ui-secondary)]",
  bottom:
    "absolute bottom-full left-1/2 -translate-x-1/2 border-x-4 border-b-4 border-x-transparent border-b-[var(--ui-secondary)]",
  left: "absolute left-full top-1/2 -translate-y-1/2 border-y-4 border-l-4 border-y-transparent border-l-[var(--ui-secondary)]",
};

export function Tooltip({
  content,
  children,
  position = "top",
  disabled = false,
}) {
  const [visible, setVisible] = useState(false);
  const triggerRef = useRef(null);
  const tooltipId = useId();

  useEffect(() => {
    if (!visible || disabled) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") setVisible(false);
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [visible, disabled]);

  if (!content || disabled) return <>{children}</>;

  return (
    <span
      className="relative inline-flex"
      ref={triggerRef}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        className="inline-flex"
      >
        {children}
      </span>

      {visible ? (
        <span
          id={tooltipId}
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-[100] whitespace-nowrap rounded-md bg-[var(--ui-secondary)] px-2 py-1 text-xs text-[var(--color-secondary-content)] shadow-lg",
            positions[position] ?? positions.top,
          )}
        >
          {content}
          <span aria-hidden="true" className={tails[position] ?? tails.top} />
        </span>
      ) : null}
    </span>
  );
}
