"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@src/components/ui/dropdown-menu";
import { cn } from "@src/lib/utils";
import {
  formatBlogDateKeyLabel,
  parseBlogPublishedDate,
  toBlogDateKey,
} from "@src/constants/blog";

export type DateCalendarDropdownProps = {
  selectedDate: string | null;
  onSelectDate: (dateKey: string | null) => void;
  articleCountsByDate?: Record<string, number>;
  defaultMonth?: Date;
  placeholder?: string;
  triggerClassName?: string;
  align?: "start" | "center" | "end";
};

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

type CalendarCell = {
  date: Date;
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
};

function getMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export default function DateCalendarDropdown({
  selectedDate,
  onSelectDate,
  articleCountsByDate = {},
  defaultMonth,
  placeholder = "Filter by Date",
  triggerClassName,
  align = "end",
}: DateCalendarDropdownProps) {
  const [open, setOpen] = useState(false);

  const initialMonth = useMemo(() => {
    if (selectedDate) {
      const parsed = parseBlogPublishedDate(selectedDate);
      if (parsed) return getMonthStart(parsed);
    }
    if (defaultMonth) return getMonthStart(defaultMonth);
    return getMonthStart(new Date());
  }, [selectedDate, defaultMonth]);

  const [viewMonth, setViewMonth] = useState<Date>(initialMonth);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      if (selectedDate) {
        const parsed = parseBlogPublishedDate(selectedDate);
        if (parsed) setViewMonth(getMonthStart(parsed));
      } else if (defaultMonth) {
        setViewMonth(getMonthStart(defaultMonth));
      }
    }
    setOpen(nextOpen);
  };

  const todayKey = useMemo(() => toBlogDateKey(new Date()), []);

  const calendarCells = useMemo<CalendarCell[]>(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    const cells: CalendarCell[] = [];
    for (let idx = 0; idx < totalCells; idx++) {
      let cellDate: Date;
      let isCurrentMonth = false;

      if (idx < firstWeekday) {
        const day = prevMonthLastDay - firstWeekday + idx + 1;
        cellDate = new Date(year, month - 1, day);
      } else if (idx >= firstWeekday + daysInMonth) {
        const day = idx - (firstWeekday + daysInMonth) + 1;
        cellDate = new Date(year, month + 1, day);
      } else {
        const day = idx - firstWeekday + 1;
        cellDate = new Date(year, month, day);
        isCurrentMonth = true;
      }

      cells.push({
        date: cellDate,
        dateKey: toBlogDateKey(cellDate),
        dayNumber: cellDate.getDate(),
        isCurrentMonth,
      });
    }

    return cells;
  }, [viewMonth]);

  const availableDates = useMemo(() => {
    return Object.entries(articleCountsByDate)
      .filter(([, count]) => count > 0)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 4);
  }, [articleCountsByDate]);

  const monthYearLabel = viewMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const selectedLabel = selectedDate
    ? formatBlogDateKeyLabel(selectedDate)
    : placeholder;

  const handleShiftMonth = (offset: number) => {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1)
    );
  };

  const handleSelectCell = (dateKey: string) => {
    if (selectedDate === dateKey) {
      onSelectDate(null);
    } else {
      onSelectDate(dateKey);
    }
    setOpen(false);
  };

  const handleClear = () => {
    onSelectDate(null);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center justify-between whitespace-nowrap rounded-full border px-3.5 h-9 text-xs sm:text-sm font-semibold shadow-sm transition-all duration-150 outline-none select-none cursor-pointer gap-2",
            "focus:ring-2 focus:ring-[#12D18E]/30 focus:border-[#12D18E]",
            selectedDate
              ? "border-[#12D18E] bg-[#12D18E]/10 text-[#0B1813] dark:text-white"
              : "border-border bg-white/90 text-foreground hover:border-[#12D18E] dark:bg-[#0E1522]",
            triggerClassName
          )}
          aria-label={
            selectedDate
              ? `Filtered by date: ${selectedLabel}`
              : placeholder
          }
        >
          <span className="inline-flex items-center gap-2 truncate">
            <CalendarIcon className="size-3.5 shrink-0 text-[#12D18E]" />
            <span>{selectedLabel}</span>
          </span>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground/70 transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={align}
        sideOffset={8}
        className="w-[300px] sm:w-[320px] p-3.5"
      >
        {/* Month / Year Navigation */}
        <div className="flex items-center justify-between pb-3">
          <button
            type="button"
            onClick={() => handleShiftMonth(-1)}
            className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground transition-colors hover:border-[#12D18E] hover:bg-[#12D18E]/10 cursor-pointer"
            aria-label="Previous month"
          >
            <ChevronLeft className="size-4" />
          </button>

          <span className="font-display text-sm font-bold text-foreground">
            {monthYearLabel}
          </span>

          <button
            type="button"
            onClick={() => handleShiftMonth(1)}
            className="inline-flex size-8 items-center justify-center rounded-xl border border-border/70 bg-background text-foreground transition-colors hover:border-[#12D18E] hover:bg-[#12D18E]/10 cursor-pointer"
            aria-label="Next month"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 pb-1.5 text-center">
          {WEEKDAY_LABELS.map((day) => (
            <span
              key={day}
              className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {day}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1" role="grid" aria-label={monthYearLabel}>
          {calendarCells.map((cell) => {
            const count = articleCountsByDate[cell.dateKey] ?? 0;
            const hasArticles = count > 0;
            const isSelected = selectedDate === cell.dateKey;
            const isToday = cell.dateKey === todayKey;

            const ariaLabel = `${cell.date.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}${hasArticles ? ` (${count} ${count === 1 ? "article" : "articles"})` : ""}`;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => handleSelectCell(cell.dateKey)}
                aria-label={ariaLabel}
                aria-pressed={isSelected}
                title={ariaLabel}
                className={cn(
                  "relative flex h-9 w-full flex-col items-center justify-center rounded-xl text-xs transition-all cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#12D18E]",
                  isSelected
                    ? "bg-[#0B1813] text-white font-bold shadow-sm dark:bg-[#12D18E] dark:text-[#0B1220]"
                    : !cell.isCurrentMonth
                    ? "text-muted-foreground/40 hover:bg-muted/60 hover:text-muted-foreground"
                    : hasArticles
                    ? "bg-[#12D18E]/12 font-semibold text-[#0B875B] hover:bg-[#12D18E]/25 dark:text-[#12D18E]"
                    : "text-foreground hover:bg-[#12D18E]/10",
                  !isSelected && isToday && "ring-1 ring-[#12D18E]/60"
                )}
              >
                <span className="leading-none">{cell.dayNumber}</span>
                {hasArticles && (
                  <span
                    className={cn(
                      "mt-1 size-1 rounded-full",
                      isSelected
                        ? "bg-[#12D18E] dark:bg-[#0B1220]"
                        : "bg-[#12D18E]"
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Published Date Shortcuts & Reset */}
        {(availableDates.length > 0 || selectedDate) && (
          <>
            <DropdownMenuSeparator className="my-3" />
            <div className="space-y-2.5">
              {availableDates.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Published Dates
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {availableDates.map(([dateKey, count]) => {
                      const active = selectedDate === dateKey;
                      return (
                        <button
                          key={dateKey}
                          type="button"
                          onClick={() => handleSelectCell(dateKey)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
                            active
                              ? "bg-[#0B1813] text-white dark:bg-[#12D18E] dark:text-[#0B1220]"
                              : "bg-[#12D18E]/10 text-[#0B875B] hover:bg-[#12D18E]/20 dark:text-[#12D18E]"
                          )}
                        >
                          <span>{formatBlogDateKeyLabel(dateKey)}</span>
                          <span className="opacity-70">({count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {selectedDate && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-background py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-[#12D18E] hover:text-foreground cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  <span>Show All Dates</span>
                </button>
              )}
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

