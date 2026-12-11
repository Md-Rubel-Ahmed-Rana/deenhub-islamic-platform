"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MasjidDashboardView from "@/apps/rijalul-fajr/_components/MasjidDashboardView";

function MasjidDashboardContent() {
  const params = useParams<{ masjid_id: string }>();
  return <MasjidDashboardView masjidId={params.masjid_id} />;
}

export default function MasjidDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <MasjidDashboardContent />
    </Suspense>
  );
}
