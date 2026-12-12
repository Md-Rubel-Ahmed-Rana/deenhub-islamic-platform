import { z } from "zod";
import { isValidCalendarDate } from "../attendance/attendance.validation";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const optionalDateSchema = z
  .string()
  .refine(isValidCalendarDate, {
    message: "Invalid date format. Expected valid YYYY-MM-DD",
  })
  .optional();

export const MusolliTrackerValidation = {
  trackByMusolliId: z.object({
    params: z.object({
      musolli_id: z.coerce
        .number({ invalid_type_error: "Musolli ID must be a valid number" })
        .int("Musolli ID must be an integer")
        .positive("Musolli ID must be a positive number"),
    }),
    query: z.object({
      masjid_id: z
        .string()
        .regex(objectIdRegex, "Invalid MongoDB ObjectId")
        .optional(),
      from_date: optionalDateSchema,
      to_date: optionalDateSchema,
    }),
  }),
};
