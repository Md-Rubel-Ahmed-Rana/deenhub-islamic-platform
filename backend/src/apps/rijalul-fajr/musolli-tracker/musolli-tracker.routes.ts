import { Router } from "express";
import validateRequest from "@/middlewares/validateRequest";
import { MusolliTrackerController } from "./musolli-tracker.controller";
import { MusolliTrackerValidation } from "./musolli-tracker.validation";

const router = Router();

router.get(
  "/musolli/:musolli_id",
  validateRequest(MusolliTrackerValidation.trackByMusolliId),
  MusolliTrackerController.trackMusolliById
);

router.get(
  "/musollis/:musolli_id",
  validateRequest(MusolliTrackerValidation.trackByMusolliId),
  MusolliTrackerController.trackMusolliById
);

export const MusolliTrackerRoutes = router;
