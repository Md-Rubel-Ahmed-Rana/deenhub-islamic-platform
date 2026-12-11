import { Router } from "express";
import { MasjidRoutes } from "./masjid/masjid.routes";
import { MusolliRoutes } from "./musolli/musolli.routes";
import {
  AttendanceRoutes,
  PublicAttendanceRoutes,
} from "./attendance/attendance.routes";

const publicRouter = Router();
publicRouter.use("/masjids", MasjidRoutes);
publicRouter.use("/attendances", PublicAttendanceRoutes);
publicRouter.use("/attendance", PublicAttendanceRoutes);

const adminRouter = Router();
adminRouter.use("/masjids", MasjidRoutes);
adminRouter.use("/musollis", MusolliRoutes);
adminRouter.use("/attendances", AttendanceRoutes);
adminRouter.use("/attendance", AttendanceRoutes);

export const publicRijalulFajrRoutes = publicRouter;
export const adminRijalulFajrRoutes = adminRouter;
