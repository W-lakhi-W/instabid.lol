const cn = (...classes) => classes.filter(Boolean).join(" ");
import { Tooltip } from "./Tooltip";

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
};

const sizes = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-sm",
  lg: "text-base",
  xl: "text-base",
};

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 40,
  lg: 44,
  xl: 48,
};

export function RoundButton({
  children,
  size = "xs",
  variant = "primary",
  disabled = false,
  type = "button",
  className = "",
  onClick,
  tooltip,
  ...props
}) {
  const buttonSize = sizeMap[size] ?? sizeMap.xs;

  const button = (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      {...props}
      style={{
        width: buttonSize,
        height: buttonSize,
        minWidth: buttonSize,
        minHeight: buttonSize,
        padding: 4,
        borderRadius: 9999,
        lineHeight: 1,
      }}
      className={cn(
        "inline-flex shrink-0 self-center items-center justify-center overflow-hidden font-medium leading-none transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60",
        sizes[size] ?? sizes.xs,
        variants[variant] ?? variants.primary,
        className,
      )}
    >
      {children}
    </button>
  );

  return tooltip ? <Tooltip content={tooltip}>{button}</Tooltip> : button;
}
