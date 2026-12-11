import { Types } from "mongoose";
import ApiError from "@/middlewares/error";
import { HttpStatusCode } from "@/lib/httpStatus";
import { PrayerWaqth } from "../masjid/masjid.interface";
import { MasjidModel } from "../masjid/masjid.model";
import { MusolliModel } from "../musolli/musolli.model";
import {
  AttendanceStatus,
  IAttendanceRecord,
  IAttendanceResultResponse,
  IBulkAttendancePayload,
  ICreateAttendanceSessionPayload,
  IDailyAttendanceRow,
  IDailyAttendanceSheet,
  ILeaderboardItem,
  IMarkAttendancePayload,
  IMasjidAttendanceHeader,
  IMusolliAttendanceHistory,
  IWaqthSummary,
} from "./attendance.interface";
import {
  AttendanceRecordModel,
  AttendanceSessionModel,
} from "./attendance.model";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const parseUtcDateMs = (dateStr: string): number => {
  const [year, month, day] = dateStr.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
};

const toUtcMidnightMs = (date: Date): number =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

const getTodayDateString = (): string => new Date().toISOString().slice(0, 10);

const calculateProgramDayInfo = (
  attendanceDate: string,
  startingDate?: Date,
  endingDate?: Date
): { day_number: number | null; total_days: number | null } => {
  if (!startingDate) {
    return { day_number: null, total_days: null };
  }

  const startMs = toUtcMidnightMs(new Date(startingDate));
  const targetMs = parseUtcDateMs(attendanceDate);

  let totalDays: number | null = null;
  if (endingDate) {
    const endMs = toUtcMidnightMs(new Date(endingDate));
    if (endMs >= startMs) {
      totalDays = Math.floor((endMs - startMs) / MS_PER_DAY) + 1;
    }
  }

  const diffDays = Math.floor((targetMs - startMs) / MS_PER_DAY) + 1;
  const isWithinRange =
    diffDays >= 1 && (totalDays === null || diffDays <= totalDays);

  return {
    day_number: isWithinRange ? diffDays : null,
    total_days: totalDays,
  };
};

class Service {
  private async getMasjidWithWaqths(masjidId: string): Promise<{
    masjidHeader: IMasjidAttendanceHeader;
    prayerWaqths: PrayerWaqth[];
    masjidObjectId: Types.ObjectId;
  }> {
    if (!Types.ObjectId.isValid(masjidId)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid masjid ID");
    }

    const masjid = await MasjidModel.findById(masjidId).lean();
    if (!masjid) {
      throw new ApiError(HttpStatusCode.NOT_FOUND, "Masjid not found");
    }

    const rawWaqths =
      masjid.prayer_waqths && masjid.prayer_waqths.length > 0
        ? masjid.prayer_waqths
        : [PrayerWaqth.FAJR, PrayerWaqth.ISHA];

    const prayerWaqths = Array.from(new Set(rawWaqths));

    const masjidHeader: IMasjidAttendanceHeader = {
      _id: masjid._id,
      name: masjid.name,
      address: masjid.address,
      city: masjid.city,
      country: masjid.country,
      starting_date: masjid.starting_date,
      ending_date: masjid.ending_date,
      prayer_waqths: prayerWaqths,
    };

    return {
      masjidHeader,
      prayerWaqths,
      masjidObjectId: masjid._id,
    };
  }

  private assertWaqthAllowed(
    waqth: PrayerWaqth,
    allowedWaqths: PrayerWaqth[]
  ): void {
    if (!allowedWaqths.includes(waqth)) {
      throw new ApiError(
        HttpStatusCode.BAD_REQUEST,
        `Prayer waqth '${waqth}' is not configured for this masjid. Allowed waqths: ${allowedWaqths.join(", ")}`
      );
    }
  }

  private async getOrCreateSession(
    masjidObjectId: Types.ObjectId,
    attendanceDate: string,
    prayerWaqth: PrayerWaqth
  ) {
    return AttendanceSessionModel.findOneAndUpdate(
      {
        masjid_id: masjidObjectId,
        attendance_date: attendanceDate,
        prayer_waqth: prayerWaqth,
      },
      {
        $setOnInsert: {
          masjid_id: masjidObjectId,
          attendance_date: attendanceDate,
          prayer_waqth: prayerWaqth,
        },
      },
      {
        upsert: true,
        new: true,
      }
    );
  }

  async createOrGetSessions(payload: ICreateAttendanceSessionPayload) {
    const { masjid_id, attendance_date, prayer_waqth, initialize_records } =
      payload;

    const { masjidObjectId, prayerWaqths } =
      await this.getMasjidWithWaqths(masjid_id);

    const targetWaqths = prayer_waqth ? [prayer_waqth] : prayerWaqths;
    targetWaqths.forEach((w) => this.assertWaqthAllowed(w, prayerWaqths));

    const sessions = await Promise.all(
      targetWaqths.map((waqth) =>
        this.getOrCreateSession(masjidObjectId, attendance_date, waqth)
      )
    );

    if (initialize_records) {
      const activeMusollis = await MusolliModel.find({
        masjid_id: masjidObjectId,
        is_active: { $ne: false },
      })
        .select("musolli_id")
        .lean();

      if (activeMusollis.length > 0) {
        const bulkOps = sessions.flatMap((session) =>
          activeMusollis.map((m) => ({
            updateOne: {
              filter: {
                session_id: session._id,
                musolli_id: m.musolli_id,
              },
              update: {
                $setOnInsert: {
                  masjid_id: masjidObjectId,
                  session_id: session._id,
                  musolli_id: m.musolli_id,
                  status: AttendanceStatus.UNMARKED,
                },
              },
              upsert: true,
            },
          }))
        );

        await AttendanceRecordModel.bulkWrite(bulkOps);
      }
    }

    return sessions.map((s) => ({
      _id: s._id,
      masjid_id: s.masjid_id,
      attendance_date: s.attendance_date,
      prayer_waqth: s.prayer_waqth,
    }));
  }

  async getSessions(filters: {
    masjid_id: string;
    attendance_date?: string;
    from_date?: string;
    to_date?: string;
    prayer_waqth?: PrayerWaqth;
  }) {
    const { masjidObjectId, prayerWaqths } = await this.getMasjidWithWaqths(
      filters.masjid_id
    );

    if (filters.prayer_waqth) {
      this.assertWaqthAllowed(filters.prayer_waqth, prayerWaqths);
    }

    const query: Record<string, unknown> = {
      masjid_id: masjidObjectId,
      prayer_waqth: filters.prayer_waqth
        ? filters.prayer_waqth
        : { $in: prayerWaqths },
    };

    if (filters.attendance_date) {
      query.attendance_date = filters.attendance_date;
    } else if (filters.from_date || filters.to_date) {
      const dateRange: Record<string, string> = {};
      if (filters.from_date) dateRange.$gte = filters.from_date;
      if (filters.to_date) dateRange.$lte = filters.to_date;
      query.attendance_date = dateRange;
    }

    const sessions = await AttendanceSessionModel.find(query)
      .sort({ attendance_date: -1, prayer_waqth: 1 })
      .lean();

    if (sessions.length === 0) {
      return [];
    }

    const totalActiveMusollis = await MusolliModel.countDocuments({
      masjid_id: masjidObjectId,
      is_active: { $ne: false },
    });

    const sessionIds = sessions.map((s) => s._id);
    const aggregatedCounts = await AttendanceRecordModel.aggregate<{
      _id: { session_id: Types.ObjectId; status: AttendanceStatus };
      count: number;
    }>([
      { $match: { session_id: { $in: sessionIds } } },
      {
        $group: {
          _id: { session_id: "$session_id", status: "$status" },
          count: { $sum: 1 },
        },
      },
    ]);

    const countsMap = new Map<string, { present: number; absent: number }>();
    for (const item of aggregatedCounts) {
      const key = item._id.session_id.toString();
      const entry = countsMap.get(key) || { present: 0, absent: 0 };
      if (item._id.status === AttendanceStatus.PRESENT) {
        entry.present = item.count;
      } else if (item._id.status === AttendanceStatus.ABSENT) {
        entry.absent = item.count;
      }
      countsMap.set(key, entry);
    }

    return sessions.map((session) => {
      const counts = countsMap.get(session._id.toString()) || {
        present: 0,
        absent: 0,
      };
      return {
        _id: session._id,
        masjid_id: session.masjid_id,
        attendance_date: session.attendance_date,
        prayer_waqth: session.prayer_waqth,
        summary: {
          present: counts.present,
          absent: counts.absent,
          unmarked: Math.max(
            0,
            totalActiveMusollis - counts.present - counts.absent
          ),
        },
      };
    });
  }

  async deleteSession(sessionId: string): Promise<void> {
    if (!Types.ObjectId.isValid(sessionId)) {
      throw new ApiError(HttpStatusCode.BAD_REQUEST, "Invalid session ID");
    }

    const session = await AttendanceSessionModel.findByIdAndDelete(sessionId);
    if (!session) {
      throw new ApiError(
        HttpStatusCode.NOT_FOUND,
        "Attendance session not found"
      );
    }

    await AttendanceRecordModel.deleteMany({ session_id: session._id });
  }

  async getDailyAttendanceSheet(params: {
    masjid_id: string;
    attendance_date?: string;
    search?: string;
  }): Promise<IDailyAttendanceSheet> {
    const targetDate = params.attendance_date || getTodayDateString();
    const { masjidHeader, prayerWaqths, masjidObjectId } =
      await this.getMasjidWithWaqths(params.masjid_id);

    const [musollis, sessions] = await Promise.all([
      MusolliModel.find({
        masjid_id: masjidObjectId,
        is_active: { $ne: false },
      })
        .sort({ serial: 1 })
        .lean(),
      AttendanceSessionModel.find({
        masjid_id: masjidObjectId,
        attendance_date: targetDate,
        prayer_waqth: { $in: prayerWaqths },
      }).lean(),
    ]);

    const sessionByWaqth = new Map<PrayerWaqth, Types.ObjectId>();
    const waqthBySessionId = new Map<string, PrayerWaqth>();
    for (const session of sessions) {
      sessionByWaqth.set(session.prayer_waqth, session._id);
      waqthBySessionId.set(session._id.toString(), session.prayer_waqth);
    }

    const sessionIds = sessions.map((s) => s._id);
    const records =
      sessionIds.length > 0
        ? await AttendanceRecordModel.find({
            masjid_id: masjidObjectId,
            session_id: { $in: sessionIds },
          }).lean()
        : [];

    // Map<musolli_id, Partial<Record<PrayerWaqth, AttendanceStatus>>>
    const statusByMusolli = new Map<
      number,
      Partial<Record<PrayerWaqth, AttendanceStatus>>
    >();
    for (const record of records) {
      const waqth = waqthBySessionId.get(record.session_id.toString());
      if (!waqth) continue;
      const existing = statusByMusolli.get(record.musolli_id) || {};
      existing[waqth] = record.status;
      statusByMusolli.set(record.musolli_id, existing);
    }

    // Initialize dynamic summary per waqth across all active musollis
    const summaryByWaqth: Partial<Record<PrayerWaqth, IWaqthSummary>> = {};
    for (const waqth of prayerWaqths) {
      summaryByWaqth[waqth] = {
        present: 0,
        absent: 0,
        unmarked: 0,
      };
    }

    const allRows: IDailyAttendanceRow[] = musollis.map((musolli) => {
      const musolliStatuses = statusByMusolli.get(musolli.musolli_id) || {};
      const attendance: Partial<Record<PrayerWaqth, AttendanceStatus>> = {};

      for (const waqth of prayerWaqths) {
        const status = musolliStatuses[waqth] ?? AttendanceStatus.UNMARKED;
        attendance[waqth] = status;

        const bucket = summaryByWaqth[waqth]!;
        if (status === AttendanceStatus.PRESENT) {
          bucket.present += 1;
        } else if (status === AttendanceStatus.ABSENT) {
          bucket.absent += 1;
        } else {
          bucket.unmarked += 1;
        }
      }

      return {
        musolli_id: musolli.musolli_id,
        serial: musolli.serial,
        name: musolli.name,
        father_name: musolli.father_name,
        age: musolli.age ?? null,
        attendance,
      };
    });

    const searchTerm = params.search?.trim().toLowerCase();
    const filteredRows = searchTerm
      ? allRows.filter(
          (row) =>
            row.name.toLowerCase().includes(searchTerm) ||
            row.father_name.toLowerCase().includes(searchTerm) ||
            String(row.serial).includes(searchTerm)
        )
      : allRows;

    const { day_number, total_days } = calculateProgramDayInfo(
      targetDate,
      masjidHeader.starting_date,
      masjidHeader.ending_date
    );

    const orderedSessions = prayerWaqths
      .filter((w) => sessionByWaqth.has(w))
      .map((w) => ({
        _id: sessionByWaqth.get(w)!,
        prayer_waqth: w,
        attendance_date: targetDate,
      }));

    return {
      masjid: masjidHeader,
      attendance_date: targetDate,
      day_number,
      total_days,
      prayer_waqths: prayerWaqths,
      sessions: orderedSessions,
      summary: {
        total_musolli: allRows.length,
        by_waqth: summaryByWaqth,
      },
      rows: filteredRows,
    };
  }

  async markAttendance(payload: IMarkAttendancePayload): Promise<
    IAttendanceRecord & {
      attendance_date: string;
      prayer_waqth: PrayerWaqth;
    }
  > {
    const { masjid_id, attendance_date, prayer_waqth, musolli_id, status } =
      payload;

    const { masjidObjectId, prayerWaqths } =
      await this.getMasjidWithWaqths(masjid_id);
    this.assertWaqthAllowed(prayer_waqth, prayerWaqths);

    const musolli = await MusolliModel.findOne({
      masjid_id: masjidObjectId,
      musolli_id,
      is_active: { $ne: false },
    }).lean();

    if (!musolli) {
      throw new ApiError(
        HttpStatusCode.NOT_FOUND,
        "Active musolli not found in this masjid"
      );
    }

    const session = await this.getOrCreateSession(
      masjidObjectId,
      attendance_date,
      prayer_waqth
    );

    const record = await AttendanceRecordModel.findOneAndUpdate(
      {
        session_id: session._id,
        musolli_id,
      },
      {
        $set: {
          masjid_id: masjidObjectId,
          session_id: session._id,
          musolli_id,
          status,
        },
      },
      {
        upsert: true,
        new: true,
      }
    );

    return {
      masjid_id: record.masjid_id,
      session_id: record.session_id,
      musolli_id: record.musolli_id,
      status: record.status,
      attendance_date,
      prayer_waqth,
    };
  }

  async bulkMarkAttendance(payload: IBulkAttendancePayload): Promise<{
    masjid_id: Types.ObjectId;
    attendance_date: string;
    updated_count: number;
    sessions: {
      _id: Types.ObjectId;
      prayer_waqth: PrayerWaqth;
    }[];
  }> {
    const { masjid_id, attendance_date, prayer_waqth, records } = payload;

    const { masjidObjectId, prayerWaqths } =
      await this.getMasjidWithWaqths(masjid_id);

    const resolvedItems = records.map((item) => {
      const targetWaqth = item.prayer_waqth ?? prayer_waqth;
      if (!targetWaqth) {
        throw new ApiError(
          HttpStatusCode.BAD_REQUEST,
          "prayer_waqth is required"
        );
      }
      this.assertWaqthAllowed(targetWaqth, prayerWaqths);
      return {
        musolli_id: item.musolli_id,
        status: item.status,
        prayer_waqth: targetWaqth,
      };
    });

    const requestedMusolliIds = Array.from(
      new Set(resolvedItems.map((item) => item.musolli_id))
    );

    const existingMusollis = await MusolliModel.find({
      masjid_id: masjidObjectId,
      musolli_id: { $in: requestedMusolliIds },
      is_active: { $ne: false },
    })
      .select("musolli_id")
      .lean();

    const validMusolliSet = new Set(existingMusollis.map((m) => m.musolli_id));
    const missingMusolliIds = requestedMusolliIds.filter(
      (id) => !validMusolliSet.has(id)
    );

    if (missingMusolliIds.length > 0) {
      throw new ApiError(
        HttpStatusCode.NOT_FOUND,
        `Active musolli(s) not found in this masjid: ${missingMusolliIds.join(", ")}`
      );
    }

    const uniqueWaqths = Array.from(
      new Set(resolvedItems.map((item) => item.prayer_waqth))
    );

    const sessionMap = new Map<PrayerWaqth, Types.ObjectId>();
    const sessionsList: { _id: Types.ObjectId; prayer_waqth: PrayerWaqth }[] =
      [];

    for (const waqth of uniqueWaqths) {
      const session = await this.getOrCreateSession(
        masjidObjectId,
        attendance_date,
        waqth
      );
      sessionMap.set(waqth, session._id);
      sessionsList.push({ _id: session._id, prayer_waqth: waqth });
    }

    const bulkOps = resolvedItems.map((item) => {
      const sessionId = sessionMap.get(item.prayer_waqth)!;
      return {
        updateOne: {
          filter: {
            session_id: sessionId,
            musolli_id: item.musolli_id,
          },
          update: {
            $set: {
              masjid_id: masjidObjectId,
              session_id: sessionId,
              musolli_id: item.musolli_id,
              status: item.status,
            },
          },
          upsert: true,
        },
      };
    });

    await AttendanceRecordModel.bulkWrite(bulkOps);

    return {
      masjid_id: masjidObjectId,
      attendance_date,
      updated_count: resolvedItems.length,
      sessions: sessionsList,
    };
  }

  async getAttendanceResult(params: {
    masjid_id: string;
    from_date?: string;
    to_date?: string;
  }): Promise<IAttendanceResultResponse> {
    const { masjidHeader, prayerWaqths, masjidObjectId } =
      await this.getMasjidWithWaqths(params.masjid_id);

    const sessionQuery: Record<string, unknown> = {
      masjid_id: masjidObjectId,
      prayer_waqth: { $in: prayerWaqths },
    };

    if (params.from_date || params.to_date) {
      const dateRange: Record<string, string> = {};
      if (params.from_date) dateRange.$gte = params.from_date;
      if (params.to_date) dateRange.$lte = params.to_date;
      sessionQuery.attendance_date = dateRange;
    }

    const [musollis, sessions] = await Promise.all([
      MusolliModel.find({
        masjid_id: masjidObjectId,
        is_active: { $ne: false },
      })
        .sort({ serial: 1 })
        .lean(),
      AttendanceSessionModel.find(sessionQuery).lean(),
    ]);

    const waqthBySessionId = new Map<string, PrayerWaqth>();
    const sessionsCountByWaqth: Partial<Record<PrayerWaqth, number>> = {};
    const recordedDatesSet = new Set<string>();

    for (const waqth of prayerWaqths) {
      sessionsCountByWaqth[waqth] = 0;
    }

    for (const session of sessions) {
      waqthBySessionId.set(session._id.toString(), session.prayer_waqth);
      recordedDatesSet.add(session.attendance_date);
      sessionsCountByWaqth[session.prayer_waqth] =
        (sessionsCountByWaqth[session.prayer_waqth] || 0) + 1;
    }

    const sessionIds = sessions.map((s) => s._id);
    const records =
      sessionIds.length > 0
        ? await AttendanceRecordModel.find({
            masjid_id: masjidObjectId,
            session_id: { $in: sessionIds },
          }).lean()
        : [];

    // Map<musolli_id, Partial<Record<PrayerWaqth, { present: number; absent: number }>>>
    const countsByMusolli = new Map<
      number,
      Partial<Record<PrayerWaqth, { present: number; absent: number }>>
    >();

    for (const record of records) {
      const waqth = waqthBySessionId.get(record.session_id.toString());
      if (!waqth) continue;

      const musolliMap = countsByMusolli.get(record.musolli_id) || {};
      const waqthCounts = musolliMap[waqth] || { present: 0, absent: 0 };

      if (record.status === AttendanceStatus.PRESENT) {
        waqthCounts.present += 1;
      } else if (record.status === AttendanceStatus.ABSENT) {
        waqthCounts.absent += 1;
      }

      musolliMap[waqth] = waqthCounts;
      countsByMusolli.set(record.musolli_id, musolliMap);
    }

    const totalPossible = sessions.length;

    const leaderboard: ILeaderboardItem[] = musollis.map((musolli) => {
      const musolliCounts = countsByMusolli.get(musolli.musolli_id) || {};
      const byWaqth: Partial<Record<PrayerWaqth, IWaqthSummary>> = {};

      let totalPresent = 0;
      let totalAbsent = 0;

      for (const waqth of prayerWaqths) {
        const waqthTotalSessions = sessionsCountByWaqth[waqth] || 0;
        const c = musolliCounts[waqth] || { present: 0, absent: 0 };
        const unmarked = Math.max(0, waqthTotalSessions - c.present - c.absent);

        byWaqth[waqth] = {
          present: c.present,
          absent: c.absent,
          unmarked,
        };

        totalPresent += c.present;
        totalAbsent += c.absent;
      }

      const totalMarked = totalPresent + totalAbsent;
      const attendancePercentage =
        totalMarked > 0 ? Math.round((totalPresent / totalMarked) * 100) : 0;

      return {
        musolli_id: musolli.musolli_id,
        serial: musolli.serial,
        name: musolli.name,
        father_name: musolli.father_name,
        age: musolli.age ?? null,
        by_waqth: byWaqth,
        total_present: totalPresent,
        total_absent: totalAbsent,
        total_marked: totalMarked,
        total_possible: totalPossible,
        attendance_percentage: attendancePercentage,
      };
    });

    leaderboard.sort((a, b) => {
      if (b.total_present !== a.total_present) {
        return b.total_present - a.total_present;
      }
      if (b.attendance_percentage !== a.attendance_percentage) {
        return b.attendance_percentage - a.attendance_percentage;
      }
      return a.serial - b.serial;
    });

    return {
      masjid: masjidHeader,
      prayer_waqths: prayerWaqths,
      recorded_dates_count: recordedDatesSet.size,
      total_sessions_count: totalPossible,
      total_musolli: musollis.length,
      leaderboard,
    };
  }

  async getMusolliAttendanceHistory(params: {
    masjid_id: string;
    musolli_id: number;
    from_date?: string;
    to_date?: string;
  }): Promise<IMusolliAttendanceHistory> {
    const { masjidHeader, prayerWaqths, masjidObjectId } =
      await this.getMasjidWithWaqths(params.masjid_id);

    const musolli = await MusolliModel.findOne({
      masjid_id: masjidObjectId,
      musolli_id: params.musolli_id,
    }).lean();

    if (!musolli) {
      throw new ApiError(
        HttpStatusCode.NOT_FOUND,
        "Musolli not found in this masjid"
      );
    }

    const sessionQuery: Record<string, unknown> = {
      masjid_id: masjidObjectId,
      prayer_waqth: { $in: prayerWaqths },
    };

    if (params.from_date || params.to_date) {
      const dateRange: Record<string, string> = {};
      if (params.from_date) dateRange.$gte = params.from_date;
      if (params.to_date) dateRange.$lte = params.to_date;
      sessionQuery.attendance_date = dateRange;
    }

    const sessions = await AttendanceSessionModel.find(sessionQuery)
      .sort({ attendance_date: 1 })
      .lean();

    const sessionIds = sessions.map((s) => s._id);
    const records =
      sessionIds.length > 0
        ? await AttendanceRecordModel.find({
            masjid_id: masjidObjectId,
            musolli_id: params.musolli_id,
            session_id: { $in: sessionIds },
          }).lean()
        : [];

    const recordBySessionId = new Map<string, AttendanceStatus>();
    for (const record of records) {
      recordBySessionId.set(record.session_id.toString(), record.status);
    }

    const datesMap = new Map<
      string,
      Partial<Record<PrayerWaqth, AttendanceStatus>>
    >();
    const summaryByWaqth: Partial<Record<PrayerWaqth, IWaqthSummary>> = {};

    for (const waqth of prayerWaqths) {
      summaryByWaqth[waqth] = { present: 0, absent: 0, unmarked: 0 };
    }

    for (const session of sessions) {
      if (!datesMap.has(session.attendance_date)) {
        const initial: Partial<Record<PrayerWaqth, AttendanceStatus>> = {};
        for (const waqth of prayerWaqths) {
          initial[waqth] = AttendanceStatus.UNMARKED;
        }
        datesMap.set(session.attendance_date, initial);
      }

      const dayAttendance = datesMap.get(session.attendance_date)!;
      const status =
        recordBySessionId.get(session._id.toString()) ??
        AttendanceStatus.UNMARKED;
      dayAttendance[session.prayer_waqth] = status;

      const bucket = summaryByWaqth[session.prayer_waqth]!;
      if (status === AttendanceStatus.PRESENT) {
        bucket.present += 1;
      } else if (status === AttendanceStatus.ABSENT) {
        bucket.absent += 1;
      } else {
        bucket.unmarked += 1;
      }
    }

    let totalPresent = 0;
    let totalAbsent = 0;
    for (const waqth of prayerWaqths) {
      totalPresent += summaryByWaqth[waqth]!.present;
      totalAbsent += summaryByWaqth[waqth]!.absent;
    }

    const totalMarked = totalPresent + totalAbsent;
    const attendancePercentage =
      totalMarked > 0 ? Math.round((totalPresent / totalMarked) * 100) : 0;

    const history = Array.from(datesMap.entries()).map(
      ([attendance_date, attendance]) => ({
        attendance_date,
        attendance,
      })
    );

    return {
      masjid: masjidHeader,
      musolli: {
        musolli_id: musolli.musolli_id,
        serial: musolli.serial,
        name: musolli.name,
        father_name: musolli.father_name,
        age: musolli.age ?? null,
      },
      prayer_waqths: prayerWaqths,
      summary: {
        by_waqth: summaryByWaqth,
        total_present: totalPresent,
        total_absent: totalAbsent,
        total_marked: totalMarked,
        total_possible: sessions.length,
        attendance_percentage: attendancePercentage,
      },
      history,
    };
  }
}

export const AttendanceService = new Service();
