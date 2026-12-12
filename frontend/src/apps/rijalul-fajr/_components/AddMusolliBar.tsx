"use client";

import React, { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, UserPlus } from "lucide-react";
import {
  useAddMusolliMutation,
  useBulkMarkAttendanceMutation,
} from "../rijalulFajr.api";
import {
  addMusolliSchema,
  AddMusolliFormValues,
  normalizeDigits,
} from "../_utils/validationSchemas";
import {
  AttendanceStatus,
  IDailyAttendanceRow,
  PrayerWaqth,
} from "../rijalulFajr.types";
import { WAQTH_META } from "../_utils/waqthMeta";
import FormErrorMessage from "./FormErrorMessage";

type AddMusolliBarProps = {
  masjidId: string;
  selectedDate: string;
  prayerWaqths: PrayerWaqth[];
  rows: IDailyAttendanceRow[];
};

export default function AddMusolliBar({
  masjidId,
  selectedDate,
  prayerWaqths,
  rows,
}: AddMusolliBarProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [bulkWaqthPending, setBulkWaqthPending] = useState<PrayerWaqth | null>(
    null,
  );

  const [addMusolli, { isLoading: isAdding }] = useAddMusolliMutation();
  const [bulkMarkAttendance, { isLoading: isBulkUpdating }] =
    useBulkMarkAttendanceMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddMusolliFormValues>({
    resolver: zodResolver(addMusolliSchema),
    defaultValues: {
      name: "",
      father_name: "",
      age: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFeedback(null);
    try {
      const normalizedAge = values.age ? normalizeDigits(values.age) : "";
      await addMusolli({
        masjid_id: masjidId,
        name: values.name.trim(),
        father_name: values.father_name.trim(),
        age: normalizedAge !== "" ? Number(normalizedAge) : null,
      }).unwrap();

      reset();
      setFeedback("নতুন মুসল্লি সফলভাবে যোগ হয়েছে।");
    } catch {
      setFeedback("মুসল্লি যোগ করতে সমস্যা হয়েছে।");
    }
  });

  const handleBulkPrayer = async (
    waqth: PrayerWaqth,
    status: AttendanceStatus,
  ) => {
    if (rows.length === 0) return;
    setFeedback(null);
    setBulkWaqthPending(waqth);
    try {
      await bulkMarkAttendance({
        masjid_id: masjidId,
        attendance_date: selectedDate,
        prayer_waqth: waqth,
        records: rows.map((r) => ({
          musolli_id: r.musolli_id,
          status,
        })),
      }).unwrap();
    } catch {
      setFeedback("বাল্ক হাজিরা আপডেট করতে সমস্যা হয়েছে।");
    } finally {
      setBulkWaqthPending(null);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900 print:hidden">
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
      >
        <div className="sm:col-span-4">
          <input
            type="text"
            disabled={isAdding}
            {...register("name")}
            placeholder="মুসল্লির নাম *"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.name?.message} />
        </div>
        <div className="sm:col-span-4">
          <input
            type="text"
            disabled={isAdding}
            {...register("father_name")}
            placeholder="পিতার নাম *"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.father_name?.message} />
        </div>
        <div className="sm:col-span-2">
          <input
            type="text"
            inputMode="numeric"
            disabled={isAdding}
            {...register("age")}
            placeholder="বয়স"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
          <FormErrorMessage message={errors.age?.message} />
        </div>
        <button
          type="submit"
          disabled={isAdding}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
        >
          {isAdding ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              যোগ হচ্ছে...
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              যোগ করুন
            </>
          )}
        </button>
      </form>

      {feedback && (
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          {feedback}
        </p>
      )}

      {/* Dynamic Bulk Attendance Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-xs dark:border-stone-800">
        <span className="text-stone-500 dark:text-stone-400">
          টিপস: হাজিরা বাটনে ক্লিক করে{" "}
          <strong className="text-emerald-700 dark:text-emerald-400">
            উপস্থিত (✓)
          </strong>{" "}
          →{" "}
          <strong className="text-rose-600 dark:text-rose-400">
            অনুপস্থিত (✕)
          </strong>{" "}
          → ফাঁকা পরিবর্তন করুন।
        </span>
        <div className="flex flex-wrap gap-2">
          {prayerWaqths.map((waqth) => {
            const meta = WAQTH_META[waqth];
            const isThisPending = bulkWaqthPending === waqth;
            return (
              <button
                key={waqth}
                type="button"
                disabled={isBulkUpdating || rows.length === 0}
                onClick={() =>
                  handleBulkPrayer(waqth, AttendanceStatus.PRESENT)
                }
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 font-medium ring-1 disabled:cursor-not-allowed disabled:opacity-50 ${meta.pillClass}`}
              >
                {isThisPending ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    আপডেট হচ্ছে...
                  </>
                ) : (
                  `সকল ${meta.labelBn} উপস্থিত`
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
