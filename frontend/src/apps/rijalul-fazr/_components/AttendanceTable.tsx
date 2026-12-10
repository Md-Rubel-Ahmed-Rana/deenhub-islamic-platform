"use client";

import React, { useState } from "react";
import { Check, Loader2, Pencil, Trash2, X } from "lucide-react";
import {
  useRemoveMusolliMutation,
  useUpdateMusolliMutation,
  useUpdateSingleAttendanceMutation,
} from "../rijalulFazr.api";
import { toBanglaDigits } from "../_utils/dateHelpers";
import AttendanceBadgeButton from "./AttendanceBadgeButton";

interface AttendanceTableProps {
  syncId: string;
  selectedDate: string;
  rows: any[];
  isLoading: boolean;
  isAdmin: boolean;
}

export default function AttendanceTable({
  syncId,
  selectedDate,
  rows,
  isLoading,
  isAdmin,
}: AttendanceTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    fatherName: "",
    age: "",
  });

  const [updateMusolli, { isLoading: isUpdatingMusolli }] =
    useUpdateMusolliMutation();
  const [removeMusolli] = useRemoveMusolliMutation();
  const [updateSingleAttendance] = useUpdateSingleAttendanceMutation();

  const startEditing = (row: any) => {
    setEditingId(row.id);
    setEditForm({
      name: row.name,
      fatherName: row.fatherName,
      age: row.age !== null ? String(row.age) : "",
    });
  };

  const saveEditing = async (id: string) => {
    if (!editForm.name.trim()) return;
    await updateMusolli({
      id,
      syncId,
      name: editForm.name.trim(),
      fatherName: editForm.fatherName.trim(),
      age: editForm.age !== "" ? Number(editForm.age) : null,
    });
    setEditingId(null);
  };

  const handleDeleteMusolli = async (row: any) => {
    const ok = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${row.name}"-কে তালিকা থেকে মুছে ফেলতে চান?`,
    );
    if (!ok) return;
    await removeMusolli({ id: row.id, syncId });
  };

  const cyclePrayerStatus = async (row: any, prayer: "fajr" | "esha") => {
    if (!isAdmin) return;
    const current: any = row[prayer];
    const next: any =
      current === null ? "present" : current === "present" ? "absent" : null;

    await updateSingleAttendance({
      syncId,
      date: selectedDate,
      musolliId: row.id,
      [prayer]: next,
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

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm print:border-black">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 bg-emerald-900 text-white print:bg-gray-200 print:text-black">
              <th className="w-14 px-3 py-3 text-center font-semibold">
                ক্রমিক
              </th>
              <th className="px-3 py-3 font-semibold">মুসল্লির নাম</th>
              <th className="px-3 py-3 font-semibold">পিতার নাম</th>
              <th className="w-20 px-3 py-3 text-center font-semibold">বয়স</th>
              <th className="w-28 px-3 py-3 text-center font-semibold">
                ফজর
                <div className="text-[10px] font-normal opacity-80">
                  {selectedDate}
                </div>
              </th>
              <th className="w-28 px-3 py-3 text-center font-semibold">
                এশা
                <div className="text-[10px] font-normal opacity-80">
                  {selectedDate}
                </div>
              </th>
              {isAdmin && (
                <th className="w-24 px-3 py-3 text-center font-semibold print:hidden">
                  অ্যাকশন
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-stone-200">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={isAdmin ? 7 : 6}
                  className="py-12 text-center text-stone-500"
                >
                  কোনো মুসল্লি পাওয়া যায়নি। নতুন মুসল্লি যোগ করুন।
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const isEditing = editingId === row.id;
                return (
                  <tr
                    key={row.id}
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
                        <span
                          onClick={() => isAdmin && startEditing(row)}
                          className={isAdmin ? "cursor-pointer" : ""}
                        >
                          {row.name}
                        </span>
                      )}
                    </td>

                    {/* Father Name */}
                    <td className="px-3 py-2.5 text-stone-700">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.fatherName}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              fatherName: e.target.value,
                            })
                          }
                          className="w-full rounded border border-emerald-500 px-2 py-1 text-sm"
                        />
                      ) : (
                        <span
                          onClick={() => isAdmin && startEditing(row)}
                          className={isAdmin ? "cursor-pointer" : ""}
                        >
                          {row.fatherName || "—"}
                        </span>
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

                    {/* Fajr Toggle */}
                    <td className="px-3 py-2.5 text-center">
                      <AttendanceBadgeButton
                        status={row.fajr}
                        disabled={!isAdmin}
                        onClick={() => cyclePrayerStatus(row, "fajr")}
                      />
                    </td>

                    {/* Esha Toggle */}
                    <td className="px-3 py-2.5 text-center">
                      <AttendanceBadgeButton
                        status={row.esha}
                        disabled={!isAdmin}
                        onClick={() => cyclePrayerStatus(row, "esha")}
                      />
                    </td>

                    {/* Admin Actions */}
                    {isAdmin && (
                      <td className="px-3 py-2.5 text-center print:hidden">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => saveEditing(row.id)}
                              disabled={isUpdatingMusolli}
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
  );
}
