"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  BarChart3,
  Check,
  GripVertical,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  useDeleteMusolliMutation,
  useGetAllMusollisQuery,
  useGetMasjidByIdQuery,
  useReorderMusollisMutation,
  useUpdateMusolliMutation,
} from "../rijalulFajr.api";
import { useMasjidAuth } from "../_utils/authHelpers";
import { toBanglaDigits } from "../_utils/dateHelpers";
import { useDragReorder } from "../_utils/useDragReorder";
import {
  editMusolliSchema,
  EditMusolliFormValues,
  normalizeDigits,
} from "../_utils/validationSchemas";
import { IMusolli } from "../rijalulFajr.types";
import AddMusolliModal from "./AddMusolliModal";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import CopyMusolliIdButton from "./CopyMusolliIdButton";
import FormErrorMessage from "./FormErrorMessage";
import PortalNavbar from "./PortalNavbar";

type MusolliListViewProps = {
  masjidId: string;
};

export default function MusolliListView({ masjidId }: MusolliListViewProps) {
  const router = useRouter();
  const { isHydrated, authorized } = useMasjidAuth(masjidId);

  const [searchQuery, setSearchQuery] = useState("");

  // Add Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Edit Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editApiError, setEditApiError] = useState<string | null>(null);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<IMusolli | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reorderError, setReorderError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditMusolliFormValues>({
    resolver: zodResolver(editMusolliSchema),
    defaultValues: {
      serial: "",
      name: "",
      father_name: "",
      age: "",
    },
  });

  useEffect(() => {
    if (isHydrated && !authorized) {
      router.replace("/rijalul-fajr");
    }
  }, [isHydrated, authorized, router]);

  const { data: masjidRes } = useGetMasjidByIdQuery(masjidId, {
    skip: !authorized,
  });
  const { data: musollisRes, isLoading } = useGetAllMusollisQuery(masjidId, {
    skip: !authorized,
  });

  const [updateMusolli, { isLoading: isUpdating }] = useUpdateMusolliMutation();
  const [deleteMusolli, { isLoading: isDeleting }] = useDeleteMusolliMutation();
  const [reorderMusollis, { isLoading: isReordering }] =
    useReorderMusollisMutation();

  const musollis = useMemo(() => musollisRes?.data || [], [musollisRes]);

  const filteredMusollis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return musollis;
    return musollis.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.father_name.toLowerCase().includes(q) ||
        String(m.serial).includes(q) ||
        String(m.musolli_id).includes(q),
    );
  }, [musollis, searchQuery]);

  const handleCommitOrder = useCallback(
    async (orderedIds: number[]) => {
      setReorderError(null);
      try {
        await reorderMusollis({
          masjid_id: masjidId,
          ordered_musolli_ids: orderedIds,
        }).unwrap();
      } catch {
        setReorderError("ক্রমিক সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    },
    [masjidId, reorderMusollis],
  );

  const canDrag =
    editingId === null && filteredMusollis.length > 1 && !isReordering;
  const {
    orderedItems: orderedMusollis,
    draggedId,
    dragOverId,
    handleDragStart,
    handleDragOver,
    handleDrop,
    resetDrag,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  } = useDragReorder({
    items: filteredMusollis,
    disabled: !canDrag,
    onCommitOrder: handleCommitOrder,
  });

  const startEditing = (m: IMusolli) => {
    setEditApiError(null);
    setEditingId(m.musolli_id);
    reset({
      serial: String(m.serial),
      name: m.name,
      father_name: m.father_name,
      age: m.age !== null && m.age !== undefined ? String(m.age) : "",
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditApiError(null);
  };

  const onSaveEditing = handleSubmit(async (values) => {
    if (editingId === null) return;
    setEditApiError(null);
    try {
      const normalizedSerial = normalizeDigits(values.serial);
      const normalizedAge = values.age ? normalizeDigits(values.age) : "";
      await updateMusolli({
        musolli_id: editingId,
        serial: Number(normalizedSerial),
        name: values.name.trim(),
        father_name: values.father_name.trim(),
        age: normalizedAge !== "" ? Number(normalizedAge) : null,
      }).unwrap();
      setEditingId(null);
    } catch {
      setEditApiError("মুসল্লির তথ্য আপডেট করতে সমস্যা হয়েছে।");
    }
  });

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMusolli(deleteTarget.musolli_id).unwrap();
      setDeleteTarget(null);
    } catch {
      setDeleteError("মুসল্লিকে তালিকা থেকে মুছে ফেলতে সমস্যা হয়েছে।");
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

  return (
    <div className="min-h-screen bg-stone-100 pb-16 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <div className="space-y-3 p-2 lg:p-4">
        <PortalNavbar masjidId={masjidId} masjidName={masjidRes?.data?.name} />

        {/* Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-800/20 bg-emerald-900 px-5 py-4 text-white shadow-sm">
          <div>
            <h1 className="text-lg font-bold sm:text-xl">
              সকল মুসল্লি তালিকা — {masjidRes?.data?.name || "মসজিদ"}
            </h1>
            <p className="mt-0.5 text-xs text-emerald-200">
              মোট মুসল্লি: {toBanglaDigits(musollis.length)} জন
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-emerald-950 shadow-sm transition hover:bg-amber-300 sm:text-sm"
          >
            <UserPlus className="h-4 w-4" />
            নতুন মুসল্লি যোগ করুন
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-2.5 top-3 h-3.5 w-3.5 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="নাম, পিতা, ক্রমিক বা আইডি খুঁজুন..."
            className="w-full rounded-lg border border-stone-300 bg-white px-2 py-2.5 pl-8 pr-3 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
          />
        </div>

        {isReordering && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ক্রমিক সংরক্ষণ হচ্ছে...
          </div>
        )}

        {reorderError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
            {reorderError}
          </div>
        )}

        {/* Musolli List: Mobile Cards + Desktop Table */}
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
            মুসল্লি তালিকা লোড হচ্ছে...
          </div>
        ) : (
          <>
            {/* Mobile Card View (no horizontal scroll) */}
            <div className="space-y-3 md:hidden">
              {orderedMusollis.length === 0 ? (
                <div className="rounded-xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
                  কোনো মুসল্লি পাওয়া যায়নি।
                </div>
              ) : (
                orderedMusollis.map((m) => {
                  const isEditing = editingId === m.musolli_id;
                  const isDragging = draggedId === m.musolli_id;
                  const isDragTarget =
                    dragOverId === m.musolli_id && draggedId !== m.musolli_id;
                  return (
                    <div
                      key={m.musolli_id}
                      data-drag-musolli-id={m.musolli_id}
                      draggable={canDrag && !isEditing}
                      onDragStart={(e) => handleDragStart(m.musolli_id, e)}
                      onDragOver={(e) => handleDragOver(m.musolli_id, e)}
                      onDrop={(e) => handleDrop(m.musolli_id, e)}
                      onDragEnd={resetDrag}
                      className={`rounded-xl border bg-white p-4 shadow-sm transition dark:bg-stone-900 ${
                        isDragging ? "opacity-55" : ""
                      } ${
                        isDragTarget
                          ? "border-emerald-500 ring-2 ring-emerald-500/40"
                          : "border-stone-200 dark:border-stone-800"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {canDrag && !isEditing && (
                              <button
                                type="button"
                                onTouchStart={() =>
                                  handleTouchStart(m.musolli_id)
                                }
                                onTouchMove={handleTouchMove}
                                onTouchEnd={handleTouchEnd}
                                aria-label="ক্রমিক পরিবর্তন করতে টেনে আনুন"
                                title="টেনে ক্রমিক পরিবর্তন করুন"
                                className="inline-flex touch-none cursor-grab items-center justify-center rounded-md border border-stone-200 bg-stone-50 p-1 text-stone-500 active:cursor-grabbing dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
                              >
                                <GripVertical className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                              ক্রমিক{" "}
                              {toBanglaDigits(
                                String(m.serial).padStart(2, "0"),
                              )}
                            </span>
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 dark:bg-stone-800">
                              <CopyMusolliIdButton musolliId={m.musolli_id} />
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="mt-3 space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    disabled={isUpdating}
                                    {...register("serial")}
                                    placeholder="ক্রমিক *"
                                    className="w-full rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                  />
                                  <FormErrorMessage
                                    message={errors.serial?.message}
                                  />
                                </div>
                                <div>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    disabled={isUpdating}
                                    {...register("age")}
                                    placeholder="বয়স"
                                    className="w-full rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                  />
                                  <FormErrorMessage
                                    message={errors.age?.message}
                                  />
                                </div>
                              </div>
                              <div>
                                <input
                                  type="text"
                                  disabled={isUpdating}
                                  {...register("name")}
                                  placeholder="মুসল্লির নাম *"
                                  className="w-full rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                />
                                <FormErrorMessage
                                  message={errors.name?.message}
                                />
                              </div>
                              <div>
                                <input
                                  type="text"
                                  disabled={isUpdating}
                                  {...register("father_name")}
                                  placeholder="পিতার নাম *"
                                  className="w-full rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                />
                                <FormErrorMessage
                                  message={errors.father_name?.message}
                                />
                              </div>
                              <FormErrorMessage message={editApiError} />
                            </div>
                          ) : (
                            <>
                              <Link
                                href={`/rijalul-fajr/${masjidId}/musollis/${m.musolli_id}`}
                                className="mt-2 block text-base font-bold text-stone-900 hover:text-emerald-700 hover:underline dark:text-stone-100 dark:hover:text-amber-300"
                              >
                                {m.name}
                              </Link>
                              <p className="text-xs text-stone-600 dark:text-stone-400">
                                পিতা: {m.father_name || "—"} • বয়স:{" "}
                                {m.age !== null && m.age !== undefined
                                  ? toBanglaDigits(m.age)
                                  : "—"}
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={onSaveEditing}
                              disabled={isUpdating}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {isUpdating ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  সেভ হচ্ছে...
                                </>
                              ) : (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  সেভ করুন
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={cancelEditing}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-300 disabled:opacity-50 dark:bg-stone-700 dark:text-stone-200"
                            >
                              <X className="h-3.5 w-3.5" />
                              বাতিল
                            </button>
                          </>
                        ) : (
                          <>
                            <Link
                              href={`/rijalul-fajr/${masjidId}/musollis/${m.musolli_id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800"
                            >
                              <BarChart3 className="h-3.5 w-3.5" />
                              পরিসংখ্যান
                            </Link>
                            <button
                              type="button"
                              onClick={() => startEditing(m)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(m);
                              }}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/60 dark:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              মুছুন
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900 md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-emerald-900 text-white dark:border-stone-700">
                      <th className="w-20 px-3 py-3 text-center">ক্রমিক</th>
                      <th className="w-36 px-3 py-3 text-center">
                        মুসল্লি আইডি
                      </th>
                      <th className="px-3 py-3">মুসল্লির নাম</th>
                      <th className="px-3 py-3">পিতার নাম</th>
                      <th className="w-24 px-3 py-3 text-center">বয়স</th>
                      <th className="w-40 px-3 py-3 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                    {orderedMusollis.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-12 text-center text-stone-500 dark:text-stone-400"
                        >
                          কোনো মুসল্লি পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      orderedMusollis.map((m) => {
                        const isEditing = editingId === m.musolli_id;
                        const isDragging = draggedId === m.musolli_id;
                        const isDragTarget =
                          dragOverId === m.musolli_id &&
                          draggedId !== m.musolli_id;
                        return (
                          <tr
                            key={m.musolli_id}
                            data-drag-musolli-id={m.musolli_id}
                            draggable={canDrag && !isEditing}
                            onDragStart={(e) =>
                              handleDragStart(m.musolli_id, e)
                            }
                            onDragOver={(e) => handleDragOver(m.musolli_id, e)}
                            onDrop={(e) => handleDrop(m.musolli_id, e)}
                            onDragEnd={resetDrag}
                            className={`transition ${
                              isDragging ? "opacity-55" : ""
                            } ${
                              isDragTarget
                                ? "bg-emerald-50 ring-2 ring-inset ring-emerald-500/60 dark:bg-emerald-950/60"
                                : "hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30"
                            }`}
                          >
                            <td className="px-3 py-2.5 text-center font-semibold text-stone-700 dark:text-stone-300">
                              {isEditing ? (
                                <div>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    disabled={isUpdating}
                                    {...register("serial")}
                                    className="w-16 rounded border border-emerald-500 bg-white px-1.5 py-1 text-center text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                  />
                                  <FormErrorMessage
                                    message={errors.serial?.message}
                                  />
                                </div>
                              ) : (
                                <div className="inline-flex items-center justify-center gap-1.5">
                                  {canDrag && (
                                    <span
                                      title="টেনে ক্রমিক পরিবর্তন করুন"
                                      className="cursor-grab text-stone-400 hover:text-emerald-700 active:cursor-grabbing dark:text-stone-500 dark:hover:text-amber-300"
                                    >
                                      <GripVertical className="h-4 w-4" />
                                    </span>
                                  )}
                                  <span>
                                    {toBanglaDigits(
                                      String(m.serial).padStart(2, "0"),
                                    )}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              <CopyMusolliIdButton
                                musolliId={m.musolli_id}
                                showPrefix={false}
                                className="text-xs"
                              />
                            </td>
                            <td className="px-3 py-2.5 font-medium text-stone-900 dark:text-stone-100">
                              {isEditing ? (
                                <div>
                                  <input
                                    type="text"
                                    disabled={isUpdating}
                                    {...register("name")}
                                    className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                  />
                                  <FormErrorMessage
                                    message={errors.name?.message}
                                  />
                                </div>
                              ) : (
                                <Link
                                  href={`/rijalul-fajr/${masjidId}/musollis/${m.musolli_id}`}
                                  className="hover:text-emerald-700 hover:underline dark:hover:text-amber-300"
                                >
                                  {m.name}
                                </Link>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-stone-700 dark:text-stone-300">
                              {isEditing ? (
                                <div>
                                  <input
                                    type="text"
                                    disabled={isUpdating}
                                    {...register("father_name")}
                                    className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                  />
                                  <FormErrorMessage
                                    message={errors.father_name?.message}
                                  />
                                  <FormErrorMessage message={editApiError} />
                                </div>
                              ) : (
                                m.father_name || "—"
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center text-stone-700 dark:text-stone-300">
                              {isEditing ? (
                                <div>
                                  <input
                                    type="text"
                                    inputMode="numeric"
                                    disabled={isUpdating}
                                    {...register("age")}
                                    className="w-16 rounded border border-emerald-500 bg-white px-2 py-1 text-center text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                  />
                                  <FormErrorMessage
                                    message={errors.age?.message}
                                  />
                                </div>
                              ) : m.age !== null && m.age !== undefined ? (
                                toBanglaDigits(m.age)
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {isEditing ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={onSaveEditing}
                                    disabled={isUpdating}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    title="সেভ করুন"
                                  >
                                    {isUpdating ? (
                                      <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        সেভ হচ্ছে...
                                      </>
                                    ) : (
                                      <>
                                        <Check className="h-3.5 w-3.5" />
                                        সেভ
                                      </>
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={cancelEditing}
                                    className="cursor-pointer rounded bg-stone-200 p-1.5 text-stone-700 hover:bg-stone-300 disabled:opacity-50 dark:bg-stone-700 dark:text-stone-200"
                                    title="বাতিল"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1">
                                  <Link
                                    href={`/rijalul-fajr/${masjidId}/musollis/${m.musolli_id}`}
                                    className="rounded bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
                                    title="পূর্ণ হাজিরা ও পরিসংখ্যান"
                                  >
                                    <BarChart3 className="h-3.5 w-3.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => startEditing(m)}
                                    className="cursor-pointer rounded p-1.5 text-stone-500 hover:bg-stone-100 hover:text-emerald-700 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-amber-300"
                                    title="এডিট করুন"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDeleteError(null);
                                      setDeleteTarget(m);
                                    }}
                                    className="cursor-pointer rounded p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600 dark:text-stone-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                    title="মুছে ফেলুন"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      <AddMusolliModal
        isOpen={isAddModalOpen}
        masjidId={masjidId}
        onClose={() => setIsAddModalOpen(false)}
      />

      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        title="মুসল্লি মুছে ফেলুন"
        description={
          deleteTarget
            ? `আপনি কি নিশ্চিতভাবে "${deleteTarget.name}" (ID: ${deleteTarget.musolli_id})-কে তালিকা থেকে মুছে ফেলতে চান?`
            : ""
        }
        confirmLabel="হ্যাঁ, মুছে ফেলুন"
        loadingLabel="মুছে ফেলা হচ্ছে..."
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
