"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Globe,
  KeyRound,
  Loader2,
  MapPin,
  Pencil,
  Trophy,
} from "lucide-react";
import { useGetMasjidByIdQuery } from "../rijalulFajr.api";
import { useMasjidAuth } from "../_utils/authHelpers";
import {
  formatBanglaFullDate,
  formatHijriArabicDate,
  formatHijriBanglaDate,
  formatHijriEnglishDate,
  formatIsoToDisplay,
  parseIsoDate,
  toBanglaDigits,
  toIsoDateOnly,
} from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";
import { PrayerWaqth } from "../rijalulFajr.types";
import PortalNavbar from "./PortalNavbar";

type MasjidInfoViewProps = {
  masjidId: string;
};

function DateValueBlock({ dateValue }: { dateValue?: string }) {
  const iso = toIsoDateOnly(dateValue);
  if (!iso) {
    return (
      <p className="mt-1.5 text-sm font-semibold text-stone-500 dark:text-stone-400">
        নির্ধারিত নয়
      </p>
    );
  }
  return (
    <div className="mt-1.5 space-y-0.5">
      <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
        {formatIsoToDisplay(iso)} ({formatBanglaFullDate(iso)})
      </p>
      <p className="text-xs text-emerald-800 dark:text-amber-300">
        {formatHijriBanglaDate(iso)} • {formatHijriEnglishDate(iso)} •{" "}
        <span dir="rtl" className="font-serif">
          {formatHijriArabicDate(iso)}
        </span>
      </p>
    </div>
  );
}

function getProgramDurationDays(
  startingDate?: string,
  endingDate?: string,
): number | null {
  const startIso = toIsoDateOnly(startingDate);
  const endIso = toIsoDateOnly(endingDate);
  if (!startIso || !endIso) return null;
  const startMs = parseIsoDate(startIso).getTime();
  const endMs = parseIsoDate(endIso).getTime();
  if (endMs < startMs) return null;
  return Math.floor((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1;
}

export default function MasjidInfoView({ masjidId }: MasjidInfoViewProps) {
  const { isHydrated, authorized } = useMasjidAuth(masjidId);

  const {
    data: masjidRes,
    isLoading: isMasjidLoading,
    isError: isMasjidError,
  } = useGetMasjidByIdQuery(masjidId);

  if (isMasjidLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          মসজিদের তথ্য লোড হচ্ছে...
        </div>
      </div>
    );
  }

  const masjid = masjidRes?.data;

  if (isMasjidError || !masjid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 p-4 dark:bg-stone-950">
        <div className="max-w-md space-y-4 rounded-2xl border border-stone-200 bg-white p-6 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
            মসজিদের তথ্য পাওয়া যায়নি।
          </p>
          <Link
            href="/rijalul-fajr"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            ফিরে যান
          </Link>
        </div>
      </div>
    );
  }

  const prayerWaqths =
    masjid.prayer_waqths && masjid.prayer_waqths.length > 0
      ? masjid.prayer_waqths
      : [PrayerWaqth.FAJR, PrayerWaqth.ISHA];

  const totalDays = getProgramDurationDays(
    masjid.starting_date,
    masjid.ending_date,
  );

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <div className="space-y-4 p-2 lg:p-4">
        {isHydrated && authorized && (
          <PortalNavbar masjidId={masjidId} masjidName={masjid.name} />
        )}

        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={
              isHydrated && authorized
                ? `/rijalul-fajr/${masjidId}`
                : "/rijalul-fajr"
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isHydrated && authorized
              ? "হাজিরা ড্যাশবোর্ডে ফিরুন"
              : "রিজালুল ফজর পোর্টালে যান"}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {isHydrated && authorized && (
              <Link
                href={`/rijalul-fajr/${masjidId}/prizes`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-xs transition hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/60 sm:text-sm"
              >
                <Trophy className="h-3.5 w-3.5" />
                পুরস্কারসমূহ দেখুন
              </Link>
            )}
            <Link
              href={`/rijalul-fajr/${masjidId}/edit`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 sm:text-sm"
            >
              <Pencil className="h-3.5 w-3.5" />
              মসজিদ আপডেট করুন
            </Link>
          </div>
        </div>

        {/* Masjid Information Card */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="border-b border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 px-6 py-5 text-white">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium text-emerald-200">
                    রিজালুল ফজর — মসজিদের তথ্য
                  </p>
                  <h1 className="mt-0.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {masjid.name}
                  </h1>
                </div>
              </div>

              {totalDays && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/30">
                  <Calendar className="h-3.5 w-3.5" />
                  মোট {toBanglaDigits(totalDays)} দিনের কর্মসূচি
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Building2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                মসজিদের নাম
              </div>
              <p className="mt-1.5 text-sm font-bold text-stone-900 dark:text-stone-100">
                {masjid.name}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <KeyRound className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                লগইন আইডি (Login ID)
              </div>
              <p className="mt-1.5 font-mono text-sm font-bold text-stone-900 dark:text-stone-100">
                {masjid.login_id}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60 sm:col-span-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                ঠিকানা
              </div>
              <p className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                {masjid.address}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <MapPin className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                শহর
              </div>
              <p className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                {masjid.city}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Globe className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                দেশ
              </div>
              <p className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                {masjid.country}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Calendar className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                কর্মসূচি শুরুর তারিখ
              </div>
              <DateValueBlock dateValue={masjid.starting_date} />
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Calendar className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                কর্মসূচি শেষের তারিখ
              </div>
              <DateValueBlock dateValue={masjid.ending_date} />
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60 sm:col-span-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Clock className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                নির্ধারিত নামাজের ওয়াক্তসমূহ
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {prayerWaqths.map((waqth) => {
                  const meta = WAQTH_META[waqth];
                  return (
                    <span
                      key={waqth}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ${meta.pillClass}`}
                    >
                      {meta.labelBn} ({meta.labelEn})
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
