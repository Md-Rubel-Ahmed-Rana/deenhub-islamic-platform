"use client";

import { Check, Loader2, X } from "lucide-react";
import { AttendanceStatus } from "../rijalulFajr.types";

type AttendanceBadgeButtonProps = {
  status: AttendanceStatus | undefined;
  disabled: boolean;
  isLoading?: boolean;
  onClick: () => void;
};

export default function AttendanceBadgeButton({
  status,
  disabled,
  isLoading = false,
  onClick,
}: AttendanceBadgeButtonProps) {
  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex cursor-wait items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 ring-1 ring-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:ring-amber-700"
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        আপডেট হচ্ছে...
      </button>
    );
  }

  if (status === AttendanceStatus.PRESENT) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-400 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Check className="h-3.5 w-3.5" />
        উপস্থিত
      </button>
    );
  }

  if (status === AttendanceStatus.ABSENT) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 ring-1 ring-rose-300 transition hover:bg-rose-200 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <X className="h-3.5 w-3.5" />
        অনুপস্থিত
      </button>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center justify-center rounded-full border border-dashed border-stone-300 px-3 py-1 text-xs text-stone-400 transition hover:border-emerald-500 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:text-stone-400 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
    >
      —
    </button>
  );
}
