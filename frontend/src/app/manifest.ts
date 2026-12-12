import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DeenHub — ইসলামিক প্ল্যাটফর্ম ও রিজালুল ফজর",
    short_name: "DeenHub",
    description:
      "DeenHub হলো একটি আধুনিক ইসলামিক প্ল্যাটফর্ম—যেখানে রয়েছে রিজালুল ফজর ৪০ দিনের ডিজিটাল হাজিরা ও ফলাফল, আল-কুরআন, সহিহ হাদিস, দৈনন্দিন দু'আ এবং ইসলামিক ক্যালেন্ডার।",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fafaf9",
    theme_color: "#064e3b",
    lang: "bn",
    categories: ["lifestyle", "utilities"],
    prefer_related_applications: false,
    related_applications: [
      {
        platform: "webapp",
        url: "https://deenhub.mdrubelahmedrana.com/manifest.webmanifest",
      },
    ],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
