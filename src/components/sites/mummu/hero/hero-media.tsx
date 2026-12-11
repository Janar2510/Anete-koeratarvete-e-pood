/* eslint-disable @next/next/no-img-element -- hero art direction relies on plain <img>/<picture> (srcset + avif/webp sources) */
import type { HeroMedia } from "@/components/sites/mummu/content/hero";

function buildSrcSet(
  basePath: string,
  widths: readonly number[],
  extension: string,
): string {
  return widths.map((w) => `${basePath}-${w}w.${extension} ${w}w`).join(", ");
}

interface HeroPictureProps {
  media: HeroMedia;
  sizes: string;
  /** First-slide art: hint the browser to fetch it ahead of everything else (LCP). */
  priority?: boolean;
}

/** Renders the slide image exactly like the source: <picture> (avif, webp, jpg) or a plain <img>. */
export function HeroPicture({ media, sizes, priority }: HeroPictureProps) {
  const fetchPriority = priority ? "high" : undefined;
  if (media.kind === "image") {
    return (
      <img
        src={media.src}
        sizes={sizes}
        alt={media.alt}
        draggable={false}
        loading={media.loading}
        fetchPriority={fetchPriority}
      />
    );
  }
  const { basePath, widths, fallbackWidth } = media;
  return (
    <picture>
      <source
        type="image/avif"
        sizes={sizes}
        srcSet={buildSrcSet(basePath, widths, "avif")}
      />
      <source
        type="image/webp"
        sizes={sizes}
        srcSet={buildSrcSet(basePath, widths, "webp")}
      />
      <img
        src={`${basePath}-${fallbackWidth}w.jpg`}
        srcSet={buildSrcSet(basePath, widths, "jpg")}
        sizes={sizes}
        draggable={false}
        loading={media.loading}
        fetchPriority={fetchPriority}
        alt={media.alt}
      />
    </picture>
  );
}
