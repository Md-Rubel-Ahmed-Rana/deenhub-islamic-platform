import type { Metadata } from "next";
import { envConfig } from "@/config/env";

export const SITE_URL = "https://deenhub.mdrubelahmedrana.com";
export const SITE_NAME = "DeenHub";
export const AUTHOR_INFO = {
  name: "Md Rubel Ahmed Rana",
  url: "https://mdrubelahmedrana.com",
};

type BuildSeoMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  ogImageAlt?: string;
  noIndex?: boolean;
};

export function buildRijalulFajrMetadata({
  title,
  description,
  path,
  keywords = [],
  ogImage = "/og/rijalul-fajr-attendance.png",
  ogImageAlt = "রিজালুল ফজর — DeenHub",
  noIndex = false,
}: BuildSeoMetadataInput): Metadata {
  const canonicalUrl = `${SITE_URL}${path}`;

  return {
    title,
    description,
    keywords: [
      "DeenHub",
      "রিজালুল ফজর",
      "Rijalul Fajr",
      "মসজিদ হাজিরা খাতা",
      "সালাতের উপস্থিতি",
      ...keywords,
    ],
    authors: [AUTHOR_INFO],
    creator: AUTHOR_INFO.name,
    publisher: SITE_NAME,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: "bn_BD",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: noIndex
      ? {
          index: false,
          follow: true,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-snippet": -1,
            "max-image-preview": "large",
          },
        },
    category: "Religion & Spirituality",
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildWebPageJsonLd({
  name,
  description,
  path,
}: {
  name: string;
  description: string;
  path: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url: `${SITE_URL}${path}`,
    inLanguage: "bn-BD",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
    author: {
      "@type": "Person",
      name: AUTHOR_INFO.name,
      url: AUTHOR_INFO.url,
    },
  };
}

export type PublicMasjidSeoSummary = {
  _id: string;
  name: string;
  address?: string;
  city?: string;
  country?: string;
};

export async function fetchMasjidSeoSummary(
  masjidId: string,
): Promise<PublicMasjidSeoSummary | null> {
  if (!envConfig.base_api || !masjidId) return null;
  try {
    const res = await fetch(
      `${envConfig.base_api}/rijalul-fajr/masjids/${encodeURIComponent(masjidId)}`,
      {
        next: { revalidate: 120 },
        signal: AbortSignal.timeout(1800),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: PublicMasjidSeoSummary;
    };
    return json?.data?.name ? json.data : null;
  } catch {
    return null;
  }
}

export type PublicMusolliTrackSeoSummary = {
  masjid?: { name?: string; city?: string };
  musolli?: { name?: string; musolli_id?: number };
};

export async function fetchMusolliTrackSeoSummary(
  musolliId: string,
  masjidId?: string,
): Promise<PublicMusolliTrackSeoSummary | null> {
  if (!envConfig.base_api || !musolliId) return null;
  try {
    const query = masjidId
      ? `?masjid_id=${encodeURIComponent(masjidId)}`
      : "";
    const res = await fetch(
      `${envConfig.base_api}/rijalul-fajr/track/musolli/${encodeURIComponent(musolliId)}${query}`,
      {
        next: { revalidate: 120 },
        signal: AbortSignal.timeout(1800),
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: PublicMusolliTrackSeoSummary;
    };
    return json?.data ?? null;
  } catch {
    return null;
  }
}
