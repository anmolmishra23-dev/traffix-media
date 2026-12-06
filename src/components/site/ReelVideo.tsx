"use client";

import { useEffect, useRef, useState } from "react";
import { cn, mediaUrl, posterFor } from "@/lib/utils";

/**
 * An uploaded reel on a project page: plays silently while on screen; tap to hear it from the start
 * (tap again to mute). Only one reel plays with sound at a time.
 */
export function ReelVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const [hasAudio, setHasAudio] = useState(false); // silent loops get no "tap for sound" badge

  const checkAudio = () => {
    const v = ref.current as
      | (HTMLVideoElement & {
          mozHasAudio?: boolean;
          webkitAudioDecodedByteCount?: number;
          audioTracks?: { length: number };
        })
      | null;
    if (!v || hasAudio || v.currentTime < 0.4) return;
    if (
      v.mozHasAudio ||
      (v.webkitAudioDecodedByteCount ?? 0) > 0 ||
      (v.audioTracks?.length ?? 0) > 0
    )
      setHasAudio(true);
  };

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (
            !window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
            !v.muted
          )
            v.play().catch(() => {});
        } else {
          v.pause();
          v.muted = true;
          setSound(false);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    // another reel started playing with sound: mute this one
    const others = (e: Event) => {
      if (e.target !== v && !v.muted) {
        v.muted = true;
        setSound(false);
      }
    };
    document.addEventListener("reel-sound", others, true);
    return () => {
      io.disconnect();
      document.removeEventListener("reel-sound", others, true);
    };
  }, []);

  const toggle = () => {
    const v = ref.current;
    if (!v || !hasAudio) return;
    if (v.muted) {
      v.muted = false;
      v.currentTime = 0;
      v.play().catch(() => {});
      v.dispatchEvent(new Event("reel-sound", { bubbles: true }));
      setSound(true);
    } else {
      v.muted = true;
      setSound(false);
    }
  };

  const poster = posterFor(src);
  return (
    <button
      type="button"
      onClick={toggle}
      className={cn("group absolute inset-0", !hasAudio && "cursor-default")}
      aria-label={
        hasAudio
          ? sound
            ? `Mute ${label}`
            : `Play ${label} with sound`
          : label
      }
    >
      <video
        ref={ref}
        src={mediaUrl(src)}
        poster={poster ? mediaUrl(poster) : undefined}
        muted
        loop
        playsInline
        preload="metadata"
        onTimeUpdate={checkAudio}
        className="h-full w-full object-cover"
      />
      {hasAudio && (
        <span
          className={cn(
            "absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition",
            !sound && "group-hover:bg-black/80",
          )}
        >
          {sound ? (
            <>
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  d="M11 5 6 9H3v6h3l5 4V5Z"
                  fill="currentColor"
                  stroke="none"
                />
                <path
                  d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
                  strokeLinecap="round"
                />
              </svg>
              Sound on
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 24 24"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  d="M11 5 6 9H3v6h3l5 4V5Z"
                  fill="currentColor"
                  stroke="none"
                />
                <path d="m16 9 5 5M21 9l-5 5" strokeLinecap="round" />
              </svg>
              Tap for sound
            </>
          )}
        </span>
      )}
    </button>
  );
}
