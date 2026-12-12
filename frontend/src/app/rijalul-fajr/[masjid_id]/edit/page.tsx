import { Suspense } from "react";
import type { Metadata } from "next";
import { MasjidEditRouteClient } from "@/apps/rijalul-fajr/_components/RouteViewClients";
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
    ? `মসজিদ আপডেট — ${masjid.name} | DeenHub`
    : "মসজিদের তথ্য আপডেট — রিজালুল ফজর | DeenHub";

  const description = masjid
    ? `${masjid.name}-এর নাম, ঠিকানা, কর্মসূচির শুরুর-শেষের তারিখ, নামাজের ওয়াক্তসমূহ এবং লগইন পাসওয়ার্ড পরিবর্তন করুন DeenHub-এ।`
    : "মসজিদের নাম, ঠিকানা, রিজালুল ফজর কর্মসূচির তারিখ এবং নামাজের ওয়াক্তসমূহ আপডেট করুন DeenHub পোর্টালে।";

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/${masjid_id}/edit`,
    keywords: [
      ...(masjid?.name ? [masjid.name] : []),
      "মসজিদ আপডেট",
      "কর্মসূচির তারিখ নির্ধারণ",
      "নামাজের ওয়াক্ত সেটিংস",
    ],
    noIndex: true,
  });
}

export default function MasjidEditPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: "মসজিদের তথ্য আপডেট — DeenHub",
    description:
      "মসজিদের নাম, ঠিকানা, কর্মসূচির তারিখ এবং নামাজের ওয়াক্ত পরিবর্তন পাতা।",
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

      <section aria-label="মসজিদ আপডেট পাতা" className="sr-only">
        <h1>মসজিদের তথ্য ও কর্মসূচি আপডেট — রিজালুল ফজর | DeenHub</h1>
        <p>
          এখানে মসজিদের নাম, ঠিকানা, শহর, দেশ, রিজালুল ফজর কর্মসূচির শুরুর ও
          শেষের তারিখ, নির্ধারিত নামাজের ওয়াক্তসমূহ এবং লগইন পাসওয়ার্ড আপডেট
          করা যায়।
        </p>
      </section>

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            লোড হচ্ছে...
          </div>
        }
      >
        <MasjidEditRouteClient />
      </Suspense>
    </>
  );
}
