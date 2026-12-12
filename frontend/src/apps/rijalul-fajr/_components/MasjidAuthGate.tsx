"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  KeyRound,
  Loader2,
  LogIn,
  PlusCircle,
  Trophy,
} from "lucide-react";
import {
  useCreateMasjidMutation,
  useLoginMasjidMutation,
} from "../rijalulFajr.api";
import {
  saveMasjidSession,
  saveNewCredentialsNotice,
  useMasjidAuth,
} from "../_utils/authHelpers";
import {
  masjidCreateSchema,
  MasjidCreateFormValues,
  masjidLoginSchema,
  MasjidLoginFormValues,
  normalizeDigits,
} from "../_utils/validationSchemas";
import { ALL_PRAYER_WAQTHS, WAQTH_META } from "../_utils/waqthMeta";
import { PrayerWaqth } from "../rijalulFajr.types";
import RijalulFajrInstallPrompt from "@/components/pwa/RijalulFajrInstallPrompt";
import ThemeToggle from "@/components/theme/ThemeToggle";
import FormErrorMessage from "./FormErrorMessage";

export default function MasjidAuthGate() {
  const router = useRouter();
  const { isHydrated, session } = useMasjidAuth();
  const [mode, setMode] = useState<"login" | "create">("login");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [loginMasjid, { isLoading: isLoggingIn }] = useLoginMasjidMutation();
  const [createMasjid, { isLoading: isCreating }] = useCreateMasjidMutation();

  const loginForm = useForm<MasjidLoginFormValues>({
    resolver: zodResolver(masjidLoginSchema),
    defaultValues: {
      loginId: "",
      loginPassword: "",
    },
  });

  const createForm = useForm<MasjidCreateFormValues>({
    resolver: zodResolver(masjidCreateSchema),
    defaultValues: {
      name: "",
      address: "",
      city: "",
      country: "বাংলাদেশ",
      startingDate: "2026-12-15",
      endingDate: "2027-01-13",
      prayerWaqths: [PrayerWaqth.FAJR, PrayerWaqth.ISHA],
    },
  });

  useEffect(() => {
    if (isHydrated && session?.masjid_id) {
      router.replace(`/rijalul-fajr/${session.masjid_id}`);
    }
  }, [isHydrated, session, router]);

  const checkingSession = !isHydrated || Boolean(session?.masjid_id);

  const selectedWaqths = useWatch({
    control: createForm.control,
    name: "prayerWaqths",
  });

  const toggleWaqth = (waqth: PrayerWaqth) => {
    const next = selectedWaqths.includes(waqth)
      ? selectedWaqths.length === 1
        ? selectedWaqths
        : selectedWaqths.filter((w) => w !== waqth)
      : ALL_PRAYER_WAQTHS.filter(
          (w) => selectedWaqths.includes(w) || w === waqth,
        );

    createForm.setValue("prayerWaqths", next, { shouldValidate: true });
  };

  const handleLoginSubmit = loginForm.handleSubmit(async (values) => {
    setErrorMsg(null);
    try {
      const res = await loginMasjid({
        id: normalizeDigits(values.loginId),
        password: values.loginPassword.trim(),
      }).unwrap();

      const masjid = res.data;
      if (!masjid?._id) {
        setErrorMsg("মসজিদের তথ্য পাওয়া যায়নি।");
        return;
      }

      saveMasjidSession(masjid);
      router.push(`/rijalul-fajr/${masjid._id}`);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setErrorMsg(
        apiErr?.data?.message ||
          "ভুল লগইন আইডি বা পাসওয়ার্ড। আবার চেষ্টা করুন।",
      );
    }
  });

  const handleCreateSubmit = createForm.handleSubmit(async (values) => {
    setErrorMsg(null);
    try {
      const res = await createMasjid({
        name: values.name.trim(),
        address: values.address.trim(),
        city: values.city.trim(),
        country: values.country.trim(),
        ...(values.startingDate ? { starting_date: values.startingDate } : {}),
        ...(values.endingDate ? { ending_date: values.endingDate } : {}),
        prayer_waqths: values.prayerWaqths,
      }).unwrap();

      const created = res.data;
      if (!created?._id) {
        setErrorMsg("মসজিদ তৈরি করা যায়নি।");
        return;
      }

      saveMasjidSession(created);
      if (created.login_id && created.login_password) {
        saveNewCredentialsNotice({
          masjid_id: String(created._id),
          name: created.name,
          login_id: String(created.login_id),
          login_password: String(created.login_password),
        });
      }

      router.push(`/rijalul-fajr/${created._id}`);
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setErrorMsg(apiErr?.data?.message || "মসজিদ তৈরি করতে সমস্যা হয়েছে।");
    }
  });

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          মসজিদ সেশন যাচাই করা হচ্ছে...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 px-2 py-8 transition-colors dark:bg-stone-950 sm:py-12 lg:px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-xs hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            DeenHub হোম
          </Link>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              রিজালুল ফজর পোর্টাল
            </span>
            <ThemeToggle className="rounded-lg py-1.5" />
          </div>
        </div>

        {/* Islamic Header Card */}
        <div className="overflow-hidden rounded-xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-4 text-center text-white shadow-lg sm:p-6">
          <Image
            src="/images/favicon.png"
            alt="DeenHub Logo"
            width={56}
            height={56}
            className="mx-auto mb-2 h-14 w-14 rounded-full border border-amber-300/40 object-cover shadow-md"
          />
          <p
            dir="rtl"
            className="font-serif text-xl font-bold text-amber-300 sm:text-2xl"
          >
            وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ وَارْكَعُوا مَعَ
            الرَّاكِعِينَ
          </p>
          <h1 className="mt-2 text-xl font-bold sm:text-2xl">
            রিজালুল ফজর — মসজিদ হাজিরা পোর্টাল
          </h1>
          <p className="mt-1 text-xs text-emerald-200 sm:text-sm">
            আপনার মসজিদের লগইন আইডি ও পাসওয়ার্ড দিয়ে প্রবেশ করুন অথবা নতুন
            মসজিদ নিবন্ধন করুন
          </p>
        </div>

        {/* PWA Install Prompt */}
        <RijalulFajrInstallPrompt variant="banner" />

        {/* Musolli Personal Tracker CTA */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-300/70 bg-linear-to-r from-amber-50 via-emerald-50/60 to-white p-4 shadow-xs dark:border-amber-700/50 dark:from-amber-950/30 dark:via-emerald-950/30 dark:to-stone-900 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-700 ring-1 ring-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300">
              <Trophy className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                আপনি কি একজন মুসল্লি?
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-300">
                মসজিদ লগইন ছাড়াই আপনার মুসল্লি আইডি দিয়ে নামাজের ইতিহাস,
                উপস্থিতির হার ও ব্যক্তিগত লিডারবোর্ড দেখুন।
              </p>
            </div>
          </div>

          <Link
            href="/rijalul-fajr/track/musolli"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-emerald-950 shadow-xs transition hover:bg-amber-400 sm:text-sm"
          >
            মুসল্লি ট্র্যাকারে যান
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Auth Card */}
        <div className="w-full overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-2 dark:border-stone-800 dark:bg-stone-950/60 lg:px-4">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
                mode === "login"
                  ? "border-b-2 border-emerald-700 bg-white text-emerald-800 dark:border-amber-400 dark:bg-stone-900 dark:text-amber-300"
                  : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
              }`}
            >
              <LogIn className="h-4 w-4" />
              লগইন
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("create");
                setErrorMsg(null);
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 py-3.5 text-sm font-semibold transition ${
                mode === "create"
                  ? "border-b-2 border-emerald-700 bg-white text-emerald-800 dark:border-amber-400 dark:bg-stone-900 dark:text-amber-300"
                  : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200"
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              মসজিদ তৈরি করুন
            </button>
          </div>

          <div className="p-3 lg:p-5">
            {errorMsg && (
              <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                {errorMsg}
              </div>
            )}

            {mode === "login" ? (
              <form
                onSubmit={handleLoginSubmit}
                noValidate
                className="space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    মসজিদ লগইন আইডি (Login ID) *
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <input
                      type="text"
                      disabled={isLoggingIn}
                      {...loginForm.register("loginId")}
                      placeholder="যেমন: 8739482910"
                      className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                  </div>
                  <FormErrorMessage
                    message={loginForm.formState.errors.loginId?.message}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    পাসওয়ার্ড (Login Password) *
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <input
                      type="password"
                      disabled={isLoggingIn}
                      {...loginForm.register("loginPassword")}
                      placeholder="পাসওয়ার্ড দিন"
                      className="w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                  </div>
                  <FormErrorMessage
                    message={loginForm.formState.errors.loginPassword?.message}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      লগইন হচ্ছে...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4" />
                      লগইন করুন
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-stone-500 dark:text-stone-400">
                  এখনো কোনো মসজিদ তৈরি করেননি?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setMode("create");
                      setErrorMsg(null);
                    }}
                    className="cursor-pointer font-semibold text-emerald-700 hover:underline dark:text-amber-300"
                  >
                    নতুন মসজিদ তৈরি করুন
                  </button>
                </p>
              </form>
            ) : (
              <form
                onSubmit={handleCreateSubmit}
                noValidate
                className="space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      মসজিদের নাম *
                    </label>
                    <input
                      type="text"
                      disabled={isCreating}
                      {...createForm.register("name")}
                      placeholder="যেমন: মোহাম্মদিয়া মসজিদ"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <FormErrorMessage
                      message={createForm.formState.errors.name?.message}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      ঠিকানা *
                    </label>
                    <input
                      type="text"
                      disabled={isCreating}
                      {...createForm.register("address")}
                      placeholder="যেমন: মিরপুর-১০, ঢাকা"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <FormErrorMessage
                      message={createForm.formState.errors.address?.message}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      শহর (City) *
                    </label>
                    <input
                      type="text"
                      disabled={isCreating}
                      {...createForm.register("city")}
                      placeholder="ঢাকা"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <FormErrorMessage
                      message={createForm.formState.errors.city?.message}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      দেশ (Country) *
                    </label>
                    <input
                      type="text"
                      disabled={isCreating}
                      {...createForm.register("country")}
                      placeholder="বাংলাদেশ"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <FormErrorMessage
                      message={createForm.formState.errors.country?.message}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      কর্মসূচি শুরুর তারিখ
                    </label>
                    <input
                      type="date"
                      disabled={isCreating}
                      {...createForm.register("startingDate")}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <FormErrorMessage
                      message={
                        createForm.formState.errors.startingDate?.message
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                      কর্মসূচি শেষের তারিখ
                    </label>
                    <input
                      type="date"
                      disabled={isCreating}
                      {...createForm.register("endingDate")}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                    />
                    <FormErrorMessage
                      message={createForm.formState.errors.endingDate?.message}
                    />
                  </div>
                </div>

                {/* Dynamic Prayer Waqths */}
                <div>
                  <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                    যে ওয়াক্তগুলোর হাজিরা নেওয়া হবে (ডাইনামিক ওয়াক্ত নির্বাচন) *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ALL_PRAYER_WAQTHS.map((waqth) => {
                      const active = selectedWaqths.includes(waqth);
                      const meta = WAQTH_META[waqth];
                      return (
                        <button
                          key={waqth}
                          type="button"
                          disabled={isCreating}
                          onClick={() => toggleWaqth(waqth)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                            active
                              ? "border-emerald-700 bg-emerald-700 text-white"
                              : "border-stone-300 bg-stone-50 text-stone-700 hover:border-emerald-400 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300"
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" />}
                          {meta.labelBn} ({meta.labelEn})
                        </button>
                      );
                    })}
                  </div>
                  <FormErrorMessage
                    message={createForm.formState.errors.prayerWaqths?.message}
                  />
                </div>

                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
                  মসজিদ তৈরি করার সাথে সাথে অটোমেটিক{" "}
                  <strong>Login ID</strong> এবং <strong>Password</strong> তৈরি
                  হবে এবং অটো-লগইন হয়ে ড্যাশবোর্ডে নিয়ে যাবে।
                </div>

                <button
                  type="submit"
                  disabled={isCreating}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      মসজিদ তৈরি হচ্ছে...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="h-4 w-4" />
                      মসজিদ তৈরি করুন ও অটো-লগইন করুন
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
