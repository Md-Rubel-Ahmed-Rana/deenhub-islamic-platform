import crypto from "crypto";
import { RijalulFazrSheetModel } from "./rijalul-fazr.model";
import {
  IDayPrayerRecord,
  IMusolli,
  IMusolliResultSummary,
  PrayerStatus,
} from "./rijalul-fazr.interface";

const DEFAULT_SYNC_ID = "mohammadia-masjid-2026";
const DEFAULT_DATE = "15/12/2026";

const getOrCreateSheet = async (syncId = DEFAULT_SYNC_ID) => {
  const cleanSyncId = syncId.trim() || DEFAULT_SYNC_ID;
  let sheet = await RijalulFazrSheetModel.findOne({ syncId: cleanSyncId });

  if (!sheet) {
    sheet = await RijalulFazrSheetModel.create({
      syncId: cleanSyncId,
      mosqueName: "মোহাম্মদিয়া মসজিদ",
      programTitle: "রিজালুল ফজর - ৪০ দিন",
      startDate: DEFAULT_DATE,
      totalDays: 40,
      musollis: [],
      attendance: {},
    });
  }

  return sheet;
};

const reindexSerials = (musollis: IMusolli[]): IMusolli[] => {
  return musollis.map((m, idx) => ({
    ...m,
    serial: idx + 1,
  }));
};

const getAttendanceByDate = async (
  date = DEFAULT_DATE,
  syncId = DEFAULT_SYNC_ID
) => {
  const sheet = await getOrCreateSheet(syncId);
  const targetDate = date.trim() || DEFAULT_DATE;
  const dayRecords = (sheet.attendance?.[targetDate] || {}) as Record<
    string,
    IDayPrayerRecord
  >;

  const rows = sheet.musollis
    .filter((m) => m.isActive !== false)
    .map((m) => {
      const plain =
        typeof (m as any).toObject === "function" ? (m as any).toObject() : m;
      const record = dayRecords[plain.id] || { fajr: null, esha: null };

      return {
        id: plain.id,
        serial: plain.serial,
        name: plain.name,
        fatherName: plain.fatherName,
        age: plain.age,
        isActive: plain.isActive !== false,
        date: targetDate,
        fajr: record.fajr ?? null,
        esha: record.esha ?? null,
      };
    });

  const fajrPresentCount = rows.filter((r) => r.fajr === "present").length;
  const eshaPresentCount = rows.filter((r) => r.esha === "present").length;

  return {
    syncId: sheet.syncId,
    mosqueName: sheet.mosqueName,
    programTitle: sheet.programTitle,
    date: targetDate,
    summary: {
      totalMusolli: rows.length,
      fajrPresent: fajrPresentCount,
      eshaPresent: eshaPresentCount,
    },
    rows,
  };
};

const getResultSummary = async (syncId = DEFAULT_SYNC_ID) => {
  const sheet = await getOrCreateSheet(syncId);
  const attendanceMap = sheet.attendance || {};
  const dates = Object.keys(attendanceMap);

  const leaderboard: IMusolliResultSummary[] = sheet.musollis
    .filter((m) => m.isActive !== false)
    .map((m) => {
      let fajrPresent = 0;
      let eshaPresent = 0;
      let totalMarked = 0;

      for (const dateKey of dates) {
        const rec = attendanceMap[dateKey]?.[m.id];
        if (!rec) continue;
        if (rec.fajr === "present") fajrPresent += 1;
        if (rec.esha === "present") eshaPresent += 1;
        if (rec.fajr === "present" || rec.fajr === "absent") totalMarked += 1;
        if (rec.esha === "present" || rec.esha === "absent") totalMarked += 1;
      }

      const totalPresent = fajrPresent + eshaPresent;
      const attendancePercentage =
        totalMarked > 0
          ? Number(((totalPresent / totalMarked) * 100).toFixed(1))
          : 0;

      return {
        musolliId: m.id,
        serial: m.serial,
        name: m.name,
        fatherName: m.fatherName,
        age: m.age,
        fajrPresent,
        eshaPresent,
        totalPresent,
        totalMarked,
        attendancePercentage,
      };
    })
    .sort((a, b) => b.totalPresent - a.totalPresent || a.serial - b.serial);

  return {
    syncId: sheet.syncId,
    mosqueName: sheet.mosqueName,
    programTitle: sheet.programTitle,
    startDate: sheet.startDate,
    totalDays: sheet.totalDays,
    recordedDatesCount: dates.length,
    totalMusolli: leaderboard.length,
    leaderboard,
  };
};

// ---------------- ADMIN MUSOLLI SERVICES ----------------

const addMusolli = async (payload: {
  syncId?: string;
  name: string;
  fatherName?: string;
  age?: number | null;
}) => {
  const sheet = await getOrCreateSheet(payload.syncId);
  const newMusolli: IMusolli = {
    id: `musolli_${crypto.randomUUID().slice(0, 8)}`,
    serial: sheet.musollis.length + 1,
    name: payload.name.trim(),
    fatherName: (payload.fatherName || "").trim(),
    age: payload.age ?? null,
    isActive: true,
  };

  sheet.musollis.push(newMusolli);
  sheet.musollis = reindexSerials(sheet.musollis);
  sheet.markModified("musollis");
  await sheet.save();

  return newMusolli;
};

const updateMusolli = async (
  musolliId: string,
  payload: {
    syncId?: string;
    name?: string;
    fatherName?: string;
    age?: number | null;
    isActive?: boolean;
  }
) => {
  const sheet = await getOrCreateSheet(payload.syncId);
  const subdoc = sheet.musollis.find((m) => m.id === musolliId);

  if (!subdoc) {
    throw new Error("Musolli not found");
  }

  if (payload.name !== undefined) {
    subdoc.name = payload.name.trim();
  }
  if (payload.fatherName !== undefined) {
    subdoc.fatherName = payload.fatherName.trim();
  }
  if (payload.age !== undefined) {
    subdoc.age = payload.age;
  }
  if (payload.isActive !== undefined) {
    subdoc.isActive = payload.isActive;
  }

  sheet.markModified("musollis");
  await sheet.save();

  return typeof (subdoc as any).toObject === "function"
    ? (subdoc as any).toObject()
    : subdoc;
};

const removeMusolli = async (musolliId: string, syncId = DEFAULT_SYNC_ID) => {
  const sheet = await getOrCreateSheet(syncId);
  const exists = sheet.musollis.some((m) => m.id === musolliId);

  if (!exists) {
    throw new Error("Musolli not found");
  }

  sheet.musollis = reindexSerials(
    sheet.musollis.filter((m) => m.id !== musolliId)
  );
  sheet.markModified("musollis");
  await sheet.save();

  return { deletedId: musolliId };
};

// ---------------- ADMIN ATTENDANCE SERVICES ----------------

const updateSingleAttendance = async (payload: {
  syncId?: string;
  date?: string;
  musolliId: string;
  fajr?: PrayerStatus;
  esha?: PrayerStatus;
}) => {
  const sheet = await getOrCreateSheet(payload.syncId);
  const targetDate = (payload.date || DEFAULT_DATE).trim();

  const musolliExists = sheet.musollis.some((m) => m.id === payload.musolliId);
  if (!musolliExists) {
    throw new Error("Musolli not found");
  }

  const attendanceObj = { ...(sheet.attendance || {}) };
  const dayObj = { ...(attendanceObj[targetDate] || {}) };
  const prevRecord = dayObj[payload.musolliId] || { fajr: null, esha: null };

  dayObj[payload.musolliId] = {
    fajr: payload.fajr !== undefined ? payload.fajr : prevRecord.fajr,
    esha: payload.esha !== undefined ? payload.esha : prevRecord.esha,
  };

  attendanceObj[targetDate] = dayObj;
  sheet.attendance = attendanceObj;
  sheet.markModified("attendance");
  await sheet.save();

  return {
    date: targetDate,
    musolliId: payload.musolliId,
    record: dayObj[payload.musolliId],
  };
};

const bulkUpdateAttendance = async (payload: {
  syncId?: string;
  date?: string;
  prayer: "fajr" | "esha";
  status: PrayerStatus;
}) => {
  const sheet = await getOrCreateSheet(payload.syncId);
  const targetDate = (payload.date || DEFAULT_DATE).trim();

  const attendanceObj = { ...(sheet.attendance || {}) };
  const dayObj = { ...(attendanceObj[targetDate] || {}) };

  for (const m of sheet.musollis) {
    if (m.isActive === false) continue;
    const prev = dayObj[m.id] || { fajr: null, esha: null };
    dayObj[m.id] = {
      ...prev,
      [payload.prayer]: payload.status,
    };
  }

  attendanceObj[targetDate] = dayObj;
  sheet.attendance = attendanceObj;
  sheet.markModified("attendance");
  await sheet.save();

  return {
    date: targetDate,
    prayer: payload.prayer,
    status: payload.status,
    updatedCount: sheet.musollis.filter((m) => m.isActive !== false).length,
  };
};

export const RijalulFazrService = {
  getAttendanceByDate,
  getResultSummary,
  addMusolli,
  updateMusolli,
  removeMusolli,
  updateSingleAttendance,
  bulkUpdateAttendance,
};
