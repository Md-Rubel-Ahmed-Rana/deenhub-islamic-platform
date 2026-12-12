export enum PrayerWaqth {
  FAJR = "fajr",
  DHUHR = "dhuhr",
  ASR = "asr",
  MAGHRIB = "maghrib",
  ISHA = "isha",
}

export enum AttendanceStatus {
  PRESENT = "present",
  ABSENT = "absent",
  UNMARKED = "unmarked",
}

export enum PrizePosition {
  FIRST = 1,
  SECOND = 2,
  THIRD = 3,
}

export type IPrize = {
  _id?: string;
  masjid_id: string;
  position: PrizePosition;
  title: string;
  description?: string;
  winner_musolli_id?: number | null;
};

export type IPrizeInput = {
  position: PrizePosition;
  title: string;
  description?: string;
  winner_musolli_id?: number | null;
};

export type IMasjid = {
  _id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  login_id: number | string;
  login_password?: string;
  starting_date?: string;
  ending_date?: string;
  prayer_waqths: PrayerWaqth[];
  prizes?: IPrize[];
};

export type IMusolli = {
  masjid_id: string;
  serial: number;
  musolli_id: number;
  name: string;
  father_name: string;
  age: number | null;
  is_active?: boolean;
};

export type IWaqthSummary = {
  present: number;
  absent: number;
  unmarked: number;
};

export type IDailyAttendanceRow = {
  musolli_id: number;
  serial: number;
  name: string;
  father_name: string;
  age: number | null;
  attendance: Partial<Record<PrayerWaqth, AttendanceStatus>>;
};

export type IDailyAttendanceSheet = {
  masjid: IMasjid;
  attendance_date: string;
  day_number: number | null;
  total_days: number | null;
  prayer_waqths: PrayerWaqth[];
  sessions: {
    _id: string;
    prayer_waqth: PrayerWaqth;
    attendance_date: string;
  }[];
  summary: {
    total_musolli: number;
    by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
  };
  rows: IDailyAttendanceRow[];
};

export type ILeaderboardItem = {
  musolli_id: number;
  serial: number;
  name: string;
  father_name: string;
  age: number | null;
  by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
  total_present: number;
  total_absent: number;
  total_marked: number;
  total_possible: number;
  attendance_percentage: number;
};

export type IAttendanceResultResponse = {
  masjid: IMasjid;
  prayer_waqths: PrayerWaqth[];
  recorded_dates_count: number;
  total_sessions_count: number;
  total_musolli: number;
  leaderboard: ILeaderboardItem[];
};

export type IMusolliAttendanceHistory = {
  masjid: IMasjid;
  musolli: {
    musolli_id: number;
    serial: number;
    name: string;
    father_name: string;
    age: number | null;
  };
  prayer_waqths: PrayerWaqth[];
  summary: {
    by_waqth: Partial<Record<PrayerWaqth, IWaqthSummary>>;
    total_present: number;
    total_absent: number;
    total_marked: number;
    total_possible: number;
    attendance_percentage: number;
  };
  history: {
    attendance_date: string;
    attendance: Partial<Record<PrayerWaqth, AttendanceStatus>>;
  }[];
};

export type MotivationTier =
  | "first"
  | "second"
  | "third"
  | "outside_top_three"
  | "no_records";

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
  _id?: string;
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
  masjid: IMasjid;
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

export type IApiResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string | null;
  data: T;
};
