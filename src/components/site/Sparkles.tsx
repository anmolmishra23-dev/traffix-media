import { cn } from "@/lib/utils";

// Deterministic pseudo-random numbers, so server and browser render the same sparkles
function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A 4-point star, the "✦" used across the site. */
export function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 0c.6 5.6 2.4 9 6.1 10.6L24 12l-5.9 1.4C14.4 15 12.6 18.4 12 24c-.6-5.6-2.4-9-6.1-10.6L0 12l5.9-1.4C9.6 9 11.4 5.6 12 0Z" fill="currentColor" />
    </svg>
  );
}

/** Gold sparkles that twinkle over a dark section. The parent must be `relative`. */
export function Sparkles({ count = 14, seed = 7, className }: { count?: number; seed?: number; className?: string }) {
  const r = rand(seed * 9973 + 1);
  const stars = Array.from({ length: count }, () => ({
    left: r() * 100,
    top: r() * 100,
    size: 6 + r() * 14,
    delay: r() * 3.2,
    duration: 2.4 + r() * 2.4,
  }));
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {stars.map((s, i) => (
        <span
          key={i}
          className="twinkle absolute text-gold drop-shadow-[0_0_6px_rgba(242,193,78,0.8)]"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
        >
          <Star className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}
