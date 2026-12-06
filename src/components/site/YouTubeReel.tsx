"use client";

import { useState } from "react";

/**
 * A YouTube Short on a project page. Shows the video's thumbnail with our own play button (no YouTube
 * title bar, no player scripts) until tapped; then loads YouTube's player and starts playing.
 */
export function YouTubeReel({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  // portrait thumbnail for Shorts, falling back to the standard one
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${id}/oar2.jpg`);

  if (playing)
    return (
      <iframe
        src={`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="h-full w-full"
      />
    );

  return (
    <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 bg-black" aria-label={`Play ${title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumb}
        alt=""
        loading="lazy"
        onError={() => setThumb((t) => (t.includes("hqdefault") ? t : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`))}
        className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
      <span className="absolute top-1/2 left-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-maroon/90 shadow-2xl ring-4 ring-cream/20 transition duration-300 group-hover:scale-110 group-hover:bg-maroon">
        <svg viewBox="0 0 24 24" className="ml-1 size-8 fill-cream" aria-hidden="true">
          <path d="M8 5.5v13l11-6.5-11-6.5Z" />
        </svg>
      </span>
      <span className="font-display absolute inset-x-0 bottom-6 text-center text-sm font-extrabold tracking-[0.18em] text-cream uppercase">Tap to play</span>
    </button>
  );
}
