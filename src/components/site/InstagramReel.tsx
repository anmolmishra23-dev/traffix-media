"use client";

import { useEffect, useRef, useState } from "react";

/** "https://instagram.com/reels/ABC/?igsh=…" → { kind: "reel", id: "ABC" } */
function parse(url: string) {
  const m = url.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
  if (!m) return null;
  const kind = m[1].toLowerCase() === "reels" ? "reel" : m[1].toLowerCase();
  return { kind, id: m[2] };
}

/**
 * An Instagram reel in Instagram's own player, loaded straight as an iframe (one per reel,
 * so every reel loads on its own). The player reports its height to the page and the frame
 * grows to fit; until then the height is estimated from the width.
 */
export function InstagramReel({ url, title }: { url: string; title: string }) {
  const reel = parse(url);
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  const [estimate, setEstimate] = useState(640);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    // header + footer are fixed, the video scales with the width
    const ro = new ResizeObserver(([e]) => setEstimate(Math.round(e.contentRect.width * 1.25 + 215)));
    ro.observe(el);
    const onMessage = (e: MessageEvent) => {
      if (e.source !== el.contentWindow || !/^https:\/\/([\w-]+\.)*instagram\.com$/.test(e.origin)) return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        if (data?.type === "MEASURE" && data.details?.height > 100) setHeight(Math.ceil(data.details.height));
      } catch {
        /* not a size message */
      }
    };
    window.addEventListener("message", onMessage);
    return () => {
      ro.disconnect();
      window.removeEventListener("message", onMessage);
    };
  }, []);

  if (!reel) return null;
  const permalink = `https://www.instagram.com/${reel.kind}/${reel.id}/`;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-white">
      {/* shown until Instagram's player paints over it (and if Instagram is blocked) */}
      <a
        href={permalink}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-sm font-semibold text-maroon"
      >
        <span className="size-11 rounded-xl bg-[linear-gradient(45deg,#f9ce34,#ee2a7b,#6228d7)]" />
        Watch {title} on Instagram
      </a>
      <iframe
        ref={frame}
        src={`${permalink}embed/?cr=1&v=14`}
        title={`${title} reel on Instagram`}
        loading="lazy"
        scrolling="no"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write"
        allowFullScreen
        style={{ height: height ?? estimate }}
        className="relative block w-full border-0"
      />
    </div>
  );
}
