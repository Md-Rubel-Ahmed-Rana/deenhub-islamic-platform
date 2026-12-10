import { publicRijalulFazrRoutes } from "apps/rijalul-fazr/rijalul-fazr.routes";
import { Router } from "express";

const router = Router();

const routes: { path: string; route: Router }[] = [
  {
    path: "/rijalul-fazr",
    route: publicRijalulFazrRoutes,
  },
];

routes.forEach((route) => router.use(route.path, route.route));

export const PublicRoutes = router;
