"use client";

import { Check, X } from "lucide-react";
import { AttendanceStatus } from "../rijalulFajr.types";

type AttendanceBadgeButtonProps = {
  status: AttendanceStatus | undefined;
  disabled: boolean;
  onClick: () => void;
};

export default function AttendanceBadgeButton({
  status,
  disabled,
  onClick,
}: AttendanceBadgeButtonProps) {
  if (status === AttendanceStatus.PRESENT) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-400 transition hover:bg-emerald-200 disabled:cursor-default"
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
        className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 ring-1 ring-rose-300 transition hover:bg-rose-200 disabled:cursor-default"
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
      className="inline-flex items-center justify-center rounded-full border border-dashed border-stone-300 px-3 py-1 text-xs text-stone-400 transition hover:border-emerald-500 hover:text-emerald-700 disabled:cursor-default dark:border-stone-600 dark:text-stone-400 dark:hover:border-emerald-500 dark:hover:text-emerald-300"
    >
      —
    </button>
  );
}
