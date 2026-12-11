import { schemaOptions } from "@/utils/schemaOptions";
import { IMasjid, PrayerWaqth } from "./masjid.interface";
import { Schema } from "mongoose";
import { getAppDb } from "@/config/mongoDbConnection";

const masjidSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    login_id: {
      type: String,
      required: true,
    },
    login_password: {
      type: String,
      required: true,
    },
    starting_date: {
      type: Date,
      required: false,
    },
    ending_date: {
      type: Date,
      required: false,
    },
    prayer_waqths: {
      type: [String],
      enum: Object.values(PrayerWaqth),
      required: false,
      default: [PrayerWaqth.FAJR, PrayerWaqth.ISHA],
    },
  },
  schemaOptions
);

const db = getAppDb("deen_hub_rijalul_fajr");

export const MasjidModel = db.model<IMasjid>("Masjid", masjidSchema);
