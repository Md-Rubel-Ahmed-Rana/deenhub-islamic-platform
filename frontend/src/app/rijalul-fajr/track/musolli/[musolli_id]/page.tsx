"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import MusolliPersonalLeaderboardView from "@/apps/rijalul-fajr/_components/MusolliPersonalLeaderboardView";

function MusolliTrackDetailContent() {
  const params = useParams<{ musolli_id: string }>();
  return <MusolliPersonalLeaderboardView musolliId={params.musolli_id} />;
}

export default function MusolliTrackDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-stone-100 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
          লোড হচ্ছে...
        </div>
      }
    >
      <MusolliTrackDetailContent />
    </Suspense>
  );
}
