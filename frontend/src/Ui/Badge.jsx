const cn = (...classes) => classes.filter(Boolean).join(" ");

const variants = {
  default:
    "bg-[var(--ui-primary-soft)] text-[var(--ui-text)] border border-[var(--ui-border)]",
  primary:
    "bg-[var(--ui-primary)]/10 text-[var(--ui-primary)] border border-[var(--ui-primary)]/20",
  success:
    "bg-[var(--ui-success)]/10 text-[var(--ui-success)] border border-[var(--ui-success)]/20",
  warning:
    "bg-[var(--ui-warning)]/10 text-[var(--ui-warning)] border border-[var(--ui-warning)]/20",
  danger:
    "bg-[var(--ui-danger)]/10 text-[var(--ui-danger)] border border-[var(--ui-danger)]/20",
  info: "bg-[var(--ui-primary-soft)] text-[var(--ui-primary)] border border-[var(--ui-primary)]/20",
  outline:
    "bg-transparent text-[var(--ui-text)] border border-[var(--ui-border)]",
};

const sizes = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-2.5 py-1 text-xs",
  lg: "px-3 py-1.5 text-sm",
};

export function Badge({
  variant = "default",
  size = "md",
  className = "",
  children,
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full font-medium",
        variants[variant] ?? variants.default,
        sizes[size] ?? sizes.md,
        className,
      )}
    >
      {children}
    </span>
  );
}
