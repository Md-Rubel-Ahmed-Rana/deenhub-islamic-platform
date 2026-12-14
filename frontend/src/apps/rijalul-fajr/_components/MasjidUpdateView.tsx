"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { ArrowLeft, Check, Loader2, Save } from "lucide-react";
import {
  useGetMasjidByIdQuery,
  useUpdateMasjidMutation,
} from "../rijalulFajr.api";
import { saveMasjidSession, useMasjidAuth } from "../_utils/authHelpers";
import { toIsoDateOnly } from "../_utils/dateHelpers";
import {
  masjidUpdateSchema,
  MasjidUpdateFormValues,
} from "../_utils/validationSchemas";
import { ALL_PRAYER_WAQTHS, WAQTH_META } from "../_utils/waqthMeta";
import { IMasjid, PrayerWaqth } from "../rijalulFajr.types";
import FormErrorMessage from "./FormErrorMessage";
import PortalNavbar from "./PortalNavbar";

type MasjidUpdateFormProps = {
  masjidId: string;
  masjid: IMasjid;
};

function MasjidUpdateForm({ masjidId, masjid }: MasjidUpdateFormProps) {
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [updateMasjid, { isLoading: isUpdating }] = useUpdateMasjidMutation();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<MasjidUpdateFormValues>({
    resolver: zodResolver(masjidUpdateSchema),
    defaultValues: {
      name: masjid.name || "",
      address: masjid.address || "",
      city: masjid.city || "",
      country: masjid.country || "বাংলাদেশ",
      startingDate: toIsoDateOnly(masjid.starting_date) || "",
      endingDate: toIsoDateOnly(masjid.ending_date) || "",
      prayerWaqths:
        masjid.prayer_waqths && masjid.prayer_waqths.length > 0
          ? masjid.prayer_waqths
          : [PrayerWaqth.FAJR, PrayerWaqth.ISHA],
      newPassword: "",
    },
  });

  const prayerWaqths = useWatch({ control, name: "prayerWaqths" });

  const toggleWaqth = (waqth: PrayerWaqth) => {
    const next = prayerWaqths.includes(waqth)
      ? prayerWaqths.length === 1
        ? prayerWaqths
        : prayerWaqths.filter((w) => w !== waqth)
      : ALL_PRAYER_WAQTHS.filter(
          (w) => prayerWaqths.includes(w) || w === waqth,
        );

    setValue("prayerWaqths", next, { shouldValidate: true });
  };

  const onSubmit = handleSubmit(async (values) => {
    setStatusMessage(null);
    try {
      const res = await updateMasjid({
        id: masjidId,
        name: values.name.trim(),
        address: values.address.trim(),
        city: values.city.trim(),
        country: values.country.trim(),
        ...(values.startingDate ? { starting_date: values.startingDate } : {}),
        ...(values.endingDate ? { ending_date: values.endingDate } : {}),
        prayer_waqths: values.prayerWaqths,
        ...(values.newPassword.trim()
          ? { login_password: values.newPassword.trim() }
          : {}),
      }).unwrap();

      if (res.data) {
        saveMasjidSession(res.data);
      }
      setValue("newPassword", "");
      setStatusMessage({
        type: "success",
        text: "মসজিদের তথ্য সফলভাবে আপডেট করা হয়েছে!",
      });
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setStatusMessage({
        type: "error",
        text: apiErr?.data?.message || "মসজিদের তথ্য আপডেট করতে সমস্যা হয়েছে।",
      });
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 p-6">
      {statusMessage && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-sm font-medium ${
            statusMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
              : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            মসজিদের নাম *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            {...register("name")}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.name?.message} />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            ঠিকানা *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            {...register("address")}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.address?.message} />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            শহর *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            {...register("city")}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.city?.message} />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            দেশ *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            {...register("country")}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.country?.message} />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            কর্মসূচি শুরুর তারিখ
          </label>
          <input
            disabled={isUpdating}
            type="date"
            {...register("startingDate")}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.startingDate?.message} />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            কর্মসূচি শেষের তারিখ
          </label>
          <input
            disabled={isUpdating}
            type="date"
            {...register("endingDate")}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.endingDate?.message} />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
          নামাজের ওয়াক্তসমূহ *
        </label>
        <div className="flex flex-wrap gap-2">
          {ALL_PRAYER_WAQTHS.map((waqth) => {
            const active = prayerWaqths.includes(waqth);
            const meta = WAQTH_META[waqth];
            return (
              <button
                disabled={isUpdating}
                key={waqth}
                type="button"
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
        <FormErrorMessage message={errors.prayerWaqths?.message} />
      </div>

      {/* <div>
        <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
          নতুন লগইন পাসওয়ার্ড (পরিবর্তন করতে না চাইলে খালি রাখুন)
        </label>
        <input
          disabled={isUpdating}
          type="text"
          {...register("newPassword")}
          placeholder="ঐচ্ছিক নতুন পাসওয়ার্ড"
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 sm:max-w-xs"
        />
        <FormErrorMessage message={errors.newPassword?.message} />
      </div> */}

      <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
        <Link
          href={`/rijalul-fajr/${masjidId}`}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
        >
          বাতিল
        </Link>
        <button
          type="submit"
          disabled={isUpdating}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUpdating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              আপডেট সেভ হচ্ছে...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              আপডেট সেভ করুন
            </>
          )}
        </button>
      </div>
    </form>
  );
}

type MasjidUpdateViewProps = {
  masjidId: string;
};

export default function MasjidUpdateView({ masjidId }: MasjidUpdateViewProps) {
  const router = useRouter();
  const { isHydrated, authorized } = useMasjidAuth(masjidId);

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const { data: masjidRes, isLoading } = useGetMasjidByIdQuery(masjidId, {
    skip: !authorized,
  });

  if (!authorized || isLoading || !masjidRes?.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          মসজিদের তথ্য লোড হচ্ছে...
        </div>
      </div>
    );
  }

  const masjid = masjidRes.data;

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <div className="space-y-3 p-2 lg:p-4">
        <PortalNavbar masjidId={masjidId} masjidName={masjid.name} />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/rijalul-fajr/${masjidId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              হাজিরা ড্যাশবোর্ডে ফিরুন
            </Link>
            <Link
              href={`/rijalul-fajr/${masjidId}/masjid`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              মসজিদের তথ্য দেখুন
            </Link>
          </div>
          {masjid.login_id && (
            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Login ID: <span className="font-mono">{masjid.login_id}</span>
            </span>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="border-b border-stone-200 bg-emerald-900 px-6 py-4 text-white dark:border-stone-700">
            <h1 className="text-lg font-bold">মসজিদের তথ্য আপডেট করুন</h1>
            <p className="text-xs text-emerald-200">
              মসজিদের নাম, ঠিকানা, কর্মসূচির তারিখ এবং নামাজের ওয়াক্তসমূহ
              পরিবর্তন করুন
            </p>
          </div>

          <MasjidUpdateForm
            key={masjid._id}
            masjidId={masjidId}
            masjid={masjid}
          />
        </div>
      </div>
    </div>
  );
}
