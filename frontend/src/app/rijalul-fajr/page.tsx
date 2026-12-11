import type { Metadata } from "next";
import MasjidAuthGate from "@/apps/rijalul-fajr/_components/MasjidAuthGate";

export const metadata: Metadata = {
  title: "রিজালুল ফজর — মসজিদ লগইন ও নিবন্ধন",
  description:
    "মসজিদ লগইন আইডি ও পাসওয়ার্ড দিয়ে রিজালুল ফজর ড্যাশবোর্ডে প্রবেশ করুন অথবা নতুন মসজিদ নিবন্ধন করুন।",
};

export default function RijalulFajrAuthPage() {
  return <MasjidAuthGate />;
}
