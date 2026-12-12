"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, UserPlus, X } from "lucide-react";
import { useAddMusolliMutation } from "../rijalulFajr.api";
import {
  addMusolliSchema,
  AddMusolliFormValues,
  normalizeDigits,
} from "../_utils/validationSchemas";
import FormErrorMessage from "./FormErrorMessage";

type AddMusolliModalProps = {
  isOpen: boolean;
  masjidId: string;
  onClose: () => void;
};

export default function AddMusolliModal({
  isOpen,
  masjidId,
  onClose,
}: AddMusolliModalProps) {
  const [apiError, setApiError] = useState<string | null>(null);
  const [addMusolli, { isLoading: isAdding }] = useAddMusolliMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddMusolliFormValues>({
    resolver: zodResolver(addMusolliSchema),
    defaultValues: {
      name: "",
      father_name: "",
      age: "",
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isAdding) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isAdding, onClose]);

  const handleClose = () => {
    if (isAdding) return;
    setApiError(null);
    reset();
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    setApiError(null);
    try {
      const normalizedAge = values.age ? normalizeDigits(values.age) : "";

      await addMusolli({
        masjid_id: masjidId,
        name: values.name.trim(),
        father_name: values.father_name.trim(),
        age: normalizedAge !== "" ? Number(normalizedAge) : null,
      }).unwrap();

      reset();
      onClose();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      setApiError(
        apiErr?.data?.message ||
          "নতুন মুসল্লি যোগ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      );
    }
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-musolli-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-emerald-800/20 bg-white shadow-2xl dark:border-stone-700 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 bg-linear-to-r from-emerald-950 via-emerald-900 to-teal-950 px-5 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/30">
              <UserPlus className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="add-musolli-modal-title"
                className="text-base font-bold text-white"
              >
                নতুন মুসল্লি যোগ করুন
              </h2>
              <p className="text-[11px] text-emerald-200">
                সঠিক তথ্য দিয়ে নতুন মুসল্লিকে মসজিদের তালিকায় যুক্ত করুন
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isAdding}
            onClick={handleClose}
            aria-label="বন্ধ করুন"
            className="cursor-pointer rounded-full bg-white/10 p-1.5 text-emerald-100 transition hover:bg-white/20 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} noValidate className="space-y-4 p-5">
          {apiError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {apiError}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              মুসল্লির নাম *
            </label>
            <input
              type="text"
              autoFocus
              disabled={isAdding}
              {...register("name")}
              placeholder="যেমন: আব্দুল্লাহ আল মামুন"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            />
            <FormErrorMessage message={errors.name?.message} />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              পিতার নাম *
            </label>
            <input
              type="text"
              disabled={isAdding}
              {...register("father_name")}
              placeholder="যেমন: আব্দুর রহমান"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            />
            <FormErrorMessage message={errors.father_name?.message} />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              বয়স (ঐচ্ছিক)
            </label>
            <input
              type="text"
              inputMode="numeric"
              disabled={isAdding}
              {...register("age")}
              placeholder="যেমন: 25"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-600 focus:outline-none dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
            />
            <FormErrorMessage message={errors.age?.message} />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
            <button
              type="button"
              disabled={isAdding}
              onClick={handleClose}
              className="cursor-pointer rounded-lg border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 sm:text-sm"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={isAdding}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
            >
              {isAdding ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  যোগ হচ্ছে...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  মুসল্লি যোগ করুন
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
