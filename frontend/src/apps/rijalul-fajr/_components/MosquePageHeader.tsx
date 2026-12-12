"use client";

import Image from "next/image";
import {
  formatBanglaFullDate,
  formatHijriArabicDate,
  formatHijriBanglaDate,
  formatHijriEnglishDate,
  formatIsoToDisplay,
  toBanglaDigits,
} from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";
import { IWaqthSummary, PrayerWaqth } from "../rijalulFajr.types";

type MosquePageHeaderProps = {
  mosqueName: string;
  address?: string;
  selectedDate: string; // YYYY-MM-DD
  dayNumber: number | null;
  totalDays: number | null;
  totalMusolli: number;
  prayerWaqths: PrayerWaqth[];
  byWaqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
};

export default function MosquePageHeader({
  mosqueName,
  address,
  selectedDate,
  dayNumber,
  totalDays,
  totalMusolli,
  prayerWaqths,
  byWaqth,
}: MosquePageHeaderProps) {
  const programLabel = totalDays
    ? `রিজালুল ফজর - ${toBanglaDigits(totalDays)} দিন`
    : "রিজালুল ফজর";

  return (
    <header className="relative overflow-hidden rounded-xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white shadow-lg print:rounded-none print:border-black print:bg-white print:text-black print:shadow-none p-2 lg:p-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-700/40 pb-3 text-xs sm:text-sm print:border-gray-300">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 font-medium text-amber-300 ring-1 ring-amber-400/30 print:text-black">
          <Image
            src="/images/favicon.png"
            alt="DeenHub"
            width={18}
            height={18}
            className="h-4.5 w-4.5 rounded-full object-cover print:hidden"
          />
          DeenHub • {programLabel}
        </span>
        <span className="font-semibold text-emerald-200 print:text-black">
          {dayNumber
            ? totalDays
              ? `দিন ${toBanglaDigits(dayNumber)} / ${toBanglaDigits(totalDays)}`
              : `দিন ${toBanglaDigits(dayNumber)}`
            : "দৈনিক হাজিরা"}
        </span>
      </div>

      {/* Quran Ayat Block */}
      <div className="my-4 text-center">
        <p
          dir="rtl"
          className="font-serif text-xl leading-relaxed font-bold tracking-wide text-amber-300 sm:text-2xl lg:text-3xl print:text-black"
        >
          وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ وَارْكَعُوا مَعَ الرَّاكِعِينَ
        </p>
        <p className="mt-1.5 text-sm font-medium text-emerald-100 sm:text-base print:text-black">
          “আর তোমরা সালাত কায়েম করো, যাকাত প্রদান করো এবং রুকুকারীদের সাথে
          (জামাতে) রুকু করো।”
        </p>
        <p className="mt-0.5 text-xs text-emerald-300/90 print:text-gray-700">
          — আল-কুরআন, সূরা আল-বাকারা, আয়াত ৪৩
        </p>
      </div>

      {/* Mosque & Date Summary Banner */}
      <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl bg-white/10 p-4 backdrop-blur-sm lg:flex-row lg:items-center print:border print:border-gray-300 print:bg-gray-50">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl print:text-black">
            রিজালুল ফজর - {mosqueName}
          </h1>
          {address && (
            <p className="mt-0.5 text-xs text-emerald-200/85 print:text-gray-600">
              {address}
            </p>
          )}
          <p className="mt-1 text-xs text-emerald-200 sm:text-sm print:text-gray-700">
            তারিখ:{" "}
            <span className="font-semibold">
              {formatIsoToDisplay(selectedDate)}
            </span>{" "}
            ({formatBanglaFullDate(selectedDate)})
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-amber-200/95 sm:text-sm print:text-gray-700">
            <span>
              হিজরি:{" "}
              <span className="font-semibold">
                {formatHijriBanglaDate(selectedDate)}
              </span>
            </span>
            <span className="opacity-60">•</span>
            <span>{formatHijriEnglishDate(selectedDate)}</span>
            <span className="opacity-60">•</span>
            <span dir="rtl" className="font-serif font-semibold">
              {formatHijriArabicDate(selectedDate)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-center sm:gap-3">
          <div className="min-w-22 flex-1 rounded-lg bg-emerald-950/60 px-3 py-2 ring-1 ring-white/15 sm:flex-none print:border print:border-gray-300">
            <div className="text-[11px] text-emerald-300 print:text-gray-600">
              মোট মুসল্লি
            </div>
            <div className="text-lg font-bold text-white print:text-black">
              {toBanglaDigits(totalMusolli)}
            </div>
          </div>

          {prayerWaqths.map((waqth) => {
            const meta = WAQTH_META[waqth];
            const presentCount = byWaqth[waqth]?.present ?? 0;
            return (
              <div
                key={waqth}
                className={`min-w-22 flex-1 rounded-lg bg-emerald-950/60 px-3 py-2 ring-1 sm:flex-none print:border print:border-gray-300 ${meta.headerCardRing}`}
              >
                <div
                  className={`text-[11px] print:text-gray-600 ${meta.headerCardText}`}
                >
                  {meta.labelBn} উপস্থিত
                </div>
                <div
                  className={`text-lg font-bold print:text-black ${meta.headerCardText}`}
                >
                  {toBanglaDigits(presentCount)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
