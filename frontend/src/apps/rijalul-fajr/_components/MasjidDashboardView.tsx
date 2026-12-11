"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ClipboardCheck,
  Copy,
  Eye,
  KeyRound,
  Loader2,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trophy,
  X,
} from "lucide-react";
import { useGetDailyAttendanceSheetQuery } from "../rijalulFajr.api";
import {
  clearNewCredentialsNotice,
  getNewCredentialsNotice,
  useMasjidAuth,
} from "../_utils/authHelpers";
import {
  getTodayIsoDate,
  shiftIsoDate,
  toIsoDateOnly,
} from "../_utils/dateHelpers";
import PortalNavbar from "./PortalNavbar";
import MosquePageHeader from "./MosquePageHeader";
import DateNavigator from "./DateNavigator";
import AddMusolliBar from "./AddMusolliBar";
import AttendanceTable from "./AttendanceTable";
import ResultLeaderboard from "./ResultLeaderboard";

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
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const selectedDate =
    userSelectedDate ??
    toIsoDateOnly(session?.starting_date) ??
    getTodayIsoDate();

  const rawNotice =
    isHydrated && !noticeDismissed ? getNewCredentialsNotice() : null;
  const newCreds =
    rawNotice && rawNotice.masjid_id === masjidId ? rawNotice : null;

  const {
    data: sheetRes,
    isLoading: isSheetLoading,
    isFetching: isSheetFetching,
    refetch: refetchSheet,
  } = useGetDailyAttendanceSheetQuery(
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

  const handleShiftDate = (days: number) => {
    setUserSelectedDate(shiftIsoDate(selectedDate, days));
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
      <div className="flex min-h-screen items-center justify-center bg-stone-100">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
          অনুমতি যাচাই করা হচ্ছে...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 print:bg-white print:pb-0">
      <div className="p-2 lg:p-4 space-y-5">
        <PortalNavbar
          masjidId={masjidId}
          masjidName={sheetData?.masjid?.name}
        />

        {/* One-time Auto-generated Credentials Notice */}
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
              onClick={() => refetchSheet()}
              title="রিফ্রেশ করুন"
              className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
            >
              <RefreshCw
                className={`h-4 w-4 ${isSheetFetching ? "animate-spin" : ""}`}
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

        {/* Reusable Islamic Header */}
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

        {activeTab === "attendance" ? (
          <>
            <DateNavigator
              selectedDate={selectedDate}
              startingDate={sheetData?.masjid?.starting_date}
              endingDate={sheetData?.masjid?.ending_date}
              onSelectDate={setUserSelectedDate}
              onShiftDate={handleShiftDate}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />

            {isAdmin && (
              <AddMusolliBar
                masjidId={masjidId}
                selectedDate={selectedDate}
                prayerWaqths={prayerWaqths}
                rows={rows}
              />
            )}

            <AttendanceTable
              masjidId={masjidId}
              selectedDate={selectedDate}
              prayerWaqths={prayerWaqths}
              rows={rows}
              isLoading={isSheetLoading}
              isAdmin={isAdmin}
            />
          </>
        ) : (
          <ResultLeaderboard masjidId={masjidId} />
        )}
      </div>
    </div>
  );
}
