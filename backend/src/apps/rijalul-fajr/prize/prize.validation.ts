import { z } from "zod";
import { PrizePosition } from "./prize.interface";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const objectIdSchema = (fieldLabel: string) =>
  z
    .string({ required_error: `${fieldLabel} is required` })
    .regex(objectIdRegex, `Invalid ${fieldLabel}`);

const positionSchema = z.preprocess(
  (value) => {
    if (typeof value === "string") {
      const normalized = value.trim().toLowerCase();
      if (
        normalized === "1" ||
        normalized === "1st" ||
        normalized === "first"
      ) {
        return PrizePosition.FIRST;
      }
      if (
        normalized === "2" ||
        normalized === "2nd" ||
        normalized === "second"
      ) {
        return PrizePosition.SECOND;
      }
      if (
        normalized === "3" ||
        normalized === "3rd" ||
        normalized === "third"
      ) {
        return PrizePosition.THIRD;
      }
    }
    return value;
  },
  z.nativeEnum(PrizePosition, {
    errorMap: () => ({
      message: "Position must be 1 (1st), 2 (2nd), or 3 (3rd)",
    }),
  })
);

const winnerMusolliIdSchema = z
  .number({ invalid_type_error: "winner_musolli_id must be a number" })
  .int()
  .positive()
  .nullable()
  .optional();

export const PrizeValidation = {
  createPrize: z.object({
    body: z.object({
      masjid_id: objectIdSchema("Masjid ID"),
      position: positionSchema,
      title: z
        .string({ required_error: "Prize title is required" })
        .trim()
        .min(1, "Prize title cannot be empty"),
      description: z.string().trim().optional(),
      winner_musolli_id: winnerMusolliIdSchema,
    }),
  }),

  upsertMasjidPrizes: z.object({
    body: z.object({
      masjid_id: objectIdSchema("Masjid ID"),
      prizes: z
        .array(
          z.object({
            position: positionSchema,
            title: z
              .string({ required_error: "Prize title is required" })
              .trim()
              .min(1, "Prize title cannot be empty"),
            description: z.string().trim().optional(),
            winner_musolli_id: winnerMusolliIdSchema,
          })
        )
        .max(3, "At most 3 prizes (1st, 2nd, 3rd) are allowed per masjid")
        .refine(
          (items) => {
            const positions = items.map((item) => item.position);
            return new Set(positions).size === positions.length;
          },
          { message: "Duplicate prize positions are not allowed" }
        ),
    }),
  }),

  getPrizesByMasjid: z.object({
    query: z.object({
      masjid_id: objectIdSchema("Masjid ID"),
    }),
  }),

  getPrizesByMasjidParam: z.object({
    params: z.object({
      masjid_id: objectIdSchema("Masjid ID"),
    }),
  }),

  getPrizeById: z.object({
    params: z.object({
      id: objectIdSchema("Prize ID"),
    }),
  }),

  updatePrize: z.object({
    params: z.object({
      id: objectIdSchema("Prize ID"),
    }),
    body: z
      .object({
        position: positionSchema.optional(),
        title: z
          .string()
          .trim()
          .min(1, "Prize title cannot be empty")
          .optional(),
        description: z.string().trim().nullable().optional(),
        winner_musolli_id: winnerMusolliIdSchema,
      })
      .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field must be provided to update",
      }),
  }),

  deletePrize: z.object({
    params: z.object({
      id: objectIdSchema("Prize ID"),
    }),
  }),
};
