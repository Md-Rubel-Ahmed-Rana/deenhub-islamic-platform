import { Schema } from "mongoose";
import { getAppDb } from "@/config/mongoDbConnection";
import { schemaOptions } from "@/utils/schemaOptions";
import { IPrize, PrizePosition } from "./prize.interface";

const prizeSchema = new Schema<IPrize>(
  {
    masjid_id: {
      type: Schema.Types.ObjectId,
      ref: "Masjid",
      required: true,
      index: true,
    },
    position: {
      type: Number,
      enum: [PrizePosition.FIRST, PrizePosition.SECOND, PrizePosition.THIRD],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: false,
      trim: true,
    },
    winner_musolli_id: {
      type: Number,
      required: false,
      default: null,
    },
  },
  schemaOptions
);

prizeSchema.index({ masjid_id: 1, position: 1 }, { unique: true });

const db = getAppDb("deen_hub_rijalul_fajr");

export const PrizeModel = db.model<IPrize>("Prize", prizeSchema);
