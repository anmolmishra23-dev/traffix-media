import type { Metadata, Viewport } from "next";
import { Archivo, DM_Sans, Playfair_Display } from "next/font/google";
import { getSettings } from "@/lib/data";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/utils";
import "./globals.css";

const display = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

// Elegant italic for the one highlighted word in a heading ("Be *seen*")
const accent = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["italic"],
  weight: ["600", "700", "800"],
});

const body = DM_Sans({
  variable: "--font-dmsans",
  subsets: ["latin"],
});

// Titles, descriptions and Google verification come from Admin → Site settings → Google & SEO.
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const description = settings.meta_description || DEFAULT_DESCRIPTION;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: settings.meta_title || DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    formatDetection: { telephone: true, email: true },
    openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN", description },
    twitter: { card: "summary_large_image", description },
    robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 } },
    ...(settings.google_verification ? { verification: { google: settings.google_verification } } : {}),
  };
}

export const viewport: Viewport = {
  themeColor: "#6a1a23",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth" className={`${display.variable} ${body.variable} ${accent.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
