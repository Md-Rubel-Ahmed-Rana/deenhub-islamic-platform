import type { Metadata } from "next";
import MusolliTrackLookupView from "@/apps/rijalul-fajr/_components/MusolliTrackLookupView";
import {
  buildBreadcrumbJsonLd,
  buildRijalulFajrMetadata,
  buildWebPageJsonLd,
} from "@/apps/rijalul-fajr/_utils/seoMetadata";

const PAGE_PATH = "/rijalul-fajr/track/musolli";
const PAGE_TITLE = "মুসল্লি নামাজ ট্র্যাকার — রিজালুল ফজর | DeenHub";
const PAGE_DESCRIPTION =
  "আপনার ৮ সংখ্যার মুসল্লি আইডি দিয়ে প্রতিদিনের সালাতের ইতিহাস, উপস্থিতি ও অনুপস্থিতির হার, ব্যক্তিগত লিডারবোর্ড সিরিয়াল এবং মসজিদের নির্ধারিত পুরস্কারসমূহ দেখুন।";

export const metadata: Metadata = buildRijalulFajrMetadata({
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
  keywords: [
    "মুসল্লি ট্র্যাকার",
    "নামাজ ট্র্যাকার",
    "Musolli ID Tracker",
    "ব্যক্তিগত লিডারবোর্ড",
    "সালাতের উপস্থিতির হার",
    "Rijalul Fajr Tracker",
  ],
  ogImageAlt: "রিজালুল ফজর মুসল্লি নামাজ ট্র্যাকার — DeenHub",
});

export default function MusolliTrackPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "DeenHub", path: "/" },
    { name: "রিজালুল ফজর", path: "/rijalul-fajr" },
    { name: "মুসল্লি ট্র্যাকার", path: PAGE_PATH },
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

      <section aria-label="মুসল্লি নামাজ ট্র্যাকার পরিচিতি" className="sr-only">
        <h1>রিজালুল ফজর ব্যক্তিগত নামাজ ও হাজিরা ট্র্যাকার — DeenHub</h1>
        <p>
          মসজিদ লগইন ছাড়াই আপনার ইউনিক মুসল্লি আইডি নম্বর দিয়ে রিজালুল ফজর
          কর্মসূচির দৈনিক সালাত উপস্থিতি, স্ট্রিক, লিডারবোর্ড অবস্থান এবং
          পুরস্কারের তথ্য যাচাই করুন।
        </p>
      </section>

      <MusolliTrackLookupView />
    </>
  );
}
