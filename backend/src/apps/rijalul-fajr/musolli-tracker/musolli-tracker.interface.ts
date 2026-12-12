import { Types } from "mongoose";
import { PrayerWaqth } from "../masjid/masjid.interface";
import { AttendanceStatus, IWaqthSummary } from "../attendance/attendance.interface";
import { PrizePosition } from "../prize/prize.interface";

export type MotivationTier =
  | "first"
  | "second"
  | "third"
  | "outside_top_three"
  | "no_records";

export type IMusolliTrackMasjid = {
  _id: Types.ObjectId;
  name: string;
  address: string;
  city: string;
  country: string;
  starting_date?: Date;
  ending_date?: Date;
  prayer_waqths: PrayerWaqth[];
};

export type IMusolliTrackStanding = {
  rank: number | null;
  total_participants: number;
  is_top_three: boolean;
  tier: MotivationTier;
  present_rate: number;
  absent_rate: number;
  overall_regularity_rate: number;
  gap_to_first: number;
  gap_to_second: number | null;
  gap_to_third: number | null;
  lead_over_next: number | null;
};

export type IMusolliTrackMotivation = {
  tier: MotivationTier;
  headline: string;
  message: string;
  islamic_quote: string;
  islamic_source: string;
};

export type IMusolliTrackPrize = {
  _id?: Types.ObjectId;
  position: PrizePosition;
  title: string;
  description: string;
  winner_musolli_id: number | null;
  is_current_target: boolean;
};

export type IMusolliTopRankerPreview = {
  rank: number;
  name: string;
  total_present: number;
  attendance_percentage: number;
  is_current_musolli: boolean;
};

export type IMusolliTrackHistoryItem = {
  attendance_date: string;
  day_number: number | null;
  attendance: Partial<Record<PrayerWaqth, AttendanceStatus>>;
};

export type IMusolliTrackerResponse = {
  masjid: IMusolliTrackMasjid;
  program_stats: {
    total_days: number | null;
    recorded_dates_count: number;
    total_sessions_count: number;
  };
  musolli: {
    musolli_id: number;
    serial: number;
    name: string;
    father_name: string;
    age: number | null;
    is_active: boolean;
  };
  prayer_waqths: PrayerWaqth[];
  standing: IMusolliTrackStanding;
  motivation: IMusolliTrackMotivation;
  summary: {
    by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
    total_present: number;
    total_absent: number;
    total_unmarked: number;
    total_marked: number;
    total_possible: number;
    present_rate: number;
    absent_rate: number;
    current_streak: number;
    best_streak: number;
    perfect_days_count: number;
  };
  prizes: IMusolliTrackPrize[];
  top_three: IMusolliTopRankerPreview[];
  history: IMusolliTrackHistoryItem[];
};
