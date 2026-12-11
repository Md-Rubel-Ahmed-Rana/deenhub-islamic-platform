import { PrayerWaqth } from "../rijalulFajr.types";

export const ALL_PRAYER_WAQTHS: PrayerWaqth[] = [
  PrayerWaqth.FAJR,
  PrayerWaqth.DHUHR,
  PrayerWaqth.ASR,
  PrayerWaqth.MAGHRIB,
  PrayerWaqth.ISHA,
];

export const WAQTH_META: Record<
  PrayerWaqth,
  {
    labelBn: string;
    labelEn: string;
    headerCardRing: string;
    headerCardText: string;
    pillClass: string;
    badgeTextClass: string;
    progressBarClass: string;
  }
> = {
  [PrayerWaqth.FAJR]: {
    labelBn: "ফজর",
    labelEn: "Fajr",
    headerCardRing: "ring-amber-400/40",
    headerCardText: "text-amber-300",
    pillClass: "bg-emerald-50 text-emerald-800 ring-emerald-300 hover:bg-emerald-100",
    badgeTextClass: "text-amber-700",
    progressBarClass: "bg-amber-500",
  },
  [PrayerWaqth.DHUHR]: {
    labelBn: "যোহর",
    labelEn: "Dhuhr",
    headerCardRing: "ring-emerald-400/40",
    headerCardText: "text-emerald-300",
    pillClass: "bg-teal-50 text-teal-800 ring-teal-300 hover:bg-teal-100",
    badgeTextClass: "text-teal-700",
    progressBarClass: "bg-teal-500",
  },
  [PrayerWaqth.ASR]: {
    labelBn: "আসর",
    labelEn: "Asr",
    headerCardRing: "ring-orange-400/40",
    headerCardText: "text-orange-300",
    pillClass: "bg-orange-50 text-orange-800 ring-orange-300 hover:bg-orange-100",
    badgeTextClass: "text-orange-700",
    progressBarClass: "bg-orange-500",
  },
  [PrayerWaqth.MAGHRIB]: {
    labelBn: "মাগরিব",
    labelEn: "Maghrib",
    headerCardRing: "ring-rose-400/40",
    headerCardText: "text-rose-300",
    pillClass: "bg-rose-50 text-rose-800 ring-rose-300 hover:bg-rose-100",
    badgeTextClass: "text-rose-700",
    progressBarClass: "bg-rose-500",
  },
  [PrayerWaqth.ISHA]: {
    labelBn: "এশা",
    labelEn: "Isha",
    headerCardRing: "ring-sky-400/40",
    headerCardText: "text-sky-300",
    pillClass: "bg-sky-50 text-sky-800 ring-sky-300 hover:bg-sky-100",
    badgeTextClass: "text-sky-700",
    progressBarClass: "bg-sky-500",
  },
};
