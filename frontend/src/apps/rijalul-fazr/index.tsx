"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardCheck,
  Eye,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trophy,
} from "lucide-react";
import {
  formatDateKey,
  getProgramDays,
  parseDateKey,
} from "./_utils/dateHelpers";
import MosquePageHeader from "./_components/MosquePageHeader";
import DateNavigator from "./_components/DateNavigator";
import AddMusolliBar from "./_components/AddMusolliBar";
import AttendanceTable from "./_components/AttendanceTable";
import ResultLeaderboard from "./_components/ResultLeaderboard";
import { useGetAttendanceByDateQuery } from "./rijalulFazr.api";

const RijalulFajr = () => {
  const [syncId] = useState("mohammadia-masjid-2026");
  const [selectedDate, setSelectedDate] = useState<string>("15/12/2026");
  const [activeTab, setActiveTab] = useState<"attendance" | "result">(
    "attendance",
  );
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const {
    data: attendanceRes,
    isLoading: isAttendanceLoading,
    isFetching: isAttendanceFetching,
    refetch: refetchAttendance,
  } = useGetAttendanceByDateQuery({ date: selectedDate, syncId });

  const programDays = useMemo(() => getProgramDays(), []);
  const currentDayInfo = useMemo(
    () => programDays.find((d) => d.dateKey === selectedDate) || null,
    [programDays, selectedDate],
  );

  const sheetData = attendanceRes?.data;
  const rows = sheetData?.rows || [];

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r: any) =>
        r.name.toLowerCase().includes(q) ||
        r.fatherName.toLowerCase().includes(q) ||
        String(r.serial).includes(q),
    );
  }, [rows, searchQuery]);

  const shiftDate = (days: number) => {
    const d = parseDateKey(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(formatDateKey(d));
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 print:bg-white print:pb-0">
      <div className="mx-auto max-w-6xl space-y-5 px-3 pt-4 sm:px-6 sm:pt-6">
        {/* Top Utility Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2.5 shadow-sm print:hidden">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("attendance")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activeTab === "attendance"
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              দৈনিক হাজিরা
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("result")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activeTab === "result"
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              <Trophy className="h-4 w-4" />
              ফলাফল ও লিডারবোর্ড
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAdmin((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isAdmin
                  ? "border-amber-300 bg-amber-50 text-amber-800"
                  : "border-stone-300 bg-stone-50 text-stone-700"
              }`}
            >
              {isAdmin ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
                  অ্যাডমিন মোড
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5 text-stone-500" />
                  পাবলিক ভিউ
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => refetchAttendance()}
              title="রিফ্রেশ করুন"
              className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  isAttendanceFetching ? "animate-spin" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
            >
              <Printer className="h-3.5 w-3.5" />
              প্রিন্ট
            </button>
          </div>
        </div>

        {/* Reusable Header (Rendered on Every Date Page) */}
        <MosquePageHeader
          mosqueName={sheetData?.mosqueName || "মোহাম্মদিয়া মসজিদ"}
          programTitle={sheetData?.programTitle || "রিজালুল ফজর - ৪০ দিন"}
          selectedDate={selectedDate}
          dayNumber={currentDayInfo?.dayNumber || null}
          totalMusolli={sheetData?.summary.totalMusolli || 0}
          fajrPresent={sheetData?.summary.fajrPresent || 0}
          eshaPresent={sheetData?.summary.eshaPresent || 0}
        />

        {activeTab === "attendance" ? (
          <>
            <DateNavigator
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onShiftDate={shiftDate}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {isAdmin && (
              <AddMusolliBar syncId={syncId} selectedDate={selectedDate} />
            )}

            <AttendanceTable
              syncId={syncId}
              selectedDate={selectedDate}
              rows={filteredRows}
              isLoading={isAttendanceLoading}
              isAdmin={isAdmin}
            />
          </>
        ) : (
          <ResultLeaderboard syncId={syncId} />
        )}
      </div>
    </div>
  );
};

export default RijalulFajr;
