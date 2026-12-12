import { Suspense } from "react";
import type { Metadata } from "next";
import { MasjidMusollisRouteClient } from "@/apps/rijalul-fajr/_components/RouteViewClients";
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
    ? `সকল মুসল্লি তালিকা — ${masjid.name} | DeenHub`
    : "সকল মুসল্লি তালিকা — রিজালুল ফজর | DeenHub";

  const description = masjid
    ? `${masjid.name}-এর রিজালুল ফজর কর্মসূচিতে অংশগ্রহণকারী সকল মুসল্লির তালিকা, মুসল্লি আইডি, ক্রমিক ব্যবস্থাপনা এবং তথ্য সম্পাদনা করুন DeenHub-এ।`
    : "মসজিদের রিজালুল ফজর কর্মসূচির সকল মুসল্লির তালিকা, নতুন মুসল্লি যোগ করা, ক্রমিক পরিবর্তন এবং তথ্য ব্যবস্থাপনা।";

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/${masjid_id}/musollis`,
    keywords: [
      ...(masjid?.name ? [masjid.name] : []),
      "সকল মুসল্লি তালিকা",
      "মুসল্লি আইডি",
      "মুসল্লি ব্যবস্থাপনা",
    ],
    noIndex: true,
  });
}

export default function MasjidMusollisPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: "সকল মুসল্লি তালিকা — DeenHub",
    description:
      "মসজিদের অংশগ্রহণকারী মুসল্লিদের তালিকা, নতুন মুসল্লি যোগ, তথ্য আপডেট এবং ক্রমিক বিন্যাস।",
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

      <section aria-label="সকল মুসল্লি তালিকা" className="sr-only">
        <h1>সকল মুসল্লি তালিকা ও ব্যবস্থাপনা — রিজালুল ফজর | DeenHub</h1>
        <p>
          এই পাতায় মসজিদের সকল মুসল্লির ক্রমিক, মুসল্লি আইডি, নাম, পিতার নাম ও
          বয়স দেখা, নতুন মুসল্লি যোগ করা, তথ্য এডিট করা এবং ড্র্যাগ করে ক্রমিক
          সাজানো যায়।
        </p>
      </section>

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            লোড হচ্ছে...
          </div>
        }
      >
        <MasjidMusollisRouteClient />
      </Suspense>
    </>
  );
}
