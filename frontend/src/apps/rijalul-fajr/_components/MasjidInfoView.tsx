"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Building2,
  Calendar,
  Clock,
  Globe,
  KeyRound,
  Loader2,
  MapPin,
  Medal,
  Pencil,
  Trophy,
} from "lucide-react";
import {
  useGetMasjidByIdQuery,
  useGetPrizesByMasjidQuery,
} from "../rijalulFajr.api";
import { useMasjidAuth } from "../_utils/authHelpers";
import {
  formatBanglaFullDate,
  formatIsoToDisplay,
  parseIsoDate,
  toBanglaDigits,
  toIsoDateOnly,
} from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";
import { IPrize, PrayerWaqth, PrizePosition } from "../rijalulFajr.types";
import PortalNavbar from "./PortalNavbar";

type MasjidInfoViewProps = {
  masjidId: string;
};

const PRIZE_SLOTS: {
  position: PrizePosition;
  labelBn: string;
  labelEn: string;
  badgeClass: string;
  cardBorderClass: string;
  iconClass: string;
}[] = [
  {
    position: PrizePosition.FIRST,
    labelBn: "১ম পুরস্কার",
    labelEn: "1st Prize",
    badgeClass:
      "bg-amber-100 text-amber-900 ring-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:ring-amber-700",
    cardBorderClass:
      "border-amber-200 bg-amber-50/40 dark:border-amber-900/60 dark:bg-amber-950/20",
    iconClass: "text-amber-500 dark:text-amber-400",
  },
  {
    position: PrizePosition.SECOND,
    labelBn: "২য় পুরস্কার",
    labelEn: "2nd Prize",
    badgeClass:
      "bg-stone-200 text-stone-800 ring-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-600",
    cardBorderClass:
      "border-stone-200 bg-stone-50/60 dark:border-stone-700 dark:bg-stone-900/60",
    iconClass: "text-stone-500 dark:text-stone-300",
  },
  {
    position: PrizePosition.THIRD,
    labelBn: "৩য় পুরস্কার",
    labelEn: "3rd Prize",
    badgeClass:
      "bg-orange-100 text-orange-900 ring-orange-300 dark:bg-orange-950/80 dark:text-orange-200 dark:ring-orange-700",
    cardBorderClass:
      "border-orange-200 bg-orange-50/40 dark:border-orange-900/60 dark:bg-orange-950/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
];

function formatDateLabel(dateValue?: string): string {
  const iso = toIsoDateOnly(dateValue);
  if (!iso) return "নির্ধারিত নয়";
  return `${formatIsoToDisplay(iso)} (${formatBanglaFullDate(iso)})`;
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

  const { data: prizesRes, isLoading: isPrizesLoading } =
    useGetPrizesByMasjidQuery(masjidId);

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

  const prizes: IPrize[] = prizesRes?.data ?? masjid.prizes ?? [];
  const prizeByPosition = new Map<PrizePosition, IPrize>(
    prizes.map((prize) => [prize.position, prize]),
  );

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

          <Link
            href={`/rijalul-fajr/${masjidId}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-800 sm:text-sm"
          >
            <Pencil className="h-3.5 w-3.5" />
            মসজিদ আপডেট করুন
          </Link>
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
              <p className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                {formatDateLabel(masjid.starting_date)}
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4 dark:border-stone-800 dark:bg-stone-950/60">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <Calendar className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                কর্মসূচি শেষের তারিখ
              </div>
              <p className="mt-1.5 text-sm font-semibold text-stone-900 dark:text-stone-100">
                {formatDateLabel(masjid.ending_date)}
              </p>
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

        {/* Prizes Section (1st, 2nd, 3rd) */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 px-6 py-4 dark:border-stone-800">
            <div className="flex items-center gap-2.5">
              <Trophy className="h-5 w-5 text-amber-500" />
              <div>
                <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  পুরস্কারসমূহ (১ম, ২য় ও ৩য় স্থান)
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  সর্বোচ্চ উপস্থিতি অর্জনকারী প্রথম তিনজন মুসল্লির জন্য নির্ধারিত
                  পুরস্কার
                </p>
              </div>
            </div>
            {isPrizesLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-700 dark:text-amber-300" />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-3">
            {PRIZE_SLOTS.map((slot) => {
              const prize = prizeByPosition.get(slot.position);
              return (
                <div
                  key={slot.position}
                  className={`flex flex-col justify-between rounded-xl border p-4 ${slot.cardBorderClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${slot.badgeClass}`}
                      >
                        <Medal className="h-3.5 w-3.5" />
                        {slot.labelBn} ({slot.labelEn})
                      </span>
                      <Award className={`h-5 w-5 ${slot.iconClass}`} />
                    </div>

                    {prize ? (
                      <div className="mt-3 space-y-1.5">
                        <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                          {prize.title}
                        </h3>
                        {prize.description ? (
                          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300">
                            {prize.description}
                          </p>
                        ) : (
                          <p className="text-xs italic text-stone-400 dark:text-stone-500">
                            অতিরিক্ত বিবরণ নেই
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-4 text-sm font-medium text-stone-500 dark:text-stone-400">
                        এখনো পুরস্কার নির্ধারিত হয়নি
                      </p>
                    )}
                  </div>

                  {prize?.winner_musolli_id && (
                    <div className="mt-4 border-t border-stone-200/70 pt-2.5 text-xs font-semibold text-emerald-800 dark:border-stone-700/70 dark:text-emerald-300">
                      বিজয়ী মুসল্লি আইডি:{" "}
                      <span className="font-mono">
                        {toBanglaDigits(prize.winner_musolli_id)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
