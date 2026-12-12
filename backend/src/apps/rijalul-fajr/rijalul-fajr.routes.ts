import { Router } from "express";
import { MasjidRoutes } from "./masjid/masjid.routes";
import { MusolliRoutes } from "./musolli/musolli.routes";
import {
  AttendanceRoutes,
  PublicAttendanceRoutes,
} from "./attendance/attendance.routes";
import { PrizeRoutes, PublicPrizeRoutes } from "./prize/prize.routes";
import { MusolliTrackerRoutes } from "./musolli-tracker/musolli-tracker.routes";

const publicRouter = Router();
publicRouter.use("/masjids", MasjidRoutes);
publicRouter.use("/attendances", PublicAttendanceRoutes);
publicRouter.use("/attendance", PublicAttendanceRoutes);
publicRouter.use("/prizes", PublicPrizeRoutes);
publicRouter.use("/track", MusolliTrackerRoutes);

const adminRouter = Router();
adminRouter.use("/masjids", MasjidRoutes);
adminRouter.use("/musollis", MusolliRoutes);
adminRouter.use("/attendances", AttendanceRoutes);
adminRouter.use("/attendance", AttendanceRoutes);
adminRouter.use("/prizes", PrizeRoutes);

export const publicRijalulFajrRoutes = publicRouter;
export const adminRijalulFajrRoutes = adminRouter;
