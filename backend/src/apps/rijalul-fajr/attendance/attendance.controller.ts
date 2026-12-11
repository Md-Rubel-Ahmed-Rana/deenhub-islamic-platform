import BaseController from "@/shared/baseController";
import { HttpStatusCode } from "@/lib/httpStatus";
import { PrayerWaqth } from "../masjid/masjid.interface";
import { AttendanceService } from "./attendance.service";

class Controller extends BaseController {
  getDailyAttendanceSheet = this.catchAsync(async (req, res) => {
    const { masjid_id, attendance_date, search } = req.query as {
      masjid_id: string;
      attendance_date?: string;
      search?: string;
    };

    const data = await AttendanceService.getDailyAttendanceSheet({
      masjid_id,
      attendance_date,
      search,
    });

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Daily attendance sheet retrieved successfully",
      data,
    });
  });

  createOrGetSessions = this.catchAsync(async (req, res) => {
    const data = await AttendanceService.createOrGetSessions(req.body);

    this.sendResponse(res, {
      statusCode: HttpStatusCode.CREATED,
      success: true,
      message: "Attendance session(s) ready",
      data,
    });
  });

  getSessions = this.catchAsync(async (req, res) => {
    const { masjid_id, attendance_date, from_date, to_date, prayer_waqth } =
      req.query as {
        masjid_id: string;
        attendance_date?: string;
        from_date?: string;
        to_date?: string;
        prayer_waqth?: PrayerWaqth;
      };

    const data = await AttendanceService.getSessions({
      masjid_id,
      attendance_date,
      from_date,
      to_date,
      prayer_waqth,
    });

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Attendance sessions retrieved successfully",
      data,
    });
  });

  deleteSession = this.catchAsync(async (req, res) => {
    const { session_id } = req.params;
    await AttendanceService.deleteSession(session_id);

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Attendance session deleted successfully",
    });
  });

  markAttendance = this.catchAsync(async (req, res) => {
    const data = await AttendanceService.markAttendance(req.body);

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Attendance marked successfully",
      data,
    });
  });

  bulkMarkAttendance = this.catchAsync(async (req, res) => {
    const data = await AttendanceService.bulkMarkAttendance(req.body);

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Bulk attendance updated successfully",
      data,
    });
  });

  getAttendanceResult = this.catchAsync(async (req, res) => {
    const { masjid_id, from_date, to_date } = req.query as {
      masjid_id: string;
      from_date?: string;
      to_date?: string;
    };

    const data = await AttendanceService.getAttendanceResult({
      masjid_id,
      from_date,
      to_date,
    });

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Attendance result retrieved successfully",
      data,
    });
  });

  getMusolliAttendanceHistory = this.catchAsync(async (req, res) => {
    const { musolli_id } = req.params;
    const { masjid_id, from_date, to_date } = req.query as {
      masjid_id: string;
      from_date?: string;
      to_date?: string;
    };

    const data = await AttendanceService.getMusolliAttendanceHistory({
      masjid_id,
      musolli_id: Number(musolli_id),
      from_date,
      to_date,
    });

    this.sendResponse(res, {
      statusCode: HttpStatusCode.OK,
      success: true,
      message: "Musolli attendance history retrieved successfully",
      data,
    });
  });
}

export const AttendanceController = new Controller();
