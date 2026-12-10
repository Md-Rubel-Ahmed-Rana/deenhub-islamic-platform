import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReduxProvider from "@/redux/provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = "https://deenhub.mdrubelahmedrana.com";
const SITE_NAME = "DeenHub";
const DEFAULT_TITLE =
  "DeenHub — কুরআন, হাদিস, দু'আ, ইসলামিক ক্যালেন্ডার, রিজালুল ফজর, ও মসজিদ হাজিরা খাতা";
const DEFAULT_DESCRIPTION =
  "DeenHub হলো একটি আধুনিক ইসলামিক প্ল্যাটফর্ম—যেখানে রয়েছে রিজালুল ফজর ৪০ দিনের ডিজিটাল হাজিরা ও ফলাফল, আল-কুরআন, সহিহ হাদিস, দৈনন্দিন দু'আ এবং ইসলামিক ক্যালেন্ডার।";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | DeenHub",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "DeenHub",
    "deen hub",
    "ইসলামিক অ্যাপ",
    "রিজালুল ফজর",
    "Rijalul Fajr",
    "আল-কুরআন",
    "Al Quran",
    "হাদিস",
    "Hadith",
    "দু'আ",
    "Dua",
    "ইসলামিক ক্যালেন্ডার",
    "Islamic Calendar",
    "মসজিদ হাজিরা খাতা",
    "Md Rubel Ahmed Rana",
  ],
  authors: [
    {
      name: "Md Rubel Ahmed Rana",
      url: "https://mdrubelahmedrana.com",
    },
  ],
  creator: "Md Rubel Ahmed Rana",
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/og/deenhub-home.png",
        width: 1200,
        height: 630,
        alt: "DeenHub — রিজালুল ফজর, কুরআন, হাদিস ও ইসলামিক প্ল্যাটফর্ম",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/og/deenhub-home.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "Religion & Spirituality",
};

export const viewport: Viewport = {
  themeColor: "#064e3b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/og/deenhub-home.png`,
    founder: {
      "@type": "Person",
      name: "Md Rubel Ahmed Rana",
      url: "https://mdrubelahmedrana.com",
    },
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    inLanguage: "bn-BD",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
  };

  return (
    <html
      lang="bn"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
        <ReduxProvider>{children}</ReduxProvider>
      </body>
    </html>
  );
}
