import type { Metadata } from "next";
import RijalulFajr from "@/apps/rijalul-fazr";

const PAGE_URL = "https://deenhub.mdrubelahmedrana.com/rijalul-fajr";
const PAGE_TITLE = "রিজালুল ফজর (৪০ দিন) — মোহাম্মদিয়া মসজিদ | DeenHub";
const PAGE_DESCRIPTION =
  "মোহাম্মদিয়া মসজিদের ৪০ দিনব্যাপী রিজালুল ফজর ও এশা জামাত উপস্থিতি ট্র্যাকার, দৈনিক হাজিরা এবং সামগ্রিক ফলাফল ও লিডারবোর্ড — DeenHub।";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "রিজালুল ফজর",
    "Rijalul Fajr",
    "মোহাম্মদিয়া মসজিদ",
    "৪০ দিন ফজর জামাত",
    "ফজর ও এশা হাজিরা",
    "মসজিদ উপস্থিতি ট্র্যাকার",
    "DeenHub",
    "Islamic Prayer Tracker",
  ],
  authors: [
    { name: "Md Rubel Ahmed Rana", url: "https://mdrubelahmedrana.com" },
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
        url: "https://deenhub.mdrubelahmedrana.com/og/rijalul-fajr.png",
        width: 1200,
        height: 630,
        alt: "রিজালুল ফজর - মোহাম্মদিয়া মসজিদ (DeenHub)",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["https://deenhub.mdrubelahmedrana.com/og/rijalul-fajr.png"],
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

const RijalulFajrPage = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: "রিজালুল ফজর - ৪০ দিনব্যাপী জামাত কর্মসূচি",
    description: PAGE_DESCRIPTION,
    startDate: "2026-12-15",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Mosque",
      name: "মোহাম্মদিয়া মসজিদ",
    },
    organizer: {
      "@type": "Organization",
      name: "DeenHub",
      url: "https://deenhub.mdrubelahmedrana.com",
    },
    url: PAGE_URL,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <RijalulFajr />
    </>
  );
};

export default RijalulFajrPage;
