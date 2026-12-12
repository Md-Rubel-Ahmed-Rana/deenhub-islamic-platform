import { Suspense } from "react";
import type { Metadata } from "next";
import { SingleMusolliRouteClient } from "@/apps/rijalul-fajr/_components/RouteViewClients";
import {
  buildBreadcrumbJsonLd,
  buildRijalulFajrMetadata,
  buildWebPageJsonLd,
  fetchMusolliTrackSeoSummary,
} from "@/apps/rijalul-fajr/_utils/seoMetadata";

type Props = {
  params: Promise<{ masjid_id: string; musolli_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { masjid_id, musolli_id } = await params;
  const summary = await fetchMusolliTrackSeoSummary(musolli_id, masjid_id);

  const musolliName = summary?.musolli?.name;
  const masjidName = summary?.masjid?.name;

  const title = musolliName
    ? `${musolliName} — হাজিরা ও পরিসংখ্যান | DeenHub`
    : `মুসল্লি #${musolli_id} — হাজিরা ও পরিসংখ্যান | DeenHub`;

  const description =
    musolliName && masjidName
      ? `${masjidName}-এর মুসল্লি ${musolliName} (ID: ${musolli_id})-এর ওয়াক্তভিত্তিক উপস্থিতির পরিসংখ্যান, দৈনিক হাজিরা রেকর্ড এবং প্রিন্ট রিপোর্ট।`
      : `মুসল্লি #${musolli_id}-এর রিজালুল ফজর দৈনিক হাজিরার পূর্ণ ইতিহাস, ওয়াক্তভিত্তিক উপস্থিতির হার এবং পরিসংখ্যান রিপোর্ট।`;

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/${masjid_id}/musollis/${musolli_id}`,
    keywords: [
      ...(musolliName ? [musolliName] : []),
      ...(masjidName ? [masjidName] : []),
      `Musolli ${musolli_id}`,
      "মুসল্লি হাজিরা রিপোর্ট",
      "ওয়াক্তভিত্তিক পরিসংখ্যান",
    ],
    noIndex: true,
  });
}

export default function SingleMusolliPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: "একক মুসল্লির হাজিরা ও পরিসংখ্যান — DeenHub",
    description:
      "একজন মুসল্লির ওয়াক্তভিত্তিক সালাত উপস্থিতি, অনুপস্থিতি এবং দৈনিক হাজিরা ইতিহাস।",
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

      <section aria-label="মুসল্লির হাজিরা ও পরিসংখ্যান" className="sr-only">
        <h1>মুসল্লির পূর্ণ হাজিরা ইতিহাস ও পরিসংখ্যান — DeenHub</h1>
        <p>
          এই পাতায় নির্দিষ্ট মুসল্লির সামগ্রিক উপস্থিতির হার, প্রতিটি ওয়াক্ত
          অনুযায়ী উপস্থিতি ও অনুপস্থিতির সংখ্যা এবং তারিখভিত্তিক পূর্ণ হাজিরা
          ইতিহাস দেখা ও প্রিন্ট করা যায়।
        </p>
      </section>

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            লোড হচ্ছে...
          </div>
        }
      >
        <SingleMusolliRouteClient />
      </Suspense>
    </>
  );
}
