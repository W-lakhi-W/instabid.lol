const sizes = {
  xs: "h-3.5 w-3.5 border-2",
  sm: "h-4 w-4 border-2",
  md: "h-5 w-5 border-2",
  lg: "h-8 w-8 border-3",
  xl: "h-10 w-10 border-4",
};

export function Spinner({
  size = "md",
  className = "",
  "aria-label": ariaLabel = "Loading",
}) {
  return (
    <span
      aria-label={ariaLabel}
      role="status"
      className={`${className} inline-block animate-spin rounded-full border border-[var(--ui-border)] border-t-[var(--ui-primary)] ${sizes[size] ?? sizes.md}`}
    />
  );
}
