import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const MusolliValidation = {
  reorderMusollis: z.object({
    body: z.object({
      masjid_id: z
        .string({ required_error: "Masjid ID is required" })
        .regex(objectIdRegex, "Invalid MongoDB ObjectId"),
      ordered_musolli_ids: z
        .array(
          z
            .number({ invalid_type_error: "Musolli ID must be a number" })
            .int()
            .positive(),
          { required_error: "ordered_musolli_ids is required" }
        )
        .min(1, "At least one musolli ID is required")
        .refine((ids) => new Set(ids).size === ids.length, {
          message: "Duplicate musolli IDs are not allowed",
        }),
    }),
  }),
};
