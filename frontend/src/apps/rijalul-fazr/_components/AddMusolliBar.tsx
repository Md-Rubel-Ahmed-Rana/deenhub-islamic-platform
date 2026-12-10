"use client";

import React, { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import {
  useAddMusolliMutation,
  useBulkUpdateAttendanceMutation,
} from "../rijalulFazr.api";

interface AddMusolliBarProps {
  syncId: string;
  selectedDate: string;
}

export default function AddMusolliBar({
  syncId,
  selectedDate,
}: AddMusolliBarProps) {
  const [name, setName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [age, setAge] = useState("");

  const [addMusolli, { isLoading: isAdding }] = useAddMusolliMutation();
  const [bulkUpdateAttendance, { isLoading: isBulkUpdating }] =
    useBulkUpdateAttendanceMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await addMusolli({
      syncId,
      name: name.trim(),
      fatherName: fatherName.trim(),
      age: age !== "" ? Number(age) : null,
    });

    setName("");
    setFatherName("");
    setAge("");
  };

  const handleBulkPrayer = async (prayer: "fajr" | "esha", status: any) => {
    await bulkUpdateAttendance({
      syncId,
      date: selectedDate,
      prayer,
      status,
    });
  };

  return (
    <div className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm print:hidden">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="মুসল্লির নাম *"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none sm:col-span-4"
        />
        <input
          type="text"
          value={fatherName}
          onChange={(e) => setFatherName(e.target.value)}
          placeholder="পিতার নাম"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none sm:col-span-4"
        />
        <input
          type="number"
          min={1}
          max={120}
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="বয়স"
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none sm:col-span-2"
        />
        <button
          type="submit"
          disabled={isAdding}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 sm:col-span-2"
        >
          {isAdding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          যোগ করুন
        </button>
      </form>

      {/* Bulk Attendance Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5 text-xs">
        <span className="text-stone-500">
          টিপস: হাজিরা বাটনে ক্লিক করে{" "}
          <strong className="text-emerald-700">উপস্থিত (✓)</strong> →{" "}
          <strong className="text-rose-600">অনুপস্থিত (✕)</strong> → ফাঁকা
          পরিবর্তন করুন।
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isBulkUpdating}
            onClick={() => handleBulkPrayer("fajr", "present")}
            className="rounded-md bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-100 disabled:opacity-50"
          >
            সকল ফজর উপস্থিত
          </button>
          <button
            type="button"
            disabled={isBulkUpdating}
            onClick={() => handleBulkPrayer("esha", "present")}
            className="rounded-md bg-sky-50 px-2.5 py-1 font-medium text-sky-800 ring-1 ring-sky-300 hover:bg-sky-100 disabled:opacity-50"
          >
            সকল এশা উপস্থিত
          </button>
        </div>
      </div>
    </div>
  );
}
