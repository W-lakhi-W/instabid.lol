const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Divider({ orientation = "horizontal", label, className = "" }) {
  if (orientation === "vertical") {
    return (
      <div
        aria-orientation="vertical"
        className={cn("h-full w-px bg-[var(--ui-border)]", className)}
      />
    );
  }

  if (label) {
    return (
      <div
        className={cn(
          "flex items-center gap-1 text-xs text-[var(--ui-text-muted)]",
          className,
        )}
      >
        <div className="h-px flex-1 bg-[var(--ui-border)]" />
        <span>{label}</span>
        <div className="h-px flex-1 bg-[var(--ui-border)]" />
      </div>
    );
  }

  return (
    <hr
      className={cn("border-0 border-t border-[var(--ui-border)]", className)}
    />
  );
}
