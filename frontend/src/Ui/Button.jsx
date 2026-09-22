import { Spinner } from "./Spinner";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const variants = {
  primary:
    "bg-[var(--ui-primary)] text-white border border-[var(--ui-primary)] hover:bg-[var(--ui-primary-hover)]",
  secondary:
    "bg-[var(--ui-surface)] text-[var(--ui-text)] border border-[var(--ui-border)] hover:bg-[var(--ui-primary-soft)]",
  outline:
    "bg-transparent text-[var(--ui-primary)] border border-[var(--ui-primary)] hover:bg-[var(--ui-primary-soft)]",
  ghost:
    "bg-transparent text-[var(--ui-text)] border border-transparent hover:bg-[var(--ui-primary-soft)]",
  danger:
    "bg-[var(--ui-danger)] text-white border border-[var(--ui-danger)] hover:bg-[var(--ui-danger)]/90",
  success:
    "bg-[var(--ui-success)] text-white border border-[var(--ui-success)] hover:bg-[var(--ui-success)]/90",
  link: "bg-transparent text-[var(--ui-primary)] border border-transparent hover:text-[var(--ui-primary-hover)] underline-offset-4 hover:underline",
};

const sizes = {
  xs: "h-7 px-2.5 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-base",
  xl: "h-12 px-6 text-base",
};

const roundedSizes = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
};

export function Button({
  variant = "primary",
  size = "md",
  rounded = "",
  disabled = false,
  loading = false,
  fullWidth = false,
  type = "button",
  onClick,
  children,
  className = "",
  leftIcon,
  rightIcon,
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      aria-busy={loading || undefined}
      className={cn(
        "ui-focus-ring inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant] ?? variants.primary,
        sizes[size] ?? sizes.md,
        fullWidth && "w-full",
        className,
      )}
    >
      {loading ? (
        <>
          <Spinner
            size={size === "xs" ? "xs" : size === "xl" ? "md" : "sm"}
            aria-label="Loading"
          />
          <span>{children}</span>
        </>
      ) : (
        <>
          {leftIcon ? (
            <span className="inline-flex items-center">{leftIcon}</span>
          ) : null}
          {children}
          {rightIcon ? (
            <span className="inline-flex items-center">{rightIcon}</span>
          ) : null}
        </>
      )}
    </button>
  );
}
