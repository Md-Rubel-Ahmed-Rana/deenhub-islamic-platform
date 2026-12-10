import { Router } from "express";
import { RijalulFazrController } from "./rijalul-fazr.controller";

// Mounted in public.routes.ts under "/rijalul-fazr" -> "/api/rijalul-fazr/..."
const publicRouter = Router();
publicRouter.get("/result", RijalulFazrController.getPublicResult);
publicRouter.get(
  "/attendance",
  RijalulFazrController.getPublicAttendanceByDate
);

// Mounted in admin.routes.ts under "/rijalul-fazr" -> "/api/admin/rijalul-fazr/..."
const adminRouter = Router();

adminRouter.get("/result", RijalulFazrController.getPublicResult);
adminRouter.get("/attendance", RijalulFazrController.getPublicAttendanceByDate);

adminRouter.post("/musolli", RijalulFazrController.addMusolli);
adminRouter.patch("/musolli/:id", RijalulFazrController.updateMusolli);
adminRouter.delete("/musolli/:id", RijalulFazrController.removeMusolli);

// Attendance Update
adminRouter.patch("/attendance", RijalulFazrController.updateAttendance);
adminRouter.post("/attendance/bulk", RijalulFazrController.bulkAttendance);

export const publicRijalulFazrRoutes = publicRouter;
export const adminRijalulFazrRoutes = adminRouter;
