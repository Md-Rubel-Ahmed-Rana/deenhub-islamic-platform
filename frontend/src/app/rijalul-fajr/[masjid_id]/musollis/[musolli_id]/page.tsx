"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MusolliDetailView from "@/apps/rijalul-fajr/_components/MusolliDetailView";

function SingleMusolliContent() {
  const params = useParams<{ masjid_id: string; musolli_id: string }>();
  return (
    <MusolliDetailView
      masjidId={params.masjid_id}
      musolliId={Number(params.musolli_id)}
    />
  );
}

export default function SingleMusolliPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <SingleMusolliContent />
    </Suspense>
  );
}
