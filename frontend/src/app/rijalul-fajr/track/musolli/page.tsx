import type { Metadata } from "next";
import MusolliTrackLookupView from "@/apps/rijalul-fajr/_components/MusolliTrackLookupView";

export const metadata: Metadata = {
  title: "মুসল্লি নামাজ ট্র্যাকার — রিজালুল ফজর | DeenHub",
  description:
    "আপনার মুসল্লি আইডি দিয়ে ব্যক্তিগত নামাজের ইতিহাস, উপস্থিতি-অনুপস্থিতির হার, সিরিয়াল অবস্থান এবং পুরস্কার দেখুন।",
};

export default function MusolliTrackPage() {
  return <MusolliTrackLookupView />;
}
