import { schemaOptions } from "@/utils/schemaOptions";
import { IMusolli } from "./musolli.interface";
import { Schema } from "mongoose";
import { getAppDb } from "@/config/mongoDbConnection";

const musolliSchema = new Schema<IMusolli>(
  {
    masjid_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    serial: {
      type: Number,
      required: true,
    },
    musolli_id: {
      type: Number,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    father_name: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: false,
    },
    is_active: {
      type: Boolean,
      required: true,
    },
  },
  schemaOptions
);

const db = getAppDb("deen_hub_rijalul_fajr");

export const MusolliModel = db.model<IMusolli>("Musolli", musolliSchema);
