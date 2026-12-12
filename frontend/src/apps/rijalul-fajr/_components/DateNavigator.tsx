"use client";

import React, { useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Info,
  Search,
} from "lucide-react";
import {
  AttendanceDateBounds,
  formatHijriBanglaDate,
  formatIsoToDisplay,
  getDynamicProgramDays,
  shiftIsoDate,
  toBanglaDigits,
} from "../_utils/dateHelpers";

type DateNavigatorProps = {
  selectedDate: string; // YYYY-MM-DD
  startingDate?: string;
  endingDate?: string;
  dateBounds: AttendanceDateBounds;
  onSelectDate: (isoDate: string) => void;
  onShiftDate: (days: number) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
};

export default function DateNavigator({
  selectedDate,
  startingDate,
  endingDate,
  dateBounds,
  onSelectDate,
  onShiftDate,
  searchQuery,
  onSearchChange,
}: DateNavigatorProps) {
  const programDays = useMemo(
    () => getDynamicProgramDays(startingDate, endingDate, selectedDate),
    [startingDate, endingDate, selectedDate],
  );

  const prevDate = shiftIsoDate(selectedDate, -1);
  const nextDate = shiftIsoDate(selectedDate, 1);

  const canGoPrev =
    !dateBounds.isProgramNotStarted && dateBounds.isDateSelectable(prevDate);
  const canGoNext =
    !dateBounds.isProgramNotStarted && dateBounds.isDateSelectable(nextDate);

  const hijriLabel = formatHijriBanglaDate(selectedDate);

  return (
    <div className="space-y-3 print:hidden">
      {dateBounds.isProgramNotStarted && dateBounds.startIso && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200">
          <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            কর্মসূচি{" "}
            <strong>
              {toBanglaDigits(formatIsoToDisplay(dateBounds.startIso))}
            </strong>{" "}
            তারিখে শুরু হবে। শুরুর তারিখের আগে কোনো তারিখ নির্বাচন বা হাজিরা
            পরিবর্তন করা যাবে না।
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => canGoPrev && onShiftDate(-1)}
            title={
              canGoPrev
                ? "আগের দিনে যান"
                : "কর্মসূচি শুরুর তারিখের আগে যাওয়া যাবে না"
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:disabled:hover:bg-stone-900"
          >
            <ChevronLeft className="h-4 w-4" />
            আগের দিন
          </button>

          <label
            className={`relative inline-flex items-center gap-2 rounded-lg border border-emerald-600/40 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-200 ${
              dateBounds.isProgramNotStarted
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer"
            }`}
          >
            <CalendarIcon className="h-4 w-4 text-emerald-700 dark:text-amber-300" />
            <span>{formatIsoToDisplay(selectedDate)}</span>
            {hijriLabel && (
              <span className="hidden border-l border-emerald-300 pl-2 text-xs font-medium text-emerald-700 dark:border-emerald-700 dark:text-amber-300 sm:inline">
                {hijriLabel}
              </span>
            )}
            <input
              type="date"
              disabled={dateBounds.isProgramNotStarted}
              min={dateBounds.minDate ?? undefined}
              max={dateBounds.maxDate}
              value={selectedDate}
              onChange={(e) => {
                const val = e.target.value;
                if (val && dateBounds.isDateSelectable(val)) {
                  onSelectDate(val);
                }
              }}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => canGoNext && onShiftDate(1)}
            title={
              canGoNext
                ? "পরের দিনে যান"
                : "আজকের তারিখ বা কর্মসূচি শেষের তারিখের পর যাওয়া যাবে না"
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:disabled:hover:bg-stone-900"
          >
            পরের দিন
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {programDays.map((day) => {
          const active = day.isoDate === selectedDate;
          const isSelectable = dateBounds.isDateSelectable(day.isoDate);
          const isFuture = day.isoDate > dateBounds.todayIso;
          const disabledTitle = !isSelectable
            ? isFuture
              ? "ভবিষ্যতের তারিখ এখনো নির্বাচনযোগ্য নয়"
              : "নির্ধারিত কর্মসূচির তারিখের বাইরে"
            : undefined;

          return (
            <button
              type="button"
              key={day.isoDate}
              disabled={!isSelectable}
              title={disabledTitle}
              onClick={() => isSelectable && onSelectDate(day.isoDate)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-left transition ${
                active
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : !isSelectable
                    ? "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400 opacity-50 dark:border-stone-800 dark:bg-stone-900/60 dark:text-stone-600"
                    : "cursor-pointer border-stone-200 bg-stone-50 text-stone-700 hover:border-emerald-400 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-600"
              }`}
            >
              <div className="text-[10px] opacity-80">
                দিন {toBanglaDigits(day.dayNumber)}
              </div>
              <div className="text-xs font-semibold">{day.label}</div>
            </button>
          );
        })}
      </div>

      <div className="relative w-full">
        <Search className="pointer-events-none absolute left-2.5 top-3 h-3.5 w-3.5 text-stone-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="নাম, পিতা, ক্রমিক বা আইডি খুঁজুন..."
          className="w-full rounded-lg border border-stone-300 bg-white py-3 pl-8 pr-2.5 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 sm:w-64"
        />
      </div>
    </div>
  );
}
