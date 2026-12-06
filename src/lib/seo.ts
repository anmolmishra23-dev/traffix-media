// Structured data (schema.org JSON-LD) that tells Google who Traffix Media is, what it offers,
// and how each page fits into the site. Everything comes from the database, so it stays in sync
// with what the client edits in the admin.
import type { Project, Service, SiteSettings, TeamMember } from "./types";
import { SITE_NAME, SITE_URL, instagramUrl } from "./utils";

export const DEFAULT_TITLE = `${SITE_NAME} — Creative Marketing & Video Production`;
export const DEFAULT_DESCRIPTION =
  "Creative marketing and video production company in India. Brand films, reels, photo shoots, influencer marketing and event coverage that get brands seen.";

export const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Absolute URL for a site path ("/media/x.webp" → "https://…/media/x.webp"). */
export const absoluteUrl = (src: string) => (/^https?:\/\//.test(src) ? src : `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`);

export function organization(settings: SiteSettings, opts: { services?: Service[]; team?: TeamMember[] } = {}) {
  const sameAs = [instagramUrl(settings.instagram)].filter(Boolean);
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: absoluteUrl("/brand/logo-circle.png"),
    image: absoluteUrl("/opengraph-image"),
    slogan: settings.tagline ?? "Be Seen. Be Known.",
    description: settings.meta_description || DEFAULT_DESCRIPTION,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.location
      ? { address: { "@type": "PostalAddress", addressLocality: settings.location, addressCountry: "IN" } }
      : {}),
    areaServed: { "@type": "Country", name: "India" },
    ...(sameAs.length ? { sameAs } : {}),
    ...(settings.phone || settings.email
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            ...(settings.phone ? { telephone: settings.phone } : {}),
            ...(settings.email ? { email: settings.email } : {}),
            areaServed: "IN",
            availableLanguage: ["English", "Hindi"],
          },
        }
      : {}),
    ...(opts.services?.length
      ? {
          knowsAbout: opts.services.map((s) => s.title),
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Services",
            itemListElement: opts.services.map((s) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.title, ...(s.description ? { description: s.description } : {}) },
            })),
          },
        }
      : {}),
    ...(opts.team?.length
      ? {
          founder: opts.team.map((m) => ({
            "@type": "Person",
            name: m.name,
            ...(m.role ? { jobTitle: m.role } : {}),
            ...(m.photo_url ? { image: absoluteUrl(m.photo_url) } : {}),
          })),
        }
      : {}),
  };
}

export const website = () => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: "en-IN",
  publisher: { "@id": ORG_ID },
});

/** Breadcrumb trail, e.g. [["Work", "/work"], ["Rearco", "/work/rearco"]] (Home is added first). */
export const breadcrumbs = (items: [name: string, path: string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...items].map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: absoluteUrl(path),
  })),
});

export const webPage = (type: string, path: string, name: string, description?: string | null) => ({
  "@type": type,
  "@id": `${absoluteUrl(path)}#webpage`,
  url: absoluteUrl(path),
  name,
  ...(description ? { description } : {}),
  isPartOf: { "@id": WEBSITE_ID },
  about: { "@id": ORG_ID },
  inLanguage: "en-IN",
});

export const projectList = (projects: Project[]) => ({
  "@type": "ItemList",
  itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: absoluteUrl(`/work/${p.slug}`), name: p.title })),
});

/** One <script type="application/ld+json"> holding all the given nodes. */
export const graph = (...nodes: object[]) => JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
