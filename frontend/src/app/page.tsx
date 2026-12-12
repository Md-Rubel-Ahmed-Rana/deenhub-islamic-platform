"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SiteNavbar from "@/components/SiteNavbar";
import SiteFooter, { type FooterFeatureLink } from "@/components/SiteFooter";
import { usePwaInstall } from "@/components/pwa/PwaProvider";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  HandHeart,
  HeartHandshake,
  Info,
  MoonStar,
  Printer,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Trophy,
  Users,
  X,
} from "lucide-react";

type FeatureItem = {
  id: string;
  titleBn: string;
  titleEn: string;
  description: string;
  status: "active" | "coming_soon";
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
};

const FEATURES: FeatureItem[] = [
  {
    id: "rijalul-fajr",
    titleBn: "রিজালুল ফজর",
    titleEn: "Rijalul Fajr",
    description:
      "মসজিদভিত্তিক ৪০ দিনের জামাত ও ডাইনামিক ওয়াক্ত উপস্থিতি, মুসল্লি ব্যবস্থাপনা এবং লিডারবোর্ড।",
    status: "active",
    href: "/rijalul-fajr",
    icon: Users,
    accentClass: "bg-emerald-100 text-emerald-800 ring-emerald-300",
  },
  {
    id: "quran",
    titleBn: "আল-কুরআন",
    titleEn: "Al-Quran",
    description:
      "সূরা ও আয়াত অনুযায়ী তিলাওয়াত, বাংলা অনুবাদ ও তাফসির পাঠের সুবিধা।",
    status: "coming_soon",
    icon: BookOpen,
    accentClass: "bg-amber-100 text-amber-800 ring-amber-300",
  },
  {
    id: "hadith",
    titleBn: "সহিহ হাদিস",
    titleEn: "Hadith Collection",
    description:
      "সহিহ বুখারি, মুসলিম ও অন্যান্য হাদিস গ্রন্থের অধ্যায়ভিত্তিক সংকলন।",
    status: "coming_soon",
    icon: ScrollText,
    accentClass: "bg-sky-100 text-sky-800 ring-sky-300",
  },
  {
    id: "dua",
    titleBn: "দৈনন্দিন দু'আ",
    titleEn: "Daily Dua & Adhkar",
    description:
      "সকাল-সন্ধ্যার মাসনূন দু'আ, যিকির ও অডিও উচ্চারণসহ হিসনুল মুসলিম।",
    status: "coming_soon",
    icon: HandHeart,
    accentClass: "bg-rose-100 text-rose-800 ring-rose-300",
  },
  {
    id: "calendar",
    titleBn: "ইসলামিক ক্যালেন্ডার",
    titleEn: "Islamic Calendar",
    description:
      "হিজরি ও গ্রেগরিয়ান তারিখ রূপান্তর, রমজান ও গুরুত্বপূর্ণ ইসলামিক দিবস।",
    status: "coming_soon",
    icon: CalendarDays,
    accentClass: "bg-teal-100 text-teal-800 ring-teal-300",
  },
  {
    id: "prayer-times",
    titleBn: "নামাজের সময়সূচি",
    titleEn: "Prayer Times",
    description:
      "আপনার অবস্থান অনুযায়ী পাঁচ ওয়াক্ত নামাজ, সাহরি ও ইফতারের নির্ভুল সময়।",
    status: "coming_soon",
    icon: Clock,
    accentClass: "bg-indigo-100 text-indigo-800 ring-indigo-300",
  },
];

const QURAN_HADITH_WISDOM = [
  {
    type: "আল-কুরআন",
    arabic:
      "وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ وَارْكَعُوا مَعَ الرَّاكِعِينَ",
    translation:
      "“আর তোমরা সালাত কায়েম করো, যাকাত প্রদান করো এবং রুকুকারীদের সাথে (জামাতে) রুকু করো।”",
    source: "সূরা আল-বাকারা, আয়াত ৪৩",
  },
  {
    type: "আল-কুরআন",
    arabic: "وَقُرْآنَ الْفَجْرِ ۖ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا",
    translation:
      "“এবং ফজরের কুরআন (সালাত) কায়েম করো; নিশ্চয়ই ফজরের সালাতে ফেরেশতাদের বিশেষ উপস্থিতি থাকে।”",
    source: "সূরা আল-ইসরা, আয়াত ৭৮",
  },
  {
    type: "সহিহ হাদিস",
    arabic:
      "مَنْ صَلَّى الْعِشَاءَ فِي جَمَاعَةٍ فَكَأَنَّمَا قَامَ نِصْفَ اللَّيْلِ",
    translation:
      "“যে ব্যক্তি জামাতের সাথে এশার সালাত আদায় করল, সে যেন অর্ধেক রাত ইবাদতে কাটাল; আর যে ফজর জামাতে আদায় করল, সে যেন পুরো রাত সালাত আদায় করল।”",
    source: "সহিহ মুসলিম, হাদিস নং ৬৫৬",
  },
  {
    type: "সহিহ হাদিস",
    arabic:
      "بَشِّرِ الْمَشَّائِينَ فِي الظُّلَمِ إِلَى الْمَسَاجِدِ بِالنُّورِ التَّامِّ يَوْمَ الْقِيَامَةِ",
    translation:
      "“রাতের অন্ধকারে যারা মসজিদের দিকে হেঁটে যায়, তাদের কিয়ামতের দিন পরিপূর্ণ নূরের সুসংবাদ দাও।”",
    source: "সুনান আবু দাউদ ও তিরমিযি",
  },
];

const PROGRAM_STEPS = [
  {
    step: "০১",
    title: "মসজিদ নিবন্ধন ও ওয়াক্ত নির্ধারণ",
    description:
      "আপনার মসজিদের নাম, ঠিকানা, কর্মসূচির শুরুর-শেষের তারিখ এবং ফজর-এশা বা পাঁচ ওয়াক্ত অনুযায়ী ডাইনামিক ওয়াক্ত সেট করুন।",
    icon: Building2,
  },
  {
    step: "০২",
    title: "মুসল্লি তালিকাভুক্তি ও ক্রমিক",
    description:
      "অংশগ্রহণকারী সকল মুসল্লির নাম, পিতার নাম ও বয়সসহ সিরিয়াল অনুযায়ী তালিকা তৈরি করুন এবং সহজে এডিট বা পরিচালনা করুন।",
    icon: Users,
  },
  {
    step: "০৩",
    title: "প্রতিদিনের ডিজিটাল হাজিরা",
    description:
      "এক ক্লিকে উপস্থিত, অনুপস্থিত বা ফাঁকা চিহ্নিত করুন। বাল্ক হাজিরার মাধ্যমে পুরো জামাতের উপস্থিতি মুহূর্তেই রেকর্ড করুন।",
    icon: CheckCircle2,
  },
  {
    step: "০৪",
    title: "লিডারবোর্ড ও চূড়ান্ত ফলাফল",
    description:
      "কর্মসূচি শেষে প্রতিটি মুসল্লির ওয়াক্তভিত্তিক উপস্থিতি, শতকরা হার এবং সামগ্রিক অবস্থান স্বয়ংক্রিয়ভাবে হিসাব হয়ে যাবে।",
    icon: Award,
  },
];

const PLATFORM_BENEFITS = [
  {
    title: "ডাইনামিক ওয়াক্ত সিস্টেম",
    description:
      "শুধু ফজর ও এশা নয়—মসজিদ চাইলে যোহর, আসর ও মাগরিবসহ যেকোনো সংখ্যক ওয়াক্ত চালু বা পরিবর্তন করতে পারবে।",
    icon: Compass,
  },
  {
    title: "একক মুসল্লির পূর্ণ পরিসংখ্যান",
    description:
      "যেকোনো মুসল্লির নামের ওপর ক্লিক করেই তার প্রতিদিনের হাজিরা ইতিহাস, ওয়াক্তভিত্তিক প্রগ্রেস ও উপস্থিতির হার দেখুন।",
    icon: BarChart3,
  },
  {
    title: "প্রিন্ট উপযোগী হাজিরা শিট",
    description:
      "মসজিদের নোটিশ বোর্ড বা কমিটির রেকর্ডের জন্য A4 সাইজে পরিচ্ছন্ন প্রিন্ট রিপোর্ট ও দৈনিক হাজিরা শিট প্রিন্ট করুন।",
    icon: Printer,
  },
  {
    title: "নিরাপদ মসজিদ অ্যাক্সেস",
    description:
      "প্রতিটি মসজিদের জন্য আলাদা অটো-জেনারেটেড Login ID ও Password থাকায় আপনার মসজিদের তথ্য সম্পূর্ণ সুরক্ষিত থাকে।",
    icon: ShieldCheck,
  },
];

const DAILY_IBADAH_GUIDE = [
  {
    time: "ফজর",
    title: "ফজরের জামাত ও সকালের যিকির",
    detail:
      "ফজরের ফরজ নামাজ মসজিদে জামাতের সাথে আদায় করে সূর্যোদয় পর্যন্ত সকালের মাসনূন যিকির ও কুরআন তিলাওয়াত করুন।",
    icon: Sunrise,
  },
  {
    time: "সকাল - দুপুর",
    title: "সালাতুদ দুহা ও হালাল রিজিকের চেষ্টা",
    detail:
      "চাঁশতের দুই বা চার রাকাত নফল সালাত আদায় করুন এবং কাজে-কর্মে সততা ও আমানতদারিতা বজায় রাখুন।",
    icon: Sun,
  },
  {
    time: "যোহর ও আসর",
    title: "যোহর-আসর জামাত ও ইস্তিগফার",
    detail:
      "কর্মব্যস্ততার মাঝেও আযানের সাথে সাথে নামাজের প্রস্তুতি নিন এবং আসরের পর সন্ধ্যার মাসনূন দু&apos;আ পাঠ করুন।",
    icon: Sunset,
  },
  {
    time: "মাগরিব ও এশা",
    title: "এশার জামাত, পরিবার ও বিশ্রাম",
    detail:
      "এশার নামাজ জামাতে আদায় করে সূরা মুলক তিলাওয়াত ও সুন্নাত অনুযায়ী শয়ন করুন, যেন ফজরে সহজে ওঠা যায়।",
    icon: MoonStar,
  },
  {
    time: "সারাদিন",
    title: "দরুদ শরীফ, সাদাকাহ ও উত্তম আচরণ",
    detail:
      "প্রতিদিন অন্তত অল্প হলেও দান-সাদাকাহ করুন, পিতা-মাতা ও প্রতিবেশীর খোঁজখবর নিন এবং জিহ্বাকে গীবত থেকে হেফাজত করুন।",
    icon: HeartHandshake,
  },
];

const FAQS = [
  {
    q: "রিজালুল ফজর ৪০ দিনের কর্মসূচি কী?",
    a: "রাসূলুল্লাহ (সা.)-এর হাদিসে বর্ণিত ৪০ দিন একাধারে তাকবীরে উলার সাথে জামাতে সালাত আদায়ের ফজিলত অর্জনের লক্ষ্যে মসজিদভিত্তিক একটি অনুপ্রেরণামূলক কর্মসূচি।",
  },
  {
    q: "নতুন মসজিদ তৈরি করলে লগইন আইডি ও পাসওয়ার্ড কোথায় পাব?",
    a: "মসজিদ রেজিস্ট্রেশন ফর্ম সাবমিট করার সাথে সাথেই সিস্টেম অটোমেটিক একটি Login ID ও Password তৈরি করে এবং আপনাকে অটো-লগইন করে ড্যাশবোর্ডের ওপরের ব্যানারে সেগুলো দেখিয়ে দেয়।",
  },
  {
    q: "আমাদের মসজিদে কি ফজর ও এশা ছাড়াও অন্য ওয়াক্ত যুক্ত করা যাবে?",
    a: "হ্যাঁ! মসজিদ তৈরির সময় অথবা পরবর্তীতে ‘মসজিদ আপডেট’ পেইজ থেকে ফজর, যোহর, আসর, মাগরিব ও এশা—যেকোনো ওয়াক্ত ডাইনামিকভাবে নির্বাচন বা পরিবর্তন করা যায়।",
  },
  {
    q: "কুরআন, হাদিস, দু'আ ও ক্যালেন্ডার ফিচার কবে পাওয়া যাবে?",
    a: "এই মডিউলগুলোর কাজ সক্রিয়ভাবে চলমান রয়েছে। রিজালুল ফজরের পাশাপাশি পর্যায়ক্রমে প্রতিটি ইসলামিক ফিচার DeenHub প্ল্যাটফর্মে যুক্ত করা হবে, ইনশাআল্লাহ।",
  },
];

export default function Home() {
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const { triggerHomeAutoOpen } = usePwaInstall();

  useEffect(() => {
    triggerHomeAutoOpen();
  }, [triggerHomeAutoOpen]);

  const handleComingSoon = (
    feature: Pick<FooterFeatureLink, "titleEn" | "titleBn">,
  ) => {
    setInfoMessage(
      `${feature.titleEn} (${feature.titleBn}) feature is coming soon! ইনশাআল্লাহ খুব শীঘ্রই এটি যুক্ত করা হবে।`,
    );
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <SiteNavbar />

      <main className="mx-auto max-w-7xl space-y-12 px-3 py-4 sm:px-6 sm:py-6">
        {/* Hero Large Banner: Left-Right 2 Cards */}
        <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
          {/* Left Card: Content Card */}
          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-800/30 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-6 text-white shadow-xl sm:p-8 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-700/40 pb-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
                  <Image
                    src="/images/favicon.png"
                    alt="DeenHub"
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 rounded-full object-cover"
                  />
                  DeenHub • ইসলামিক সুপার প্ল্যাটফর্ম
                </span>
                <span className="text-[11px] font-medium text-emerald-200/90">
                  কুরআন • হাদিস • দু&apos;আ • রিজালুল ফজর
                </span>
              </div>

              <p
                dir="rtl"
                className="font-serif text-2xl font-bold text-amber-300 sm:text-3xl"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>

              <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl xl:text-4xl">
                দৈনন্দিন দ্বীনি আমল ও মসজিদ পরিচালনার আধুনিক ডিজিটাল সঙ্গী
              </h1>

              <p className="text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                DeenHub-এ আপনার মসজিদের রিজালুল ফজর হাজিরা পরিচালনা করুন এবং
                কুরআন, হাদিস, দু&apos;আ ও ইসলামিক ক্যালেন্ডারসহ প্রয়োজনীয় সব
                ইসলামিক ফিচার এক জায়গায় উপভোগ করুন।
              </p>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/rijalul-fajr"
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-emerald-950 shadow-md transition hover:bg-amber-300"
                >
                  রিজালুল ফজর পোর্টালে প্রবেশ করুন
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/rijalul-fajr/track/musolli"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-400/15 px-4 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25 sm:text-sm"
                >
                  <Trophy className="h-4 w-4 text-amber-300" />
                  আমার নামাজ ট্র্যাক করুন
                </Link>
                <a
                  href="#features"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15 sm:text-sm"
                >
                  ফিচারসমূহ দেখুন
                </a>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-emerald-100/90">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 ring-1 ring-white/10">
                  ✓ ডাইনামিক দিনের জামাত ট্র্যাকার
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 ring-1 ring-white/10">
                  ✓ ডাইনামিক ৫ ওয়াক্ত
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 ring-1 ring-white/10">
                  ✓ প্রিন্ট রিপোর্ট ও লিডারবোর্ড
                </span>
              </div>
            </div>
          </div>

          {/* Right Card: Large Banner Image Card */}
          <div className="flex flex-col justify-between gap-4 overflow-hidden rounded-3xl border border-emerald-800/30 bg-linear-to-br from-[#073326] via-[#0b4433] to-[#062a20] p-4 text-white shadow-xl sm:p-6 lg:col-span-6">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 font-semibold text-emerald-200 ring-1 ring-emerald-400/30">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                DeenHub Official Showcase
              </span>
              <span className="text-[11px] font-medium text-amber-300/90">
                মোবাইল ও ওয়েব অ্যাপ
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-amber-300/25 bg-[#09382a] shadow-lg">
              <Image
                src="/images/banner-image.jpeg"
                alt="DeenHub — Your Daily Islamic Companion Banner"
                width={1344}
                height={442}
                priority
                className="h-auto w-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-xs">
                <div className="text-xs font-bold text-amber-300">
                  রিজালুল ফজর
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-100/85">
                  মসজিদভিত্তিক ডিজিটাল হাজিরা ও ফলাফল
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-xs">
                <div className="text-xs font-bold text-amber-300">
                  কুরআন ও হাদিস
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-100/85">
                  তিলাওয়াত, তাফসির ও সহিহ হাদিস সংকলন
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/10 p-3 backdrop-blur-xs">
                <div className="text-xs font-bold text-amber-300">
                  দৈনন্দিন দু&apos;আ
                </div>
                <div className="mt-0.5 text-[11px] text-emerald-100/85">
                  সকাল-সন্ধ্যার মাসনূন যিকির ও নামাজের সময়
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Highlighted Musolli Prayer History & Personal Leaderboard Banner */}
        <section className="overflow-hidden rounded-3xl border border-amber-300/60 bg-linear-to-r from-amber-50 via-white to-emerald-50 p-5 shadow-sm dark:border-amber-700/40 dark:from-amber-950/30 dark:via-stone-900 dark:to-emerald-950/30 sm:p-7">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-amber-300 shadow-sm dark:bg-amber-400 dark:text-emerald-950">
                <Trophy className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 ring-1 ring-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:ring-amber-700">
                  মুসল্লি ব্যক্তিগত ট্র্যাকার
                </span>
                <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-100 sm:text-xl">
                  আপনার নামাজের ইতিহাস ও ব্যক্তিগত লিডারবোর্ড দেখুন
                </h2>
                <p className="max-w-2xl text-xs leading-relaxed text-stone-600 dark:text-stone-300 sm:text-sm">
                  আপনার মুসল্লি আইডি (যেমন: 31716374) দিয়ে জেনে নিন প্রতিদিনের
                  নামাজের উপস্থিতি ও অনুপস্থিতির হার, লিডারবোর্ড সিরিয়াল অবস্থান
                  এবং মসজিদের নির্ধারিত পুরস্কারসমূহ।
                </p>
              </div>
            </div>

            <Link
              href="/rijalul-fajr/track/musolli"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 dark:bg-amber-400 dark:text-emerald-950 dark:hover:bg-amber-300"
            >
              নামাজ ইতিহাস ট্র্যাক করুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Coming Soon Info Banner */}
        {infoMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-sky-300 bg-sky-50 px-4 py-3 text-sm font-medium text-sky-900 shadow-sm dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-100"
          >
            <div className="flex items-center gap-2.5">
              <Info className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
              <span>{infoMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setInfoMessage(null)}
              className="rounded-lg p-1 text-sky-700 hover:bg-sky-100 dark:text-sky-300 dark:hover:bg-sky-900"
              aria-label="Close message"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Feature Sections Grid */}
        <section id="features" className="scroll-mt-20 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-stone-800 dark:text-stone-100 sm:text-2xl">
                প্ল্যাটফর্ম ফিচারসমূহ
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 sm:text-sm">
                এক প্ল্যাটফর্মে ইবাদত, ইলম ও মসজিদ ব্যবস্থাপনা
              </p>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              ৬টি ইসলামিক মডিউল
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isActive = feature.status === "active" && feature.href;

              const cardContent = (
                <div className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-600">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${feature.accentClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      {isActive ? (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          সক্রিয়
                        </span>
                      ) : (
                        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                          শীঘ্রই আসছে
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                        {feature.titleBn}
                      </h3>
                      <p className="text-xs font-medium text-stone-500 dark:text-stone-400">
                        {feature.titleEn}
                      </p>
                    </div>

                    <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300 sm:text-sm">
                      {feature.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-stone-100 pt-3 text-xs font-semibold dark:border-stone-800">
                    {isActive ? (
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                        প্রবেশ করুন
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-stone-500 dark:text-stone-400">
                        বিস্তারিত দেখুন
                        <Info className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              );

              if (isActive && feature.href) {
                return (
                  <Link
                    key={feature.id}
                    href={feature.href}
                    className="block h-full"
                  >
                    {cardContent}
                  </Link>
                );
              }

              return (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => handleComingSoon(feature)}
                  className="block h-full w-full text-left"
                >
                  {cardContent}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 1: Quran & Hadith on Salah and Jama'ah */}
        <section className="space-y-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <BookOpen className="h-3.5 w-3.5" />
              কুরআন ও সুন্নাহর আলো
            </span>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 sm:text-2xl">
              জামাতে সালাত ও ফজর-এশার ফজিলত
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-400 sm:text-sm">
              নিয়মিত জামাতে নামাজ আদায় মুমিনের ঈমানী দৃঢ়তা ও মসজিদমুখী সমাজ
              গঠনের মূল ভিত্তি।
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {QURAN_HADITH_WISDOM.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-900/15 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
              >
                <div className="space-y-3">
                  <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800">
                    {item.type}
                  </span>
                  <p
                    dir="rtl"
                    className="font-serif text-lg leading-loose font-bold text-emerald-950 dark:text-amber-300 sm:text-xl"
                  >
                    {item.arabic}
                  </p>
                  <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                    {item.translation}
                  </p>
                </div>
                <p className="border-t border-stone-100 pt-2.5 text-xs font-semibold text-amber-700 dark:border-stone-800 dark:text-amber-400">
                  — {item.source}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: How 40-Day Rijalul Fajr Program Works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <Users className="h-3.5 w-3.5" />
                কার্যপদ্ধতি
              </span>
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 sm:text-2xl">
                রিজালুল ফজর কর্মসূচি কীভাবে পরিচালিত হয়?
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-400 sm:text-sm">
                মাত্র ৪টি সহজ ধাপে আপনার মসজিদের ৪০ দিনের জামাত হাজিরা ডিজিটাল
                করুন
              </p>
            </div>
            <Link
              href="/rijalul-fajr"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline dark:text-amber-300 sm:text-sm"
            >
              এখনই শুরু করুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROGRAM_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 transition hover:border-emerald-300 hover:bg-emerald-50/30 dark:border-stone-800 dark:bg-stone-950/60 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/30"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-amber-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-lg font-extrabold text-emerald-800/40 dark:text-emerald-400/40">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-stone-900 dark:text-stone-100">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Why DeenHub / Benefits for Mosque Committees */}
        <section className="space-y-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              মসজিদ ব্যবস্থাপনা সুবিধা
            </span>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 sm:text-2xl">
              ইমাম, মুয়াজ্জিন ও মসজিদ কমিটির জন্য বিশেষ সুবিধাসমূহ
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PLATFORM_BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                      {benefit.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400 sm:text-sm">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 4: Daily Islamic Routine & Sunnah Checklist */}
        <section
          id="ibadah-guide"
          className="scroll-mt-20 rounded-3xl border border-emerald-900/20 bg-linear-to-br from-emerald-950 via-emerald-900 to-teal-950 p-6 text-white shadow-lg sm:p-8"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
              <MoonStar className="h-3.5 w-3.5" />
              প্রাত্যহিক আমল গাইড
            </span>
            <h2 className="text-xl font-bold sm:text-2xl">
              একজন মুমিনের দৈনন্দিন সুন্নাহ ও আমল তালিকা
            </h2>
            <p className="text-xs text-emerald-200 sm:text-sm">
              ফজর থেকে এশা পর্যন্ত প্রতিটি সময়ের বরকতময় আমলসমূহ অভ্যাসে পরিণত
              করুন
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DAILY_IBADAH_GUIDE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.time}
                  className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-xs"
                >
                  <div className="flex items-center gap-2 text-amber-300">
                    <Icon className="h-4 w-4" />
                    <span className="text-xs font-bold uppercase tracking-wide">
                      {item.time}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/85">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 5: Frequently Asked Questions */}
        <section id="faq" className="scroll-mt-20 space-y-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-200 px-3 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-300">
              <Info className="h-3.5 w-3.5" />
              সাধারণ জিজ্ঞাসা (FAQ)
            </span>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 sm:text-2xl">
              প্ল্যাটফর্ম সম্পর্কে সচরাচর জিজ্ঞাসিত প্রশ্ন
            </h2>
          </div>

          <div className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:divide-stone-800 dark:border-stone-800 dark:bg-stone-900">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-stone-50 dark:hover:bg-stone-800/70"
                  >
                    <span className="text-sm font-bold text-stone-900 dark:text-stone-100 sm:text-base">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-stone-500 transition-transform dark:text-stone-400 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-stone-100 bg-stone-50/60 px-5 py-3.5 text-xs leading-relaxed text-stone-700 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-300 sm:text-sm">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 6: Call to Action & Professional Footer */}
        <section className="space-y-6">
          <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-emerald-700/20 bg-emerald-50 p-6 dark:border-emerald-800/50 dark:bg-emerald-950/50 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1.5">
              <h2 className="text-xl font-extrabold text-emerald-950 dark:text-amber-300 sm:text-2xl">
                আপনার মসজিদকে আজই ডিজিটাল রিজালুল ফজরের সাথে যুক্ত করুন
              </h2>
              <p className="text-xs text-emerald-800/85 dark:text-emerald-100/80 sm:text-sm">
                কাগজ-কলমের ঝামেলা ছাড়াই মুসল্লিদের ৪০ দিনের জামাত উপস্থিতি,
                পরিসংখ্যান ও লিডারবোর্ড সংরক্ষণ করুন।
              </p>
            </div>
            <Link
              href="/rijalul-fajr"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 dark:bg-amber-400 dark:text-emerald-950 dark:hover:bg-amber-300"
            >
              মসজিদ পোর্টালে যান
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <SiteFooter
            comingSoonFeatures={FEATURES.filter(
              (f) => f.status === "coming_soon",
            )}
            onComingSoon={handleComingSoon}
          />
        </section>
      </main>
    </div>
  );
}
