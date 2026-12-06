import Script from "next/script";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { WhatsAppFab } from "@/components/site/WhatsAppFab";
import { getSettings } from "@/lib/data";
import { whatsappUrl } from "@/lib/utils";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  // Google Analytics 4 (Admin → Site settings → Google & SEO); only a well-formed ID is used
  const ga = settings.ga_id && /^G-[A-Z0-9]{4,15}$/.test(settings.ga_id.trim()) ? settings.ga_id.trim() : null;
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-maroon px-4 py-2 text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      {settings.whatsapp && <WhatsAppFab href={whatsappUrl(settings.whatsapp)!} />}
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
    </>
  );
}
