import { Suspense } from "react";
import type { Metadata } from "next";
import { MasjidPrizesRouteClient } from "@/apps/rijalul-fajr/_components/RouteViewClients";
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
    ? `পুরস্কার ব্যবস্থাপনা — ${masjid.name} | DeenHub`
    : "পুরস্কার ব্যবস্থাপনা — রিজালুল ফজর | DeenHub";

  const description = masjid
    ? `${masjid.name}-এর রিজালুল ফজর কর্মসূচিতে ১ম, ২য় ও ৩য় স্থান অর্জনকারী মুসল্লিদের পুরস্কার নির্ধারণ, আপডেট ও বিজয়ী পরিচালনা করুন।`
    : "মসজিদের রিজালুল ফজর কর্মসূচির ১ম, ২য় ও ৩য় স্থানের পুরস্কার যোগ, এডিট ও বিজয়ী মুসল্লি নির্ধারণ করুন।";

  return buildRijalulFajrMetadata({
    title,
    description,
    path: `/rijalul-fajr/${masjid_id}/prizes`,
    keywords: [
      ...(masjid?.name ? [masjid.name] : []),
      "রিজালুল ফজর পুরস্কার",
      "মসজিদ পুরস্কার ব্যবস্থাপনা",
      "Rijalul Fajr Prizes",
    ],
    noIndex: true,
  });
}

export default function MasjidPrizesPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: "পুরস্কার ব্যবস্থাপনা — রিজালুল ফজর | DeenHub",
    description:
      "১ম, ২য় ও ৩য় স্থান অর্জনকারী মুসল্লিদের জন্য পুরস্কার নির্ধারণ ও বিজয়ী ব্যবস্থাপনা।",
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

      <section aria-label="পুরস্কার ব্যবস্থাপনা" className="sr-only">
        <h1>রিজালুল ফজর পুরস্কার ব্যবস্থাপনা — DeenHub</h1>
        <p>
          এই পাতায় মসজিদের রিজালুল ফজর কর্মসূচির ১ম, ২য় ও ৩য় স্থানের পুরস্কার
          যোগ করা, বিবরণ আপডেট করা, পুরস্কার মুছে ফেলা এবং বিজয়ী মুসল্লি
          নির্ধারণ করা যায়।
        </p>
      </section>

      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
            লোড হচ্ছে...
          </div>
        }
      >
        <MasjidPrizesRouteClient />
      </Suspense>
    </>
  );
}
