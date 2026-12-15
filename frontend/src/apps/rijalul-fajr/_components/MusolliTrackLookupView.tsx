"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  CalendarCheck2,
  Hash,
  History,
  Loader2,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";
import {
  musolliTrackLookupSchema,
  MusolliTrackLookupFormValues,
  normalizeDigits,
} from "../_utils/validationSchemas";
import FormErrorMessage from "./FormErrorMessage";

const LAST_TRACKED_ID_KEY = "deenhub_last_tracked_musolli_id";
const emptySubscribe = () => () => {};

export default function MusolliTrackLookupView() {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MusolliTrackLookupFormValues>({
    resolver: zodResolver(musolliTrackLookupSchema),
    defaultValues: {
      musolliId: "",
    },
  });

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const lastTrackedId = isHydrated
    ? (() => {
        try {
          return window.localStorage.getItem(LAST_TRACKED_ID_KEY);
        } catch {
          return null;
        }
      })()
    : null;

  const onSubmit = handleSubmit((values) => {
    const normalized = normalizeDigits(values.musolliId).replace(/\D/g, "");
    try {
      window.localStorage.setItem(LAST_TRACKED_ID_KEY, normalized);
    } catch {
      // ignore storage errors
    }

    setIsNavigating(true);
    router.push(`/rijalul-fajr/track/musolli/${normalized}`);
  });

  return (
    <div className="min-h-screen bg-stone-100 px-3 py-8 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100 sm:py-12 lg:px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Top Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              DeenHub হোম
            </Link>
            <Link
              href="/rijalul-fajr"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              মসজিদ পোর্টাল
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              মুসল্লি ট্র্যাকার
            </span>
            <ThemeToggle className="rounded-lg py-1.5" />
          </div>
        </div>

        {/* Hero Banner */}
        <div className="overflow-hidden rounded-2xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-5 text-center text-white shadow-lg sm:p-7">
          <Image
            src="/images/favicon.png"
            alt="DeenHub Logo"
            width={56}
            height={56}
            className="mx-auto mb-2.5 h-14 w-14 rounded-full border border-amber-300/40 object-cover shadow-md"
          />
          <p
            dir="rtl"
            className="font-serif text-2xl font-bold text-amber-300 sm:text-3xl"
          >
            حَافِظُوا عَلَى الصَّلَوَاتِ
          </p>
          <h1 className="mt-2 text-xl font-extrabold sm:text-2xl">
            আমার নামাজ ও হাজিরা ট্র্যাকার
          </h1>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-emerald-100/90 sm:text-sm">
            আপনার ব্যক্তিগত মুসল্লি আইডি (Musolli ID) দিয়ে প্রতিদিনের নামাজের
            ইতিহাস, উপস্থিতি ও অনুপস্থিতির হার, বর্তমান অবস্থান এবং পুরস্কারসমূহ
            দেখুন।
          </p>
        </div>

        {/* Single Input Card */}
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-6">
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="musolli-id-input"
                className="mb-1.5 block text-xs font-bold text-stone-700 dark:text-stone-200 sm:text-sm"
              >
                মুসল্লি আইডি (Musolli ID) *
              </label>
              <div className="relative">
                <Hash className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-emerald-700 dark:text-amber-300" />
                <input
                  id="musolli-id-input"
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  disabled={isNavigating}
                  {...register("musolliId")}
                  placeholder="আপনার ৮ সংখ্যার আইডি দিন (যেমন: 31716374)"
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pl-10 pr-4 font-mono text-sm font-semibold text-stone-900 placeholder:font-sans placeholder:font-normal focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:border-amber-400 dark:focus:ring-amber-400/20"
                />
              </div>
              <FormErrorMessage message={errors.musolliId?.message} />
              <p className="mt-1.5 text-[11px] text-stone-500 dark:text-stone-400">
                মসজিদের ইমাম, মুয়াজ্জিন অথবা রিজালুল ফজর কর্তৃপক্ষের কাছ থেকে
                প্রাপ্ত আপনার ইউনিক মুসল্লি আইডি নম্বরটি লিখুন।
              </p>
            </div>

            <button
              type="submit"
              disabled={isNavigating}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-400 dark:text-emerald-950 dark:hover:bg-amber-300"
            >
              {isNavigating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  তথ্য খোঁজা হচ্ছে...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  {/* // search your info , Hey copilot translate it to Bengali */}
                  আপনার তথ্য খুঁজুন
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {lastTrackedId && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs dark:border-emerald-900/60 dark:bg-emerald-950/40">
              <span className="flex items-center gap-1.5 font-medium text-emerald-900 dark:text-emerald-200">
                <History className="h-3.5 w-3.5 text-emerald-700 dark:text-amber-300" />
                সর্বশেষ দেখা মুসল্লি আইডি:
                <strong className="font-mono">{lastTrackedId}</strong>
              </span>
              <Link
                href={`/rijalul-fajr/track/musolli/${lastTrackedId}`}
                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline dark:text-amber-300"
              >
                সরাসরি খুলুন
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* What You Can Track Preview Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <BarChart3 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-xs font-bold text-stone-900 dark:text-stone-100 sm:text-sm">
                উপস্থিতি ও অনুপস্থিতির হার
              </h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                প্রতিটি ওয়াক্ত অনুযায়ী উপস্থিত, অনুপস্থিত ও শতকরা হার দেখুন।
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <Trophy className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-xs font-bold text-stone-900 dark:text-stone-100 sm:text-sm">
                ব্যক্তিগত লিডারবোর্ড সিরিয়াল
              </h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                মসজিদের সকল মুসল্লির মধ্যে আপনার বর্তমান অবস্থান ও সিরিয়াল
                জানুন।
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300">
              <CalendarCheck2 className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-xs font-bold text-stone-900 dark:text-stone-100 sm:text-sm">
                দৈনিক নামাজের ইতিহাস
              </h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                তারিখ অনুযায়ী প্রতিদিন কোন ওয়াক্তে উপস্থিত ছিলেন তার পূর্ণ
                রেকর্ড।
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs dark:border-stone-800 dark:bg-stone-900">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
              <Award className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-xs font-bold text-stone-900 dark:text-stone-100 sm:text-sm">
                পুরস্কার ও দ্বীনি অনুপ্রেরণা
              </h2>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
                ১ম, ২য় ও ৩য় স্থানের পুরস্কার ও অবস্থানভিত্তিক অনুপ্রেরণা।
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-center text-xs text-stone-500 dark:text-stone-400">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span>
            মসজিদ অ্যাডমিন হলে{" "}
            <Link
              href="/rijalul-fajr"
              className="font-semibold text-emerald-700 hover:underline dark:text-amber-300"
            >
              মসজিদ লগইন পোর্টালে যান
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}
