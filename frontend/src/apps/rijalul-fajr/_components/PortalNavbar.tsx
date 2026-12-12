"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Check,
  ClipboardCheck,
  Home,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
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

  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

  const handleNavigation = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="relative rounded-xl border border-stone-200 bg-white p-2 shadow-sm lg:p-4 print:hidden">
      <div className="flex items-center justify-between gap-3">
        {/* Home - Both Desktop and Mobile */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-600 transition hover:bg-stone-100"
          title="হোম পেইজ"
        >
          <Home className="h-3.5 w-3.5" />
          হোম
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden flex-1 items-center justify-between gap-3 lg:flex">
          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-900">
              <Building2 className="h-3.5 w-3.5 text-emerald-700" />
              <span className="max-w-44 truncate">
                {masjidName || "মসজিদ পোর্টাল"}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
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

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={isMenuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-portal-menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 transition hover:bg-stone-100 lg:hidden"
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {isMenuOpen && (
        <div
          id="mobile-portal-menu"
          className="absolute left-2 right-2 top-full z-50 mt-2 rounded-xl border border-stone-200 bg-white p-3 shadow-lg lg:hidden"
        >
          {/* Masjid Information */}
          <div className="mb-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5">
            <Building2 className="h-4 w-4 shrink-0 text-emerald-700" />

            <span className="truncate text-sm font-semibold text-emerald-900">
              {masjidName || "মসজিদ পোর্টাল"}
            </span>
          </div>

          {/* Navigation Items */}
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={handleNavigation}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    item.active
                      ? "bg-emerald-700 text-white"
                      : "text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>

                  {item.active && <Check className="h-4 w-4" />}
                </Link>
              );
            })}
          </div>

          {/* Logout */}
          <div className="mt-3 border-t border-stone-100 pt-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <LogOut className="h-4 w-4" />
              লগআউট
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
