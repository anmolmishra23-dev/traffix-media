"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminApp";
import { useLoad, useTask } from "@/components/admin/hooks";
import { Button, Card, Checkbox, Field, Flash, Loading, PageHeader, inputClass } from "@/components/admin/ui";
import { mediaUrl } from "@/lib/utils";
import { deleteProject, refreshSite, saveProject, savedMessage } from "@/lib/admin-api";
import type { Category, Project } from "@/lib/types";

// One page for both "new project" (/admin/projects/edit) and "edit" (/admin/projects/edit?id=…)
// so it works on static hosting, where every page must exist at build time.
export default function EditProjectPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EditProject />
    </Suspense>
  );
}

const fileInput =
  "block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-4 file:py-2 file:text-sm file:font-medium";

function EditProject() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { db } = useAdmin();
  const { pending, run } = useTask();

  const { data, error, reload } = useLoad(async () => {
    const [cats, proj] = await Promise.all([
      db.from("categories").select("*").order("sort_order"),
      id ? db.from("projects").select("*").eq("id", id).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    return { categories: (cats.data as Category[]) ?? [], project: (proj.data as Project | null) ?? null };
  }, id ?? "new");

  if (error) return <Flash error={error} />;
  if (!data) return <Loading />;
  const { categories, project } = data;
  if (id && !project) return <Flash error="Project not found." />;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    run(async () => {
      const savedId = await saveProject(db, fd, project);
      const live = await refreshSite(db);
      if (!project) router.replace(`/admin/projects/edit?id=${savedId}`);
      else reload();
      return savedMessage(project ? "Project saved" : "Project created", live);
    });
  };

  const onDelete = () => {
    if (!project || !window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    run(async () => {
      await deleteProject(db, project);
      const live = await refreshSite(db);
      router.push("/admin/projects");
      return savedMessage(`"${project.title}" deleted`, live);
    });
  };

  return (
    <>
      <Link href="/admin/projects" className="text-sm text-zinc-500 hover:text-zinc-900">
        ← All projects
      </Link>
      <div className="mt-3">
        <PageHeader
          title={project?.title ?? "New project"}
          action={
            project?.published ? (
              <Link href={`/work/${project.slug}`} target="_blank" className="text-sm font-medium text-[#6a1a23]">
                View on website ↗
              </Link>
            ) : undefined
          }
        />
      </div>

      {/* key: re-mount the form with fresh values after each save */}
      <form key={`${project?.id}-${project?.cover_image_url}-${project?.gallery.length}-${project?.videos.length}-${project?.logo_url}`} onSubmit={onSubmit} className="space-y-6">
        <Card className="space-y-5">
          <h2 className="font-semibold">Details</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Client / project name *">
              <input name="title" required defaultValue={project?.title} className={inputClass} placeholder="e.g. Grand Hyatt" />
            </Field>
            <Field label="Industry">
              <select name="category_id" defaultValue={project?.category_id ?? ""} className={inputClass}>
                <option value="">— None —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="URL slug" hint="Leave empty to create it from the name. Changing it changes the page address.">
            <div className="flex items-center rounded-lg border border-zinc-300 bg-zinc-50 text-sm focus-within:border-[#6a1a23]">
              <span className="pl-3 text-zinc-500">/work/</span>
              <input name="slug" defaultValue={project?.slug} className="w-full bg-transparent px-1 py-2.5 outline-none" placeholder="grand-hyatt" />
            </div>
          </Field>
          <Field label="Short summary" hint="1–2 sentences. Shown under the title and used by Google as the page description.">
            <textarea name="summary" rows={2} maxLength={300} defaultValue={project?.summary ?? ""} className={inputClass} />
          </Field>
          <Field label="Full description" hint="Leave a blank line between paragraphs.">
            <textarea name="description" rows={7} defaultValue={project?.description ?? ""} className={inputClass} />
          </Field>
          <Field label="Reel links (Instagram / YouTube)" hint="One link per line. Each one plays on the brand's page, in this order. The reel must be public. Cards on the home and work pages can't play links, so also upload one short MP4 under Video clips for a moving card.">
            <textarea
              name="reels"
              rows={4}
              defaultValue={(project?.reels ?? []).join("\n")}
              className={`${inputClass} font-mono text-xs`}
              placeholder={"https://www.instagram.com/reel/…\nhttps://youtube.com/shorts/…"}
            />
          </Field>
          <Field label="Main video link (optional)" hint="One big YouTube or Vimeo video shown above the reels. An Instagram link here is shown as the first reel.">
            <input name="video_url" type="url" defaultValue={project?.video_url ?? ""} className={inputClass} placeholder="https://youtube.com/watch?v=…" />
          </Field>
        </Card>

        <Card className="space-y-5">
          <h2 className="font-semibold">Images</h2>
          <Field label="Cover image" hint="Shown on cards and at the top of the page. Portrait or square works best. Keep it under ~1 MB for fast loading (max 10 MB).">
            {project?.cover_image_url && (
              <div className="mb-3 flex items-center gap-4">
                <div className="relative size-24 overflow-hidden rounded-lg border border-zinc-200">
                  <Image src={mediaUrl(project.cover_image_url)} alt="" fill sizes="96px" unoptimized className="object-cover" />
                </div>
                <Checkbox name="remove_cover" label="Remove this image" />
              </div>
            )}
            <input name="cover" type="file" accept="image/*" className={fileInput} />
          </Field>

          <Field label="Gallery images" hint="Select several at once.">
            {project && project.gallery.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {project.gallery.map((src) => (
                  <label key={src} className="block cursor-pointer">
                    <div className="relative aspect-square overflow-hidden rounded-lg border border-zinc-200">
                      <Image src={mediaUrl(src)} alt="" fill sizes="120px" unoptimized className="object-cover" />
                    </div>
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-zinc-600">
                      <input type="checkbox" name="remove_gallery" value={src} className="accent-red-600" /> Remove
                    </span>
                  </label>
                ))}
              </div>
            )}
            <input name="gallery" type="file" accept="image/*" multiple className={fileInput} />
          </Field>
        </Card>

        <Card className="space-y-5">
          <h2 className="font-semibold">Videos &amp; logo</h2>
          <Field label="Video clips" hint="MP4 or WebM, 5 MB max each. Short silent loops (5–10 seconds) work best — they play on cards and in the hero.">
            {project && project.videos.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {project.videos.map((src) => (
                  <label key={src} className="block cursor-pointer">
                    <video src={mediaUrl(src)} muted playsInline preload="metadata" className="aspect-[9/16] w-full rounded-lg border border-zinc-200 bg-black object-cover" />
                    <span className="mt-1 flex items-center gap-1.5 text-xs text-zinc-600">
                      <input type="checkbox" name="remove_video" value={src} className="accent-red-600" /> Remove
                    </span>
                  </label>
                ))}
              </div>
            )}
            <input name="videos" type="file" accept="video/mp4,video/webm" multiple className={fileInput} />
          </Field>
          <Field label="Brand logo" hint="The brand's logo as it is (PNG, JPG or WebP). Shown as a small badge in the brand strip, on cards and on the project page.">
            {project?.logo_url && (
              <div className="mb-3 flex items-center gap-4">
                <div className="flex h-16 w-32 items-center justify-center rounded-lg bg-[#6a1a23] p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(project.logo_url)} alt="" className="max-h-full max-w-full rounded object-contain" />
                </div>
                <Checkbox name="remove_logo" label="Remove logo" />
              </div>
            )}
            <input name="logo" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className={fileInput} />
          </Field>
        </Card>

        <Card className="space-y-4">
          <h2 className="font-semibold">Display</h2>
          <div className="flex flex-wrap gap-6">
            <Checkbox name="published" label="Show on website" defaultChecked={project?.published ?? true} />
            <Checkbox name="featured" label="Feature on home page" defaultChecked={project?.featured ?? false} />
            <Checkbox name="showcase" label="Collection of work, not a client brand (hide from the brand lists)" defaultChecked={project?.showcase ?? false} />
            <Checkbox name="card_photo" label="Show the cover photo (not the video) on cards and in the home camera" defaultChecked={project ? !project.card_video : false} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Order" hint="Lower numbers appear first within the industry.">
              <input name="sort_order" type="number" defaultValue={project?.sort_order ?? 0} className={inputClass} />
            </Field>
            <Field label="Home page camera (hero) position" hint="1 plays first, 2 second… Only projects with a video play there. Leave empty to keep it out.">
              <input name="hero_order" type="number" min={1} defaultValue={project?.hero_order ?? ""} placeholder="Not shown" className={inputClass} />
            </Field>
          </div>
        </Card>

        <Button pending={pending} pendingText="Saving & uploading…">
          {project ? "Save changes" : "Create project"}
        </Button>
      </form>

      {project && (
        <div className="mt-10 border-t border-zinc-200 pt-6">
          <Button type="button" variant="danger" pending={pending} pendingText="Working…" onClick={onDelete}>
            Delete project
          </Button>
        </div>
      )}
    </>
  );
}
