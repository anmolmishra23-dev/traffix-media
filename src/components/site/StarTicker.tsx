import { cn } from "@/lib/utils";
import { Star } from "./Sparkles";

/** A tilted strip of words separated by gold ✦, scrolling sideways. */
export function StarTicker({ items, className, reverse = false }: { items: string[]; className?: string; reverse?: boolean }) {
  if (!items.length) return null;
  return (
    <div className={cn("overflow-hidden py-3 md:py-4", className)} aria-hidden="true">
      <div className={cn("animate-marquee flex w-max items-center", reverse && "[animation-direction:reverse]")}>
        {[0, 1].map((dup) => (
          <ul key={dup} className="flex items-center">
            {[...items, ...items].map((t, i) => (
              <li key={`${dup}-${i}`} className="flex items-center">
                <span className="font-display px-6 text-xl font-extrabold tracking-tight whitespace-nowrap uppercase md:text-3xl">{t}</span>
                <Star className="size-5 shrink-0 text-gold drop-shadow-[0_0_6px_rgba(242,193,78,0.7)] md:size-6" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
