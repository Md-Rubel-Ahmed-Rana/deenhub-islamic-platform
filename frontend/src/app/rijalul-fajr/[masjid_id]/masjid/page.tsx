"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MasjidInfoView from "@/apps/rijalul-fajr/_components/MasjidInfoView";

function MasjidInfoContent() {
  const params = useParams<{ masjid_id: string }>();
  return <MasjidInfoView masjidId={params.masjid_id} />;
}

export default function MasjidInfoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <MasjidInfoContent />
    </Suspense>
  );
}
