import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://deenhub.mdrubelahmedrana.com";
  const now = new Date();

  const routes = [
    "",
    "/rijalul-fajr",
    "/rijalul-fajr/track/musolli",
    "/quran",
    "/hadith",
    "/dua",
    "/calendar",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "/rijalul-fajr" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
