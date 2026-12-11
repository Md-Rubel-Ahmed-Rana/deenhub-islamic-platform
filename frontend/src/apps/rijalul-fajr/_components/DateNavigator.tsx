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
  toIsoDateOnly,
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
    [startingDate, endingDate, selectedDate]
  );

  const startIso = toIsoDateOnly(startingDate) || programDays[0]?.isoDate;

  return (
    <div className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShiftDate(-1)}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium hover:bg-stone-100"
          >
            <ChevronLeft className="h-4 w-4" />
            আগের দিন
          </button>

          <label className="relative inline-flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-600/40 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900">
            <CalendarIcon className="h-4 w-4 text-emerald-700" />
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
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium hover:bg-stone-100"
          >
            পরের দিন
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {startIso && (
            <button
              type="button"
              onClick={() => onSelectDate(startIso)}
              className="rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-200"
            >
              শুরুর দিন ({formatIsoToDisplay(startIso)})
            </button>
          )}
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="নাম বা ক্রমিক খুঁজুন..."
              className="w-44 rounded-lg border border-stone-300 py-1 pl-8 pr-2.5 text-xs focus:border-emerald-600 focus:outline-none sm:w-56"
            />
          </div>
        </div>
      </div>

      {/* Scrollable Dynamic Program Day Pills */}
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
                  : "border-stone-200 bg-stone-50 text-stone-700 hover:border-emerald-400"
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
    </div>
  );
}
