"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ClipboardCheck,
  Copy,
  KeyRound,
  Loader2,
  Trophy,
  X,
} from "lucide-react";
import { useGetDailyAttendanceSheetQuery, useGetMasjidByIdQuery } from "../rijalulFajr.api";
import {
  clearNewCredentialsNotice,
  getNewCredentialsNotice,
  useMasjidAuth,
} from "../_utils/authHelpers";
import {
  getAttendanceDateBounds,
  getTodayIsoDate,
  shiftIsoDate,
} from "../_utils/dateHelpers";
import PortalNavbar from "./PortalNavbar";
import MosquePageHeader from "./MosquePageHeader";
import DateNavigator from "./DateNavigator";
import AttendanceTable from "./AttendanceTable";
import ResultLeaderboard from "./ResultLeaderboard";
import RijalulFajrInstallPrompt from "@/components/pwa/RijalulFajrInstallPrompt";

type MasjidDashboardViewProps = {
  masjidId: string;
};

export default function MasjidDashboardView({
  masjidId,
}: MasjidDashboardViewProps) {
  const router = useRouter();
  const { isHydrated, session, authorized } = useMasjidAuth(masjidId);
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const [userSelectedDate, setUserSelectedDate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"attendance" | "result">(
    "attendance",
  );
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const { data: masjidRes } = useGetMasjidByIdQuery(masjidId, {
    skip: !authorized,
  });

  const startingDate =
    masjidRes?.data?.starting_date ?? session?.starting_date;
  const endingDate = masjidRes?.data?.ending_date ?? session?.ending_date;

  const dateBounds = useMemo(
    () => getAttendanceDateBounds(startingDate, endingDate),
    [startingDate, endingDate],
  );

  const selectedDate = useMemo(() => {
    if (userSelectedDate && dateBounds.isDateSelectable(userSelectedDate)) {
      return userSelectedDate;
    }
    return dateBounds.clampDate(getTodayIsoDate());
  }, [userSelectedDate, dateBounds]);

  const rawNotice =
    isHydrated && !noticeDismissed ? getNewCredentialsNotice() : null;
  const newCreds =
    rawNotice && rawNotice.masjid_id === masjidId ? rawNotice : null;

  const { data: sheetRes, isLoading: isSheetLoading } =
    useGetDailyAttendanceSheetQuery(
      {
        masjid_id: masjidId,
        attendance_date: selectedDate,
        search: searchQuery.trim() || undefined,
      },
      { skip: !authorized },
    );

  const sheetData = sheetRes?.data;
  const rows = useMemo(() => sheetData?.rows || [], [sheetData]);
  const prayerWaqths = useMemo(
    () => sheetData?.prayer_waqths || [],
    [sheetData],
  );

  const handleSelectDate = (isoDate: string) => {
    if (dateBounds.isDateSelectable(isoDate)) {
      setUserSelectedDate(isoDate);
    }
  };

  const handleShiftDate = (days: number) => {
    const next = shiftIsoDate(selectedDate, days);
    if (dateBounds.isDateSelectable(next)) {
      setUserSelectedDate(next);
    }
  };

  const copyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const dismissCredsNotice = () => {
    clearNewCredentialsNotice();
    setNoticeDismissed(true);
  };

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          অনুমতি যাচাই করা হচ্ছে...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100 print:bg-white print:pb-0 print:text-black">
      <div className="space-y-5 p-2 lg:p-4">
        <PortalNavbar
          masjidId={masjidId}
          masjidName={sheetData?.masjid?.name}
        />

        <RijalulFajrInstallPrompt variant="banner" />

        {newCreds && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-sm print:hidden">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                  <KeyRound className="h-4 w-4 text-amber-700" />
                  মসজিদ সফলভাবে তৈরি ও অটো-লগইন হয়েছে! ভবিষ্যতে লগইনের জন্য
                  তথ্যগুলো সংরক্ষণ করুন:
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  <div className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-1.5">
                    <span className="text-stone-500">Login ID:</span>
                    <strong className="font-mono text-stone-900">
                      {newCreds.login_id}
                    </strong>
                    <button
                      type="button"
                      onClick={() => copyText("login_id", newCreds.login_id)}
                      className="text-emerald-700 hover:text-emerald-900"
                      title="কপি করুন"
                    >
                      {copiedField === "login_id" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-3 py-1.5">
                    <span className="text-stone-500">Password:</span>
                    <strong className="font-mono text-stone-900">
                      {newCreds.login_password}
                    </strong>
                    <button
                      type="button"
                      onClick={() =>
                        copyText("login_password", newCreds.login_password)
                      }
                      className="text-emerald-700 hover:text-emerald-900"
                      title="কপি করুন"
                    >
                      {copiedField === "login_password" ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={dismissCredsNotice}
                className="rounded-lg p-1 text-amber-800 hover:bg-amber-100"
                title="বন্ধ করুন"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <MosquePageHeader
          mosqueName={sheetData?.masjid?.name || "মসজিদ"}
          address={
            sheetData?.masjid
              ? `${sheetData.masjid.address}, ${sheetData.masjid.city}`
              : undefined
          }
          selectedDate={selectedDate}
          dayNumber={sheetData?.day_number ?? null}
          totalDays={sheetData?.total_days ?? null}
          totalMusolli={sheetData?.summary.total_musolli ?? 0}
          prayerWaqths={prayerWaqths}
          byWaqth={sheetData?.summary.by_waqth || {}}
        />

        <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-2 shadow-sm dark:border-stone-800 dark:bg-stone-900 print:hidden">
          <button
            type="button"
            onClick={() => setActiveTab("attendance")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg p-2 text-sm font-medium transition ${
              activeTab === "attendance"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            }`}
          >
            <ClipboardCheck className="h-4 w-4" />
            দৈনিক হাজিরা
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("result")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg p-2 text-sm font-medium transition ${
              activeTab === "result"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            }`}
          >
            <Trophy className="h-4 w-4" />
            ফলাফল
          </button>
        </div>

        {activeTab === "attendance" ? (
          <>
            <DateNavigator
              selectedDate={selectedDate}
              startingDate={sheetData?.masjid?.starting_date ?? startingDate}
              endingDate={sheetData?.masjid?.ending_date ?? endingDate}
              dateBounds={dateBounds}
              onSelectDate={handleSelectDate}
              onShiftDate={handleShiftDate}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            <AttendanceTable
              masjidId={masjidId}
              selectedDate={selectedDate}
              prayerWaqths={prayerWaqths}
              rows={rows}
              isLoading={isSheetLoading}
              isDateReadOnly={!dateBounds.isDateSelectable(selectedDate)}
            />
          </>
        ) : (
          <ResultLeaderboard masjidId={masjidId} />
        )}
      </div>
    </div>
  );
}
