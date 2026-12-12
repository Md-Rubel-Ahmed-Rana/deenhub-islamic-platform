import { Router } from "express";
import validateRequest from "@/middlewares/validateRequest";
import { MusolliController } from "./musolli.controller";
import { MusolliValidation } from "./musolli.validation";

const router = Router();

router
  .route("/")
  .post(MusolliController.addMusolli)
  .get(MusolliController.getAllMusolliByMasjidId);

router.patch(
  "/reorder",
  validateRequest(MusolliValidation.reorderMusollis),
  MusolliController.reorderMusollis
);

router
  .route("/:id")
  .get(MusolliController.getMusolliById)
  .patch(MusolliController.updateMusolliById)
  .delete(MusolliController.deleteMusolliById);

export const MusolliRoutes = router;
