"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownUp,
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Crown,
  Flame,
  Gift,
  Home,
  Loader2,
  MapPin,
  Medal,
  Printer,
  Quote,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  XCircle,
} from "lucide-react";
import { useTrackMusolliByIdQuery } from "../rijalulFajr.api";
import {
  AttendanceStatus,
  MotivationTier,
  PrizePosition,
} from "../rijalulFajr.types";
import {
  formatBanglaFullDate,
  formatHijriArabicDate,
  formatHijriBanglaDate,
  formatIsoToDisplay,
  toBanglaDigits,
} from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";
import AttendanceBadgeButton from "./AttendanceBadgeButton";
import ThemeToggle from "@/components/theme/ThemeToggle";

type MusolliPersonalLeaderboardViewProps = {
  musolliId: string;
};

const PRIZE_SLOTS: {
  position: PrizePosition;
  labelBn: string;
  labelEn: string;
  badgeClass: string;
  cardClass: string;
  iconClass: string;
}[] = [
  {
    position: PrizePosition.FIRST,
    labelBn: "১ম পুরস্কার",
    labelEn: "1st Prize",
    badgeClass:
      "bg-amber-100 text-amber-900 ring-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:ring-amber-700",
    cardClass:
      "border-amber-200 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20",
    iconClass: "text-amber-500 dark:text-amber-400",
  },
  {
    position: PrizePosition.SECOND,
    labelBn: "২য় পুরস্কার",
    labelEn: "2nd Prize",
    badgeClass:
      "bg-stone-200 text-stone-800 ring-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-600",
    cardClass:
      "border-stone-200 bg-stone-50/70 dark:border-stone-700 dark:bg-stone-900/60",
    iconClass: "text-stone-500 dark:text-stone-300",
  },
  {
    position: PrizePosition.THIRD,
    labelBn: "৩য় পুরস্কার",
    labelEn: "3rd Prize",
    badgeClass:
      "bg-orange-100 text-orange-900 ring-orange-300 dark:bg-orange-950/80 dark:text-orange-200 dark:ring-orange-700",
    cardClass:
      "border-orange-200 bg-orange-50/50 dark:border-orange-900/60 dark:bg-orange-950/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
];

function getMotivationCardStyle(tier: MotivationTier): {
  wrapper: string;
  badge: string;
  badgeText: string;
  icon: React.ComponentType<{ className?: string }>;
} {
  switch (tier) {
    case "first":
      return {
        wrapper:
          "border-amber-300 bg-linear-to-br from-amber-50 via-yellow-50/80 to-emerald-50 dark:border-amber-700/60 dark:from-amber-950/40 dark:via-stone-900 dark:to-emerald-950/30",
        badge:
          "bg-amber-200/80 text-amber-950 ring-amber-400 dark:bg-amber-900/70 dark:text-amber-200 dark:ring-amber-600",
        badgeText: "১ম স্থান — অবস্থান ধরে রাখার অনুপ্রেরণা",
        icon: Crown,
      };
    case "second":
      return {
        wrapper:
          "border-emerald-300 bg-linear-to-br from-emerald-50 via-teal-50/70 to-amber-50/40 dark:border-emerald-700/60 dark:from-emerald-950/40 dark:via-stone-900 dark:to-amber-950/20",
        badge:
          "bg-emerald-100 text-emerald-900 ring-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:ring-emerald-700",
        badgeText: "২য় স্থান — ১ম স্থানে পৌঁছানোর অনুপ্রেরণা",
        icon: Medal,
      };
    case "third":
      return {
        wrapper:
          "border-orange-300 bg-linear-to-br from-orange-50 via-amber-50/70 to-emerald-50/40 dark:border-orange-700/60 dark:from-orange-950/40 dark:via-stone-900 dark:to-amber-950/20",
        badge:
          "bg-orange-100 text-orange-900 ring-orange-300 dark:bg-orange-950 dark:text-orange-200 dark:ring-orange-700",
        badgeText: "৩য় স্থান — ২য় ও ১ম স্থানে ওঠার অনুপ্রেরণা",
        icon: Target,
      };
    default:
      return {
        wrapper:
          "border-sky-200 bg-linear-to-br from-sky-50 via-emerald-50/50 to-white dark:border-sky-800/60 dark:from-sky-950/30 dark:via-stone-900 dark:to-emerald-950/20",
        badge:
          "bg-sky-100 text-sky-900 ring-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:ring-sky-700",
        badgeText: "নিয়মিত নামাজের অনুপ্রেরণা",
        icon: Sparkles,
      };
  }
}

export default function MusolliPersonalLeaderboardView({
  musolliId,
}: MusolliPersonalLeaderboardViewProps) {
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [historyFilter, setHistoryFilter] = useState<
    "all" | "present_only" | "has_absent"
  >("all");

  const numericId = Number(musolliId);
  const isValidId =
    /^\d+$/.test(musolliId.trim()) &&
    Number.isInteger(numericId) &&
    numericId > 0;

  const {
    data: trackerRes,
    isLoading,
    isError,
    error,
  } = useTrackMusolliByIdQuery(
    { musolli_id: musolliId.trim() },
    { skip: !isValidId },
  );

  const data = trackerRes?.data;

  const filteredHistory = useMemo(() => {
    if (!data?.history) return [];
    const waqths = data.prayer_waqths;

    const filtered = data.history.filter((day) => {
      if (historyFilter === "all") return true;
      const statuses = waqths.map(
        (w) => day.attendance[w] ?? AttendanceStatus.UNMARKED,
      );
      if (historyFilter === "present_only") {
        return statuses.some((s) => s === AttendanceStatus.PRESENT);
      }
      return statuses.some((s) => s === AttendanceStatus.ABSENT);
    });

    if (sortOrder === "asc") {
      return [...filtered].sort((a, b) =>
        a.attendance_date.localeCompare(b.attendance_date),
      );
    }
    return [...filtered].sort((a, b) =>
      b.attendance_date.localeCompare(a.attendance_date),
    );
  }, [data, historyFilter, sortOrder]);

  if (!isValidId) {
    return (
      <div className="min-h-screen bg-stone-100 px-4 py-12 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
        <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-rose-200 bg-white p-7 text-center shadow-sm dark:border-rose-900/60 dark:bg-stone-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300">
            <XCircle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold">সঠিক মুসল্লি আইডি নয়</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            “{musolliId}” একটি বৈধ মুসল্লি আইডি নয়। অনুগ্রহ করে সংখ্যার
            মুসল্লি আইডি (যেমন: 31716374) দিয়ে অনুসন্ধান করুন।
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link
              href="/rijalul-fajr/track/musolli"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <Search className="h-3.5 w-3.5" />
              আবার খুঁজুন
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Home className="h-3.5 w-3.5" />
              হোম পেইজ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm font-medium text-stone-700 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          আপনার ব্যক্তিগত লিডারবোর্ড ও নামাজের ইতিহাস লোড হচ্ছে...
        </div>
      </div>
    );
  }

  if (isError || !data) {
    const errObj = error as { data?: { message?: string } } | undefined;
    const apiMessage = errObj?.data?.message;
    return (
      <div className="min-h-screen bg-stone-100 px-4 py-12 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
        <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-stone-200 bg-white p-7 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Search className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold">মুসল্লির তথ্য পাওয়া যায়নি</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {apiMessage ||
              `আইডি #${musolliId} দিয়ে কোনো মুসল্লির তথ্য খুঁজে পাওয়া যায়নি।`}
          </p>
          <p className="rounded-xl bg-stone-50 p-3 text-xs text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            অনুগ্রহ করে আপনার ৮ সংখ্যার মুসল্লি আইডিটি পুনরায় যাচাই করুন অথবা
            মসজিদের ইমাম/মুয়াজ্জিনের সাথে যোগাযোগ করুন।
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link
              href="/rijalul-fajr/track/musolli"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              অন্য আইডি দিয়ে দেখুন
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Home className="h-3.5 w-3.5" />
              DeenHub হোম
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    masjid,
    program_stats,
    musolli,
    prayer_waqths,
    standing,
    motivation,
    summary,
    prizes,
    top_three,
  } = data;

  const motivationStyle = getMotivationCardStyle(motivation.tier);
  const MotivationIcon = motivationStyle.icon;

  const prizeByPosition = new Map(prizes.map((p) => [p.position, p]));

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100 print:bg-white print:pb-0 print:text-black">
      <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-6 sm:py-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Home className="h-3.5 w-3.5" />
              DeenHub হোম
            </Link>
            <Link
              href="/rijalul-fajr/track/musolli"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Search className="h-3.5 w-3.5" />
              অন্য আইডি খুঁজুন
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle className="rounded-lg py-1.5" />
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Printer className="h-3.5 w-3.5" />
              প্রিন্ট রিপোর্ট
            </button>
          </div>
        </div>

        {/* Hero Personal Leaderboard Card */}
        <section className="overflow-hidden rounded-2xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-5 text-white shadow-xl sm:p-7 print:border-black print:bg-white print:text-black">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30 print:border print:text-black">
                  <Trophy className="h-3.5 w-3.5" />
                  ব্যক্তিগত লিডারবোর্ড
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-100 print:border print:text-black">
                  ID: {musolli.musolli_id}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-emerald-100 print:border print:text-black">
                  তালিকা ক্রমিক:{" "}
                  {toBanglaDigits(String(musolli.serial).padStart(2, "0"))}
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {musolli.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-emerald-100/90 sm:text-sm print:text-gray-700">
                <span>পিতা: {musolli.father_name || "—"}</span>
                {musolli.age !== null && (
                  <span>• বয়স: {toBanglaDigits(musolli.age)} বছর</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-emerald-200/90 print:text-gray-700">
                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-200 print:text-black">
                  <Building2 className="h-3.5 w-3.5" />
                  {masjid.name}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {masjid.address}, {masjid.city}
                </span>
              </div>
            </div>

            {/* Leaderboard Serial / Rank & Present-Absent Rates */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-300/30 bg-white/10 px-5 py-3.5 text-center backdrop-blur-xs print:border-black">
                <div className="text-[11px] font-medium text-amber-200 print:text-gray-600">
                  লিডারবোর্ড সিরিয়াল
                </div>
                <div className="mt-0.5 text-3xl font-extrabold text-amber-300 print:text-black">
                  {standing.rank !== null
                    ? `#${toBanglaDigits(standing.rank)}`
                    : "—"}
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-100/80 print:text-gray-600">
                  মোট {toBanglaDigits(standing.total_participants)} জনের মধ্যে
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-950/60 px-5 py-3.5 text-center print:border-black">
                <div className="text-[11px] font-medium text-emerald-300 print:text-gray-600">
                  উপস্থিতির হার
                </div>
                <div className="mt-0.5 text-3xl font-extrabold text-emerald-300 print:text-black">
                  {toBanglaDigits(standing.present_rate)}%
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-100/80 print:text-gray-600">
                  {toBanglaDigits(summary.total_present)} /{" "}
                  {toBanglaDigits(summary.total_marked)} ওয়াক্ত
                </div>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-400/30 bg-emerald-950/60 px-5 py-3.5 text-center print:border-black">
                <div className="text-[11px] font-medium text-rose-300 print:text-gray-600">
                  অনুপস্থিতির হার
                </div>
                <div className="mt-0.5 text-3xl font-extrabold text-rose-300 print:text-black">
                  {toBanglaDigits(standing.absent_rate)}%
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-100/80 print:text-gray-600">
                  {toBanglaDigits(summary.total_absent)} ওয়াক্ত মিস
                </div>
              </div>
            </div>
          </div>

          {/* Present vs Absent Visual Ratio Bar */}
          <div className="mt-5 rounded-xl bg-emerald-950/50 p-3.5 ring-1 ring-white/10 print:border">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-emerald-200 print:text-black">
                উপস্থিত ({toBanglaDigits(standing.present_rate)}%) বনাম অনুপস্থিত (
                {toBanglaDigits(standing.absent_rate)}%)
              </span>
              <span className="text-[11px] text-emerald-100/80 print:text-gray-600">
                মোট অনুষ্ঠিত দিন:{" "}
                {toBanglaDigits(program_stats.recorded_dates_count)}
                {program_stats.total_days
                  ? ` / ${toBanglaDigits(program_stats.total_days)} দিন`
                  : ""}
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-white/10">
              {summary.total_marked > 0 ? (
                <>
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${standing.present_rate}%` }}
                  />
                  <div
                    className="h-full bg-rose-400 transition-all"
                    style={{ width: `${standing.absent_rate}%` }}
                  />
                </>
              ) : (
                <div className="h-full w-full bg-white/15" />
              )}
            </div>
          </div>

          {/* KPI Stat Cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-white/10 p-3.5 ring-1 ring-white/10 print:border">
              <div className="flex items-center gap-1.5 text-xs text-emerald-200 print:text-gray-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                মোট উপস্থিত
              </div>
              <div className="mt-1 text-2xl font-extrabold">
                {toBanglaDigits(summary.total_present)}
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-3.5 ring-1 ring-white/10 print:border">
              <div className="flex items-center gap-1.5 text-xs text-rose-200 print:text-gray-600">
                <XCircle className="h-4 w-4 text-rose-300" />
                মোট অনুপস্থিত
              </div>
              <div className="mt-1 text-2xl font-extrabold text-rose-200 print:text-black">
                {toBanglaDigits(summary.total_absent)}
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-3.5 ring-1 ring-white/10 print:border">
              <div className="flex items-center gap-1.5 text-xs text-amber-200 print:text-gray-600">
                <Flame className="h-4 w-4 text-amber-300" />
                বর্তমান / সেরা স্ট্রিক
              </div>
              <div className="mt-1 text-2xl font-extrabold text-amber-300 print:text-black">
                {toBanglaDigits(summary.current_streak)}{" "}
                <span className="text-xs font-medium text-emerald-100/80 print:text-gray-600">
                  / সেরা {toBanglaDigits(summary.best_streak)}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-white/10 p-3.5 ring-1 ring-white/10 print:border">
              <div className="flex items-center gap-1.5 text-xs text-sky-200 print:text-gray-600">
                <TrendingUp className="h-4 w-4 text-sky-300" />
                পূর্ণ উপস্থিতির দিন
              </div>
              <div className="mt-1 text-2xl font-extrabold text-sky-200 print:text-black">
                {toBanglaDigits(summary.perfect_days_count)}{" "}
                <span className="text-xs font-medium text-emerald-100/80 print:text-gray-600">
                  দিন
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Motivation / Inspiration Card based on Rank */}
        <section
          className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${motivationStyle.wrapper}`}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${motivationStyle.badge}`}
              >
                <MotivationIcon className="h-3.5 w-3.5" />
                {motivationStyle.badgeText}
              </span>

              <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-100 sm:text-xl">
                {motivation.headline}
              </h2>

              <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {motivation.message}
              </p>
            </div>

            {/* Quick Rank Gap Pill Box */}
            {standing.rank !== null && (
              <div className="shrink-0 rounded-xl border border-stone-200/80 bg-white/80 p-3.5 text-xs shadow-xs dark:border-stone-700 dark:bg-stone-900/80 md:w-64">
                <div className="font-bold text-stone-800 dark:text-stone-200">
                  অবস্থান বিশ্লেষণ
                </div>
                <div className="mt-2 space-y-1.5 text-stone-600 dark:text-stone-300">
                  <div className="flex items-center justify-between">
                    <span>বর্তমান সিরিয়াল:</span>
                    <span className="font-bold text-emerald-700 dark:text-amber-300">
                      #{toBanglaDigits(standing.rank)}
                    </span>
                  </div>
                  {standing.rank > 1 && (
                    <div className="flex items-center justify-between">
                      <span>১ম স্থান থেকে ব্যবধান:</span>
                      <span className="font-bold">
                        {toBanglaDigits(standing.gap_to_first)} ওয়াক্ত
                      </span>
                    </div>
                  )}
                  {standing.rank === 3 && standing.gap_to_second !== null && (
                    <div className="flex items-center justify-between">
                      <span>২য় স্থান থেকে ব্যবধান:</span>
                      <span className="font-bold">
                        {toBanglaDigits(standing.gap_to_second)} ওয়াক্ত
                      </span>
                    </div>
                  )}
                  {standing.rank > 3 && standing.gap_to_third !== null && (
                    <div className="flex items-center justify-between">
                      <span>সেরা ৩-এ ওঠার ব্যবধান:</span>
                      <span className="font-bold text-orange-600 dark:text-orange-400">
                        {toBanglaDigits(standing.gap_to_third)} ওয়াক্ত
                      </span>
                    </div>
                  )}
                  {standing.rank === 1 && standing.lead_over_next !== null && (
                    <div className="flex items-center justify-between">
                      <span>২য় স্থানের চেয়ে এগিয়ে:</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">
                        +{toBanglaDigits(standing.lead_over_next)} ওয়াক্ত
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-stone-200/70 bg-white/75 px-4 py-3 text-xs dark:border-stone-800 dark:bg-stone-950/60">
            <Quote className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-amber-300" />
            <div>
              <p className="font-semibold text-stone-800 dark:text-stone-200">
                “{motivation.islamic_quote}”
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                — {motivation.islamic_source}
              </p>
            </div>
          </div>
        </section>

        {/* Personal Leaderboard Top-3 Podium + Prizes Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Top 3 Personal Leaderboard Comparison */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                <div>
                  <h2 className="text-base font-bold">শীর্ষ ৩ ও আপনার অবস্থান</h2>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    মোট উপস্থিতি ও উপস্থিতির হারের ভিত্তিতে ক্রম
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {top_three.length === 0 ? (
                <p className="py-6 text-center text-xs text-stone-500 dark:text-stone-400">
                  এখনো কোনো লিডারবোর্ড তথ্য তৈরি হয়নি।
                </p>
              ) : (
                top_three.map((item) => (
                  <div
                    key={item.rank}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                      item.is_current_musolli
                        ? "border-emerald-500 bg-emerald-50/80 ring-1 ring-emerald-400/50 dark:border-amber-400 dark:bg-emerald-950/50"
                        : "border-stone-200 bg-stone-50/70 dark:border-stone-800 dark:bg-stone-950/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                          item.rank === 1
                            ? "bg-amber-400 text-amber-950"
                            : item.rank === 2
                              ? "bg-stone-300 text-stone-900"
                              : "bg-orange-300 text-orange-950"
                        }`}
                      >
                        {toBanglaDigits(item.rank)}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-stone-900 dark:text-stone-100">
                          <span>{item.name}</span>
                          {item.is_current_musolli && (
                            <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-amber-400 dark:text-emerald-950">
                              আপনি
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">
                          মোট উপস্থিত: {toBanglaDigits(item.total_present)} ওয়াক্ত
                        </div>
                      </div>
                    </div>

                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-emerald-800 ring-1 ring-stone-200 dark:bg-stone-900 dark:text-emerald-300 dark:ring-stone-700">
                      {toBanglaDigits(item.attendance_percentage)}%
                    </span>
                  </div>
                ))
              )}

              {/* Show current user below Top 3 if they are rank > 3 */}
              {standing.rank !== null && standing.rank > 3 && (
                <>
                  <div className="flex items-center justify-center py-0.5 text-xs text-stone-400">
                    • • •
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500 bg-emerald-50/80 px-3.5 py-2.5 ring-1 ring-emerald-400/50 dark:border-amber-400 dark:bg-emerald-950/50">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-extrabold text-white dark:bg-amber-400 dark:text-emerald-950">
                        {toBanglaDigits(standing.rank)}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-stone-900 dark:text-stone-100">
                          <span>{musolli.name}</span>
                          <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-amber-400 dark:text-emerald-950">
                            আপনার অবস্থান
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-600 dark:text-stone-300">
                          মোট উপস্থিত: {toBanglaDigits(summary.total_present)}{" "}
                          ওয়াক্ত
                        </div>
                      </div>
                    </div>

                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-extrabold text-emerald-800 ring-1 ring-emerald-200 dark:bg-stone-900 dark:text-emerald-300 dark:ring-emerald-700">
                      {toBanglaDigits(standing.present_rate)}%
                    </span>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Prizes Section */}
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 lg:col-span-7">
            <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-3 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-emerald-700 dark:text-amber-300" />
                <div>
                  <h2 className="text-base font-bold">
                    পুরস্কারসমূহ (১ম, ২য় ও ৩য় স্থান)
                  </h2>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">
                    {masjid.name}-এর পক্ষ থেকে শীর্ষ ৩ মুসল্লির জন্য নির্ধারিত
                    পুরস্কার
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PRIZE_SLOTS.map((slot) => {
                const prize = prizeByPosition.get(slot.position);
                const isUserCurrentRank = standing.rank === slot.position;

                return (
                  <div
                    key={slot.position}
                    className={`relative flex flex-col justify-between rounded-xl border p-4 transition ${
                      slot.cardClass
                    } ${
                      isUserCurrentRank
                        ? "ring-2 ring-emerald-600 dark:ring-amber-400"
                        : ""
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${slot.badgeClass}`}
                        >
                          <Medal className="h-3 w-3" />
                          {slot.labelBn}
                        </span>
                        <Award className={`h-4 w-4 ${slot.iconClass}`} />
                      </div>

                      {isUserCurrentRank && (
                        <div className="mt-2 inline-block rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white dark:bg-amber-400 dark:text-emerald-950">
                          আপনার বর্তমান অবস্থান!
                        </div>
                      )}

                      {prize ? (
                        <div className="mt-3 space-y-1">
                          <h3 className="text-sm font-extrabold text-stone-900 dark:text-stone-100">
                            {prize.title}
                          </h3>
                          {prize.description ? (
                            <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                              {prize.description}
                            </p>
                          ) : (
                            <p className="text-[11px] italic text-stone-400 dark:text-stone-500">
                              অতিরিক্ত বিবরণ নেই
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs font-medium text-stone-500 dark:text-stone-400">
                          পুরস্কার এখনো নির্ধারিত হয়নি
                        </p>
                      )}
                    </div>

                    {prize?.winner_musolli_id && (
                      <div className="mt-3 border-t border-stone-200/70 pt-2 text-[11px] font-semibold text-emerald-800 dark:border-stone-700 dark:text-emerald-300">
                        বিজয়ী আইডি:{" "}
                        <span className="font-mono">
                          {prize.winner_musolli_id}
                        </span>
                        {prize.winner_musolli_id === musolli.musolli_id && (
                          <span className="ml-1 text-amber-600 dark:text-amber-300">
                            (আপনি!)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Waqth-wise Summary */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="mb-4 text-base font-bold text-stone-800 dark:text-stone-100">
            ওয়াক্ত অনুযায়ী উপস্থিতি ও অনুপস্থিতির বিবরণ
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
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
                  className="rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950/70"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
                      {meta.labelBn} ({meta.labelEn})
                    </span>
                    <span className="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                      {toBanglaDigits(pct)}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                    <div
                      className={`h-full rounded-full ${meta.progressBarClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      উপস্থিত: {toBanglaDigits(stat.present)}
                    </span>
                    <span className="font-semibold text-rose-600 dark:text-rose-400">
                      অনুপস্থিত: {toBanglaDigits(stat.absent)}
                    </span>
                    <span className="text-stone-500 dark:text-stone-400">
                      ফাঁকা: {toBanglaDigits(stat.unmarked)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Prayer History Section */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3.5 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-700 dark:text-amber-300" />
              <h2 className="text-base font-bold">
                দৈনিক নামাজের ইতিহাস ({toBanglaDigits(filteredHistory.length)}{" "}
                দিন)
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="flex items-center rounded-lg border border-stone-200 bg-stone-50 p-0.5 text-xs dark:border-stone-700 dark:bg-stone-950">
                <button
                  type="button"
                  onClick={() => setHistoryFilter("all")}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition ${
                    historyFilter === "all"
                      ? "bg-emerald-700 text-white"
                      : "text-stone-600 hover:text-stone-900 dark:text-stone-300"
                  }`}
                >
                  সব
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFilter("present_only")}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition ${
                    historyFilter === "present_only"
                      ? "bg-emerald-700 text-white"
                      : "text-stone-600 hover:text-stone-900 dark:text-stone-300"
                  }`}
                >
                  উপস্থিত দিন
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFilter("has_absent")}
                  className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition ${
                    historyFilter === "has_absent"
                      ? "bg-rose-600 text-white"
                      : "text-stone-600 hover:text-stone-900 dark:text-stone-300"
                  }`}
                >
                  অনুপস্থিত আছে
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-200"
              >
                <ArrowDownUp className="h-3.5 w-3.5" />
                {sortOrder === "desc" ? "নতুন আগে" : "পুরোনো আগে"}
              </button>
            </div>
          </div>

          {/* Mobile Card History */}
          <div className="space-y-2.5 md:hidden print:hidden">
            {filteredHistory.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
                কোনো নামাজের ইতিহাস পাওয়া যায়নি।
              </div>
            ) : (
              filteredHistory.map((item, idx) => (
                <div
                  key={item.attendance_date}
                  className="rounded-xl border border-stone-200 bg-white p-3.5 shadow-xs dark:border-stone-800 dark:bg-stone-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
                        {formatIsoToDisplay(item.attendance_date)}
                      </div>
                      <div className="text-xs text-stone-500 dark:text-stone-400">
                        {formatBanglaFullDate(item.attendance_date)}
                      </div>
                      <div className="text-[11px] text-emerald-700 dark:text-amber-300">
                        {formatHijriBanglaDate(item.attendance_date)} •{" "}
                        <span dir="rtl" className="font-serif">
                          {formatHijriArabicDate(item.attendance_date)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.day_number !== null && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          দিন {toBanglaDigits(item.day_number)}
                        </span>
                      )}
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                        #{toBanglaDigits(idx + 1)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 border-t border-stone-100 pt-2.5 dark:border-stone-800">
                    {prayer_waqths.map((waqth) => (
                      <div
                        key={waqth}
                        className="flex items-center justify-between rounded-lg bg-stone-50 px-2.5 py-1.5 dark:bg-stone-950/70"
                      >
                        <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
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

          {/* Desktop Table History */}
          <div className="hidden overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900 md:block print:block print:bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-emerald-900 text-white dark:border-stone-700 print:bg-gray-200 print:text-black">
                    <th className="w-16 px-3 py-3 text-center">ক্রম</th>
                    <th className="px-3 py-3">তারিখ</th>
                    <th className="px-3 py-3">দিন ও বার</th>
                    {prayer_waqths.map((waqth) => (
                      <th key={waqth} className="px-3 py-3 text-center">
                        {WAQTH_META[waqth].labelBn}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                  {filteredHistory.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3 + prayer_waqths.length}
                        className="py-12 text-center text-stone-500 dark:text-stone-400"
                      >
                        কোনো নামাজের ইতিহাস পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredHistory.map((item, idx) => (
                      <tr
                        key={item.attendance_date}
                        className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30"
                      >
                        <td className="px-3 py-2.5 text-center font-semibold text-stone-600 dark:text-stone-400">
                          {toBanglaDigits(idx + 1)}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-stone-900 dark:text-stone-100">
                          {formatIsoToDisplay(item.attendance_date)}
                          {item.day_number !== null && (
                            <span className="ml-2 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              দিন {toBanglaDigits(item.day_number)}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-stone-600 dark:text-stone-400">
                          <div>{formatBanglaFullDate(item.attendance_date)}</div>
                          <div className="text-xs text-emerald-700 dark:text-amber-300">
                            {formatHijriBanglaDate(item.attendance_date)} •{" "}
                            <span dir="rtl" className="font-serif">
                              {formatHijriArabicDate(item.attendance_date)}
                            </span>
                          </div>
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
        </section>
      </div>
    </div>
  );
}
