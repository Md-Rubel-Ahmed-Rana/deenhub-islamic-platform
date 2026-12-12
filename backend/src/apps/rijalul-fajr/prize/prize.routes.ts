import { Router } from "express";
import validateRequest from "@/middlewares/validateRequest";
import { PrizeController } from "./prize.controller";
import { PrizeValidation } from "./prize.validation";

const publicRouter = Router();

publicRouter.get(
  "/",
  validateRequest(PrizeValidation.getPrizesByMasjid),
  PrizeController.getPrizesByMasjid
);

publicRouter.get(
  "/masjid/:masjid_id",
  validateRequest(PrizeValidation.getPrizesByMasjidParam),
  PrizeController.getPrizesByMasjid
);

publicRouter.get(
  "/:id",
  validateRequest(PrizeValidation.getPrizeById),
  PrizeController.getPrizeById
);

const adminRouter = Router();

adminRouter.get(
  "/",
  validateRequest(PrizeValidation.getPrizesByMasjid),
  PrizeController.getPrizesByMasjid
);

adminRouter.get(
  "/masjid/:masjid_id",
  validateRequest(PrizeValidation.getPrizesByMasjidParam),
  PrizeController.getPrizesByMasjid
);

adminRouter.get(
  "/:id",
  validateRequest(PrizeValidation.getPrizeById),
  PrizeController.getPrizeById
);

adminRouter.post(
  "/",
  validateRequest(PrizeValidation.createPrize),
  PrizeController.createPrize
);

adminRouter.put(
  "/bulk",
  validateRequest(PrizeValidation.upsertMasjidPrizes),
  PrizeController.upsertMasjidPrizes
);

adminRouter.patch(
  "/:id",
  validateRequest(PrizeValidation.updatePrize),
  PrizeController.updatePrize
);

adminRouter.delete(
  "/:id",
  validateRequest(PrizeValidation.deletePrize),
  PrizeController.deletePrize
);

export const PublicPrizeRoutes = publicRouter;
export const PrizeRoutes = adminRouter;
