"use client";

import React, { useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import {
  formatIsoToDisplay,
  getDynamicProgramDays,
  toBanglaDigits,
} from "../_utils/dateHelpers";

type DateNavigatorProps = {
  selectedDate: string; // YYYY-MM-DD
  startingDate?: string;
  endingDate?: string;
  onSelectDate: (isoDate: string) => void;
  onShiftDate: (days: number) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
};

export default function DateNavigator({
  selectedDate,
  startingDate,
  endingDate,
  onSelectDate,
  onShiftDate,
  searchQuery,
  onSearchChange,
}: DateNavigatorProps) {
  const programDays = useMemo(
    () => getDynamicProgramDays(startingDate, endingDate, selectedDate),
    [startingDate, endingDate, selectedDate],
  );

  return (
    <div className="space-y-3 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShiftDate(-1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <ChevronLeft className="h-4 w-4" />
            আগের দিন
          </button>

          <label className="relative inline-flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-600/40 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-200">
            <CalendarIcon className="h-4 w-4 text-emerald-700 dark:text-amber-300" />
            <span>{formatIsoToDisplay(selectedDate)}</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && onSelectDate(e.target.value)}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={() => onShiftDate(1)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            পরের দিন
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {programDays.map((day) => {
          const active = day.isoDate === selectedDate;
          return (
            <button
              type="button"
              key={day.isoDate}
              onClick={() => onSelectDate(day.isoDate)}
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-left transition ${
                active
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-200 bg-stone-50 text-stone-700 hover:border-emerald-400 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-emerald-600"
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
          placeholder="নাম বা ক্রমিক খুঁজুন..."
          className="w-full rounded-lg border border-stone-300 bg-white py-3 pl-8 pr-2.5 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 sm:w-56"
        />
      </div>
    </div>
  );
}
