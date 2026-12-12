"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  BarChart3,
  Check,
  GripVertical,
  Loader2,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  useDeleteMusolliMutation,
  useMarkAttendanceMutation,
  useReorderMusollisMutation,
  useUpdateMusolliMutation,
} from "../rijalulFajr.api";
import { toBanglaDigits } from "../_utils/dateHelpers";
import { useDragReorder } from "../_utils/useDragReorder";
import {
  inlineAttendanceEditMusolliSchema,
  InlineAttendanceEditFormValues,
  normalizeDigits,
} from "../_utils/validationSchemas";
import { WAQTH_META } from "../_utils/waqthMeta";
import {
  AttendanceStatus,
  IDailyAttendanceRow,
  PrayerWaqth,
} from "../rijalulFajr.types";
import AttendanceBadgeButton from "./AttendanceBadgeButton";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import CopyMusolliIdButton from "./CopyMusolliIdButton";
import FormErrorMessage from "./FormErrorMessage";

type AttendanceTableProps = {
  masjidId: string;
  selectedDate: string; // YYYY-MM-DD
  prayerWaqths: PrayerWaqth[];
  rows: IDailyAttendanceRow[];
  isLoading: boolean;
  isDateReadOnly?: boolean;
};

export default function AttendanceTable({
  masjidId,
  selectedDate,
  prayerWaqths,
  rows,
  isLoading,
  isDateReadOnly = false,
}: AttendanceTableProps) {
  const [editingMusolliId, setEditingMusolliId] = useState<number | null>(null);
  const [editApiError, setEditApiError] = useState<string | null>(null);
  const [pendingCellKey, setPendingCellKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IDailyAttendanceRow | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InlineAttendanceEditFormValues>({
    resolver: zodResolver(inlineAttendanceEditMusolliSchema),
    defaultValues: {
      name: "",
      father_name: "",
      age: "",
    },
  });

  const [updateMusolli, { isLoading: isUpdatingMusolli }] =
    useUpdateMusolliMutation();
  const [deleteMusolli, { isLoading: isDeletingMusolli }] =
    useDeleteMusolliMutation();
  const [markAttendance] = useMarkAttendanceMutation();
  const [reorderMusollis, { isLoading: isReordering }] =
    useReorderMusollisMutation();

  const handleCommitOrder = useCallback(
    async (orderedIds: number[]) => {
      setActionError(null);
      try {
        await reorderMusollis({
          masjid_id: masjidId,
          ordered_musolli_ids: orderedIds,
        }).unwrap();
      } catch {
        setActionError("ক্রমিক সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    },
    [masjidId, reorderMusollis],
  );

  const {
    orderedItems: orderedRows,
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
    items: rows,
    disabled: editingMusolliId !== null || rows.length < 2 || isReordering,
    onCommitOrder: handleCommitOrder,
  });

  const startEditing = (row: IDailyAttendanceRow) => {
    setEditApiError(null);
    setEditingMusolliId(row.musolli_id);
    reset({
      name: row.name,
      father_name: row.father_name,
      age: row.age !== null ? String(row.age) : "",
    });
  };

  const cancelEditing = () => {
    setEditingMusolliId(null);
    setEditApiError(null);
  };

  const onSaveEditing = handleSubmit(async (values) => {
    if (editingMusolliId === null) return;
    setEditApiError(null);
    try {
      const normalizedAge = values.age ? normalizeDigits(values.age) : "";
      await updateMusolli({
        musolli_id: editingMusolliId,
        name: values.name.trim(),
        father_name: values.father_name.trim(),
        age: normalizedAge !== "" ? Number(normalizedAge) : null,
      }).unwrap();
      setEditingMusolliId(null);
    } catch {
      setEditApiError("মুসল্লির তথ্য আপডেট করতে সমস্যা হয়েছে।");
    }
  });

  const confirmDeleteMusolli = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    try {
      await deleteMusolli(deleteTarget.musolli_id).unwrap();
      setDeleteTarget(null);
    } catch {
      setDeleteError("মুসল্লিকে তালিকা থেকে মুছে ফেলতে সমস্যা হয়েছে।");
    }
  };

  const cyclePrayerStatus = async (
    row: IDailyAttendanceRow,
    waqth: PrayerWaqth,
  ) => {
    if (isDateReadOnly) return;
    const cellKey = `${row.musolli_id}:${waqth}`;
    if (pendingCellKey === cellKey) return;

    const current = row.attendance[waqth] ?? AttendanceStatus.UNMARKED;
    const next =
      current === AttendanceStatus.UNMARKED
        ? AttendanceStatus.PRESENT
        : current === AttendanceStatus.PRESENT
          ? AttendanceStatus.ABSENT
          : AttendanceStatus.UNMARKED;

    setActionError(null);
    setPendingCellKey(cellKey);
    try {
      await markAttendance({
        masjid_id: masjidId,
        attendance_date: selectedDate,
        prayer_waqth: waqth,
        musolli_id: row.musolli_id,
        status: next,
      }).unwrap();
    } catch {
      setActionError("হাজিরা আপডেট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setPendingCellKey(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
        হাজিরা তালিকা লোড হচ্ছে...
      </div>
    );
  }

  const colSpan = 4 + prayerWaqths.length;
  const canDrag =
    editingMusolliId === null && orderedRows.length > 1 && !isReordering;

  return (
    <>
      {isReordering && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 print:hidden">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ক্রমিক সংরক্ষণ হচ্ছে...
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 print:hidden">
          {actionError}
        </div>
      )}

      {/* Mobile Card View (no horizontal scroll) */}
      <div className="space-y-3 md:hidden print:hidden">
        {orderedRows.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
            কোনো মুসল্লি পাওয়া যায়নি। নতুন মুসল্লি যোগ করুন।
          </div>
        ) : (
          orderedRows.map((row) => {
            const isEditing = editingMusolliId === row.musolli_id;
            const isDragging = draggedId === row.musolli_id;
            const isDragTarget =
              dragOverId === row.musolli_id && draggedId !== row.musolli_id;
            return (
              <div
                key={row.musolli_id}
                data-drag-musolli-id={row.musolli_id}
                draggable={canDrag && !isEditing}
                onDragStart={(e) => handleDragStart(row.musolli_id, e)}
                onDragOver={(e) => handleDragOver(row.musolli_id, e)}
                onDrop={(e) => handleDrop(row.musolli_id, e)}
                onDragEnd={resetDrag}
                className={`rounded-xl border bg-white p-3 shadow-sm transition dark:bg-stone-900 ${
                  isDragging ? "opacity-55" : ""
                } ${
                  isDragTarget
                    ? "border-emerald-500 ring-2 ring-emerald-500/40"
                    : "border-stone-200 dark:border-stone-800"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {canDrag && !isEditing && (
                        <button
                          type="button"
                          onTouchStart={() => handleTouchStart(row.musolli_id)}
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
                        {toBanglaDigits(String(row.serial).padStart(2, "0"))}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-2.5 space-y-2">
                        <div>
                          <input
                            type="text"
                            disabled={isUpdatingMusolli}
                            {...register("name")}
                            placeholder="মুসল্লির নাম *"
                            className="w-full rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                          />
                          <FormErrorMessage message={errors.name?.message} />
                        </div>
                        <div>
                          <input
                            type="text"
                            disabled={isUpdatingMusolli}
                            {...register("father_name")}
                            placeholder="পিতার নাম *"
                            className="w-full rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                          />
                          <FormErrorMessage
                            message={errors.father_name?.message}
                          />
                        </div>
                        <div>
                          <input
                            type="text"
                            inputMode="numeric"
                            disabled={isUpdatingMusolli}
                            {...register("age")}
                            placeholder="বয়স"
                            className="w-28 rounded-lg border border-emerald-500 bg-white px-2.5 py-1.5 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                          />
                          <FormErrorMessage message={errors.age?.message} />
                        </div>
                        <FormErrorMessage message={editApiError} />
                      </div>
                    ) : (
                      <>
                        <Link
                          href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                          className="mt-1.5 block text-base font-bold text-stone-900 hover:text-emerald-700 hover:underline dark:text-stone-100 dark:hover:text-amber-300"
                        >
                          {row.name}
                        </Link>
                        <div className="mt-0.5">
                          <CopyMusolliIdButton musolliId={row.musolli_id} />
                        </div>
                        <div className="mt-1 text-xs text-stone-600 dark:text-stone-300">
                          পিতা: {row.father_name || "—"} • বয়স:{" "}
                          {row.age !== null
                            ? `${toBanglaDigits(row.age)} বছর`
                            : "—"}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="shrink-0">
                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={onSaveEditing}
                          disabled={isUpdatingMusolli}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                          title="সেভ করুন"
                        >
                          {isUpdatingMusolli ? (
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
                          disabled={isUpdatingMusolli}
                          onClick={cancelEditing}
                          className="cursor-pointer rounded-lg bg-stone-200 p-1.5 text-stone-700 hover:bg-stone-300 disabled:opacity-50 dark:bg-stone-700 dark:text-stone-200"
                          title="বাতিল"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-emerald-50 hover:text-emerald-700 dark:text-stone-400 dark:hover:bg-emerald-950 dark:hover:text-amber-300"
                          title="বিস্তারিত পরিসংখ্যান"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEditing(row)}
                          className="cursor-pointer rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-emerald-700 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-amber-300"
                          title="তথ্য এডিট করুন"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(row);
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600 dark:text-stone-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Dynamic Waqth Attendance Grid */}
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                  {prayerWaqths.map((waqth) => {
                    const cellKey = `${row.musolli_id}:${waqth}`;
                    return (
                      <div
                        key={waqth}
                        className="flex items-center justify-between gap-2 rounded-lg bg-stone-50 px-2.5 py-2 ring-1 ring-stone-200/70 dark:bg-stone-950/70 dark:ring-stone-800"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                            {WAQTH_META[waqth].labelBn}
                          </div>
                        </div>
                        <AttendanceBadgeButton
                          status={row.attendance[waqth]}
                          isLoading={pendingCellKey === cellKey}
                          disabled={isDateReadOnly || pendingCellKey !== null}
                          onClick={() => cyclePrayerStatus(row, waqth)}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop / Large Device Table View */}
      <div className="hidden overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900 md:block print:block print:border-black print:bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-emerald-900 text-white dark:border-stone-700 print:bg-gray-200 print:text-black">
                <th className="w-16 px-3 py-3 text-center font-semibold">
                  ক্রমিক
                </th>
                <th className="px-3 py-3 font-semibold">মুসল্লির নাম ও আইডি</th>
                <th className="px-3 py-3 font-semibold">পিতার নাম ও বয়স</th>
                {prayerWaqths.map((waqth) => (
                  <th
                    key={waqth}
                    className="w-32 px-3 py-3 text-center font-semibold"
                  >
                    {WAQTH_META[waqth].labelBn}
                  </th>
                ))}
                <th className="w-36 px-3 py-3 text-center font-semibold print:hidden">
                  অ্যাকশন
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-200 dark:divide-stone-800 print:divide-stone-300">
              {orderedRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={colSpan}
                    className="py-12 text-center text-stone-500 dark:text-stone-400"
                  >
                    কোনো মুসল্লি পাওয়া যায়নি। নতুন মুসল্লি যোগ করুন।
                  </td>
                </tr>
              ) : (
                orderedRows.map((row) => {
                  const isEditing = editingMusolliId === row.musolli_id;
                  const isDragging = draggedId === row.musolli_id;
                  const isDragTarget =
                    dragOverId === row.musolli_id &&
                    draggedId !== row.musolli_id;
                  return (
                    <tr
                      key={row.musolli_id}
                      data-drag-musolli-id={row.musolli_id}
                      draggable={canDrag && !isEditing}
                      onDragStart={(e) => handleDragStart(row.musolli_id, e)}
                      onDragOver={(e) => handleDragOver(row.musolli_id, e)}
                      onDrop={(e) => handleDrop(row.musolli_id, e)}
                      onDragEnd={resetDrag}
                      className={`transition ${
                        isDragging ? "opacity-55" : ""
                      } ${
                        isDragTarget
                          ? "bg-emerald-50 ring-2 ring-inset ring-emerald-500/60 dark:bg-emerald-950/60"
                          : "hover:bg-emerald-50/40 dark:hover:bg-emerald-950/30"
                      }`}
                    >
                      <td className="px-3 py-2.5 text-center font-semibold text-stone-600 dark:text-stone-400 print:text-black">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          {canDrag && !isEditing && (
                            <span
                              title="টেনে ক্রমিক পরিবর্তন করুন"
                              className="cursor-grab text-stone-400 hover:text-emerald-700 active:cursor-grabbing dark:text-stone-500 dark:hover:text-amber-300 print:hidden"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>
                          )}
                          <span>
                            {toBanglaDigits(
                              String(row.serial).padStart(2, "0"),
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Name + Musolli ID */}
                      <td className="px-3 py-2.5 font-medium text-stone-900 dark:text-stone-100 print:text-black">
                        {isEditing ? (
                          <div>
                            <input
                              type="text"
                              disabled={isUpdatingMusolli}
                              {...register("name")}
                              placeholder="মুসল্লির নাম *"
                              className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                            />
                            <FormErrorMessage message={errors.name?.message} />
                            <div className="mt-0.5">
                              <CopyMusolliIdButton musolliId={row.musolli_id} />
                            </div>
                          </div>
                        ) : (
                          <div>
                            <Link
                              href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                              className="font-semibold hover:text-emerald-700 hover:underline dark:hover:text-amber-300"
                            >
                              {row.name}
                            </Link>
                            <div className="mt-0.5 print:text-gray-700">
                              <CopyMusolliIdButton musolliId={row.musolli_id} />
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Merged Father Name & Age */}
                      <td className="px-3 py-2.5 text-stone-700 dark:text-stone-300 print:text-black">
                        {isEditing ? (
                          <div className="space-y-1.5">
                            <div className="flex items-start gap-2">
                              <div className="min-w-0 flex-1">
                                <input
                                  type="text"
                                  disabled={isUpdatingMusolli}
                                  {...register("father_name")}
                                  placeholder="পিতার নাম *"
                                  className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                />
                                <FormErrorMessage
                                  message={errors.father_name?.message}
                                />
                              </div>
                              <div className="w-20 shrink-0">
                                <input
                                  type="text"
                                  inputMode="numeric"
                                  disabled={isUpdatingMusolli}
                                  {...register("age")}
                                  placeholder="বয়স"
                                  className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-center text-sm text-stone-900 focus:outline-none dark:bg-stone-950 dark:text-stone-100"
                                />
                                <FormErrorMessage
                                  message={errors.age?.message}
                                />
                              </div>
                            </div>
                            <FormErrorMessage message={editApiError} />
                          </div>
                        ) : (
                          <div>
                            <div className="font-medium text-stone-800 dark:text-stone-200 print:text-black">
                              {row.father_name || "—"}
                            </div>
                            <div className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 print:text-gray-700">
                              বয়স:{" "}
                              {row.age !== null
                                ? `${toBanglaDigits(row.age)} বছর`
                                : "—"}
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Dynamic Waqth Toggles */}
                      {prayerWaqths.map((waqth) => {
                        const cellKey = `${row.musolli_id}:${waqth}`;
                        return (
                          <td key={waqth} className="px-3 py-2.5 text-center">
                            <AttendanceBadgeButton
                              status={row.attendance[waqth]}
                              isLoading={pendingCellKey === cellKey}
                              disabled={
                                isDateReadOnly || pendingCellKey !== null
                              }
                              onClick={() => cyclePrayerStatus(row, waqth)}
                            />
                          </td>
                        );
                      })}

                      <td className="px-3 py-2.5 text-center print:hidden">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={onSaveEditing}
                              disabled={isUpdatingMusolli}
                              className="inline-flex cursor-pointer items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                              title="সেভ করুন"
                            >
                              {isUpdatingMusolli ? (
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
                              disabled={isUpdatingMusolli}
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
                              href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                              className="rounded p-1.5 text-stone-500 hover:bg-emerald-50 hover:text-emerald-700 dark:text-stone-400 dark:hover:bg-emerald-950 dark:hover:text-amber-300"
                              title="বিস্তারিত পরিসংখ্যান"
                            >
                              <BarChart3 className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => startEditing(row)}
                              className="cursor-pointer rounded p-1.5 text-stone-500 hover:bg-stone-100 hover:text-emerald-700 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-amber-300"
                              title="তথ্য এডিট করুন"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteError(null);
                                setDeleteTarget(row);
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
        isDeleting={isDeletingMusolli}
        errorMessage={deleteError}
        onConfirm={confirmDeleteMusolli}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}
