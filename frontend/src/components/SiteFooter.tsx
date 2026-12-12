"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Download, Loader2 } from "lucide-react";
import { usePwaInstall } from "@/components/pwa/PwaProvider";

export type FooterFeatureLink = {
  id: string;
  titleBn: string;
  titleEn: string;
  status: "active" | "coming_soon";
};

type DeveloperLink = {
  name: string;
  url: string;
  serial: number;
};

const DEVELOPER_LINKS: DeveloperLink[] = [
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/in/md-rubel-ahmed-rana",
    serial: 1,
  },
  {
    name: "Github",
    url: "https://github.com/Md-Rubel-Ahmed-Rana",
    serial: 2,
  },
  {
    name: "Whatsapp",
    url: "https://wa.link/63ahuf",
    serial: 4,
  },
  {
    name: "Discord",
    url: "https://discordapp.com/users/1044226224895033444",
    serial: 3,
  },
  {
    name: "Facebook",
    url: "https://www.facebook.com/mdrubelahmedrana521",
    serial: 5,
  },
].sort((a, b) => a.serial - b.serial);

function SocialIcon({ name }: { name: string }) {
  switch (name) {
    case "LinkedIn":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "Github":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
        </svg>
      );
    case "Discord":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
        </svg>
      );
    case "Whatsapp":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 14.08c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.16.11-1.87-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.85 2.07.92 2.22.07.15.12.33.02.53-.1.2-.15.33-.3.51-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.02.97.3.15.5.22.57.34.07.12.07.7-.17 1.38z" />
        </svg>
      );
    case "Facebook":
      return (
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02z" />
        </svg>
      );
    default:
      return null;
  }
}

type SiteFooterProps = {
  comingSoonFeatures: FooterFeatureLink[];
  onComingSoon: (feature: FooterFeatureLink) => void;
};

export default function SiteFooter({
  comingSoonFeatures,
  onComingSoon,
}: SiteFooterProps) {
  const { isReady, isInstalled, isInstalling, triggerInstall } = usePwaInstall();

  return (
    <footer className="rounded-2xl border border-stone-200 bg-white px-6 py-6 shadow-sm transition-colors dark:border-stone-800 dark:bg-stone-900">
      {/* Top Row: Brand, Navigation & PWA App Install Status */}
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="flex items-center gap-3">
          <Image
            src="/images/favicon.png"
            alt="DeenHub Logo"
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-emerald-700/25"
          />
          <div className="space-y-0.5">
            <div className="text-base font-extrabold text-emerald-900 dark:text-amber-300">
              DeenHub
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              ইসলামিক জীবনধারা ও মসজিদভিত্তিক জামাত উপস্থিতি প্ল্যাটফর্ম
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-stone-600 dark:text-stone-300">
          <Link
            href="/rijalul-fajr"
            className="hover:text-emerald-700 dark:hover:text-amber-300"
          >
            রিজালুল ফজর
          </Link>
          <Link
            href="/rijalul-fajr/track/musolli"
            className="hover:text-emerald-700 dark:hover:text-amber-300"
          >
            নামাজ ট্র্যাকার
          </Link>
          {comingSoonFeatures.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onComingSoon(f)}
              className="hover:text-emerald-700 dark:hover:text-amber-300"
            >
              {f.titleBn}
            </button>
          ))}
        </div>

        {/* PWA App Icon Install / Installed Control */}
        <div className="shrink-0">
          {isReady && isInstalled ? (
            <div className="inline-flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-800 shadow-xs dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
              <Image
                src="/images/favicon.png"
                alt="DeenHub App"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-emerald-400/50"
              />
              <span className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Installed
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={triggerInstall}
              disabled={isInstalling}
              className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-700/20 bg-emerald-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-60 dark:border-emerald-700 dark:bg-emerald-800 dark:hover:bg-emerald-700"
            >
              <Image
                src="/images/favicon.png"
                alt="DeenHub App"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-amber-300/60"
              />
              <span className="flex flex-col items-start leading-tight">
                <span className="text-[10px] font-medium text-amber-300">
                  DeenHub App
                </span>
                <span className="inline-flex items-center gap-1">
                  {isInstalling ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  Install App
                </span>
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Developer Info & Social Links */}
      <div className="mt-5 flex flex-col justify-between gap-4 border-t border-stone-100 pt-5 dark:border-stone-800 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Image
            src="/images/developer.jpg"
            alt="Md Rubel Ahmed Rana"
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-full border-2 border-emerald-600/30 object-cover shadow-xs dark:border-amber-400/40"
          />
          <div>
            <div className="text-xs font-bold text-stone-900 dark:text-stone-100 sm:text-sm">
              Md Rubel Ahmed Rana
            </div>
            <div className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Full Stack Developer
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DEVELOPER_LINKS.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.name}
              title={item.name}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/70 dark:hover:text-amber-300"
            >
              <SocialIcon name={item.name} />
              <span>{item.name}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Copyright */}
      <div className="mt-4 border-t border-stone-100 pt-4 text-center text-xs text-stone-400 dark:border-stone-800 dark:text-stone-500 sm:text-left">
        © 2026 DeenHub. সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
