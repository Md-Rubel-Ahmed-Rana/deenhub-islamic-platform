"use client";

import Link from "next/link";
import { BarChart3, Loader2, Trophy } from "lucide-react";
import { useGetAttendanceResultQuery } from "../rijalulFajr.api";
import { toBanglaDigits } from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";

type ResultLeaderboardProps = {
  masjidId: string;
};

export default function ResultLeaderboard({
  masjidId,
}: ResultLeaderboardProps) {
  const { data: resultRes, isLoading } = useGetAttendanceResultQuery({
    masjid_id: masjidId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
        ফলাফল হিসাব করা হচ্ছে...
      </div>
    );
  }

  const result = resultRes?.data;
  const leaderboard = result?.leaderboard || [];
  const prayerWaqths = result?.prayer_waqths || [];
  const recordedDatesCount = result?.recorded_dates_count || 0;
  const totalSessionsCount = result?.total_sessions_count || 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-stone-800 dark:text-stone-100">
            <Trophy className="h-4 w-4 text-amber-500" />
            সামগ্রিক উপস্থিতি ও ফলাফল
          </h2>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="space-y-3 md:hidden">
        {leaderboard.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
            এখনো কোনো ফলাফল তৈরি হয়নি।
          </div>
        ) : (
          leaderboard.map((item, idx) => (
            <div
              key={item.musolli_id}
              className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      অবস্থান #{toBanglaDigits(idx + 1)}
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {toBanglaDigits(item.attendance_percentage)}%
                    </span>
                  </div>
                  <Link
                    href={`/rijalul-fajr/${masjidId}/musollis/${item.musolli_id}`}
                    className="mt-1.5 block text-base font-bold text-stone-900 hover:text-emerald-700 hover:underline dark:text-stone-100 dark:hover:text-amber-300"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-stone-600 dark:text-stone-400">
                    পিতা: {item.father_name || "—"}
                  </p>
                </div>

                <Link
                  href={`/rijalul-fajr/${masjidId}/musollis/${item.musolli_id}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800"
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  বিস্তারিত
                </Link>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                {prayerWaqths.map((waqth) => (
                  <div
                    key={waqth}
                    className="flex items-center justify-between rounded-lg bg-stone-50 px-2.5 py-1.5 text-xs dark:bg-stone-950/70"
                  >
                    <span className="text-stone-600 dark:text-stone-400">
                      {WAQTH_META[waqth].labelBn}
                    </span>
                    <span
                      className={`font-bold ${WAQTH_META[waqth].badgeTextClass}`}
                    >
                      {toBanglaDigits(item.by_waqth[waqth]?.present ?? 0)}
                    </span>
                  </div>
                ))}
                <div className="col-span-2 flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <span>মোট উপস্থিত</span>
                  <span>
                    {toBanglaDigits(item.total_present)} /{" "}
                    {toBanglaDigits(item.total_marked)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900 md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-emerald-900 text-white dark:border-stone-700">
                <th className="px-3 py-3 text-center">অবস্থান</th>
                <th className="px-3 py-3">মুসল্লির নাম</th>
                <th className="px-3 py-3">পিতার নাম</th>
                {prayerWaqths.map((waqth) => (
                  <th key={waqth} className="px-3 py-3 text-center">
                    {WAQTH_META[waqth].labelBn}
                  </th>
                ))}
                <th className="px-3 py-3 text-center">মোট উপস্থিত</th>
                <th className="px-3 py-3 text-center">হার (%)</th>
                <th className="px-3 py-3 text-center">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
              {leaderboard.length === 0 ? (
                <tr>
                  <td
                    colSpan={6 + prayerWaqths.length}
                    className="py-12 text-center text-stone-500 dark:text-stone-400"
                  >
                    এখনো কোনো ফলাফল তৈরি হয়নি।
                  </td>
                </tr>
              ) : (
                leaderboard.map((item, idx) => (
                  <tr
                    key={item.musolli_id}
                    className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30"
                  >
                    <td className="px-3 py-2.5 text-center font-bold text-emerald-800 dark:text-amber-300">
                      {toBanglaDigits(idx + 1)}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-stone-900 dark:text-stone-100">
                      <Link
                        href={`/rijalul-fajr/${masjidId}/musollis/${item.musolli_id}`}
                        className="hover:text-emerald-700 hover:underline dark:hover:text-amber-300"
                      >
                        {item.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-stone-600 dark:text-stone-400">
                      {item.father_name || "—"}
                    </td>
                    {prayerWaqths.map((waqth) => (
                      <td
                        key={waqth}
                        className={`px-3 py-2.5 text-center font-medium ${WAQTH_META[waqth].badgeTextClass}`}
                      >
                        {toBanglaDigits(item.by_waqth[waqth]?.present ?? 0)}
                      </td>
                    ))}
                    <td className="px-3 py-2.5 text-center font-bold text-emerald-700 dark:text-emerald-400">
                      {toBanglaDigits(item.total_present)} /{" "}
                      {toBanglaDigits(item.total_marked)}
                    </td>
                    <td className="px-3 py-2.5 text-center font-semibold dark:text-stone-200">
                      {toBanglaDigits(item.attendance_percentage)}%
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <Link
                        href={`/rijalul-fajr/${masjidId}/musollis/${item.musolli_id}`}
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        দেখুন
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
