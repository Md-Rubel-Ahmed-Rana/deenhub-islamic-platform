import type { Metadata } from "next";
import MasjidAuthGate from "@/apps/rijalul-fajr/_components/MasjidAuthGate";
import {
  buildBreadcrumbJsonLd,
  buildRijalulFajrMetadata,
  buildWebPageJsonLd,
} from "@/apps/rijalul-fajr/_utils/seoMetadata";

const PAGE_PATH = "/rijalul-fajr";
const PAGE_TITLE = "রিজালুল ফজর — মসজিদ লগইন ও নিবন্ধন | DeenHub";
const PAGE_DESCRIPTION =
  "মসজিদ লগইন আইডি ও পাসওয়ার্ড দিয়ে রিজালুল ফজর ডিজিটাল হাজিরা ড্যাশবোর্ডে প্রবেশ করুন অথবা নতুন মসজিদ নিবন্ধন করে মুসল্লি ও ওয়াক্তভিত্তিক উপস্থিতি পরিচালনা করুন।";

export const metadata: Metadata = buildRijalulFajrMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    "মসজিদ লগইন",
    "মসজিদ নিবন্ধন",
    "Rijalul Fajr Portal",
    "ফজর এশা হাজিরা",
    "ডিজিটাল হাজিরা পোর্টাল",
  ],
});

export default function RijalulFajrAuthPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর পোর্টাল", path: PAGE_PATH },
  ]);

  const webPageJsonLd = buildWebPageJsonLd({
    name: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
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

      <section aria-label="রিজালুল ফজর পোর্টাল পরিচিতি" className="sr-only">
        <h1>রিজালুল ফজর — মসজিদ লগইন ও নতুন মসজিদ নিবন্ধন পোর্টাল</h1>
        <p>
          DeenHub রিজালুল ফজর পোর্টালে মসজিদের লগইন আইডি ও পাসওয়ার্ড দিয়ে
          প্রবেশ করুন অথবা কয়েক সেকেন্ডে নতুন মসজিদ তৈরি করে দৈনিক সালাতের
          হাজিরা, মুসল্লি তালিকা, পুরস্কার ও লিডারবোর্ড পরিচালনা করুন।
        </p>
      </section>

      <MasjidAuthGate />
    </>
  );
}
