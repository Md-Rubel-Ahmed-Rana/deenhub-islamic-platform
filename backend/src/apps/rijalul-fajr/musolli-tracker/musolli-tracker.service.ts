import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { PrayerWaqth } from "../masjid/masjid.interface";
import { MasjidModel } from "../masjid/masjid.model";
import { MusolliModel } from "../musolli/musolli.model";
import {
  AttendanceStatus,
  IWaqthSummary,
} from "../attendance/attendance.interface";
import {
  AttendanceRecordModel,
  AttendanceSessionModel,
} from "../attendance/attendance.model";
import { PrizeModel } from "../prize/prize.model";
import {
  IMusolliTopRankerPreview,
  IMusolliTrackHistoryItem,
  IMusolliTrackMotivation,
  IMusolliTrackPrize,
  IMusolliTrackerResponse,
  MotivationTier,
} from "./musolli-tracker.interface";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const WAQTH_ORDER: Record<PrayerWaqth, number> = {
  [PrayerWaqth.FAJR]: 1,
  [PrayerWaqth.DHUHR]: 2,
  [PrayerWaqth.ASR]: 3,
  [PrayerWaqth.MAGHRIB]: 4,
  [PrayerWaqth.ISHA]: 5,
};

const toBanglaDigits = (value: number | string): string => {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(value).replace(/\d/g, (d) => digits[Number(d)]);
};

const parseUtcDateMs = (dateStr: string): number => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

const toUtcMidnightMs = (date: Date): number =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

const calculateTotalProgramDays = (
  startingDate?: Date,
  endingDate?: Date
): number | null => {
  if (!startingDate || !endingDate) return null;
  const startMs = toUtcMidnightMs(new Date(startingDate));
  const endMs = toUtcMidnightMs(new Date(endingDate));
  if (endMs < startMs) return null;
  return Math.floor((endMs - startMs) / MS_PER_DAY) + 1;
};

const calculateDayNumber = (
  attendanceDate: string,
  startingDate?: Date,
  totalDays?: number | null
): number | null => {
  if (!startingDate) return null;
  const startMs = toUtcMidnightMs(new Date(startingDate));
  const targetMs = parseUtcDateMs(attendanceDate);
  const diffDays = Math.floor((targetMs - startMs) / MS_PER_DAY) + 1;
  if (diffDays < 1) return null;
  if (totalDays !== null && totalDays !== undefined && diffDays > totalDays) {
    return null;
  }
  return diffDays;
};

const buildMotivation = (params: {
  tier: MotivationTier;
  musolliName: string;
  rank: number | null;
  totalParticipants: number;
  presentRate: number;
  gapToFirst: number;
  gapToSecond: number | null;
  gapToThird: number | null;
  leadOverNext: number | null;
}): IMusolliTrackMotivation => {
  const {
    tier,
    musolliName,
    rank,
    totalParticipants,
    presentRate,
    gapToFirst,
    gapToSecond,
    gapToThird,
    leadOverNext,
  } = params;

  switch (tier) {
    case "first":
      return {
        tier,
        headline: "মাশাআল্লাহ! আপনি বর্তমানে ১ম স্থানে রয়েছেন",
        message:
          leadOverNext !== null && leadOverNext > 0
            ? `অভিনন্দন ${musolliName}! ${toBanglaDigits(presentRate)}% উপস্থিতি নিয়ে আপনি ${toBanglaDigits(totalParticipants)} জন মুসল্লির মধ্যে শীর্ষে (#১) আছেন এবং পরবর্তী অবস্থানের চেয়ে ${toBanglaDigits(leadOverNext)} ওয়াক্ত এগিয়ে আছেন। ইখলাস ও নিয়মিত জামাতের এই ধারাবাহিকতা ধরে রাখুন—ইনশাআল্লাহ ১ম অবস্থান অটুট থাকবে।`
            : `অভিনন্দন ${musolliName}! ${toBanglaDigits(presentRate)}% উপস্থিতি নিয়ে আপনি বর্তমানে ১ম স্থানে আছেন। আল্লাহর সন্তুষ্টির নিয়তে ফজর ও প্রতিটি ওয়াক্তের জামাতে নিয়মিত উপস্থিত থেকে আপনার এই শ্রেষ্ঠ অবস্থান ধরে রাখুন।`,
        islamic_quote:
          "আল্লাহর কাছে সবচেয়ে প্রিয় আমল হলো যা নিয়মিত করা হয়, যদিও তা পরিমাণে অল্প হয়।",
        islamic_source: "সহিহ বুখারি ও সহিহ মুসলিম",
      };

    case "second":
      return {
        tier,
        headline: "দারুণ অগ্রগতি! আপনি ২য় স্থানে আছেন—১ম স্থান আর মাত্র কয়েক ধাপ দূরে",
        message:
          gapToFirst > 0
            ? `সাবাশ ${musolliName}! ${toBanglaDigits(presentRate)}% উপস্থিতি নিয়ে আপনি ২য় স্থানে রয়েছেন। ১ম স্থানে পৌঁছাতে আপনার প্রয়োজন মাত্র ${toBanglaDigits(gapToFirst)}টি অতিরিক্ত উপস্থিতি। প্রতিটি ওয়াক্তে তাকবীরে উলার সাথে জামাতে অংশ নিয়ে শীর্ষস্থানে উঠে আসুন!`
            : `মাশাআল্লাহ ${musolliName}! আপনি ২য় স্থানে রয়েছেন এবং ১ম স্থানের সমান উপস্থিতি অর্জন করেছেন। ধারাবাহিকতা বজায় রাখলে যেকোনো সময় ১ম স্থান আপনার হতে পারে!`,
        islamic_quote:
          "সৎকাজে তোমরা পরস্পর প্রতিযোগিতা করো এবং কল্যাণের পথে এগিয়ে যাও।",
        islamic_source: "সূরা আল-বাকারা, আয়াত ১৪৮",
      };

    case "third":
      return {
        tier,
        headline: "মাশাআল্লাহ! আপনি সেরা ৩-এ (#৩) আছেন—এবার ২য় ও ১ম স্থানের লক্ষ্য!",
        message: `চমৎকার চেষ্টা ${musolliName}! ${toBanglaDigits(presentRate)}% উপস্থিতির মাধ্যমে আপনি সেরা ৩ জনের মধ্যে ৩য় স্থান অর্জন করেছেন। ${
          gapToSecond !== null && gapToSecond > 0
            ? `২য় স্থানে উঠতে আর ${toBanglaDigits(gapToSecond)} ওয়াক্ত`
            : "২য় স্থান ছুঁতে খুব অল্প"
        } এবং ${
          gapToFirst > 0
            ? `১ম স্থানে পৌঁছাতে ${toBanglaDigits(gapToFirst)} ওয়াক্ত`
            : "১ম স্থানে উঠতে সামান্য"
        } নিয়মিত উপস্থিতি প্রয়োজন। এক ওয়াক্তও মিস না করে জামাতে আসুন—ইনশাআল্লাহ ২য় ও ১ম স্থান জয় করতে পারবেন!`,
        islamic_quote:
          "যে ব্যক্তি ফজর ও এশার নামাজ জামাতে আদায় করল, সে যেন সারা রাত ইবাদতে কাটাল।",
        islamic_source: "সহিহ মুসলিম, হাদিস নং ৬৫৬",
      };

    case "outside_top_three":
      return {
        tier,
        headline: "নিয়মিত জামাতে আসুন—সেরা ৩-এ জায়গা করে নেওয়ার সুযোগ এখনো আছে!",
        message: `${musolliName}, আপনি বর্তমানে ${
          rank !== null ? `#${toBanglaDigits(rank)}` : "তালিকায়"
        } (${toBanglaDigits(totalParticipants)} জনের মধ্যে) অবস্থানে আছেন এবং আপনার উপস্থিতির হার ${toBanglaDigits(presentRate)}%। ${
          gapToThird !== null && gapToThird > 0
            ? `সেরা ৩-এ (৩য় স্থানে) পৌঁছাতে মাত্র ${toBanglaDigits(gapToThird)} ওয়াক্ত উপস্থিতির ব্যবধান রয়েছে।`
            : "নিয়মিত উপস্থিত থাকলে খুব দ্রুতই সেরা ৩-এ জায়গা করে নিতে পারবেন।"
        } হতাশ না হয়ে আজ থেকেই প্রতিদিন ফজরসহ সকল ওয়াক্তে মসজিদে আসার দৃঢ় সংকল্প করুন—আল্লাহ আপনার প্রতিটি কদমে নেকি ও মর্যাদা বৃদ্ধি করবেন।`,
        islamic_quote:
          "রাতের অন্ধকারে যারা মসজিদের দিকে হেঁটে যায়, তাদের কিয়ামতের দিন পরিপূর্ণ নূরের সুসংবাদ দাও।",
        islamic_source: "সুনান আবু দাউদ ও তিরমিযি",
      };

    case "no_records":
    default:
      return {
        tier: "no_records",
        headline: "রিজালুল ফজর যাত্রা শুরু করুন—প্রতিদিন জামাতে উপস্থিত থাকুন!",
        message: `স্বাগতম ${musolliName}! এখনো আপনার কোনো নামাজের হাজিরা রেকর্ড হয়নি। নিয়মিত মসজিদে এসে জামাতের সাথে নামাজ আদায় শুরু করুন—প্রতিটি উপস্থিতি আপনাকে লিডারবোর্ডের শীর্ষে এবং আল্লাহর নৈকট্যে পৌঁছে দেবে।`,
        islamic_quote:
          "আর তোমরা সালাত কায়েম করো, যাকাত প্রদান করো এবং রুকুকারীদের সাথে (জামাতে) রুকু করো।",
        islamic_source: "সূরা আল-বাকারা, আয়াত ৪৩",
      };
  }
};

class Service {
  async trackMusolliById(params: {
    musolli_id: number;
    masjid_id?: string;
    from_date?: string;
    to_date?: string;
  }): Promise<IMusolliTrackerResponse> {
    const musolliFilter: Record<string, unknown> = {
      musolli_id: params.musolli_id,
    };
    if (params.masjid_id) {
      if (!Types.ObjectId.isValid(params.masjid_id)) {
        throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid masjid ID");
      }
      musolliFilter.masjid_id = new Types.ObjectId(params.masjid_id);
    }

    const musolli = await MusolliModel.findOne(musolliFilter).lean();
    if (!musolli) {
      throw new ApiError(
        HttpStatusCode.NOT_FOUND,
        "এই মুসল্লি আইডি দিয়ে কোনো তথ্য পাওয়া যায়নি।"
      );
    }

    const masjid = await MasjidModel.findById(musolli.masjid_id).lean();
    if (!masjid) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Masjid not found");
    }

    const rawWaqths =
      masjid.prayer_waqths && masjid.prayer_waqths.length > 0
        ? masjid.prayer_waqths
        : [PrayerWaqth.FAJR, PrayerWaqth.ISHA];
    const prayerWaqths = Array.from(new Set(rawWaqths));

    const sessionQuery: Record<string, unknown> = {
      masjid_id: masjid._id,
      prayer_waqth: { $in: prayerWaqths },
    };
    if (params.from_date || params.to_date) {
      const dateRange: Record<string, string> = {};
      if (params.from_date) dateRange.$gte = params.from_date;
      if (params.to_date) dateRange.$lte = params.to_date;
      sessionQuery.attendance_date = dateRange;
    }

    const [activeMusollis, sessions, prizes] = await Promise.all([
      MusolliModel.find({
        masjid_id: masjid._id,
        is_active: { $ne: false },
      })
        .sort({ serial: 1 })
        .lean(),
      AttendanceSessionModel.find(sessionQuery)
        .sort({ attendance_date: 1 })
        .lean(),
      PrizeModel.find({ masjid_id: masjid._id }).sort({ position: 1 }).lean(),
    ]);

    const orderedSessions = [...sessions].sort((a, b) => {
      const dateDiff = a.attendance_date.localeCompare(b.attendance_date);
      if (dateDiff !== 0) return dateDiff;
      return WAQTH_ORDER[a.prayer_waqth] - WAQTH_ORDER[b.prayer_waqth];
    });

    const sessionIds = orderedSessions.map((s) => s._id);
    const records =
      sessionIds.length > 0
        ? await AttendanceRecordModel.find({
            masjid_id: masjid._id,
            session_id: { $in: sessionIds },
          }).lean()
        : [];

    const waqthBySessionId = new Map<string, PrayerWaqth>();
    const recordedDatesSet = new Set<string>();
    for (const s of orderedSessions) {
      waqthBySessionId.set(s._id.toString(), s.prayer_waqth);
      recordedDatesSet.add(s.attendance_date);
    }

    // Aggregate counts per musolli for leaderboard ranking
    const countsByMusolli = new Map<
      number,
      { present: number; absent: number }
    >();
    const targetRecordBySession = new Map<string, AttendanceStatus>();

    for (const record of records) {
      if (!waqthBySessionId.has(record.session_id.toString())) continue;

      if (record.musolli_id === musolli.musolli_id) {
        targetRecordBySession.set(record.session_id.toString(), record.status);
      }

      const entry = countsByMusolli.get(record.musolli_id) || {
        present: 0,
        absent: 0,
      };
      if (record.status === AttendanceStatus.PRESENT) {
        entry.present += 1;
      } else if (record.status === AttendanceStatus.ABSENT) {
        entry.absent += 1;
      }
      countsByMusolli.set(record.musolli_id, entry);
    }

    const totalPossible = orderedSessions.length;

    const rankedList = activeMusollis.map((m) => {
      const c = countsByMusolli.get(m.musolli_id) || { present: 0, absent: 0 };
      const marked = c.present + c.absent;
      const percentage = marked > 0 ? Math.round((c.present / marked) * 100) : 0;
      return {
        musolli_id: m.musolli_id,
        serial: m.serial,
        name: m.name,
        total_present: c.present,
        total_absent: c.absent,
        total_marked: marked,
        attendance_percentage: percentage,
      };
    });

    rankedList.sort((a, b) => {
      if (b.total_present !== a.total_present) {
        return b.total_present - a.total_present;
      }
      if (b.attendance_percentage !== a.attendance_percentage) {
        return b.attendance_percentage - a.attendance_percentage;
      }
      return a.serial - b.serial;
    });

    // Compute target musolli's waqth breakdown, streaks, and daily history
    const summaryByWaqth: Partial<Record<PrayerWaqth, IWaqthSummary>> = {};
    for (const waqth of prayerWaqths) {
      summaryByWaqth[waqth] = { present: 0, absent: 0, unmarked: 0 };
    }

    const datesMap = new Map<
      string,
      Partial<Record<PrayerWaqth, AttendanceStatus>>
    >();

    let runningStreak = 0;
    let bestStreak = 0;

    for (const session of orderedSessions) {
      if (!datesMap.has(session.attendance_date)) {
        const initial: Partial<Record<PrayerWaqth, AttendanceStatus>> = {};
        for (const waqth of prayerWaqths) {
          initial[waqth] = AttendanceStatus.UNMARKED;
        }
        datesMap.set(session.attendance_date, initial);
      }

      const status =
        targetRecordBySession.get(session._id.toString()) ??
        AttendanceStatus.UNMARKED;

      datesMap.get(session.attendance_date)![session.prayer_waqth] = status;

      const bucket = summaryByWaqth[session.prayer_waqth]!;
      if (status === AttendanceStatus.PRESENT) {
        bucket.present += 1;
        runningStreak += 1;
        if (runningStreak > bestStreak) bestStreak = runningStreak;
      } else if (status === AttendanceStatus.ABSENT) {
        bucket.absent += 1;
        runningStreak = 0;
      } else {
        bucket.unmarked += 1;
      }
    }

    let totalPresent = 0;
    let totalAbsent = 0;
    let totalUnmarked = 0;
    for (const waqth of prayerWaqths) {
      totalPresent += summaryByWaqth[waqth]!.present;
      totalAbsent += summaryByWaqth[waqth]!.absent;
      totalUnmarked += summaryByWaqth[waqth]!.unmarked;
    }

    const totalMarked = totalPresent + totalAbsent;
    const presentRate =
      totalMarked > 0 ? Math.round((totalPresent / totalMarked) * 100) : 0;
    const absentRate = totalMarked > 0 ? 100 - presentRate : 0;
    const overallRegularityRate =
      totalPossible > 0 ? Math.round((totalPresent / totalPossible) * 100) : 0;

    let perfectDaysCount = 0;
    for (const dayAtt of Array.from(datesMap.values())) {
      const statuses = prayerWaqths.map(
        (w) => dayAtt[w] ?? AttendanceStatus.UNMARKED
      );
      if (
        statuses.length > 0 &&
        statuses.every((st) => st === AttendanceStatus.PRESENT)
      ) {
        perfectDaysCount += 1;
      }
    }

    const rankIndex = rankedList.findIndex(
      (item) => item.musolli_id === musolli.musolli_id
    );
    const rank = rankIndex >= 0 ? rankIndex + 1 : null;
    const totalParticipants = rankedList.length;

    const firstRanker = rankedList[0];
    const secondRanker = rankedList[1];
    const thirdRanker = rankedList[2];
    const nextRanker =
      rankIndex >= 0 && rankIndex + 1 < rankedList.length
        ? rankedList[rankIndex + 1]
        : undefined;

    const gapToFirst = firstRanker
      ? Math.max(0, firstRanker.total_present - totalPresent)
      : 0;
    const gapToSecond = secondRanker
      ? Math.max(0, secondRanker.total_present - totalPresent)
      : null;
    const gapToThird = thirdRanker
      ? Math.max(0, thirdRanker.total_present - totalPresent)
      : null;
    const leadOverNext = nextRanker
      ? Math.max(0, totalPresent - nextRanker.total_present)
      : null;

    let tier: MotivationTier = "outside_top_three";
    if (totalMarked === 0 && totalPossible === 0) {
      tier = "no_records";
    } else if (totalMarked === 0) {
      tier = "no_records";
    } else if (rank === 1) {
      tier = "first";
    } else if (rank === 2) {
      tier = "second";
    } else if (rank === 3) {
      tier = "third";
    } else {
      tier = "outside_top_three";
    }

    const motivation = buildMotivation({
      tier,
      musolliName: musolli.name,
      rank,
      totalParticipants,
      presentRate,
      gapToFirst,
      gapToSecond,
      gapToThird,
      leadOverNext,
    });

    const formattedPrizes: IMusolliTrackPrize[] = prizes.map((prize) => ({
      _id: prize._id,
      position: prize.position,
      title: prize.title,
      description: prize.description || "",
      winner_musolli_id: prize.winner_musolli_id ?? null,
      is_current_target: rank === prize.position,
    }));

    const topThree: IMusolliTopRankerPreview[] = rankedList
      .slice(0, 3)
      .map((item, idx) => ({
        rank: idx + 1,
        name: item.name,
        total_present: item.total_present,
        attendance_percentage: item.attendance_percentage,
        is_current_musolli: item.musolli_id === musolli.musolli_id,
      }));

    const totalProgramDays = calculateTotalProgramDays(
      masjid.starting_date,
      masjid.ending_date
    );

    const history: IMusolliTrackHistoryItem[] = Array.from(datesMap.entries())
      .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
      .map(([attendance_date, attendance]) => ({
        attendance_date,
        day_number: calculateDayNumber(
          attendance_date,
          masjid.starting_date,
          totalProgramDays
        ),
        attendance,
      }));

    return {
      masjid: {
        _id: masjid._id,
        name: masjid.name,
        address: masjid.address,
        city: masjid.city,
        country: masjid.country,
        starting_date: masjid.starting_date,
        ending_date: masjid.ending_date,
        prayer_waqths: prayerWaqths,
      },
      program_stats: {
        total_days: totalProgramDays,
        recorded_dates_count: recordedDatesSet.size,
        total_sessions_count: totalPossible,
      },
      musolli: {
        musolli_id: musolli.musolli_id,
        serial: musolli.serial,
        name: musolli.name,
        father_name: musolli.father_name,
        age: musolli.age ?? null,
        is_active: musolli.is_active ?? true,
      },
      prayer_waqths: prayerWaqths,
      standing: {
        rank,
        total_participants: totalParticipants,
        is_top_three: rank !== null && rank <= 3,
        tier,
        present_rate: presentRate,
        absent_rate: absentRate,
        overall_regularity_rate: overallRegularityRate,
        gap_to_first: gapToFirst,
        gap_to_second: gapToSecond,
        gap_to_third: gapToThird,
        lead_over_next: leadOverNext,
      },
      motivation,
      summary: {
        by_waqth: summaryByWaqth,
        total_present: totalPresent,
        total_absent: totalAbsent,
        total_unmarked: totalUnmarked,
        total_marked: totalMarked,
        total_possible: totalPossible,
        present_rate: presentRate,
        absent_rate: absentRate,
        current_streak: runningStreak,
        best_streak: bestStreak,
        perfect_days_count: perfectDaysCount,
      },
      prizes: formattedPrizes,
      top_three: topThree,
      history,
    };
  }
}

export const MusolliTrackerService = new Service();
