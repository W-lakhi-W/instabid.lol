import { useState } from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-lg",
};

export function Avatar({
  src,
  alt = "Avatar",
  fallback = "A",
  size = "md",
  className = "",
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center overflow-hidden rounded-full bg-[var(--ui-primary-soft)] font-medium text-[var(--ui-text)]",
        sizes[size] ?? sizes.md,
        className,
      )}
    >
      {!src || hasError ? (
        <span className="select-none">{fallback}</span>
      ) : (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
