"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  Printer,
  TrendingUp,
  User,
  XCircle,
} from "lucide-react";
import { useGetMusolliAttendanceHistoryQuery } from "../rijalulFajr.api";
import { useMasjidAuth } from "../_utils/authHelpers";
import {
  formatBanglaFullDate,
  formatIsoToDisplay,
  toBanglaDigits,
} from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";
import AttendanceBadgeButton from "./AttendanceBadgeButton";
import PortalNavbar from "./PortalNavbar";

type MusolliDetailViewProps = {
  masjidId: string;
  musolliId: number;
};

export default function MusolliDetailView({
  masjidId,
  musolliId,
}: MusolliDetailViewProps) {
  const router = useRouter();
  const { isHydrated, authorized } = useMasjidAuth(masjidId);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const { data: historyRes, isLoading } = useGetMusolliAttendanceHistoryQuery(
    {
      masjid_id: masjidId,
      musolli_id: musolliId,
      ...(fromDate ? { from_date: fromDate } : {}),
      ...(toDate ? { to_date: toDate } : {}),
    },
    { skip: !authorized || Number.isNaN(musolliId) }
  );

  if (!authorized || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
          মুসল্লির হাজিরা ও পরিসংখ্যান লোড হচ্ছে...
        </div>
      </div>
    );
  }

  const data = historyRes?.data;

  if (!data) {
    return (
      <div className="min-h-screen bg-stone-100 px-4 py-10">
        <div className="mx-auto max-w-3xl space-y-4 rounded-xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-stone-600">মুসল্লির তথ্য পাওয়া যায়নি।</p>
          <Link
            href={`/rijalul-fajr/${masjidId}/musollis`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            মুসল্লি তালিকায় ফিরুন
          </Link>
        </div>
      </div>
    );
  }

  const { masjid, musolli, prayer_waqths, summary, history } = data;

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 print:bg-white print:pb-0">
      <div className="mx-auto max-w-6xl space-y-5 px-3 pt-4 sm:px-6 sm:pt-6">
        <PortalNavbar masjidId={masjidId} masjidName={masjid.name} />

        {/* Back & Print Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex items-center gap-2">
            <Link
              href={`/rijalul-fajr/${masjidId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              ড্যাশবোর্ড
            </Link>
            <Link
              href={`/rijalul-fajr/${masjidId}/musollis`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              সকল মুসল্লি
            </Link>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            <Printer className="h-3.5 w-3.5" />
            প্রিন্ট রিপোর্ট
          </button>
        </div>

        {/* Profile & Overall Stats Banner */}
        <div className="overflow-hidden rounded-2xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-6 text-white shadow-lg print:border-black print:bg-white print:text-black">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30 print:border print:text-black">
                <User className="h-7 w-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold print:border">
                    ক্রমিক: {toBanglaDigits(String(musolli.serial).padStart(2, "0"))}
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs text-emerald-200 print:text-gray-700">
                    ID: {musolli.musolli_id}
                  </span>
                </div>
                <h1 className="mt-1.5 text-xl font-bold sm:text-2xl">
                  {musolli.name}
                </h1>
                <p className="text-xs text-emerald-200 sm:text-sm print:text-gray-700">
                  পিতা: {musolli.father_name || "—"} • বয়স:{" "}
                  {musolli.age !== null ? `${toBanglaDigits(musolli.age)} বছর` : "—"} •{" "}
                  {masjid.name}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 px-5 py-3 text-center backdrop-blur-sm print:border">
              <div className="text-xs text-emerald-200 print:text-gray-600">
                সামগ্রিক উপস্থিতির হার
              </div>
              <div className="text-3xl font-extrabold text-amber-300 print:text-black">
                {toBanglaDigits(summary.attendance_percentage)}%
              </div>
            </div>
          </div>

          {/* Summary KPI Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-emerald-950/60 p-3.5 ring-1 ring-white/15 print:border">
              <div className="flex items-center gap-1.5 text-xs text-emerald-300 print:text-gray-600">
                <CheckCircle2 className="h-4 w-4" />
                মোট উপস্থিত
              </div>
              <div className="mt-1 text-2xl font-bold">
                {toBanglaDigits(summary.total_present)}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-950/60 p-3.5 ring-1 ring-rose-400/30 print:border">
              <div className="flex items-center gap-1.5 text-xs text-rose-300 print:text-gray-600">
                <XCircle className="h-4 w-4" />
                মোট অনুপস্থিত
              </div>
              <div className="mt-1 text-2xl font-bold text-rose-300 print:text-black">
                {toBanglaDigits(summary.total_absent)}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-950/60 p-3.5 ring-1 ring-amber-400/30 print:border">
              <div className="flex items-center gap-1.5 text-xs text-amber-300 print:text-gray-600">
                <Calendar className="h-4 w-4" />
                মোট রেকর্ডকৃত
              </div>
              <div className="mt-1 text-2xl font-bold text-amber-300 print:text-black">
                {toBanglaDigits(summary.total_marked)}
              </div>
            </div>

            <div className="rounded-xl bg-emerald-950/60 p-3.5 ring-1 ring-sky-400/30 print:border">
              <div className="flex items-center gap-1.5 text-xs text-sky-300 print:text-gray-600">
                <TrendingUp className="h-4 w-4" />
                মোট সেশন
              </div>
              <div className="mt-1 text-2xl font-bold text-sky-300 print:text-black">
                {toBanglaDigits(summary.total_possible)}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Waqth-wise Statistics */}
        <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-stone-800">
            ওয়াক্ত অনুযায়ী পরিসংখ্যান
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {prayer_waqths.map((waqth) => {
              const meta = WAQTH_META[waqth];
              const stat = summary.by_waqth[waqth] || {
                present: 0,
                absent: 0,
                unmarked: 0,
              };
              const marked = stat.present + stat.absent;
              const pct =
                marked > 0 ? Math.round((stat.present / marked) * 100) : 0;

              return (
                <div
                  key={waqth}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-stone-900">
                      {meta.labelBn} ({meta.labelEn})
                    </span>
                    <span className="text-sm font-bold text-emerald-700">
                      {toBanglaDigits(pct)}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                    <div
                      className={`h-full rounded-full ${meta.progressBarClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-stone-600">
                    <span className="font-medium text-emerald-700">
                      উপস্থিত: {toBanglaDigits(stat.present)}
                    </span>
                    <span className="font-medium text-rose-600">
                      অনুপস্থিত: {toBanglaDigits(stat.absent)}
                    </span>
                    <span className="text-stone-500">
                      ফাঁকা: {toBanglaDigits(stat.unmarked)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Date Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm print:hidden">
          <span className="text-sm font-semibold text-stone-700">
            দৈনিক হাজিরার পূর্ণ ইতিহাস ({toBanglaDigits(history.length)} দিন)
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 text-stone-600">
              শুরু:
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs"
              />
            </label>
            <label className="flex items-center gap-1.5 text-stone-600">
              শেষ:
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs"
              />
            </label>
            {(fromDate || toDate) && (
              <button
                type="button"
                onClick={() => {
                  setFromDate("");
                  setToDate("");
                }}
                className="rounded-lg bg-stone-100 px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-200"
              >
                রিসেট
              </button>
            )}
          </div>
        </div>

        {/* Full Day-by-Day Attendance: Mobile Cards + Desktop Table */}
        <div className="space-y-3 md:hidden print:hidden">
          {history.length === 0 ? (
            <div className="rounded-xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm">
              এই সময়ে কোনো হাজিরা সেশন রেকর্ড পাওয়া যায়নি।
            </div>
          ) : (
            history.map((item, idx) => (
              <div
                key={item.attendance_date}
                className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-stone-900">
                      {formatIsoToDisplay(item.attendance_date)}
                    </div>
                    <div className="text-xs text-stone-500">
                      {formatBanglaFullDate(item.attendance_date)}
                    </div>
                  </div>
                  <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                    #{toBanglaDigits(idx + 1)}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-100 pt-3">
                  {prayer_waqths.map((waqth) => (
                    <div
                      key={waqth}
                      className="flex items-center justify-between gap-2 rounded-lg bg-stone-50 px-2.5 py-1.5"
                    >
                      <span className="text-xs font-semibold text-stone-700">
                        {WAQTH_META[waqth].labelBn}
                      </span>
                      <AttendanceBadgeButton
                        status={item.attendance[waqth]}
                        disabled={true}
                        onClick={() => {}}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm md:block print:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-emerald-900 text-white">
                  <th className="w-16 px-3 py-3 text-center">ক্রম</th>
                  <th className="px-3 py-3">তারিখ</th>
                  <th className="px-3 py-3">বাংলা দিন ও তারিখ</th>
                  {prayer_waqths.map((waqth) => (
                    <th key={waqth} className="px-3 py-3 text-center">
                      {WAQTH_META[waqth].labelBn}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {history.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3 + prayer_waqths.length}
                      className="py-12 text-center text-stone-500"
                    >
                      এই সময়ে কোনো হাজিরা সেশন রেকর্ড পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  history.map((item, idx) => (
                    <tr
                      key={item.attendance_date}
                      className="hover:bg-emerald-50/40"
                    >
                      <td className="px-3 py-2.5 text-center font-semibold text-stone-600">
                        {toBanglaDigits(idx + 1)}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-stone-900">
                        {formatIsoToDisplay(item.attendance_date)}
                      </td>
                      <td className="px-3 py-2.5 text-stone-600">
                        {formatBanglaFullDate(item.attendance_date)}
                      </td>
                      {prayer_waqths.map((waqth) => (
                        <td key={waqth} className="px-3 py-2.5 text-center">
                          <AttendanceBadgeButton
                            status={item.attendance[waqth]}
                            disabled={true}
                            onClick={() => {}}
                          />
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
