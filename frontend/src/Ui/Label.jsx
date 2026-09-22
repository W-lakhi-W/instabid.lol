const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Label({ htmlFor, required = false, children, className = "" }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "mb-1.5 block text-sm font-medium text-[var(--ui-text)]",
        className,
      )}
    >
      {children}
      {required ? (
        <span className="ml-1 text-[var(--ui-danger)]" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}
