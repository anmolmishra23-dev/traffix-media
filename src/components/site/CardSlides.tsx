"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn, mediaUrl } from "@/lib/utils";

const SLIDE_MS = 2600;

/**
 * For brands with photos but no video: their photos crossfade (with a slow push-in)
 * while the card is on screen, so every card on the page feels alive.
 */
export function CardSlides({ images, alt, sizes }: { images: string[]; alt: string; sizes: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting) timer = setInterval(() => setIndex((i) => (i + 1) % images.length), SLIDE_MS);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [images.length]);

  return (
    <div ref={ref} className="absolute inset-0">
      {images.map((src, i) => (
        <Image
          key={src}
          src={mediaUrl(src)}
          alt={i === 0 ? alt : ""}
          fill
          sizes={sizes}
          className={cn(
            "object-cover transition-[opacity,transform] duration-[1400ms,6000ms] ease-out",
            i === index ? "scale-110 opacity-100" : "scale-100 opacity-0",
          )}
        />
      ))}
      {images.length > 1 && (
        <div aria-hidden="true" className="absolute top-4 left-4 flex gap-1">
          {images.map((src, i) => (
            <span key={src} className={cn("h-1 rounded-full bg-cream transition-all duration-500", i === index ? "w-5 opacity-100" : "w-1.5 opacity-50")} />
          ))}
        </div>
      )}
    </div>
  );
}
