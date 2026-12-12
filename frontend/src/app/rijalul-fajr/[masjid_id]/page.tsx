import type { Metadata } from "next";
import MasjidDashboard from "@/apps/rijalul-fajr/_components";
import {
  buildBreadcrumbJsonLd,
  buildRijalulFajrMetadata,
  fetchMasjidSeoSummary,
  SITE_URL,
} from "@/apps/rijalul-fajr/_utils/seoMetadata";

type Props = {
  params: Promise<{ masjid_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { masjid_id } = await params;
  const masjid = await fetchMasjidSeoSummary(masjid_id);

  const title = masjid
    ? `রিজালুল ফজর হাজিরা — ${masjid.name} | DeenHub`
    : "রিজালুল ফজর হাজিরা রেজিস্টার — সালাতের দৈনিক উপস্থিতি | DeenHub";

  const description = masjid
    ? `${masjid.name}${masjid.city ? ` (${masjid.city})` : ""}-এর রিজালুল ফজর কর্মসূচির ডিজিটাল হাজিরা রেজিস্টার। দৈনিক সালাতের উপস্থিতি, ফলাফল এবং লিডারবোর্ড দেখুন DeenHub-এ।`
    : "মসজিদের রিজালুল ফজর কর্মসূচির ডিজিটাল হাজিরা রেজিস্টার। মুসল্লি ব্যবস্থাপনা, ফজর ও এশা সালাতের দৈনিক উপস্থিতি, পরিসংখ্যান এবং লিডারবোর্ড দেখুন DeenHub-এ।";

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/${masjid_id}`,
    keywords: [
      ...(masjid?.name ? [masjid.name] : []),
      ...(masjid?.city ? [masjid.city] : []),
      "রিজালুল ফজর হাজিরা",
      "Rijalul Fajr Attendance",
      "ফজর জামাত উপস্থিতি",
      "এশা জামাত হাজিরা",
      "মসজিদ ডিজিটাল হাজিরা খাতা",
      "মুসল্লি হাজিরা তালিকা",
    ],
    ogImageAlt: "রিজালুল ফজর ডিজিটাল হাজিরা রেজিস্টার — DeenHub",
  });
}

const AttendancePage = () => {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
    { name: "হাজিরা রেজিস্টার", path: "/rijalul-fajr" },
  ]);

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "DeenHub রিজালুল ফজর হাজিরা রেজিস্টার",
    url: `${SITE_URL}/rijalul-fajr`,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    inLanguage: "bn-BD",
    description:
      "মসজিদের রিজালুল ফজর কর্মসূচির ডিজিটাল হাজিরা রেজিস্টার, দৈনিক উপস্থিতি এবং লিডারবোর্ড।",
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
          এই পাতায় মসজিদের মুসল্লিদের দৈনিক সালাতের জামাত উপস্থিতি সংরক্ষণ,
          তারিখভিত্তিক হাজিরা পর্যালোচনা, আরবি-বাংলা-ইংরেজি তারিখ দেখা, মোট
          উপস্থিতির পরিসংখ্যান এবং চূড়ান্ত ফলাফল ও লিডারবোর্ড দেখা যায়।
        </p>
      </section>

      <MasjidDashboard />
    </>
  );
};

export default AttendancePage;
