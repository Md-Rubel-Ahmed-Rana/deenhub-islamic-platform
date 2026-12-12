import { Router } from "express";
import { MasjidController } from "./masjid.controller";
import { MusolliRoutes } from "../musolli/musolli.routes";
import { AttendanceRoutes } from "../attendance/attendance.routes";
import { PrizeRoutes } from "../prize/prize.routes";

const router = Router();

router.use("/musollis", MusolliRoutes);
router.use("/attendances", AttendanceRoutes);
router.use("/prizes", PrizeRoutes);

router.post("/login", MasjidController.LoginToMasjid);

router.post("/", MasjidController.create);

router.get("/:id", MasjidController.getMasjidById);

router.patch("/:id", MasjidController.updateMasjidByLoginId);

export const MasjidRoutes = router;
