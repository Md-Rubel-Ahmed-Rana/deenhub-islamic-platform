"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MasjidUpdateView from "@/apps/rijalul-fajr/_components/MasjidUpdateView";

function MasjidEditContent() {
  const params = useParams<{ masjid_id: string }>();
  return <MasjidUpdateView masjidId={params.masjid_id} />;
}

export default function MasjidEditPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500">
          লোড হচ্ছে...
        </div>
      }
    >
      <MasjidEditContent />
    </Suspense>
  );
}
