import { Suspense } from "react";
import type { Metadata } from "next";
import { MasjidInfoRouteClient } from "@/apps/rijalul-fajr/_components/RouteViewClients";
import {
  buildBreadcrumbJsonLd,
  buildRijalulFajrMetadata,
  buildWebPageJsonLd,
  fetchMasjidSeoSummary,
} from "@/apps/rijalul-fajr/_utils/seoMetadata";

type Props = {
  params: Promise<{ masjid_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { masjid_id } = await params;
  const masjid = await fetchMasjidSeoSummary(masjid_id);

  const title = masjid
    ? `${masjid.name} — মসজিদের তথ্য ও কর্মসূচি | DeenHub`
    : "মসজিদের তথ্য — রিজালুল ফজর | DeenHub";

  const description = masjid
    ? `${masjid.name}${masjid.address ? `, ${masjid.address}` : ""}${masjid.city ? `, ${masjid.city}` : ""}-এর রিজালুল ফজর কর্মসূচির সময়সূচি, ওয়াক্তসমূহ এবং বিস্তারিত তথ্য দেখুন।`
    : "মসজিদের নাম, ঠিকানা, রিজালুল ফজর কর্মসূচির সময়সীমা এবং নির্ধারিত নামাজের ওয়াক্তসমূহের বিস্তারিত তথ্য দেখুন।";

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/${masjid_id}/masjid`,
    keywords: [
      ...(masjid?.name ? [masjid.name] : []),
      ...(masjid?.city ? [masjid.city] : []),
      "মসজিদের তথ্য",
      "রিজালুল ফজর কর্মসূচি",
      "Masjid Information",
    ],
  });
}

export default function MasjidInfoPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: "মসজিদের তথ্য ও কর্মসূচি — DeenHub",
    description:
      "মসজিদের ঠিকানা, রিজালুল ফজর কর্মসূচির শুরুর ও শেষের তারিখ এবং নির্ধারিত ওয়াক্তের তথ্য।",
    path: "/rijalul-fajr",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />

      <section aria-label="মসজিদের তথ্য" className="sr-only">
        <h1>মসজিদের বিস্তারিত তথ্য ও রিজালুল ফজর সময়সূচি — DeenHub</h1>
        <p>
          এই পাতায় মসজিদের নাম, লগইন আইডি, ঠিকানা, শহর, দেশ, কর্মসূচি শুরুর ও
          শেষের বাংলা-ইংরেজি-হিজরি তারিখ এবং নির্ধারিত নামাজের ওয়াক্তসমূহ
          প্রদর্শিত হয়।
        </p>
      </section>

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            লোড হচ্ছে...
          </div>
        }
      >
        <MasjidInfoRouteClient />
      </Suspense>
    </>
  );
}
