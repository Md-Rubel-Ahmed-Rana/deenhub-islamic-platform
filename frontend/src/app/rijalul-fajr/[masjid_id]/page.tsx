import type { Metadata } from "next";
import MasjidDashboard from "@/apps/rijalul-fajr/_components";

const PAGE_URL = "https://deenhub.mdrubelahmedrana.com/rijalul-fajr/attendance";
const PAGE_TITLE =
  "রিজালুল ফজর হাজিরা রেজিস্টার — সালাতের দৈনিক উপস্থিতি | DeenHub";
const PAGE_DESCRIPTION =
  "মসজিদের ৪০ দিনব্যাপী রিজালুল ফজর কর্মসূচির ডিজিটাল হাজিরা রেজিস্টার। মুসল্লি ব্যবস্থাপনা, ফজর ও এশা সালাতের দৈনিক উপস্থিতি, বাল্ক আপডেট, পরিসংখ্যান এবং লিডারবোর্ড দেখুন DeenHub-এ।";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "রিজালুল ফজর হাজিরা",
    "Rijalul Fajr Attendance",
    "ফজর জামাত উপস্থিতি",
    "এশা জামাত হাজিরা",
    "মসজিদ ডিজিটাল হাজিরা খাতা",
    "৪০ দিন রিজালুল ফজর",
    "মুসল্লি হাজিরা তালিকা",
    "মসজিদ ম্যানেজমেন্ট সিস্টেম",
    "DeenHub Attendance",
    "Islamic Mosque Tracker",
  ],
  authors: [
    {
      name: "Md Rubel Ahmed Rana",
      url: "https://mdrubelahmedrana.com",
    },
  ],
  creator: "Md Rubel Ahmed Rana",
  publisher: "DeenHub",
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: PAGE_URL,
    siteName: "DeenHub",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [
      {
        url: "/og/rijalul-fajr-attendance.png",
        width: 1200,
        height: 630,
        alt: "রিজালুল ফজর ডিজিটাল হাজিরা রেজিস্টার — DeenHub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/og/rijalul-fajr-attendance.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  category: "Religion & Spirituality",
};

const AttendancePage = () => {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "DeenHub",
        item: "https://deenhub.mdrubelahmedrana.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "রিজালুল ফজর",
        item: "https://deenhub.mdrubelahmedrana.com/rijalul-fajr",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "হাজিরা রেজিস্টার",
        item: PAGE_URL,
      },
    ],
  };

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "DeenHub রিজালুল ফজর হাজিরা রেজিস্টার",
    url: PAGE_URL,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    inLanguage: "bn-BD",
    description: PAGE_DESCRIPTION,
    creator: {
      "@type": "Person",
      name: "Md Rubel Ahmed Rana",
      url: "https://mdrubelahmedrana.com",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webAppJsonLd),
        }}
      />

      <section aria-label="রিজালুল ফজর হাজিরা পরিচিতি" className="sr-only">
        <h1>রিজালুল ফজর ডিজিটাল হাজিরা রেজিস্টার — DeenHub</h1>
        <p>
          এই পাতায় মসজিদের মুসল্লিদের দৈনিক ফজর ও এশা সালাতের জামাত উপস্থিতি
          সংরক্ষণ, তারিখভিত্তিক হাজিরা পর্যালোচনা, বাল্ক উপস্থিতি আপডেট, মোট
          উপস্থিতির পরিসংখ্যান এবং ৪০ দিনের ফলাফল ও লিডারবোর্ড দেখা যায়।
        </p>
      </section>

      <MasjidDashboard />
    </>
  );
};

export default AttendancePage;
