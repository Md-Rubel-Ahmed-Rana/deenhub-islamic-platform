"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";
import { usePwaInstall } from "@/components/pwa/PwaProvider";

const NAV_LINKS = [
  { href: "#features", label: "ফিচারসমূহ" },
  { href: "#how-it-works", label: "কার্যপদ্ধতি" },
  { href: "#ibadah-guide", label: "আমল গাইড" },
  { href: "#faq", label: "জিজ্ঞাসা" },
];

export default function SiteNavbar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { isReady, isInstalled, triggerInstall } = usePwaInstall();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-stone-800 dark:bg-stone-950/90">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-3 py-2.5 sm:px-6">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus:outline-none"
        >
          <Image
            src="/images/favicon.png"
            alt="DeenHub Logo"
            width={40}
            height={40}
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-emerald-700/30 sm:h-10 sm:w-10"
            priority
          />
          <div className="leading-tight">
            <div className="text-base font-extrabold tracking-tight text-emerald-950 dark:text-amber-300 sm:text-lg">
              DeenHub
            </div>
            <div className="hidden text-[11px] font-medium text-stone-500 dark:text-stone-400 sm:block">
              Your Daily Islamic Companion
            </div>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 hover:text-emerald-800 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-amber-300 xl:text-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {isReady && !isInstalled && (
            <button
              type="button"
              onClick={triggerInstall}
              className="hidden cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 dark:hover:bg-emerald-900 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" />
              অ্যাপ ইনস্টল
            </button>
          )}

          <Link
            href="/rijalul-fajr/track/musolli"
            className="hidden items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 shadow-xs transition hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/60 dark:text-amber-300 dark:hover:bg-amber-900/60 sm:inline-flex"
          >
            নামাজ ট্র্যাক
          </Link>

          <Link
            href="/rijalul-fajr"
            className="hidden items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-900 dark:bg-amber-400 dark:text-emerald-950 dark:hover:bg-amber-300 sm:inline-flex"
          >
            রিজালুল ফজর
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileOpen((prev) => !prev)}
            aria-label={isMobileOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-expanded={isMobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 lg:hidden"
          >
            {isMobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isMobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 shadow-lg dark:border-stone-800 dark:bg-stone-950 lg:hidden">
          <div className="space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-100 hover:text-emerald-800 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="mt-3 flex flex-col gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
            {isReady && !isInstalled && (
              <button
                type="button"
                onClick={() => {
                  setIsMobileOpen(false);
                  triggerInstall();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200"
              >
                <Download className="h-4 w-4" />
                DeenHub অ্যাপ ইনস্টল করুন
              </button>
            )}
            <Link
              href="/rijalul-fajr/track/musolli"
              onClick={() => setIsMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
            >
              নামাজ ইতিহাস ট্র্যাক করুন
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/rijalul-fajr"
              onClick={() => setIsMobileOpen(false)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold text-white dark:bg-amber-400 dark:text-emerald-950"
            >
              রিজালুল ফজর পোর্টাল
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
