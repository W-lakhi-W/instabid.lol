import { BadgeCheck, UserRound } from "lucide-react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function Card({ className = "", children, ...props }) {
  const { plain = false, ...cardProps } = props;

  return (
    <div
      {...cardProps}
      className={cn(
        plain
          ? ""
          : "rounded-3xl border border-[var(--ui-border)] bg-[var(--ui-surface)] shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = "", children }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b border-[var(--ui-border)] px-4 py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className = "", children }) {
  return (
    <h3
      className={cn("text-lg font-semibold text-[var(--ui-text)]", className)}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ className = "", children }) {
  return (
    <p className={cn("text-sm text-[var(--ui-text-muted)]", className)}>
      {children}
    </p>
  );
}

export function CardContent({ className = "", children }) {
  return <div className={cn("px-4 py-4", className)}>{children}</div>;
}

export function CardFooter({ className = "", children }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-[var(--ui-border)] px-4 py-3",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function HorizontalCard({
  className = "",
  title,
  blueTick = false,
  subtitle,
  price,
  badge,
  image,
  rank,
  compact = false,
  children,
  tone = "default",
  onClaim,
  showClaimBadge = true,
  useBackground = true,
  usePadding = true,
  onClick,
  flat = false,
}) {
  const isDark = tone === "dark";
  const isLightThemeCard = tone === "dark";

  const toneClasses = {
    default: useBackground
      ? "bg-[var(--ui-surface)] border-[var(--ui-border)]"
      : "border-[var(--ui-border)] bg-transparent",
    dark: useBackground
      ? "border-[var(--card-tone-dark-border)] bg-[linear-gradient(135deg,var(--card-tone-dark-start)_0%,var(--card-tone-dark-end)_100%)]"
      : "border-[rgba(42,157,143,0.18)] bg-transparent",
    soft: useBackground
      ? "border-[var(--color-primary)] bg-[linear-gradient(135deg,var(--card-tone-soft-start)_0%,var(--card-tone-soft-end)_100%)]"
      : "border-[var(--color-primary)] bg-transparent",
    muted: useBackground
      ? "border-[var(--color-border)] bg-[linear-gradient(135deg,var(--card-tone-muted-start)_0%,var(--card-tone-muted-end)_100%)]"
      : "border-[var(--color-border)] bg-transparent",
    light: useBackground
      ? "border-[var(--color-border)] bg-[linear-gradient(135deg,var(--card-tone-light-start)_0%,var(--card-tone-light-end)_100%)]"
      : "border-[var(--color-border)] bg-transparent",
  };

  const claimPrice = (() => {
    if (!price) return null;

    const numericValue = Number(String(price).replace(/[^\d.]/g, ""));
    if (!Number.isFinite(numericValue)) return null;

    return `₹${(numericValue + 1).toLocaleString("en-IN")}`;
  })();

  const handleClaimClick = () => {
    if (!onClaim || !claimPrice) return;

    const numericValue = Number(String(price).replace(/[^\d.]/g, ""));
    if (!Number.isFinite(numericValue)) return;

    onClaim({
      rank,
      amount: numericValue,
      title,
    });
  };

  return (
    <Card
      plain={flat}
      onClick={onClick}
      onKeyDown={(event) => {
        if (onClick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onClick();
        }
      }}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        "group relative w-full overflow-visible transition-all duration-300",
        onClick
          ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--ui-primary)]"
          : "",
        compact ? "max-w-[22rem]" : "max-w-none",
        flat ? "" : toneClasses[tone] || toneClasses.default,
        className,
      )}
    >
      {showClaimBadge && claimPrice ? (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            handleClaimClick();
          }}
          className="pointer-events-auto absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:-translate-y-[6px] focus:outline-none"
        >
          <span className="inline-flex items-center rounded-full border border-[var(--ui-primary)] bg-[var(--ui-primary)] px-2.5 py-1 text-[10px] font-semibold text-white shadow-lg">
            Claim this rank for {claimPrice}
          </span>
        </button>
      ) : null}

      <div
        className={cn(
          "flex min-w-0 items-center overflow-hidden rounded-[calc(1.5rem-1px)]",
          compact ? "gap-2" : "gap-4",
          usePadding ? (compact ? "p-2" : "p-3") : "p-0",
        )}
      >
        {rank !== undefined ? (
          <div
            className={cn(
              "shrink-0 font-bold",
              compact ? "text-sm" : "text-lg",
              isLightThemeCard
                ? "text-[var(--color-text)]"
                : "text-[var(--ui-text)]",
            )}
          >
            #{rank}
          </div>
        ) : null}

        {image !== undefined && image !== null ? (
          <div
            className={cn(
              "flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
              compact ? "h-9 w-9 text-[10px]" : "h-16 w-16 text-lg",
              isLightThemeCard
                ? "bg-white/40 text-[var(--color-text)]"
                : "bg-[var(--ui-primary-soft)] text-[var(--ui-text)]",
            )}
          >
            {typeof image === "string" && /^https?:\/\//.test(image) ? (
              <img
                src={image}
                alt={`${title || "Instagram"} profile`}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound
                size={compact ? 18 : 30}
                strokeWidth={1.7}
                className="text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
            )}
          </div>
        ) : null}

        <div className="min-w-0 flex-1 overflow-hidden">
          {badge ? (
            <div
              className={cn(
                "mb-1 inline-flex max-w-full truncate rounded-full bg-[var(--ui-primary-soft)] px-2 py-1 font-semibold uppercase tracking-wide text-[var(--ui-primary)]",
                compact ? "text-[8px]" : "text-[10px]",
              )}
            >
              {badge}
            </div>
          ) : null}

          <div className="flex min-w-0 items-center justify-between gap-3">
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className="flex min-w-0 items-center gap-1">
                <h3
                  className={cn(
                    "truncate font-semibold",
                    compact ? "text-sm" : "text-base",
                    isLightThemeCard
                      ? "text-[var(--color-text)]"
                      : "text-[var(--ui-text)]",
                  )}
                >
                  {title}
                </h3>
                {blueTick ? (
                  <BadgeCheck
                    size={compact ? 15 : 17}
                    aria-label="Verified Instagram account"
                    className="shrink-0 text-white"
                    fill="#0ea5e9"
                  />
                ) : null}
              </div>
              {subtitle ? (
                <p
                  className={cn(
                    "mt-1 truncate",
                    compact ? "text-xs" : "text-sm",
                    isLightThemeCard
                      ? "text-[var(--color-text-secondary)]"
                      : "text-[var(--ui-text-muted)]",
                  )}
                >
                  {subtitle}
                </p>
              ) : null}
            </div>

            {price ? (
              <div className="ml-3 shrink-0 text-right">
                <div
                  className={cn(
                    "font-bold",
                    compact ? "text-sm" : "text-lg",
                    isLightThemeCard
                      ? "text-[var(--color-text)]"
                      : "text-[var(--ui-text)]",
                  )}
                >
                  {price}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {children ? <div className="ml-auto shrink-0">{children}</div> : null}
      </div>
    </Card>
  );
}
