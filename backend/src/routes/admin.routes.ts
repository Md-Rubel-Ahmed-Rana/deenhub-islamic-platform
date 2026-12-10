import { adminRijalulFazrRoutes } from "apps/rijalul-fazr/rijalul-fazr.routes";
import { Router } from "express";

const router = Router();

const routes: { path: string; route: Router }[] = [
  {
    path: "/rijalul-fazr",
    route: adminRijalulFazrRoutes,
  },
];

routes.forEach((route) => router.use(route.path, route.route));

export const AdminRoutes = router;
