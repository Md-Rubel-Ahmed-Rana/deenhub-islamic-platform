"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BarChart3, Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import {
  useDeleteMusolliMutation,
  useMarkAttendanceMutation,
  useUpdateMusolliMutation,
} from "../rijalulFajr.api";
import { toBanglaDigits } from "../_utils/dateHelpers";
import { WAQTH_META } from "../_utils/waqthMeta";
import {
  AttendanceStatus,
  IDailyAttendanceRow,
  PrayerWaqth,
} from "../rijalulFajr.types";
import AttendanceBadgeButton from "./AttendanceBadgeButton";

type AttendanceTableProps = {
  masjidId: string;
  selectedDate: string; // YYYY-MM-DD
  prayerWaqths: PrayerWaqth[];
  rows: IDailyAttendanceRow[];
  isLoading: boolean;
  isAdmin: boolean;
};

export default function AttendanceTable({
  masjidId,
  selectedDate,
  prayerWaqths,
  rows,
  isLoading,
  isAdmin,
}: AttendanceTableProps) {
  const [editingMusolliId, setEditingMusolliId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    father_name: "",
    age: "",
  });

  const [updateMusolli, { isLoading: isUpdatingMusolli }] =
    useUpdateMusolliMutation();
  const [deleteMusolli] = useDeleteMusolliMutation();
  const [markAttendance] = useMarkAttendanceMutation();

  const startEditing = (row: IDailyAttendanceRow) => {
    setEditingMusolliId(row.musolli_id);
    setEditForm({
      name: row.name,
      father_name: row.father_name,
      age: row.age !== null ? String(row.age) : "",
    });
  };

  const saveEditing = async (musolliId: number) => {
    if (!editForm.name.trim()) return;
    await updateMusolli({
      musolli_id: musolliId,
      name: editForm.name.trim(),
      father_name: editForm.father_name.trim(),
      age: editForm.age !== "" ? Number(editForm.age) : null,
    });
    setEditingMusolliId(null);
  };

  const handleDeleteMusolli = async (row: IDailyAttendanceRow) => {
    const ok = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${row.name}"-কে তালিকা থেকে মুছে ফেলতে চান?`,
    );
    if (!ok) return;
    await deleteMusolli(row.musolli_id);
  };

  const cyclePrayerStatus = async (
    row: IDailyAttendanceRow,
    waqth: PrayerWaqth,
  ) => {
    if (!isAdmin) return;
    const current = row.attendance[waqth] ?? AttendanceStatus.UNMARKED;
    const next =
      current === AttendanceStatus.UNMARKED
        ? AttendanceStatus.PRESENT
        : current === AttendanceStatus.PRESENT
          ? AttendanceStatus.ABSENT
          : AttendanceStatus.UNMARKED;

    await markAttendance({
      masjid_id: masjidId,
      attendance_date: selectedDate,
      prayer_waqth: waqth,
      musolli_id: row.musolli_id,
      status: next,
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-16 text-sm text-stone-500 shadow-sm">
        <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
        তথ্য লোড হচ্ছে...
      </div>
    );
  }

  const colSpan = 4 + prayerWaqths.length + (isAdmin ? 1 : 0);

  return (
    <>
      {/* Mobile Card View (no horizontal scroll) */}
      <div className="space-y-3 md:hidden print:hidden">
        {rows.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white px-4 py-12 text-center text-sm text-stone-500 shadow-sm">
            কোনো মুসল্লি পাওয়া যায়নি। নতুন মুসল্লি যোগ করুন।
          </div>
        ) : (
          rows.map((row) => {
            const isEditing = editingMusolliId === row.musolli_id;
            return (
              <div
                key={row.musolli_id}
                className="rounded-xl border border-stone-200 bg-white p-2 lg:p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                        ক্রমিক{" "}
                        {toBanglaDigits(String(row.serial).padStart(2, "0"))}
                      </span>
                    </div>

                    {isEditing ? (
                      <div className="mt-2.5 space-y-2">
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) =>
                            setEditForm({ ...editForm, name: e.target.value })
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
                        <input
                          type="number"
                          value={editForm.age}
                          onChange={(e) =>
                            setEditForm({ ...editForm, age: e.target.value })
                          }
                          placeholder="বয়স"
                          className="w-28 rounded-lg border border-emerald-500 px-2.5 py-1.5 text-sm"
                        />
                      </div>
                    ) : (
                      <>
                        <Link
                          href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                          className="mt-1.5 block text-base font-bold text-stone-900 hover:text-emerald-700 hover:underline"
                        >
                          {row.name}
                        </Link>
                      </>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="shrink-0">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveEditing(row.musolli_id)}
                            disabled={isUpdatingMusolli}
                            className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-700"
                            title="সেভ করুন"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMusolliId(null)}
                            className="rounded-lg bg-stone-200 p-2 text-stone-700 hover:bg-stone-300"
                            title="বাতিল"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <Link
                            href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                            className="rounded-lg p-1.5 text-stone-500 hover:bg-emerald-50 hover:text-emerald-700"
                            title="বিস্তারিত পরিসংখ্যান"
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => startEditing(row)}
                            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-emerald-700"
                            title="তথ্য এডিট করুন"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMusolli(row)}
                            className="rounded-lg p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Dynamic Waqth Attendance Grid */}
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-100 pt-3">
                  {prayerWaqths.map((waqth) => (
                    <div
                      key={waqth}
                      className="flex items-center justify-between gap-2 rounded-lg bg-stone-50 px-2.5 py-2 ring-1 ring-stone-200/70"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-stone-800">
                          {WAQTH_META[waqth].labelBn}
                        </div>
                      </div>
                      <AttendanceBadgeButton
                        status={row.attendance[waqth]}
                        disabled={!isAdmin}
                        onClick={() => cyclePrayerStatus(row, waqth)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop / Large Device Table View */}
      <div className="hidden overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm md:block print:block print:border-black">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 bg-emerald-900 text-white print:bg-gray-200 print:text-black">
                <th className="w-16 px-3 py-3 text-center font-semibold">
                  ক্রমিক
                </th>
                <th className="px-3 py-3 font-semibold">মুসল্লির নাম</th>
                <th className="px-3 py-3 font-semibold">পিতার নাম</th>
                <th className="w-20 px-3 py-3 text-center font-semibold">
                  বয়স
                </th>
                {prayerWaqths.map((waqth) => (
                  <th
                    key={waqth}
                    className="w-28 px-3 py-3 text-center font-semibold"
                  >
                    {WAQTH_META[waqth].labelBn}
                  </th>
                ))}
                {isAdmin && (
                  <th className="w-28 px-3 py-3 text-center font-semibold print:hidden">
                    অ্যাকশন
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-200">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={colSpan}
                    className="py-12 text-center text-stone-500"
                  >
                    কোনো মুসল্লি পাওয়া যায়নি। নতুন মুসল্লি যোগ করুন।
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const isEditing = editingMusolliId === row.musolli_id;
                  return (
                    <tr
                      key={row.musolli_id}
                      className="transition hover:bg-emerald-50/40"
                    >
                      <td className="px-3 py-2.5 text-center font-semibold text-stone-600">
                        {toBanglaDigits(String(row.serial).padStart(2, "0"))}
                      </td>

                      {/* Name */}
                      <td className="px-3 py-2.5 font-medium text-stone-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({ ...editForm, name: e.target.value })
                            }
                            className="w-full rounded border border-emerald-500 px-2 py-1 text-sm"
                          />
                        ) : (
                          <Link
                            href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                            className="hover:text-emerald-700 hover:underline"
                          >
                            {row.name}
                          </Link>
                        )}
                      </td>

                      {/* Father Name */}
                      <td className="px-3 py-2.5 text-stone-700">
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
                            className="w-full rounded border border-emerald-500 px-2 py-1 text-sm"
                          />
                        ) : (
                          <span>{row.father_name || "—"}</span>
                        )}
                      </td>

                      {/* Age */}
                      <td className="px-3 py-2.5 text-center text-stone-700">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editForm.age}
                            onChange={(e) =>
                              setEditForm({ ...editForm, age: e.target.value })
                            }
                            className="w-16 rounded border border-emerald-500 px-2 py-1 text-center text-sm"
                          />
                        ) : row.age !== null ? (
                          toBanglaDigits(row.age)
                        ) : (
                          "—"
                        )}
                      </td>

                      {/* Dynamic Waqth Toggles */}
                      {prayerWaqths.map((waqth) => (
                        <td key={waqth} className="px-3 py-2.5 text-center">
                          <AttendanceBadgeButton
                            status={row.attendance[waqth]}
                            disabled={!isAdmin}
                            onClick={() => cyclePrayerStatus(row, waqth)}
                          />
                        </td>
                      ))}

                      {/* Admin Actions */}
                      {isAdmin && (
                        <td className="px-3 py-2.5 text-center print:hidden">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => saveEditing(row.musolli_id)}
                                disabled={isUpdatingMusolli}
                                className="rounded bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                                title="সেভ করুন"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMusolliId(null)}
                                className="rounded bg-stone-200 p-1.5 text-stone-700 hover:bg-stone-300"
                                title="বাতিল"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1">
                              <Link
                                href={`/rijalul-fajr/${masjidId}/musollis/${row.musolli_id}`}
                                className="rounded p-1.5 text-stone-500 hover:bg-emerald-50 hover:text-emerald-700"
                                title="বিস্তারিত পরিসংখ্যান"
                              >
                                <BarChart3 className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => startEditing(row)}
                                className="rounded p-1.5 text-stone-500 hover:bg-stone-100 hover:text-emerald-700"
                                title="তথ্য এডিট করুন"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMusolli(row)}
                                className="rounded p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600"
                                title="মুছে ফেলুন"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
