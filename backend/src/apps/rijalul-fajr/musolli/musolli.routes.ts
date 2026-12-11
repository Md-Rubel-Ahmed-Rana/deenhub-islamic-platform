import { Router } from "express";
import { MusolliController } from "./musolli.controller";

const router = Router();

router
  .route("/")
  .post(MusolliController.addMusolli)
  .get(MusolliController.getAllMusolliByMasjidId);

router
  .route("/:id")
  .get(MusolliController.getMusolliById)
  .patch(MusolliController.updateMusolliById)
  .delete(MusolliController.deleteMusolliById);

export const MusolliRoutes = router;
