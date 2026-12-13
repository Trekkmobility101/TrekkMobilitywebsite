"use client";

import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "@src/lib/utils";

export type PaginationProps = {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  showSummary?: boolean;
  showWhenSinglePage?: boolean;
  itemLabel?: string;
  className?: string;
};

type PageToken = number | "ellipsis-left" | "ellipsis-right";

function getPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount: number
): PageToken[] {
  const totalPageNumbers = siblingCount * 2 + 5;

  if (totalPages <= totalPageNumbers) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
  const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

  const showLeftDots = leftSiblingIndex > 2;
  const showRightDots = rightSiblingIndex < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + 2 * siblingCount;
    const leftRange = Array.from({ length: leftCount }, (_, idx) => idx + 1);
    return [...leftRange, "ellipsis-right", totalPages];
  }

  if (showLeftDots && !showRightDots) {
    const rightCount = 3 + 2 * siblingCount;
    const start = totalPages - rightCount + 1;
    const rightRange = Array.from(
      { length: rightCount },
      (_, idx) => start + idx
    );
    return [1, "ellipsis-left", ...rightRange];
  }

  const middleRange = Array.from(
    { length: rightSiblingIndex - leftSiblingIndex + 1 },
    (_, idx) => leftSiblingIndex + idx
  );
  return [1, "ellipsis-left", ...middleRange, "ellipsis-right", totalPages];
}

export default function Pagination({
  currentPage,
  totalItems,
  pageSize = 20,
  onPageChange,
  siblingCount = 1,
  showSummary = true,
  showWhenSinglePage = false,
  itemLabel = "items",
  className,
}: PaginationProps) {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const pages = useMemo(
    () => getPaginationRange(safeCurrentPage, totalPages, siblingCount),
    [safeCurrentPage, totalPages, siblingCount]
  );

  if (totalItems <= 0) {
    return null;
  }

  if (totalPages <= 1 && !showWhenSinglePage) {
    return null;
  }

  const startItem = (safeCurrentPage - 1) * safePageSize + 1;
  const endItem = Math.min(safeCurrentPage * safePageSize, totalItems);
  const isFirstPage = safeCurrentPage <= 1;
  const isLastPage = safeCurrentPage >= totalPages;

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-border/70",
        className
      )}
    >
      {showSummary && (
        <p className="text-xs sm:text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {startItem}–{endItem}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-foreground">{totalItems}</span>{" "}
          {itemLabel}
          <span className="hidden sm:inline">
            {" "}
            · Page {safeCurrentPage} of {totalPages}
          </span>
        </p>
      )}

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage - 1)}
          disabled={isFirstPage}
          aria-label="Previous page"
          className={cn(
            "inline-flex h-9 items-center gap-1 rounded-full border px-3 text-xs sm:text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-[#12D18E]",
            isFirstPage
              ? "border-border/60 bg-white/60 text-muted-foreground/45 cursor-not-allowed dark:bg-[#0E1522]/60"
              : "border-border bg-white text-foreground hover:border-[#12D18E] hover:text-[#0B875B] cursor-pointer dark:bg-[#0E1522]"
          )}
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((token) => {
          if (token === "ellipsis-left" || token === "ellipsis-right") {
            return (
              <span
                key={token}
                aria-hidden="true"
                className="inline-flex size-9 items-center justify-center text-muted-foreground"
              >
                <MoreHorizontal className="size-4" />
              </span>
            );
          }

          const isActive = token === safeCurrentPage;
          return (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              aria-label={`Page ${token}`}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-full px-3 text-xs sm:text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-[#12D18E] cursor-pointer",
                isActive
                  ? "bg-[#0B1813] text-white shadow-sm dark:bg-[#12D18E] dark:text-[#0B1220]"
                  : "border border-border bg-white text-muted-foreground hover:border-[#12D18E] hover:text-foreground dark:bg-[#0E1522]"
              )}
            >
              {token}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(safeCurrentPage + 1)}
          disabled={isLastPage}
          aria-label="Next page"
          className={cn(
            "inline-flex h-9 items-center gap-1 rounded-full border px-3 text-xs sm:text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-[#12D18E]",
            isLastPage
              ? "border-border/60 bg-white/60 text-muted-foreground/45 cursor-not-allowed dark:bg-[#0E1522]/60"
              : "border-border bg-white text-foreground hover:border-[#12D18E] hover:text-[#0B875B] cursor-pointer dark:bg-[#0E1522]"
          )}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-4" />
        </button>
      </nav>
    </div>
  );
}
