"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  useAddMusolliMutation,
  useDeleteMusolliMutation,
  useGetAllMusollisQuery,
  useGetMasjidByIdQuery,
  useReorderMusollisMutation,
  useUpdateMusolliMutation,
} from "../rijalulFajr.api";
import { useMasjidAuth } from "../_utils/authHelpers";
import { toBanglaDigits } from "../_utils/dateHelpers";
import { useDragReorder } from "../_utils/useDragReorder";
import { IMusolli } from "../rijalulFajr.types";
import PortalNavbar from "./PortalNavbar";

type MusolliListViewProps = {
  masjidId: string;
};

export default function MusolliListView({ masjidId }: MusolliListViewProps) {
  const router = useRouter();
  const { isHydrated, authorized } = useMasjidAuth(masjidId);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  // Add Form
  const [name, setName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [age, setAge] = useState("");
  const [serial, setSerial] = useState("");

  // Edit Form
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    serial: "",
    name: "",
    father_name: "",
    age: "",
    is_active: true,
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

  const [addMusolli, { isLoading: isAdding }] = useAddMusolliMutation();
  const [updateMusolli, { isLoading: isUpdating }] = useUpdateMusolliMutation();
  const [deleteMusolli] = useDeleteMusolliMutation();
  const [reorderMusollis] = useReorderMusollisMutation();

  const musollis = useMemo(() => musollisRes?.data || [], [musollisRes]);

  const filteredMusollis = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return musollis.filter((m) => {
      if (statusFilter === "active" && m.is_active === false) return false;
      if (statusFilter === "inactive" && m.is_active !== false) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.father_name.toLowerCase().includes(q) ||
        String(m.serial).includes(q) ||
        String(m.musolli_id).includes(q)
      );
    });
  }, [musollis, searchQuery, statusFilter]);

  const handleCommitOrder = useCallback(
    async (orderedIds: number[]) => {
      await reorderMusollis({
        masjid_id: masjidId,
        ordered_musolli_ids: orderedIds,
      }).unwrap();
    },
    [masjidId, reorderMusollis],
  );

  const canDrag = editingId === null && filteredMusollis.length > 1;
  const {
    orderedItems: orderedMusollis,
    draggedId,
    dragOverId,
    isSavingOrder,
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

  const activeCount = useMemo(
    () => musollis.filter((m) => m.is_active !== false).length,
    [musollis],
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !fatherName.trim()) return;

    await addMusolli({
      masjid_id: masjidId,
      ...(serial ? { serial: Number(serial) } : {}),
      name: name.trim(),
      father_name: fatherName.trim(),
      age: age !== "" ? Number(age) : null,
      is_active: true,
    }).unwrap();

    setName("");
    setFatherName("");
    setAge("");
    setSerial("");
  };

  const startEditing = (m: IMusolli) => {
    setEditingId(m.musolli_id);
    setEditForm({
      serial: String(m.serial),
      name: m.name,
      father_name: m.father_name,
      age: m.age !== null && m.age !== undefined ? String(m.age) : "",
      is_active: m.is_active !== false,
    });
  };

  const saveEditing = async (musolliId: number) => {
    if (!editForm.name.trim()) return;
    await updateMusolli({
      musolli_id: musolliId,
      serial: editForm.serial ? Number(editForm.serial) : undefined,
      name: editForm.name.trim(),
      father_name: editForm.father_name.trim(),
      age: editForm.age !== "" ? Number(editForm.age) : null,
      is_active: editForm.is_active,
    }).unwrap();
    setEditingId(null);
  };

  const handleDelete = async (m: IMusolli) => {
    const ok = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${m.name}"-কে তালিকা থেকে মুছে ফেলতে চান?`,
    );
    if (!ok) return;
    await deleteMusolli(m.musolli_id);
  };

  if (!authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-100 dark:bg-stone-950">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700 dark:text-amber-300" />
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
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold sm:text-xl">
                সকল মুসল্লি তালিকা — {masjidRes?.data?.name || "মসজিদ"}
              </h1>
            </div>
            <p className="mt-0.5 text-xs text-emerald-200">
              মোট মুসল্লি: {toBanglaDigits(musollis.length)} জন • সক্রিয়:{" "}
              {toBanglaDigits(activeCount)} জন • নিষ্ক্রিয়:{" "}
              {toBanglaDigits(musollis.length - activeCount)} জন
            </p>
          </div>
        </div>

        {/* Add Musolli Form */}
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <h2 className="mb-3 text-sm font-bold text-stone-800 dark:text-stone-100">
            নতুন মুসল্লি যোগ করুন
          </h2>
          <form
            onSubmit={handleAdd}
            className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
          >
            <input
              disabled={isAdding}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="মুসল্লির নাম *"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 sm:col-span-4"
            />
            <input
              disabled={isAdding}
              type="text"
              required
              value={fatherName}
              onChange={(e) => setFatherName(e.target.value)}
              placeholder="পিতার নাম *"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 sm:col-span-4"
            />
            <input
              disabled={isAdding}
              type="number"
              min={1}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="বয়স"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 sm:col-span-2"
            />
            <button
              type="submit"
              disabled={isAdding}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
            >
              {isAdding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  যোগ হচ্ছে...
                </>
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              যোগ করুন
            </button>
          </form>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <div className="flex items-center gap-2">
            {(["all", "active", "inactive"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab
                    ? "bg-emerald-700 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                }`}
              >
                {tab === "all"
                  ? "সকল"
                  : tab === "active"
                    ? "সক্রিয়"
                    : "নিষ্ক্রিয়"}
              </button>
            ))}
          </div>

          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="নাম, পিতা, ক্রমিক বা আইডি খুঁজুন..."
              className="w-full rounded-lg border border-stone-300 bg-white p-2 pl-8 pr-3 text-xs text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            />
          </div>
        </div>

        {/* Musolli List: Mobile Cards + Desktop Table */}
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-700 dark:text-amber-300" />
            মুসল্লি তালিকা লোড হচ্ছে...
          </div>
        ) : (
          <>
            {orderedMusollis.length > 1 && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs text-stone-600 shadow-2xs dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300">
                <span className="inline-flex items-center gap-1.5">
                  <GripVertical className="h-3.5 w-3.5 text-emerald-700 dark:text-amber-300" />
                  মুসল্লির সারি টেনে (Drag &amp; Drop) ক্রমিক নম্বর পরিবর্তন করুন
                </span>
                {isSavingOrder && (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-amber-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ক্রমিক সংরক্ষণ হচ্ছে...
                  </span>
                )}
              </div>
            )}

            {/* Mobile Card View (no horizontal scroll) */}
            <div className="space-y-3 md:hidden">
              {orderedMusollis.length === 0 ? (
                <div className="rounded-xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
                  কোনো মুসল্লি পাওয়া যায়নি।
                </div>
              ) : (
                orderedMusollis.map((m) => {
                  const isEditing = editingId === m.musolli_id;
                  const isActive = m.is_active !== false;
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
                            <span className="rounded-md bg-stone-100 px-2 py-0.5 font-mono text-[11px] text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                              ID: {m.musolli_id}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                isActive
                                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800"
                                  : "bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                              }`}
                            >
                              {isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="mt-3 space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="number"
                                  value={editForm.serial}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      serial: e.target.value,
                                    })
                                  }
                                  placeholder="ক্রমিক"
                                  className="rounded-lg border border-emerald-500 px-2.5 py-1.5 text-sm"
                                />
                                <input
                                  type="number"
                                  value={editForm.age}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      age: e.target.value,
                                    })
                                  }
                                  placeholder="বয়স"
                                  className="rounded-lg border border-emerald-500 px-2.5 py-1.5 text-sm"
                                />
                              </div>
                              <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    name: e.target.value,
                                  })
                                }
                                placeholder="মুসল্লির নাম"
                                className="w-full rounded-lg border border-emerald-500 px-2.5 py-1.5 text-sm"
                              />
                              <input
                                type="text"
                                value={editForm.father_name}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    father_name: e.target.value,
                                  })
                                }
                                placeholder="পিতার নাম"
                                className="w-full rounded-lg border border-emerald-500 px-2.5 py-1.5 text-sm"
                              />
                              <select
                                value={editForm.is_active ? "true" : "false"}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    is_active: e.target.value === "true",
                                  })
                                }
                                className="w-full rounded-lg border border-emerald-500 px-2.5 py-1.5 text-sm"
                              >
                                <option value="true">সক্রিয়</option>
                                <option value="false">নিষ্ক্রিয়</option>
                              </select>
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
                              onClick={() => saveEditing(m.musolli_id)}
                              disabled={isUpdating}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <Check className="h-3.5 w-3.5" />
                              সেভ করুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="inline-flex items-center gap-1 rounded-lg bg-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-300"
                            >
                              <X className="h-3.5 w-3.5" />
                              বাতিল
                            </button>
                          </>
                        ) : (
                          <>
                            <Link
                              href={`/rijalul-fajr/${masjidId}/musollis/${m.musolli_id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                            >
                              <BarChart3 className="h-3.5 w-3.5" />
                              পরিসংখ্যান
                            </Link>
                            <button
                              type="button"
                              onClick={() => startEditing(m)}
                              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(m)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
                      <th className="w-16 px-3 py-3 text-center">ক্রমিক</th>
                      <th className="w-28 px-3 py-3 text-center">
                        মুসল্লি আইডি
                      </th>
                      <th className="px-3 py-3">মুসল্লির নাম</th>
                      <th className="px-3 py-3">পিতার নাম</th>
                      <th className="w-20 px-3 py-3 text-center">বয়স</th>
                      <th className="w-24 px-3 py-3 text-center">অবস্থা</th>
                      <th className="w-36 px-3 py-3 text-center">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-stone-800">
                    {orderedMusollis.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-12 text-center text-stone-500 dark:text-stone-400"
                        >
                          কোনো মুসল্লি পাওয়া যায়নি।
                        </td>
                      </tr>
                    ) : (
                      orderedMusollis.map((m) => {
                        const isEditing = editingId === m.musolli_id;
                        const isActive = m.is_active !== false;
                        const isDragging = draggedId === m.musolli_id;
                        const isDragTarget =
                          dragOverId === m.musolli_id &&
                          draggedId !== m.musolli_id;
                        return (
                          <tr
                            key={m.musolli_id}
                            data-drag-musolli-id={m.musolli_id}
                            draggable={canDrag && !isEditing}
                            onDragStart={(e) => handleDragStart(m.musolli_id, e)}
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
                                <input
                                  type="number"
                                  value={editForm.serial}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      serial: e.target.value,
                                    })
                                  }
                                  className="w-14 rounded border border-emerald-500 bg-white px-1.5 py-1 text-center text-sm text-stone-900 dark:bg-stone-950 dark:text-stone-100"
                                />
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
                            <td className="px-3 py-2.5 text-center font-mono text-xs text-stone-500 dark:text-stone-400">
                              {m.musolli_id}
                            </td>
                            <td className="px-3 py-2.5 font-medium text-stone-900 dark:text-stone-100">
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editForm.name}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      name: e.target.value,
                                    })
                                  }
                                  className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-sm text-stone-900 dark:bg-stone-950 dark:text-stone-100"
                                />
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
                                <input
                                  type="text"
                                  value={editForm.father_name}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      father_name: e.target.value,
                                    })
                                  }
                                  className="w-full rounded border border-emerald-500 bg-white px-2 py-1 text-sm text-stone-900 dark:bg-stone-950 dark:text-stone-100"
                                />
                              ) : (
                                m.father_name || "—"
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center text-stone-700 dark:text-stone-300">
                              {isEditing ? (
                                <input
                                  type="number"
                                  value={editForm.age}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      age: e.target.value,
                                    })
                                  }
                                  className="w-16 rounded border border-emerald-500 px-2 py-1 text-center text-sm"
                                />
                              ) : m.age !== null && m.age !== undefined ? (
                                toBanglaDigits(m.age)
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {isEditing ? (
                                <select
                                  value={editForm.is_active ? "true" : "false"}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      is_active: e.target.value === "true",
                                    })
                                  }
                                  className="rounded border border-emerald-500 px-2 py-1 text-xs"
                                >
                                  <option value="true">সক্রিয়</option>
                                  <option value="false">নিষ্ক্রিয়</option>
                                </select>
                              ) : (
                                <span
                                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    isActive
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-stone-200 text-stone-600"
                                  }`}
                                >
                                  {isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-center">
                              {isEditing ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => saveEditing(m.musolli_id)}
                                    disabled={isUpdating}
                                    className="rounded bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                                    title="সেভ করুন"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="rounded bg-stone-200 p-1.5 text-stone-700 hover:bg-stone-300"
                                    title="বাতিল"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1">
                                  <Link
                                    href={`/rijalul-fajr/${masjidId}/musollis/${m.musolli_id}`}
                                    className="rounded bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                                    title="পূর্ণ হাজিরা ও পরিসংখ্যান"
                                  >
                                    <BarChart3 className="h-3.5 w-3.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => startEditing(m)}
                                    className="rounded p-1.5 text-stone-500 hover:bg-stone-100 hover:text-emerald-700"
                                    title="এডিট করুন"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(m)}
                                    className="rounded p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600"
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
    </div>
  );
}
