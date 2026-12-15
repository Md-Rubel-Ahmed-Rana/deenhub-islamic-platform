"use client";

import { useEffect } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  Download,
  Loader2,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";

type PwaInstallModalProps = {
  isOpen: boolean;
  isIOS: boolean;
  canNativePrompt: boolean;
  isInstalling: boolean;
  showManualGuide: boolean;
  onInstall: () => void;
  onClose: () => void;
};

export default function PwaInstallModal({
  isOpen,
  isIOS,
  canNativePrompt,
  isInstalling,
  showManualGuide,
  onInstall,
  onClose,
}: PwaInstallModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shouldShowGuide = showManualGuide || isIOS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-emerald-800/20 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Islamic emerald header */}
        <div className="relative bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 px-6 pb-6 pt-6 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-1.5 text-emerald-100 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-4">
            <Image
              src="/images/favicon.png"
              alt="DeenHub App Icon"
              width={64}
              height={64}
              className="h-16 w-16 shrink-0 rounded-full border border-amber-300/40 object-cover shadow-lg"
            />
            <div className="space-y-1 pr-6">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-400/30">
                <Sparkles className="h-3 w-3" />
                DeenHub মোবাইল ও ডেস্কটপ অ্যাপ
              </span>
              <h2
                id="pwa-install-modal-title"
                className="text-lg font-extrabold tracking-tight text-white"
              >
                DeenHub অ্যাপ ইনস্টল করুন
              </h2>
              <p className="text-xs text-emerald-100/90">
                অ্যাপের মতো অভিজ্ঞতায় দ্রুত রিজালুল ফজর ও দ্বীনি আমল পরিচালনা
                করুন
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-4 p-6">
          <ul className="space-y-2.5 text-xs text-stone-700 dark:text-stone-300 sm:text-sm">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>হোম স্ক্রিন থেকে এক ক্লিকে সরাসরি অ্যাপ ওপেন করুন</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>মসজিদের দৈনিক হাজিরা আরও দ্রুত ও সহজে নিন</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                ব্রাউজার বার ছাড়াই পরিচ্ছন্ন ফুল-স্ক্রিন অ্যাপ ইন্টারফেস
              </span>
            </li>
          </ul>

          {shouldShowGuide && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100">
              <div className="mb-2 flex items-center gap-1.5 font-bold text-emerald-900 dark:text-amber-300">
                <Smartphone className="h-4 w-4 text-emerald-700 dark:text-amber-300" />
                {isIOS
                  ? "iPhone / iPad-এ ইনস্টল করার পদ্ধতি:"
                  : "ব্রাউজার থেকে ইনস্টল করার পদ্ধতি:"}
              </div>
              {isIOS ? (
                <ol className="space-y-1.5 text-emerald-900/90 dark:text-emerald-100/90">
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white">
                      ১
                    </span>
                    <span>
                      Safari ব্রাউজারের নিচে{" "}
                      <Share className="mx-0.5 inline h-3.5 w-3.5 text-emerald-700 dark:text-amber-300" />{" "}
                      <strong>Share</strong> বাটনে ট্যাপ করুন।
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white">
                      ২
                    </span>
                    <span>
                      নিচে স্ক্রল করে{" "}
                      <PlusSquare className="mx-0.5 inline h-3.5 w-3.5 text-emerald-700 dark:text-amber-300" />{" "}
                      <strong>Add to Home Screen</strong> সিলেক্ট করুন।
                    </span>
                  </li>
                </ol>
              ) : (
                <p className="leading-relaxed text-emerald-900/90 dark:text-emerald-100/90">
                  আপনার ব্রাউজারের উপরের মেনু (<strong>⋮</strong>) বা অ্যাড্রেস
                  বারের <strong>Install App</strong> /{" "}
                  <strong>Add to Home Screen</strong> অপশন থেকে সহজেই অ্যাপটি
                  ইনস্টল করতে পারবেন।
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800 sm:text-sm cursor-pointer disabled:cursor-not-allowed"
            >
              {shouldShowGuide && !canNativePrompt ? "বুঝেছি" : "পরে করবো"}
            </button>

            {(canNativePrompt || !shouldShowGuide) && (
              <button
                type="button"
                onClick={onInstall}
                disabled={isInstalling}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-emerald-900 disabled:opacity-60 sm:text-sm cursor-pointer disabled:cursor-not-allowed"
              >
                {isInstalling ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                অ্যাপ ইনস্টল করুন
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
