import type { Metadata } from "next";
import { CtaBand } from "@/components/site/CtaBand";
import { Reveal } from "@/components/site/Reveal";
import { WorkGrid } from "@/components/site/WorkGrid";
import { getCategories, getProjects, getSettings } from "@/lib/data";
import { breadcrumbs, graph, projectList, webPage } from "@/lib/seo";
import { hasMedia } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Work: Brand Films, Reels & Campaigns",
  description:
    "Reels, brand films, photo shoots and campaigns by Traffix Media for 50+ brands in real estate, lifestyle, F&B, tech, events and more.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [categories, projects, settings] = await Promise.all([getCategories(), getProjects(), getSettings()]);

  // brands appear here once they have a video, reel or photo (no empty logo-only cards)
  const shown = projects.filter(hasMedia);
  const brands = shown.filter((p) => !p.showcase);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph(webPage("CollectionPage", "/work", "Our Work | Traffix Media"), breadcrumbs([["Work", "/work"]]), projectList(brands)) }} />
      <section className="px-5 pt-10 pb-24 md:px-8 md:pt-16">
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <p className="text-sm font-semibold tracking-[0.2em] text-maroon uppercase">Portfolio</p>
            <h1 className="font-display mt-4 text-[clamp(3rem,8vw,7rem)] leading-[0.88] font-black tracking-[-0.03em] uppercase">
              Our <span className="accent shimmer-maroon">work</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted">
              {settings.stat_brands || `${projects.length}+`} brands across {settings.stat_industries || `${categories.length}+`} industries. Pick an
              industry or browse everything.
            </p>
          </Reveal>
          <Reveal delay={120} className="mt-12">
            <WorkGrid categories={categories} projects={shown} />
          </Reveal>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
