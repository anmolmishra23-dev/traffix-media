import Image from "next/image";
import { InstagramIcon } from "@/components/icons";
import { mediaUrl } from "@/lib/utils";

/**
 * An Instagram reel on a project page. Instagram does not let most reels play inside other websites,
 * so this is a branded card that opens the reel on Instagram (the app on phones).
 * To play a reel on the site itself, upload its MP4 in Admin → project → Videos.
 */
export function ReelCard({
  url,
  title,
  index,
  image,
  logo,
}: {
  url: string;
  title: string;
  index: number;
  image: string | null;
  logo: string | null;
}) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Watch ${title} reel ${index + 1} on Instagram`}
      className="group relative flex aspect-[9/16] w-full flex-col items-center justify-center overflow-hidden rounded-[1.6rem] bg-maroon-deep text-cream shadow-2xl shadow-black/40 ring-1 ring-white/10"
    >
      {image ? (
        <>
          <Image src={mediaUrl(image)} alt="" fill sizes="300px" className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-85" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/50" />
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
      <span className="font-display relative mt-5 text-lg font-extrabold tracking-tight uppercase">Watch reel {index + 1}</span>
      <span className="relative mt-1 flex items-center gap-1.5 text-sm text-cream/75">
        <InstagramIcon className="size-4" /> Opens on Instagram ↗
      </span>
    </a>
  );
}
