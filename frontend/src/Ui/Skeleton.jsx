const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Skeleton({
  width = "100%",
  height = "1rem",
  rounded = true,
  className = "",
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-[var(--ui-border)]",
        rounded ? "rounded-md" : "rounded-none",
        className,
      )}
      style={{ width, height }}
    />
  );
}
