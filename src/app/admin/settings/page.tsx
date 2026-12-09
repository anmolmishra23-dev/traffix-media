"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminApp";
import { useLoad, useTask } from "@/components/admin/hooks";
import { MediaList } from "@/components/admin/MediaList";
import { Button, Card, Field, Loading, PageHeader, inputClass } from "@/components/admin/ui";
import { applyMediaList, deleteImages, optional, refreshSite, savedMessage } from "@/lib/admin-api";
import type { SiteSettings } from "@/lib/types";

const FIELDS = [
  "tagline",
  "hero_heading",
  "hero_subheading",
  "email",
  "phone",
  "instagram",
  "whatsapp",
  "location",
  "stat_brands",
  "stat_industries",
  "meta_title",
  "meta_description",
  "google_verification",
  "ga_id",
] as const;

const DEFAULT_TITLE = "Traffix Media — Creative Marketing & Video Production";
const DEFAULT_DESCRIPTION =
  "Creative marketing and video production company in India. Brand films, reels, photo shoots, influencer marketing and event coverage that get brands seen.";

/** How the home page looks in Google, updated as you type. */
function GooglePreview({ initial }: { initial: Partial<SiteSettings> }) {
  const [title, setTitle] = useState(initial.meta_title ?? "");
  const [description, setDescription] = useState(initial.meta_description ?? "");
  const t = title.trim() || DEFAULT_TITLE;
  const d = description.trim() || DEFAULT_DESCRIPTION;
  const count = (n: number, lo: number, hi: number) => (
    <span className={n === 0 ? "text-zinc-400" : n >= lo && n <= hi ? "text-emerald-600" : "text-amber-600"}>
      {n} characters (best {lo}–{hi})
    </span>
  );
  return (
    <>
      <Field label="Title in Google (home page)" hint="Leave empty to use the default. Put the most important words first.">
        <input name="meta_title" defaultValue={initial.meta_title ?? ""} onChange={(e) => setTitle(e.target.value)} className={inputClass} placeholder={DEFAULT_TITLE} />
      </Field>
      <p className="-mt-3 text-xs">{count(title.trim().length, 40, 60)}</p>
      <Field label="Description in Google" hint="Used for the home page and as the default everywhere else.">
        <textarea name="meta_description" rows={3} defaultValue={initial.meta_description ?? ""} onChange={(e) => setDescription(e.target.value)} className={inputClass} placeholder={DEFAULT_DESCRIPTION} />
      </Field>
      <p className="-mt-3 text-xs">{count(description.trim().length, 120, 160)}</p>
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Google preview</p>
        <p className="mt-2 truncate text-xs text-zinc-600">traffixmedia.in</p>
        <p className="truncate text-lg leading-snug text-[#1a0dab]">{t}</p>
        <p className="line-clamp-2 text-sm text-zinc-600">{d}</p>
      </div>
    </>
  );
}

export default function SettingsAdmin() {
  const { db } = useAdmin();
  const { pending, run } = useTask();
  const { data: s, reload } = useLoad(async () => {
    const { data } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
    return (data ?? {}) as Partial<SiteSettings>;
  });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    run(async () => {
      const row: Record<string, string | string[] | null> = Object.fromEntries(FIELDS.map((f) => [f, optional(fd, f)]));
      // accept the whole Search Console tag or just its code
      if (typeof row.google_verification === "string") row.google_verification = row.google_verification.match(/content="([^"]+)"/)?.[1] ?? row.google_verification;
      if (typeof row.ga_id === "string") {
        row.ga_id = row.ga_id.toUpperCase();
        if (!/^G-[A-Z0-9]{4,15}$/.test(row.ga_id)) throw new Error("Google Analytics ID should look like G-XXXXXXXXXX.");
      }
      const hero = await applyMediaList(db, fd, "hero_videos", s?.hero_videos ?? [], "backgrounds");
      const reel = await applyMediaList(db, fd, "showreel_videos", s?.showreel_videos ?? [], "backgrounds");
      row.hero_videos = hero.list;
      row.showreel_videos = reel.list;
      if (typeof row.instagram === "string") row.instagram = row.instagram.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
      if (typeof row.whatsapp === "string") row.whatsapp = row.whatsapp.replace(/\D/g, "");
      const { error } = await db.from("site_settings").update(row).eq("id", 1);
      if (error) throw new Error(error.message);
      await deleteImages(db, [...hero.removed, ...reel.removed]);
      reload();
      return savedMessage("Settings saved", await refreshSite(db));
    });
  };

  return (
    <>
      <PageHeader title="Site settings" description="Headlines, about text and contact details used across the website." />

      {!s ? (
        <Loading />
      ) : (
        <form key={JSON.stringify(s)} onSubmit={onSubmit} className="space-y-6">
          <Card className="space-y-5">
            <h2 className="font-semibold">Home page</h2>
            <Field label="Main headline" hint="Each sentence (or part after a comma) goes on its own line. The last one is shown highlighted.">
              <input name="hero_heading" defaultValue={s.hero_heading ?? ""} className={inputClass} />
            </Field>
            <Field label="Intro text" hint="Optional. Leave empty to show only the headline.">
              <textarea name="hero_subheading" rows={3} defaultValue={s.hero_subheading ?? ""} className={inputClass} />
            </Field>
            <Field label="Tagline" hint="Shown in the footer.">
              <input name="tagline" defaultValue={s.tagline ?? ""} className={inputClass} />
            </Field>
          </Card>

          <Card className="space-y-6">
            <h2 className="font-semibold">Background videos</h2>
            <MediaList
              name="hero_videos"
              items={s.hero_videos ?? []}
              label="Behind-the-scenes wall (home & about page tops)"
              hint="Short silent clips, MP4/WebM, 5 MB max each. 6–10 clips look best."
            />
            <MediaList
              name="showreel_videos"
              items={s.showreel_videos ?? []}
              label="Showreel (“Ready to be seen?” band, contact page and the vision section)"
              hint="MP4/WebM, 5 MB max each. The first 4 are used."
            />
          </Card>

          <Card className="space-y-5">
            <h2 className="font-semibold">Numbers shown on the site</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Brands worked with" hint='e.g. "50+"'>
                <input name="stat_brands" defaultValue={s.stat_brands ?? ""} className={inputClass} placeholder="50+" />
              </Field>
              <Field label="Industries" hint='e.g. "10+"'>
                <input name="stat_industries" defaultValue={s.stat_industries ?? ""} className={inputClass} placeholder="10+" />
              </Field>
            </div>
          </Card>

          <Card className="space-y-5">
            <div>
              <h2 className="font-semibold">Google &amp; SEO</h2>
              <p className="mt-1 text-sm text-zinc-500">How the website shows up in Google search. Project pages use each project&apos;s short summary.</p>
            </div>
            <GooglePreview initial={s} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Google Search Console code" hint='Paste the HTML tag Search Console gives you (or just its content="…" code).'>
                <input name="google_verification" defaultValue={s.google_verification ?? ""} className={inputClass} placeholder="<meta name=&quot;google-site-verification&quot; …>" />
              </Field>
              <Field label="Google Analytics ID (optional)" hint="Starts with G-. Leave empty for no analytics.">
                <input name="ga_id" defaultValue={s.ga_id ?? ""} className={inputClass} placeholder="G-XXXXXXXXXX" />
              </Field>
            </div>
          </Card>

          <Card className="space-y-5">
            <h2 className="font-semibold">Contact details</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email">
                <input name="email" type="email" defaultValue={s.email ?? ""} className={inputClass} />
              </Field>
              <Field label="Phone (as displayed)">
                <input name="phone" defaultValue={s.phone ?? ""} className={inputClass} placeholder="+91 82878 18962" />
              </Field>
              <Field label="WhatsApp number" hint="With country code, e.g. 918287818962">
                <input name="whatsapp" defaultValue={s.whatsapp ?? ""} className={inputClass} />
              </Field>
              <Field label="Instagram handle" hint="Without the @">
                <input name="instagram" defaultValue={s.instagram ?? ""} className={inputClass} />
              </Field>
              <Field label="Location / address" hint="City or full address. Helps Google show you in local searches (e.g. “video production company in Delhi”)." className="sm:col-span-2">
                <input name="location" defaultValue={s.location ?? ""} className={inputClass} placeholder="e.g. New Delhi, India" />
              </Field>
            </div>
          </Card>

          <Button pending={pending} pendingText="Saving & uploading…">Save settings</Button>
        </form>
      )}
    </>
  );
}
