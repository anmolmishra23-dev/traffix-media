"use client";

import Image from "next/image";
import { useState } from "react";
import { InstagramIcon } from "@/components/icons";
import { mediaUrl } from "@/lib/utils";

/**
 * An Instagram reel on a project page. Shows a branded card first (fast, no Instagram scripts);
 * tapping Play loads Instagram's own player in place. "Open on Instagram" always works, even where
 * Instagram refuses to play inside other websites.
 */
export function ReelCard({
  url,
  embedSrc,
  title,
  index,
  image,
  logo,
}: {
  url: string;
  embedSrc: string;
  title: string;
  index: number;
  image: string | null;
  logo: string | null;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative h-[600px] w-full overflow-hidden rounded-[1.6rem] bg-maroon-deep shadow-2xl shadow-black/40 ring-1 ring-white/10">
        {playing ? (
          <iframe
            src={`${embedSrc}/`}
            title={`${title} reel ${index + 1} on Instagram`}
            scrolling="no"
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            className="h-[680px] w-full bg-white"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 flex flex-col items-center justify-center text-cream"
            aria-label={`Play ${title} reel ${index + 1}`}
          >
            {image ? (
              <>
                <Image src={mediaUrl(image)} alt="" fill sizes="326px" className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-80" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/50" />
              </>
            ) : (
              <span className="absolute inset-0 bg-gradient-to-br from-maroon via-maroon-deep to-ink" />
            )}
            {logo && (
              <Image
                src={mediaUrl(logo)}
                alt=""
                width={200}
                height={80}
                className="absolute top-6 left-1/2 h-12 w-auto max-w-[60%] -translate-x-1/2 rounded-xl object-contain shadow-lg"
              />
            )}
            <span className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] shadow-2xl transition duration-300 group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 size-8 fill-white" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" />
              </svg>
            </span>
            <span className="font-display relative mt-5 text-lg font-extrabold tracking-tight uppercase">Play reel {index + 1}</span>
            <span className="relative mt-1 flex items-center gap-1.5 text-sm text-cream/75">
              <InstagramIcon className="size-4" /> Instagram
            </span>
          </button>
        )}
      </div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-cream/70 underline-offset-4 transition hover:text-cream hover:underline">
        Open on Instagram ↗
      </a>
    </div>
  );
}
