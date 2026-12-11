"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MusolliListView from "@/apps/rijalul-fajr/_components/MusolliListView";

function MasjidMusollisContent() {
  const params = useParams<{ masjid_id: string }>();
  return <MusolliListView masjidId={params.masjid_id} />;
}

export default function MasjidMusollisPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <MasjidMusollisContent />
    </Suspense>
  );
}
