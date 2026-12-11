import { publicRijalulFajrRoutes } from "apps/rijalul-fajr/rijalul-fajr.routes";
import { Router } from "express";

const router = Router();

const routes: { path: string; route: Router }[] = [
  {
    path: "/rijalul-fajr",
    route: publicRijalulFajrRoutes,
  },
];

routes.forEach((route) => router.use(route.path, route.route));

export const PublicRoutes = router;
