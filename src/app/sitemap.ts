import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";
import { SITE_URL, coverOf, hasMedia } from "@/lib/utils";

export const dynamic = "force-static";

// Every public page, with each project's photos listed so they can appear in Google Images.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const latest = projects.reduce((max, p) => (p.updated_at && p.updated_at > max ? p.updated_at : max), "");
  const siteUpdated = latest ? new Date(latest) : new Date();

  return [
    { url: `${SITE_URL}/`, lastModified: siteUpdated, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/work`, lastModified: siteUpdated, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.7 },
    ...projects.filter(hasMedia).map((p) => {
      const images = [coverOf(p), ...p.gallery].filter((src): src is string => Boolean(src));
      return {
        url: `${SITE_URL}/work/${p.slug}`,
        ...(p.updated_at ? { lastModified: new Date(p.updated_at) } : {}),
        changeFrequency: "monthly" as const,
        priority: p.showcase ? 0.5 : 0.6,
        ...(images.length ? { images: [...new Set(images)].slice(0, 20).map(absoluteUrl) } : {}),
      };
    }),
  ];
}
