import { ChevronLeft, ChevronRight } from "lucide-react";
import { Tooltip } from "./Tooltip";

export function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Ranking pages"
      className="mt-8 flex items-center justify-center gap-3"
    >
      <Tooltip content="Previous page">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)]/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={17} />
        </button>
      </Tooltip>
      <span className="text-sm font-medium text-[var(--color-text-secondary)]">
        Page {page} of {totalPages}
      </span>
      <Tooltip content="Next page">
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)]/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight size={17} />
        </button>
      </Tooltip>
    </nav>
  );
}
