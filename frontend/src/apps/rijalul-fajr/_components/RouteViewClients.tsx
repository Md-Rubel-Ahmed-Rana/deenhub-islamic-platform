"use client";

import { useParams } from "next/navigation";
import MasjidInfoView from "./MasjidInfoView";
import MasjidPrizesView from "./MasjidPrizesView";
import MasjidUpdateView from "./MasjidUpdateView";
import MusolliDetailView from "./MusolliDetailView";
import MusolliListView from "./MusolliListView";
import MusolliPersonalLeaderboardView from "./MusolliPersonalLeaderboardView";

export function MasjidEditRouteClient() {
  const params = useParams<{ masjid_id: string }>();
  return <MasjidUpdateView masjidId={params.masjid_id} />;
}

export function MasjidInfoRouteClient() {
  const params = useParams<{ masjid_id: string }>();
  return <MasjidInfoView masjidId={params.masjid_id} />;
}

export function MasjidMusollisRouteClient() {
  const params = useParams<{ masjid_id: string }>();
  return <MusolliListView masjidId={params.masjid_id} />;
}

export function MasjidPrizesRouteClient() {
  const params = useParams<{ masjid_id: string }>();
  return <MasjidPrizesView masjidId={params.masjid_id} />;
}

export function SingleMusolliRouteClient() {
  const params = useParams<{ masjid_id: string; musolli_id: string }>();
  return (
    <MusolliDetailView
      masjidId={params.masjid_id}
      musolliId={Number(params.musolli_id)}
    />
  );
}

export function MusolliTrackDetailRouteClient() {
  const params = useParams<{ musolli_id: string }>();
  return <MusolliPersonalLeaderboardView musolliId={params.musolli_id} />;
}
