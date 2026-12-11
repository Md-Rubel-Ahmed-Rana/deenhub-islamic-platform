"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ClipboardCheck,
  Home,
  LogOut,
  Settings,
  Users,
} from "lucide-react";
import { clearMasjidSession } from "../_utils/authHelpers";

type PortalNavbarProps = {
  masjidId: string;
  masjidName?: string;
};

export default function PortalNavbar({
  masjidId,
  masjidName,
}: PortalNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const base = `/rijalul-fajr/${masjidId}`;

  const navItems = [
    {
      href: base,
      label: "দৈনিক হাজিরা",
      icon: ClipboardCheck,
      active: pathname === base,
    },
    {
      href: `${base}/musollis`,
      label: "সকল মুসল্লি",
      icon: Users,
      active: pathname.startsWith(`${base}/musollis`),
    },
    {
      href: `${base}/edit`,
      label: "মসজিদ আপডেট",
      icon: Settings,
      active: pathname === `${base}/edit`,
    },
  ];

  const handleLogout = () => {
    clearMasjidSession();
    router.replace("/rijalul-fajr");
  };

  return (
    <nav className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 shadow-sm print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-100"
            title="হোম পেইজ"
          >
            <Home className="h-3.5 w-3.5" />
            হোম
          </Link>

          <div className="hidden items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 sm:inline-flex">
            <Building2 className="h-3.5 w-3.5 text-emerald-700" />
            <span className="max-w-44 truncate">
              {masjidName || "মসজিদ পোর্টাল"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    item.active
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          লগআউট
        </button>
      </div>
    </nav>
  );
}
