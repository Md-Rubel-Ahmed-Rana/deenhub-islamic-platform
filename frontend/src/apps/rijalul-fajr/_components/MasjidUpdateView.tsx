"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, Save, Trophy } from "lucide-react";
import {
  useGetMasjidByIdQuery,
  useGetPrizesByMasjidQuery,
  useUpdateMasjidMutation,
  useUpsertMasjidPrizesMutation,
} from "../rijalulFajr.api";
import { saveMasjidSession, useMasjidAuth } from "../_utils/authHelpers";
import { toIsoDateOnly } from "../_utils/dateHelpers";
import { ALL_PRAYER_WAQTHS, WAQTH_META } from "../_utils/waqthMeta";
import {
  IMasjid,
  IPrize,
  PrayerWaqth,
  PrizePosition,
} from "../rijalulFajr.types";
import PortalNavbar from "./PortalNavbar";

type PrizeSlotDraft = {
  title: string;
  description: string;
  winner_musolli_id?: number | null;
};

const PRIZE_SLOTS: {
  position: PrizePosition;
  label: string;
  placeholder: string;
}[] = [
  {
    position: PrizePosition.FIRST,
    label: "১ম পুরস্কার (1st Place)",
    placeholder: "যেমন: বাইসাইকেল / নগদ পুরস্কার",
  },
  {
    position: PrizePosition.SECOND,
    label: "২য় পুরস্কার (2nd Place)",
    placeholder: "যেমন: ইসলামিক বই সেট ও জায়নামাজ",
  },
  {
    position: PrizePosition.THIRD,
    label: "৩য় পুরস্কার (3rd Place)",
    placeholder: "যেমন: কোরআন শরীফ ও আতর",
  },
];

type MasjidUpdateFormProps = {
  masjidId: string;
  masjid: IMasjid;
  initialPrizes: IPrize[];
};

function buildInitialPrizeDrafts(
  initialPrizes: IPrize[],
): Record<PrizePosition, PrizeSlotDraft> {
  const byPos = new Map(initialPrizes.map((p) => [p.position, p]));
  return {
    [PrizePosition.FIRST]: {
      title: byPos.get(PrizePosition.FIRST)?.title || "",
      description: byPos.get(PrizePosition.FIRST)?.description || "",
      winner_musolli_id: byPos.get(PrizePosition.FIRST)?.winner_musolli_id ?? null,
    },
    [PrizePosition.SECOND]: {
      title: byPos.get(PrizePosition.SECOND)?.title || "",
      description: byPos.get(PrizePosition.SECOND)?.description || "",
      winner_musolli_id: byPos.get(PrizePosition.SECOND)?.winner_musolli_id ?? null,
    },
    [PrizePosition.THIRD]: {
      title: byPos.get(PrizePosition.THIRD)?.title || "",
      description: byPos.get(PrizePosition.THIRD)?.description || "",
      winner_musolli_id: byPos.get(PrizePosition.THIRD)?.winner_musolli_id ?? null,
    },
  };
}

function MasjidUpdateForm({
  masjidId,
  masjid,
  initialPrizes,
}: MasjidUpdateFormProps) {
  const [name, setName] = useState(masjid.name || "");
  const [address, setAddress] = useState(masjid.address || "");
  const [city, setCity] = useState(masjid.city || "");
  const [country, setCountry] = useState(masjid.country || "");
  const [startingDate, setStartingDate] = useState(
    toIsoDateOnly(masjid.starting_date) || "",
  );
  const [endingDate, setEndingDate] = useState(
    toIsoDateOnly(masjid.ending_date) || "",
  );
  const [prayerWaqths, setPrayerWaqths] = useState<PrayerWaqth[]>(
    masjid.prayer_waqths && masjid.prayer_waqths.length > 0
      ? masjid.prayer_waqths
      : [PrayerWaqth.FAJR, PrayerWaqth.ISHA],
  );
  const [newPassword, setNewPassword] = useState("");
  const [prizeDrafts, setPrizeDrafts] = useState<
    Record<PrizePosition, PrizeSlotDraft>
  >(() => buildInitialPrizeDrafts(initialPrizes));
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [updateMasjid, { isLoading: isUpdatingMasjid }] =
    useUpdateMasjidMutation();
  const [upsertMasjidPrizes, { isLoading: isSavingPrizes }] =
    useUpsertMasjidPrizesMutation();

  const isUpdating = isUpdatingMasjid || isSavingPrizes;

  const updatePrizeField = (
    position: PrizePosition,
    field: "title" | "description",
    value: string,
  ) => {
    setPrizeDrafts((prev) => ({
      ...prev,
      [position]: {
        ...prev[position],
        [field]: value,
      },
    }));
  };

  const toggleWaqth = (waqth: PrayerWaqth) => {
    setPrayerWaqths((prev) => {
      if (prev.includes(waqth)) {
        if (prev.length === 1) return prev;
        return prev.filter((w) => w !== waqth);
      }
      return ALL_PRAYER_WAQTHS.filter((w) => prev.includes(w) || w === waqth);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    try {
      const res = await updateMasjid({
        id: masjidId,
        name: name.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
        ...(startingDate ? { starting_date: startingDate } : {}),
        ...(endingDate ? { ending_date: endingDate } : {}),
        prayer_waqths: prayerWaqths,
        ...(newPassword.trim() ? { login_password: newPassword.trim() } : {}),
      }).unwrap();

      const prizesPayload = PRIZE_SLOTS.map((slot) => {
        const draft = prizeDrafts[slot.position];
        return {
          position: slot.position,
          title: draft.title.trim(),
          description: draft.description.trim() || undefined,
          winner_musolli_id: draft.winner_musolli_id ?? null,
        };
      }).filter((item) => item.title.length > 0);

      await upsertMasjidPrizes({
        masjid_id: masjidId,
        prizes: prizesPayload,
      }).unwrap();

      if (res.data) {
        saveMasjidSession(res.data);
      }
      setNewPassword("");
      setStatusMessage({
        type: "success",
        text: "মসজিদের তথ্য সফলভাবে আপডেট করা হয়েছে!",
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "মসজিদের তথ্য আপডেট করতে সমস্যা হয়েছে।",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 p-6">
      {statusMessage && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-sm ${
            statusMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            মসজিদের নাম *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            ঠিকানা *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            শহর *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            দেশ *
          </label>
          <input
            disabled={isUpdating}
            type="text"
            required
            value={country}
            defaultValue={"বাংলাদেশ"}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            কর্মসূচি শুরুর তারিখ
          </label>
          <input
            disabled={isUpdating}
            type="date"
            value={startingDate}
            onChange={(e) => setStartingDate(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
            কর্মসূচি শেষের তারিখ
          </label>
          <input
            disabled={isUpdating}
            type="date"
            value={endingDate}
            onChange={(e) => setEndingDate(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-xs font-semibold text-stone-700 dark:text-stone-300">
          নামাজের ওয়াক্তসমূহ *
        </label>
        <div className="flex flex-wrap gap-2">
          {ALL_PRAYER_WAQTHS.map((waqth) => {
            const active = prayerWaqths.includes(waqth);
            const meta = WAQTH_META[waqth];
            return (
              <button
                disabled={isUpdating}
                key={waqth}
                type="button"
                onClick={() => toggleWaqth(waqth)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-emerald-700 bg-emerald-700 text-white"
                    : "border-stone-300 bg-stone-50 text-stone-700 hover:border-emerald-400 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300"
                }`}
              >
                {active && <Check className="h-3.5 w-3.5" />}
                {meta.labelBn} ({meta.labelEn})
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
          নতুন লগইন পাসওয়ার্ড (পরিবর্তন করতে না চাইলে খালি রাখুন)
        </label>
        <input
          disabled={isUpdating}
          type="text"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="ঐচ্ছিক নতুন পাসওয়ার্ড"
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 sm:max-w-xs"
        />
      </div>

      {/* Prizes Section (1st, 2nd, 3rd) */}
      <div className="space-y-3 border-t border-stone-100 pt-5 dark:border-stone-800">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-500" />
          <div>
            <h2 className="text-sm font-bold text-stone-800 dark:text-stone-100">
              পুরস্কারসমূহ (১ম, ২য় ও ৩য় স্থান)
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              বিজয়ী প্রথম তিনজনের জন্য পুরস্কার নির্ধারণ করুন (ঐচ্ছিক)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PRIZE_SLOTS.map((slot) => {
            const draft = prizeDrafts[slot.position];
            return (
              <div
                key={slot.position}
                className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-950/50"
              >
                <div className="text-xs font-bold text-emerald-800 dark:text-amber-300">
                  {slot.label}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300">
                    পুরস্কারের নাম
                  </label>
                  <input
                    disabled={isUpdating}
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      updatePrizeField(slot.position, "title", e.target.value)
                    }
                    placeholder={slot.placeholder}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300">
                    বিবরণ (ঐচ্ছিক)
                  </label>
                  <textarea
                    disabled={isUpdating}
                    rows={2}
                    value={draft.description}
                    onChange={(e) =>
                      updatePrizeField(
                        slot.position,
                        "description",
                        e.target.value,
                      )
                    }
                    placeholder="পুরস্কার সম্পর্কে অতিরিক্ত তথ্য..."
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-stone-100 pt-4 dark:border-stone-800">
        <Link
          href={`/rijalul-fajr/${masjidId}`}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
        >
          বাতিল
        </Link>
        <button
          type="submit"
          disabled={isUpdating}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
        >
          {isUpdating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              সেভ হচ্ছে...
            </>
          ) : (
            <Save className="h-4 w-4" />
          )}
          আপডেট সেভ করুন
        </button>
      </div>
    </form>
  );
}

type MasjidUpdateViewProps = {
  masjidId: string;
};

export default function MasjidUpdateView({ masjidId }: MasjidUpdateViewProps) {
  const router = useRouter();
  const { isHydrated, authorized } = useMasjidAuth(masjidId);

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const { data: masjidRes, isLoading } = useGetMasjidByIdQuery(masjidId, {
    skip: !authorized,
  });
  const { data: prizesRes, isLoading: isPrizesLoading } =
    useGetPrizesByMasjidQuery(masjidId, {
      skip: !authorized,
    });

  if (!authorized || isLoading || isPrizesLoading || !masjidRes?.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          মসজিদের তথ্য লোড হচ্ছে...
        </div>
      </div>
    );
  }

  const masjid = masjidRes.data;
  const initialPrizes = prizesRes?.data ?? masjid.prizes ?? [];

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <div className="space-y-3 p-2 lg:p-4">
        <PortalNavbar masjidId={masjidId} masjidName={masjid.name} />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/rijalul-fajr/${masjidId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              হাজিরা ড্যাশবোর্ডে ফিরুন
            </Link>
            <Link
              href={`/rijalul-fajr/${masjidId}/masjid`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              মসজিদের তথ্য দেখুন
            </Link>
          </div>
          {masjid.login_id && (
            <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Login ID: <span className="font-mono">{masjid.login_id}</span>
            </span>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="border-b border-stone-200 bg-emerald-900 px-6 py-4 text-white dark:border-stone-700">
            <h1 className="text-lg font-bold">মসজিদের তথ্য আপডেট করুন</h1>
            <p className="text-xs text-emerald-200">
              মসজিদের নাম, ঠিকানা, কর্মসূচির তারিখ, নামাজের ওয়াক্ত এবং
              পুরস্কারসমূহ পরিবর্তন করুন
            </p>
          </div>

          <MasjidUpdateForm
            key={masjid._id}
            masjidId={masjidId}
            masjid={masjid}
            initialPrizes={initialPrizes}
          />
        </div>
      </div>
    </div>
  );
}
