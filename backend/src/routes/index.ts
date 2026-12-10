import { Router } from "express";
import { PublicRoutes } from "./public.routes";
import { AdminRoutes } from "./admin.routes";
const router = Router();

router.use("", PublicRoutes);

router.use("/admin", AdminRoutes);

export const AppRoutes = router;
