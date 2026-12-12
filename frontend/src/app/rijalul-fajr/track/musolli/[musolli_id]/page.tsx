import { Suspense } from "react";
import type { Metadata } from "next";
import { MusolliTrackDetailRouteClient } from "@/apps/rijalul-fajr/_components/RouteViewClients";
import {
  buildBreadcrumbJsonLd,
  buildRijalulFajrMetadata,
  buildWebPageJsonLd,
  fetchMusolliTrackSeoSummary,
} from "@/apps/rijalul-fajr/_utils/seoMetadata";

type Props = {
  params: Promise<{ musolli_id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { musolli_id } = await params;
  const summary = await fetchMusolliTrackSeoSummary(musolli_id);

  const musolliName = summary?.musolli?.name;
  const masjidName = summary?.masjid?.name;

  const title = musolliName
    ? `${musolliName} — নামাজ ট্র্যাকার ও লিডারবোর্ড | DeenHub`
    : `মুসল্লি #${musolli_id} — নামাজ ট্র্যাকার ও লিডারবোর্ড | DeenHub`;

  const description =
    musolliName && masjidName
      ? `${masjidName}-এর মুসল্লি ${musolliName} (ID: ${musolli_id})-এর দৈনিক সালাত উপস্থিতির ইতিহাস, শতকরা হার, স্ট্রিক, লিডারবোর্ড অবস্থান এবং পুরস্কারসমূহ দেখুন DeenHub-এ।`
      : `মুসল্লি আইডি #${musolli_id}-এর রিজালুল ফজর দৈনিক সালাত উপস্থিতির ইতিহাস, উপস্থিতি-অনুপস্থিতির হার, ব্যক্তিগত লিডারবোর্ড অবস্থান এবং পুরস্কারসমূহ দেখুন।`;

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/track/musolli/${musolli_id}`,
    keywords: [
      ...(musolliName ? [musolliName] : []),
      ...(masjidName ? [masjidName] : []),
      `Musolli ${musolli_id}`,
      "ব্যক্তিগত নামাজ ইতিহাস",
      "রিজালুল ফজর লিডারবোর্ড",
    ],
  });
}

export default function MusolliTrackDetailPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
    { name: "মুসল্লি ট্র্যাকার", path: "/rijalul-fajr/track/musolli" },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: "ব্যক্তিগত নামাজ ও হাজিরা লিডারবোর্ড — DeenHub",
    description:
      "মুসল্লির দৈনিক সালাত উপস্থিতি, স্ট্রিক, ওয়াক্তভিত্তিক পরিসংখ্যান এবং ব্যক্তিগত লিডারবোর্ড রিপোর্ট।",
    path: "/rijalul-fajr/track/musolli",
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

      <section
        aria-label="ব্যক্তিগত নামাজ ও হাজিরা লিডারবোর্ড"
        className="sr-only"
      >
        <h1>রিজালুল ফজর ব্যক্তিগত নামাজ ও হাজিরা লিডারবোর্ড — DeenHub</h1>
        <p>
          এই পাতায় একজন মুসল্লির রিজালুল ফজর কর্মসূচির অধীনে দৈনিক নামাজের
          ইতিহাস, উপস্থিতি ও অনুপস্থিতির হার, বর্তমান ও সেরা স্ট্রিক,
          শীর্ষ-৩ লিডারবোর্ড অবস্থান এবং মসজিদের পুরস্কারসমূহ প্রদর্শিত হয়।
        </p>
      </section>

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            লোড হচ্ছে...
          </div>
        }
      >
        <MusolliTrackDetailRouteClient />
      </Suspense>
    </>
  );
}
