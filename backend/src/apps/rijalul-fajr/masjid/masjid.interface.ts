import { Types } from "mongoose";
import { IPrize } from "../prize/prize.interface";

export enum PrayerWaqth {
  FAJR = "fajr",
  DHUHR = "dhuhr",
  ASR = "asr",
  MAGHRIB = "maghrib",
  ISHA = "isha",
}

export type IMasjid = {
  _id?: Types.ObjectId;
  name: string;
  address: string;
  city: string;
  country: string;
  login_id: number;
  login_password: string;
  starting_date?: Date;
  ending_date?: Date;
  prayer_waqths?: PrayerWaqth[];
  prizes?: IPrize[];
};
