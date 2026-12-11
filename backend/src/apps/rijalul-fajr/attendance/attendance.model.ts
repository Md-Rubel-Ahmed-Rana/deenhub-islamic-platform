import { Schema } from "mongoose";
import { getAppDb } from "@/config/mongoDbConnection";
import { schemaOptions } from "@/utils/schemaOptions";
import { PrayerWaqth } from "../masjid/masjid.interface";
import {
  AttendanceStatus,
  IAttendanceRecord,
  IAttendanceSession,
} from "./attendance.interface";

const attendanceSessionSchema = new Schema<IAttendanceSession>(
  {
    masjid_id: {
      type: Schema.Types.ObjectId,
      ref: "Masjid",
      required: true,
      index: true,
    },
    attendance_date: {
      type: String,
      required: true,
      trim: true,
    },
    prayer_waqth: {
      type: String,
      enum: Object.values(PrayerWaqth),
      required: true,
    },
  },
  schemaOptions
);

attendanceSessionSchema.index(
  { masjid_id: 1, attendance_date: 1, prayer_waqth: 1 },
  { unique: true }
);

const attendanceRecordSchema = new Schema<IAttendanceRecord>(
  {
    masjid_id: {
      type: Schema.Types.ObjectId,
      ref: "Masjid",
      required: true,
      index: true,
    },
    session_id: {
      type: Schema.Types.ObjectId,
      ref: "AttendanceSession",
      required: true,
      index: true,
    },
    musolli_id: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(AttendanceStatus),
      required: true,
      default: AttendanceStatus.UNMARKED,
    },
  },
  schemaOptions
);

attendanceRecordSchema.index(
  { session_id: 1, musolli_id: 1 },
  { unique: true }
);
attendanceRecordSchema.index({ masjid_id: 1, musolli_id: 1 });

const db = getAppDb("deen_hub_rijalul_fajr");

export const AttendanceSessionModel = db.model<IAttendanceSession>(
  "AttendanceSession",
  attendanceSessionSchema
);

export const AttendanceRecordModel = db.model<IAttendanceRecord>(
  "AttendanceRecord",
  attendanceRecordSchema
);
