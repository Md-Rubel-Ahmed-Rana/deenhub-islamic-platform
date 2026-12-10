"use client";

import { Loader2 } from "lucide-react";
import { useGetRijalulFazrResultQuery } from "../rijalulFazr.api";
import { toBanglaDigits } from "../_utils/dateHelpers";

interface ResultLeaderboardProps {
  syncId: string;
}

export default function ResultLeaderboard({ syncId }: ResultLeaderboardProps) {
  const { data: resultRes, isLoading } = useGetRijalulFazrResultQuery({
    syncId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
        ফলাফল হিসাব করা হচ্ছে...
      </div>
    );
  }

  const leaderboard = resultRes?.data.leaderboard || [];
  const recordedDatesCount = resultRes?.data.recordedDatesCount || 0;

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
        <h2 className="text-base font-bold text-stone-800">
          ৪০ দিনের সামগ্রিক উপস্থিতি ও ফলাফল (লিডারবোর্ড)
        </h2>
        <p className="text-xs text-stone-500">
          মোট রেকর্ডকৃত দিন: {toBanglaDigits(recordedDatesCount)} দিন
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-emerald-900 text-white">
              <th className="px-3 py-3 text-center">অবস্থান</th>
              <th className="px-3 py-3">মুসল্লির নাম</th>
              <th className="px-3 py-3">পিতার নাম</th>
              <th className="px-3 py-3 text-center">ফজর</th>
              <th className="px-3 py-3 text-center">এশা</th>
              <th className="px-3 py-3 text-center">মোট উপস্থিত</th>
              <th className="px-3 py-3 text-center">হার (%)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {leaderboard.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-stone-500">
                  এখনো কোনো ফলাফল তৈরি হয়নি।
                </td>
              </tr>
            ) : (
              leaderboard.map((item: any, idx: number) => (
                <tr key={item.musolliId} className="hover:bg-emerald-50/40">
                  <td className="px-3 py-2.5 text-center font-bold text-emerald-800">
                    {toBanglaDigits(idx + 1)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-stone-900">
                    {item.name}
                  </td>
                  <td className="px-3 py-2.5 text-stone-600">
                    {item.fatherName || "—"}
                  </td>
                  <td className="px-3 py-2.5 text-center font-medium text-amber-700">
                    {toBanglaDigits(item.fajrPresent)}
                  </td>
                  <td className="px-3 py-2.5 text-center font-medium text-sky-700">
                    {toBanglaDigits(item.eshaPresent)}
                  </td>
                  <td className="px-3 py-2.5 text-center font-bold text-emerald-700">
                    {toBanglaDigits(item.totalPresent)} /{" "}
                    {toBanglaDigits(item.totalMarked)}
                  </td>
                  <td className="px-3 py-2.5 text-center font-semibold">
                    {toBanglaDigits(item.attendancePercentage)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
