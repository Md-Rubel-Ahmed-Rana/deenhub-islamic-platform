import { Schema, Model } from "mongoose";
import { getAppDb } from "../../config/mongoDbConnection";
import { IRijalulFazrSheet } from "./rijalul-fazr.interface";
import { schemaOptions } from "@/utils/schemaOptions";

const MusolliSchema = new Schema(
  {
    id: { type: String, required: true },
    serial: { type: Number, required: true },
    name: { type: String, required: true, trim: true },
    fatherName: { type: String, default: "", trim: true },
    age: { type: Number, default: null },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
);

const RijalulFazrSheetSchema = new Schema<IRijalulFazrSheet>(
  {
    syncId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      default: "mohammadia-masjid-2026",
    },
    mosqueName: {
      type: String,
      default: "মোহাম্মদিয়া মসজিদ",
    },
    programTitle: {
      type: String,
      default: "রিজালুল ফজর - ৪০ দিন",
    },
    startDate: {
      type: String,
      default: "15/12/2026",
    },
    totalDays: {
      type: Number,
      default: 40,
    },
    musollis: {
      type: [MusolliSchema],
      default: [],
    },

    attendance: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },

  schemaOptions
);

const db = getAppDb("deen_hub_rijalul_fazr");

export const RijalulFazrSheetModel: Model<IRijalulFazrSheet> =
  db.models.RijalulFazrSheet ||
  db.model<IRijalulFazrSheet>("RijalulFazrSheet", RijalulFazrSheetSchema);
