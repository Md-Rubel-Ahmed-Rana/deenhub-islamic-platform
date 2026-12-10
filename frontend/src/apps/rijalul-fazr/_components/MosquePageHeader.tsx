"use client";

import {
  PROGRAM_TOTAL_DAYS,
  formatBanglaFullDate,
  toBanglaDigits,
} from "../_utils/dateHelpers";

interface MosquePageHeaderProps {
  mosqueName: string;
  programTitle: string;
  selectedDate: string;
  dayNumber: number | null;
  totalMusolli: number;
  fajrPresent: number;
  eshaPresent: number;
}

export default function MosquePageHeader({
  mosqueName,
  programTitle,
  selectedDate,
  dayNumber,
  totalMusolli,
  fajrPresent,
  eshaPresent,
}: MosquePageHeaderProps) {
  return (
    <header className="relative overflow-hidden rounded-2xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-5 text-white shadow-lg sm:p-7 print:rounded-none print:border-black print:bg-white print:text-black print:shadow-none">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-700/40 pb-3 text-xs sm:text-sm print:border-gray-300">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 font-medium text-amber-300 ring-1 ring-amber-400/30 print:text-black">
          DeenHub • {programTitle}
        </span>
        <span className="font-semibold text-emerald-200 print:text-black">
          {dayNumber
            ? `দিন ${toBanglaDigits(dayNumber)} / ${toBanglaDigits(PROGRAM_TOTAL_DAYS)}`
            : "বিশেষ তারিখ"}
        </span>
      </div>

      {/* Arabic & Hadith Block */}
      <div className="my-4 text-center">
        <p
          dir="rtl"
          className="font-serif text-2xl font-bold tracking-wide text-amber-300 sm:text-3xl print:text-black"
        >
          أَقِيمُوا الصَّلَاةَ
        </p>
        <p className="mt-1.5 text-sm font-medium text-emerald-100 sm:text-base print:text-black">
          “আল্লাহর কাছে সর্বাধিক প্রিয় আমল হলো যথাসময়ে সালাত আদায় করা।”
        </p>
        <p className="mt-0.5 text-xs text-emerald-300/90 print:text-gray-700">
          — সহিহ বুখারি ও সহিহ মুসলিম
        </p>
      </div>

      {/* Mosque & Date Summary Banner */}
      <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl bg-white/10 p-4 backdrop-blur-sm sm:flex-row sm:items-center print:border print:border-gray-300 print:bg-gray-50">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl print:text-black">
            রিজালুল ফজর - {mosqueName}
          </h1>
          <p className="mt-0.5 text-xs text-emerald-200 sm:text-sm print:text-gray-700">
            তারিখ: <span className="font-semibold">{selectedDate}</span> (
            {formatBanglaFullDate(selectedDate)})
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
          <div className="rounded-lg bg-emerald-950/60 px-3 py-2 ring-1 ring-white/15 print:border print:border-gray-300">
            <div className="text-[11px] text-emerald-300 print:text-gray-600">
              মোট মুসল্লি
            </div>
            <div className="text-lg font-bold text-white print:text-black">
              {toBanglaDigits(totalMusolli)}
            </div>
          </div>
          <div className="rounded-lg bg-emerald-950/60 px-3 py-2 ring-1 ring-amber-400/30 print:border print:border-gray-300">
            <div className="text-[11px] text-amber-300 print:text-gray-600">
              ফজর উপস্থিত
            </div>
            <div className="text-lg font-bold text-amber-300 print:text-black">
              {toBanglaDigits(fajrPresent)}
            </div>
          </div>
          <div className="rounded-lg bg-emerald-950/60 px-3 py-2 ring-1 ring-sky-400/30 print:border print:border-gray-300">
            <div className="text-[11px] text-sky-300 print:text-gray-600">
              এশা উপস্থিত
            </div>
            <div className="text-lg font-bold text-sky-300 print:text-black">
              {toBanglaDigits(eshaPresent)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
