import { z } from "zod";
import { PrayerWaqth } from "../masjid/masjid.interface";
import { AttendanceStatus } from "./attendance.interface";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const isValidCalendarDate = (value: string): boolean => {
  if (!dateRegex.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const objectIdSchema = z
  .string({ required_error: "Masjid ID is required" })
  .regex(objectIdRegex, "Invalid MongoDB ObjectId");

const dateSchema = z
  .string({ required_error: "Attendance date is required" })
  .refine(isValidCalendarDate, {
    message: "Invalid date format. Expected valid YYYY-MM-DD",
  });

const optionalDateSchema = z
  .string()
  .refine(isValidCalendarDate, {
    message: "Invalid date format. Expected valid YYYY-MM-DD",
  })
  .optional();

export const AttendanceValidation = {
  getDailyAttendanceSheet: z.object({
    query: z.object({
      masjid_id: objectIdSchema,
      attendance_date: optionalDateSchema,
      search: z.string().optional(),
    }),
  }),

  getAttendanceResult: z.object({
    query: z.object({
      masjid_id: objectIdSchema,
      from_date: optionalDateSchema,
      to_date: optionalDateSchema,
    }),
  }),

  getMusolliAttendanceHistory: z.object({
    params: z.object({
      musolli_id: z.coerce
        .number({ invalid_type_error: "Musolli ID must be a number" })
        .int()
        .positive(),
    }),
    query: z.object({
      masjid_id: objectIdSchema,
      from_date: optionalDateSchema,
      to_date: optionalDateSchema,
    }),
  }),

  getSessions: z.object({
    query: z.object({
      masjid_id: objectIdSchema,
      attendance_date: optionalDateSchema,
      from_date: optionalDateSchema,
      to_date: optionalDateSchema,
      prayer_waqth: z.nativeEnum(PrayerWaqth).optional(),
    }),
  }),

  createOrGetSessions: z.object({
    body: z.object({
      masjid_id: objectIdSchema,
      attendance_date: dateSchema,
      prayer_waqth: z.nativeEnum(PrayerWaqth).optional(),
      initialize_records: z.boolean().optional(),
    }),
  }),

  deleteSession: z.object({
    params: z.object({
      session_id: z
        .string({ required_error: "Session ID is required" })
        .regex(objectIdRegex, "Invalid session ID"),
    }),
  }),

  markAttendance: z.object({
    body: z.object({
      masjid_id: objectIdSchema,
      attendance_date: dateSchema,
      prayer_waqth: z.nativeEnum(PrayerWaqth, {
        required_error: "Prayer waqth is required",
      }),
      musolli_id: z
        .number({ required_error: "Musolli ID is required" })
        .int()
        .positive(),
      status: z.nativeEnum(AttendanceStatus, {
        required_error: "Attendance status is required",
      }),
    }),
  }),

  bulkMarkAttendance: z.object({
    body: z
      .object({
        masjid_id: objectIdSchema,
        attendance_date: dateSchema,
        prayer_waqth: z.nativeEnum(PrayerWaqth).optional(),
        records: z
          .array(
            z.object({
              musolli_id: z.number().int().positive(),
              status: z.nativeEnum(AttendanceStatus),
              prayer_waqth: z.nativeEnum(PrayerWaqth).optional(),
            })
          )
          .min(1, "At least one attendance record is required"),
      })
      .superRefine((data, ctx) => {
        if (!data.prayer_waqth) {
          data.records.forEach((item, index) => {
            if (!item.prayer_waqth) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["records", index, "prayer_waqth"],
                message:
                  "prayer_waqth is required on each item when top-level prayer_waqth is omitted",
              });
            }
          });
        }
      }),
  }),
};
