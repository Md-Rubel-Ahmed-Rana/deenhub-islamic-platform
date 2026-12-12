"use client";

import React from "react";
import Image from "next/image";
import { Download, Loader2 } from "lucide-react";
import { usePwaInstall } from "@/components/pwa/PwaProvider";

type RijalulFajrInstallPromptProps = {
  variant?: "banner" | "nav-button" | "mobile-menu-button";
  onAction?: () => void;
};

export default function RijalulFajrInstallPrompt({
  variant = "banner",
  onAction,
}: RijalulFajrInstallPromptProps) {
  const { isReady, isInstalled, isInstalling, triggerInstall } = usePwaInstall();

  // If app is already installed (or state not ready yet), show nothing
  if (!isReady || isInstalled) {
    return null;
  }

  const handleClick = async () => {
    onAction?.();
    await triggerInstall();
  };

  if (variant === "nav-button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isInstalling}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 dark:hover:bg-emerald-900"
        title="DeenHub অ্যাপ ইনস্টল করুন"
      >
        {isInstalling ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        অ্যাপ ইনস্টল
      </button>
    );
  }

  if (variant === "mobile-menu-button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isInstalling}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 dark:hover:bg-emerald-900"
      >
        {isInstalling ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        অ্যাপ ইনস্টল করুন
      </button>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-700/20 bg-linear-to-r from-emerald-950 via-emerald-900 to-teal-900 px-4 py-3 text-white shadow-sm sm:flex-row sm:items-center print:hidden">
      <div className="flex items-center gap-3">
        <Image
          src="/images/favicon.png"
          alt="DeenHub App"
          width={40}
          height={40}
          className="h-10 w-10 shrink-0 rounded-full border border-amber-300/40 object-cover shadow-xs"
        />
        <div className="space-y-0.5">
          <div className="text-xs font-bold text-amber-300 sm:text-sm">
            রিজালুল ফজর দ্রুত ব্যবহার করতে অ্যাপটি ইনস্টল করুন
          </div>
          <p className="text-[11px] text-emerald-100/90 sm:text-xs">
            হোম স্ক্রিন থেকে এক ক্লিকে সরাসরি দৈনিক হাজিরা ও মসজিদ পোর্টালে প্রবেশ করুন
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleClick}
        disabled={isInstalling}
        className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-60"
      >
        {isInstalling ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        অ্যাপ ইনস্টল করুন
      </button>
    </div>
  );
}
