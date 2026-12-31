"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    instgrm?: { Embeds: { process(): void } };
  }
}

/** "https://instagram.com/reels/ABC/?igsh=…" → "https://www.instagram.com/reel/ABC/" */
function permalinkOf(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
  if (!m) return null;
  return `https://www.instagram.com/${m[1].toLowerCase() === "reels" ? "reel" : m[1].toLowerCase()}/${m[2]}/`;
}

/**
 * An Instagram reel played through Instagram's official embed (embed.js swaps the
 * blockquote for a self-sizing player). The blockquote is plain HTML so React never
 * fights embed.js over it; until the player loads it shows a "Watch on Instagram" link.
 */
export function InstagramReel({ url, title }: { url: string; title: string }) {
  const permalink = permalinkOf(url);

  useEffect(() => {
    if (!permalink) return;
    if (window.instgrm) {
      window.instgrm.Embeds.process();
      return;
    }
    if (!document.getElementById("instagram-embed-js")) {
      const s = document.createElement("script");
      s.id = "instagram-embed-js";
      s.async = true;
      s.src = "https://www.instagram.com/embed.js";
      document.body.appendChild(s);
    }
  }, [permalink]);

  if (!permalink) return null;
  const safeTitle = title.replace(/[<>&"]/g, "");
  const html = `<blockquote class="instagram-media" data-instgrm-permalink="${permalink}?utm_source=ig_embed" data-instgrm-version="14" style="background:#fff;border:0;border-radius:16px;margin:0;min-width:0;width:100%;max-width:540px;padding:0">
<a href="${permalink}" target="_blank" rel="noopener noreferrer" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;aspect-ratio:9/16;color:#6a1a23;font:600 14px system-ui,sans-serif;text-decoration:none">
<span style="width:44px;height:44px;border-radius:12px;background:linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)"></span>Watch ${safeTitle} on Instagram</a></blockquote>`;

  return <div className="overflow-hidden rounded-2xl bg-white [&_iframe]:!m-0 [&_iframe]:!min-w-0" dangerouslySetInnerHTML={{ __html: html }} />;
}
