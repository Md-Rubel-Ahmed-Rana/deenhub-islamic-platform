"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  Award,
  Gift,
  Loader2,
  Medal,
  Pencil,
  PlusCircle,
  Save,
  Trash2,
  Trophy,
  UserCheck,
  X,
} from "lucide-react";
import {
  useCreatePrizeMutation,
  useDeletePrizeMutation,
  useGetAllMusollisQuery,
  useGetMasjidByIdQuery,
  useGetPrizesByMasjidQuery,
  useUpdatePrizeMutation,
} from "../rijalulFajr.api";
import { useMasjidAuth } from "../_utils/authHelpers";
import { toBanglaDigits } from "../_utils/dateHelpers";
import {
  normalizeDigits,
  prizeFormSchema,
  PrizeFormValues,
} from "../_utils/validationSchemas";
import { IPrize, PrizePosition } from "../rijalulFajr.types";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import FormErrorMessage from "./FormErrorMessage";
import PortalNavbar from "./PortalNavbar";

type MasjidPrizesViewProps = {
  masjidId: string;
};

const PRIZE_SLOTS: {
  position: PrizePosition;
  labelBn: string;
  labelEn: string;
  placeholder: string;
  badgeClass: string;
  cardBorderClass: string;
  iconClass: string;
}[] = [
  {
    position: PrizePosition.FIRST,
    labelBn: "১ম পুরস্কার",
    labelEn: "1st Prize",
    placeholder: "যেমন: বাইসাইকেল / নগদ পুরস্কার",
    badgeClass:
      "bg-amber-100 text-amber-900 ring-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:ring-amber-700",
    cardBorderClass:
      "border-amber-200 bg-amber-50/40 dark:border-amber-900/60 dark:bg-amber-950/20",
    iconClass: "text-amber-500 dark:text-amber-400",
  },
  {
    position: PrizePosition.SECOND,
    labelBn: "২য় পুরস্কার",
    labelEn: "2nd Prize",
    placeholder: "যেমন: ইসলামিক বই সেট ও জায়নামাজ",
    badgeClass:
      "bg-stone-200 text-stone-800 ring-stone-300 dark:bg-stone-800 dark:text-stone-200 dark:ring-stone-600",
    cardBorderClass:
      "border-stone-200 bg-stone-50/60 dark:border-stone-700 dark:bg-stone-900/60",
    iconClass: "text-stone-500 dark:text-stone-300",
  },
  {
    position: PrizePosition.THIRD,
    labelBn: "৩য় পুরস্কার",
    labelEn: "3rd Prize",
    placeholder: "যেমন: কোরআন শরীফ ও আতর",
    badgeClass:
      "bg-orange-100 text-orange-900 ring-orange-300 dark:bg-orange-950/80 dark:text-orange-200 dark:ring-orange-700",
    cardBorderClass:
      "border-orange-200 bg-orange-50/40 dark:border-orange-900/60 dark:bg-orange-950/20",
    iconClass: "text-orange-600 dark:text-orange-400",
  },
];

export default function MasjidPrizesView({ masjidId }: MasjidPrizesViewProps) {
  const router = useRouter();
  const { isHydrated, authorized } = useMasjidAuth(masjidId);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingPrize, setEditingPrize] = useState<IPrize | null>(null);
  const [modalApiError, setModalApiError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<IPrize | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pageFeedback, setPageFeedback] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<PrizeFormValues>({
    resolver: zodResolver(prizeFormSchema),
    defaultValues: {
      position: PrizePosition.FIRST,
      title: "",
      description: "",
      winner_musolli_id: "",
    },
  });

  const selectedPosition = useWatch({ control, name: "position" });

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const { data: masjidRes } = useGetMasjidByIdQuery(masjidId, {
    skip: !authorized,
  });
  const { data: prizesRes, isLoading: isPrizesLoading } =
    useGetPrizesByMasjidQuery(masjidId, {
      skip: !authorized,
    });
  const { data: musollisRes } = useGetAllMusollisQuery(masjidId, {
    skip: !authorized,
  });

  const [createPrize, { isLoading: isCreating }] = useCreatePrizeMutation();
  const [updatePrize, { isLoading: isUpdating }] = useUpdatePrizeMutation();
  const [deletePrize, { isLoading: isDeleting }] = useDeletePrizeMutation();

  const isSaving = isCreating || isUpdating;

  const prizes = useMemo(() => prizesRes?.data || [], [prizesRes]);
  const musollis = useMemo(() => musollisRes?.data || [], [musollisRes]);

  const prizeByPosition = useMemo(
    () => new Map(prizes.map((p) => [p.position, p])),
    [prizes],
  );
  const musolliById = useMemo(
    () => new Map(musollis.map((m) => [m.musolli_id, m])),
    [musollis],
  );

  const availablePositions = useMemo(
    () =>
      PRIZE_SLOTS.filter((slot) => {
        const existing = prizeByPosition.get(slot.position);
        if (!existing) return true;
        return modalMode === "edit" && editingPrize?._id === existing._id;
      }),
    [prizeByPosition, modalMode, editingPrize],
  );

  useEffect(() => {
    if (!modalMode) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving) {
        setModalMode(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalMode, isSaving]);

  const openCreateModal = (preferredPosition?: PrizePosition) => {
    const firstFree =
      preferredPosition && !prizeByPosition.has(preferredPosition)
        ? preferredPosition
        : (PRIZE_SLOTS.find((s) => !prizeByPosition.has(s.position))?.position ??
          PrizePosition.FIRST);

    setModalApiError(null);
    setEditingPrize(null);
    setModalMode("create");
    reset({
      position: firstFree,
      title: "",
      description: "",
      winner_musolli_id: "",
    });
  };

  const openEditModal = (prize: IPrize) => {
    setModalApiError(null);
    setEditingPrize(prize);
    setModalMode("edit");
    reset({
      position: prize.position,
      title: prize.title,
      description: prize.description || "",
      winner_musolli_id:
        prize.winner_musolli_id !== null &&
        prize.winner_musolli_id !== undefined
          ? String(prize.winner_musolli_id)
          : "",
    });
  };

  const closeModal = () => {
    if (isSaving) return;
    setModalMode(null);
    setEditingPrize(null);
    setModalApiError(null);
  };

  const onSubmitModal = handleSubmit(async (values) => {
    setModalApiError(null);
    setPageFeedback(null);

    const winnerRaw = values.winner_musolli_id
      ? normalizeDigits(values.winner_musolli_id)
      : "";
    const winnerId = winnerRaw !== "" ? Number(winnerRaw) : null;

    try {
      if (modalMode === "edit" && editingPrize?._id) {
        await updatePrize({
          id: editingPrize._id,
          position: values.position,
          title: values.title.trim(),
          description: values.description.trim() || "",
          winner_musolli_id: winnerId,
        }).unwrap();
        setPageFeedback("পুরস্কার সফলভাবে আপডেট করা হয়েছে।");
      } else {
        await createPrize({
          masjid_id: masjidId,
          position: values.position,
          title: values.title.trim(),
          ...(values.description.trim()
            ? { description: values.description.trim() }
            : {}),
          winner_musolli_id: winnerId,
        }).unwrap();
        setPageFeedback("নতুন পুরস্কার সফলভাবে যোগ করা হয়েছে।");
      }

      setModalMode(null);
      setEditingPrize(null);
      reset();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setModalApiError(
        apiErr?.data?.message ||
          "পুরস্কার সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      );
    }
  });

  const confirmDeletePrize = async () => {
    if (!deleteTarget?._id) return;
    setDeleteError(null);
    setPageFeedback(null);
    try {
      await deletePrize(deleteTarget._id).unwrap();
      setDeleteTarget(null);
      setPageFeedback("পুরস্কার সফলভাবে মুছে ফেলা হয়েছে।");
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setDeleteError(
        apiErr?.data?.message || "পুরস্কার মুছে ফেলতে সমস্যা হয়েছে।",
      );
    }
  };

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-4 text-sm text-stone-600 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
          অনুমতি যাচাই করা হচ্ছে...
        </div>
      </div>
    );
  }

  const selectedSlotMeta =
    PRIZE_SLOTS.find((s) => s.position === selectedPosition) ?? PRIZE_SLOTS[0];
  const hasEmptySlot = prizes.length < 3;

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <div className="space-y-4 p-2 lg:p-4">
        <PortalNavbar masjidId={masjidId} masjidName={masjidRes?.data?.name} />

        {/* Header Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-800/20 bg-linear-to-r from-emerald-950 via-emerald-900 to-teal-950 px-5 py-4 text-white shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
              <Trophy className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-lg font-bold sm:text-xl">
                পুরস্কার ব্যবস্থাপনা — {masjidRes?.data?.name || "মসজিদ"}
              </h1>
              <p className="mt-0.5 text-xs text-emerald-200">
                ১ম, ২য় ও ৩য় স্থান অর্জনকারী মুসল্লিদের জন্য পুরস্কার যোগ, এডিট
                ও বিজয়ী নির্ধারণ করুন ({toBanglaDigits(prizes.length)} /{" "}
                {toBanglaDigits(3)})
              </p>
            </div>
          </div>

          {hasEmptySlot && (
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              নতুন পুরস্কার যোগ করুন
            </button>
          )}
        </div>

        {pageFeedback && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 sm:text-sm">
            <span>{pageFeedback}</span>
            <button
              type="button"
              onClick={() => setPageFeedback(null)}
              className="rounded p-1 hover:bg-emerald-100 dark:hover:bg-emerald-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Prize Cards */}
        {isPrizesLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
            পুরস্কারের তথ্য লোড হচ্ছে...
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PRIZE_SLOTS.map((slot) => {
              const prize = prizeByPosition.get(slot.position);
              const winner = prize?.winner_musolli_id
                ? musolliById.get(prize.winner_musolli_id)
                : undefined;

              return (
                <div
                  key={slot.position}
                  className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition dark:bg-stone-900 ${slot.cardBorderClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ${slot.badgeClass}`}
                      >
                        <Medal className="h-3.5 w-3.5" />
                        {slot.labelBn} ({slot.labelEn})
                      </span>
                      <Award className={`h-5 w-5 ${slot.iconClass}`} />
                    </div>

                    {prize ? (
                      <div className="mt-4 space-y-2">
                        <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
                          {prize.title}
                        </h2>
                        {prize.description ? (
                          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-300 sm:text-sm">
                            {prize.description}
                          </p>
                        ) : (
                          <p className="text-xs italic text-stone-400 dark:text-stone-500">
                            অতিরিক্ত বিবরণ যুক্ত করা হয়নি
                          </p>
                        )}

                        {prize.winner_musolli_id ? (
                          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                            <UserCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-amber-300" />
                            <div className="min-w-0">
                              <div className="font-bold">
                                বিজয়ী: {winner?.name || "মুসল্লি"}
                              </div>
                              <div className="font-mono text-[11px] opacity-80">
                                ID: {prize.winner_musolli_id}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 rounded-xl border border-dashed border-stone-300 px-3 py-2 text-[11px] text-stone-500 dark:border-stone-700 dark:text-stone-400">
                            বিজয়ী মুসল্লি এখনো নির্ধারিত হয়নি
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-6 rounded-xl border border-dashed border-stone-300/80 bg-white/60 p-5 text-center dark:border-stone-700 dark:bg-stone-950/40">
                        <Gift className="mx-auto h-7 w-7 text-stone-400" />
                        <p className="mt-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                          {slot.labelBn}-এর জন্য এখনো কোনো পুরস্কার নির্ধারিত
                          হয়নি
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-end gap-2 border-t border-stone-200/70 pt-3.5 dark:border-stone-800">
                    {prize ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditModal(prize)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          এডিট করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(prize);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          মুছে ফেলুন
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCreateModal(slot.position)}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        পুরস্কার যোগ করুন
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Prize Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-800/20 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 bg-linear-to-r from-emerald-950 via-emerald-900 to-teal-950 px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
                  <Trophy className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="text-base font-bold">
                    {modalMode === "edit"
                      ? "পুরস্কার আপডেট করুন"
                      : "নতুন পুরস্কার যোগ করুন"}
                  </h2>
                  <p className="text-[11px] text-emerald-200">
                    পুরস্কারের অবস্থান, নাম, বিবরণ ও বিজয়ী নির্ধারণ করুন
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSaving}
                onClick={closeModal}
                aria-label="বন্ধ করুন"
                className="cursor-pointer rounded-full bg-white/10 p-1.5 text-emerald-100 hover:bg-white/20 hover:text-white disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onSubmitModal} noValidate className="space-y-4 p-5">
              {modalApiError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                  {modalApiError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  পুরস্কারের স্থান *
                </label>
                <select
                  disabled={isSaving}
                  value={selectedPosition}
                  onChange={(e) =>
                    setValue(
                      "position",
                      Number(e.target.value) as PrizePosition,
                      { shouldValidate: true },
                    )
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                >
                  {availablePositions.map((slot) => (
                    <option key={slot.position} value={slot.position}>
                      {slot.labelBn} ({slot.labelEn})
                    </option>
                  ))}
                </select>
                <FormErrorMessage message={errors.position?.message} />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  পুরস্কারের নাম *
                </label>
                <input
                  type="text"
                  autoFocus
                  disabled={isSaving}
                  {...register("title")}
                  placeholder={selectedSlotMeta.placeholder}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                />
                <FormErrorMessage message={errors.title?.message} />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  বিবরণ (ঐচ্ছিক)
                </label>
                <textarea
                  rows={3}
                  disabled={isSaving}
                  {...register("description")}
                  placeholder="পুরস্কার সম্পর্কে বিস্তারিত তথ্য লিখুন..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                />
                <FormErrorMessage message={errors.description?.message} />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                  বিজয়ী মুসল্লি (ঐচ্ছিক)
                </label>
                <select
                  disabled={isSaving}
                  {...register("winner_musolli_id")}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                >
                  <option value="">এখনো নির্ধারিত নয়</option>
                  {musollis.map((m) => (
                    <option key={m.musolli_id} value={String(m.musolli_id)}>
                      {m.name} (ID: {m.musolli_id})
                    </option>
                  ))}
                </select>
                <FormErrorMessage message={errors.winner_musolli_id?.message} />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={closeModal}
                  className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 sm:text-sm"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {modalMode === "edit"
                        ? "পুরস্কার আপডেট হচ্ছে..."
                        : "পুরস্কার যোগ হচ্ছে..."}
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      {modalMode === "edit"
                        ? "আপডেট সেভ করুন"
                        : "পুরস্কার যোগ করুন"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        title="পুরস্কার মুছে ফেলুন"
        description={
          deleteTarget
            ? `আপনি কি নিশ্চিতভাবে "${deleteTarget.title}" পুরস্কারটি মুছে ফেলতে চান?`
            : ""
        }
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        loadingLabel="পুরস্কার মুছে ফেলা হচ্ছে..."
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onConfirm={confirmDeletePrize}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
