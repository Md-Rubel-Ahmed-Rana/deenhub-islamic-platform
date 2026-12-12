import { z } from "zod";
import { PrayerWaqth, PrizePosition } from "../rijalulFajr.types";

const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function normalizeDigits(raw: string): string {
  return raw
    .trim()
    .split("")
    .map((ch) => {
      const idx = banglaDigits.indexOf(ch);
      return idx >= 0 ? String(idx) : ch;
    })
    .join("");
}

export const masjidLoginSchema = z.object({
  loginId: z
    .string()
    .trim()
    .min(1, "অনুগ্রহ করে মসজিদ লগইন আইডি দিন।")
    .refine((val) => /^\d+$/.test(normalizeDigits(val)), {
      message: "লগইন আইডি অবশ্যই সংখ্যায় হতে হবে।",
    }),
  loginPassword: z
    .string()
    .trim()
    .min(1, "অনুগ্রহ করে পাসওয়ার্ড দিন।"),
});

export type MasjidLoginFormValues = z.infer<typeof masjidLoginSchema>;

const dateFieldOptional = z
  .string()
  .trim()
  .refine((val) => val === "" || /^\d{4}-\d{2}-\d{2}$/.test(val), {
    message: "সঠিক তারিখ (YYYY-MM-DD) নির্বাচন করুন।",
  });

export const masjidCreateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "মসজিদের নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
      .max(120, "মসজিদের নাম ১২০ অক্ষরের বেশি হতে পারবে না।"),
    address: z
      .string()
      .trim()
      .min(2, "মসজিদের ঠিকানা অবশ্যই দিতে হবে।")
      .max(200, "ঠিকানা ২০০ অক্ষরের বেশি হতে পারবে না।"),
    city: z
      .string()
      .trim()
      .min(2, "শহরের নাম অবশ্যই দিতে হবে।")
      .max(80, "শহরের নাম ৮০ অক্ষরের বেশি হতে পারবে না।"),
    country: z
      .string()
      .trim()
      .min(2, "দেশের নাম অবশ্যই দিতে হবে।")
      .max(80, "দেশের নাম ৮০ অক্ষরের বেশি হতে পারবে না।"),
    startingDate: dateFieldOptional,
    endingDate: dateFieldOptional,
    prayerWaqths: z
      .array(z.nativeEnum(PrayerWaqth))
      .min(1, "কমপক্ষে একটি নামাজের ওয়াক্ত নির্বাচন করুন।"),
  })
  .refine(
    (data) =>
      !data.startingDate ||
      !data.endingDate ||
      data.endingDate >= data.startingDate,
    {
      message: "শেষের তারিখ শুরুর তারিখের আগে হতে পারবে না।",
      path: ["endingDate"],
    },
  );

export type MasjidCreateFormValues = z.infer<typeof masjidCreateSchema>;

export const masjidUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "মসজিদের নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
      .max(120, "মসজিদের নাম ১২০ অক্ষরের বেশি হতে পারবে না।"),
    address: z
      .string()
      .trim()
      .min(2, "মসজিদের ঠিকানা অবশ্যই দিতে হবে।")
      .max(200, "ঠিকানা ২০০ অক্ষরের বেশি হতে পারবে না।"),
    city: z
      .string()
      .trim()
      .min(2, "শহরের নাম অবশ্যই দিতে হবে।")
      .max(80, "শহরের নাম ৮০ অক্ষরের বেশি হতে পারবে না।"),
    country: z
      .string()
      .trim()
      .min(2, "দেশের নাম অবশ্যই দিতে হবে।")
      .max(80, "দেশের নাম ৮০ অক্ষরের বেশি হতে পারবে না।"),
    startingDate: dateFieldOptional,
    endingDate: dateFieldOptional,
    prayerWaqths: z
      .array(z.nativeEnum(PrayerWaqth))
      .min(1, "কমপক্ষে একটি নামাজের ওয়াক্ত নির্বাচন করুন।"),
    newPassword: z
      .string()
      .trim()
      .refine((val) => val === "" || val.length >= 4, {
        message: "নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।",
      }),
  })
  .refine(
    (data) =>
      !data.startingDate ||
      !data.endingDate ||
      data.endingDate >= data.startingDate,
    {
      message: "শেষের তারিখ শুরুর তারিখের আগে হতে পারবে না।",
      path: ["endingDate"],
    },
  );

export type MasjidUpdateFormValues = z.infer<typeof masjidUpdateSchema>;

const optionalAgeField = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (val === "") return true;
      const num = Number(normalizeDigits(val));
      return Number.isInteger(num) && num >= 1 && num <= 120;
    },
    { message: "বয়স ১ থেকে ১২০ বছরের মধ্যে পূর্ণসংখ্যা হতে হবে।" },
  );

export const addMusolliSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "মুসল্লির নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
    .max(100, "মুসল্লির নাম ১০০ অক্ষরের বেশি হতে পারবে না।"),
  father_name: z
    .string()
    .trim()
    .min(2, "পিতার নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
    .max(100, "পিতার নাম ১০০ অক্ষরের বেশি হতে পারবে না।"),
  age: optionalAgeField,
});

export type AddMusolliFormValues = z.infer<typeof addMusolliSchema>;

export const editMusolliSchema = z.object({
  serial: z
    .string()
    .trim()
    .min(1, "ক্রমিক নম্বর অবশ্যই দিতে হবে।")
    .refine(
      (val) => {
        const num = Number(normalizeDigits(val));
        return Number.isInteger(num) && num >= 1 && num <= 9999;
      },
      { message: "ক্রমিক ১ বা তার বেশি পূর্ণসংখ্যা হতে হবে।" },
    ),
  name: z
    .string()
    .trim()
    .min(2, "মুসল্লির নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
    .max(100, "মুসল্লির নাম ১০০ অক্ষরের বেশি হতে পারবে না।"),
  father_name: z
    .string()
    .trim()
    .min(1, "পিতার নাম অবশ্যই দিতে হবে।")
    .max(100, "পিতার নাম ১০০ অক্ষরের বেশি হতে পারবে না।"),
  age: optionalAgeField,
});

export type EditMusolliFormValues = z.infer<typeof editMusolliSchema>;

export const inlineAttendanceEditMusolliSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "মুসল্লির নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
    .max(100, "মুসল্লির নাম ১০০ অক্ষরের বেশি হতে পারবে না।"),
  father_name: z
    .string()
    .trim()
    .min(1, "পিতার নাম অবশ্যই দিতে হবে।")
    .max(100, "পিতার নাম ১০০ অক্ষরের বেশি হতে পারবে না।"),
  age: optionalAgeField,
});

export type InlineAttendanceEditFormValues = z.infer<
  typeof inlineAttendanceEditMusolliSchema
>;

export const prizeFormSchema = z.object({
  position: z.nativeEnum(PrizePosition, {
    message: "পুরস্কারের অবস্থান (১ম, ২য় বা ৩য়) নির্বাচন করুন।",
  }),
  title: z
    .string()
    .trim()
    .min(2, "পুরস্কারের নাম কমপক্ষে ২ অক্ষরের হতে হবে।")
    .max(120, "পুরস্কারের নাম ১২০ অক্ষরের বেশি হতে পারবে না।"),
  description: z
    .string()
    .trim()
    .max(500, "বিবরণ ৫০০ অক্ষরের বেশি হতে পারবে না।"),
  winner_musolli_id: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (val === "") return true;
        const num = Number(normalizeDigits(val));
        return Number.isInteger(num) && num > 0;
      },
      { message: "বিজয়ী মুসল্লি আইডি অবশ্যই সঠিক সংখ্যা হতে হবে।" },
    ),
});

export type PrizeFormValues = z.infer<typeof prizeFormSchema>;

export const musolliTrackLookupSchema = z.object({
  musolliId: z
    .string()
    .trim()
    .min(1, "অনুগ্রহ করে আপনার মুসল্লি আইডি লিখুন।")
    .refine(
      (val) => {
        const digits = normalizeDigits(val).replace(/\D/g, "");
        return digits.length > 0 && Number(digits) > 0;
      },
      {
        message:
          "অনুগ্রহ করে সঠিক সংখ্যার মুসল্লি আইডি (যেমন: 31716374) লিখুন।",
      },
    ),
});

export type MusolliTrackLookupFormValues = z.infer<
  typeof musolliTrackLookupSchema
>;
