import { Router } from "express";
import validateRequest from "@/middlewares/validateRequest";
import { AttendanceController } from "./attendance.controller";
import { AttendanceValidation } from "./attendance.validation";

const publicRouter = Router();

publicRouter.get(
  "/",
  validateRequest(AttendanceValidation.getDailyAttendanceSheet),
  AttendanceController.getDailyAttendanceSheet
);

publicRouter.get(
  "/result",
  validateRequest(AttendanceValidation.getAttendanceResult),
  AttendanceController.getAttendanceResult
);

publicRouter.get(
  "/sessions",
  validateRequest(AttendanceValidation.getSessions),
  AttendanceController.getSessions
);

publicRouter.get(
  "/musollis/:musolli_id",
  validateRequest(AttendanceValidation.getMusolliAttendanceHistory),
  AttendanceController.getMusolliAttendanceHistory
);

const adminRouter = Router();

adminRouter.get(
  "/",
  validateRequest(AttendanceValidation.getDailyAttendanceSheet),
  AttendanceController.getDailyAttendanceSheet
);

adminRouter.get(
  "/result",
  validateRequest(AttendanceValidation.getAttendanceResult),
  AttendanceController.getAttendanceResult
);

adminRouter.get(
  "/sessions",
  validateRequest(AttendanceValidation.getSessions),
  AttendanceController.getSessions
);

adminRouter.post(
  "/sessions",
  validateRequest(AttendanceValidation.createOrGetSessions),
  AttendanceController.createOrGetSessions
);

adminRouter.delete(
  "/sessions/:session_id",
  validateRequest(AttendanceValidation.deleteSession),
  AttendanceController.deleteSession
);

adminRouter.get(
  "/musollis/:musolli_id",
  validateRequest(AttendanceValidation.getMusolliAttendanceHistory),
  AttendanceController.getMusolliAttendanceHistory
);

adminRouter.patch(
  "/",
  validateRequest(AttendanceValidation.markAttendance),
  AttendanceController.markAttendance
);

adminRouter.patch(
  "/mark",
  validateRequest(AttendanceValidation.markAttendance),
  AttendanceController.markAttendance
);

adminRouter.post(
  "/bulk",
  validateRequest(AttendanceValidation.bulkMarkAttendance),
  AttendanceController.bulkMarkAttendance
);

adminRouter.patch(
  "/bulk",
  validateRequest(AttendanceValidation.bulkMarkAttendance),
  AttendanceController.bulkMarkAttendance
);

export const PublicAttendanceRoutes = publicRouter;
export const AttendanceRoutes = adminRouter;
