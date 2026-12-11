"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import {
  brandContent,
  type PictureContent,
} from "@/components/sites/mummu/content/story";
import "@/components/sites/mummu/styles/brand.css";

function Picture({ image }: { image: PictureContent }) {
  return (
    <picture>
      {image.avifSrcSet ? (
        <source
          type="image/avif"
          sizes={image.sizes}
          srcSet={image.avifSrcSet}
        />
      ) : null}
      {image.webpSrcSet ? (
        <source
          type="image/webp"
          sizes={image.sizes}
          srcSet={image.webpSrcSet}
        />
      ) : null}
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.sizes}
        alt={image.alt}
        loading="lazy"
      />
    </picture>
  );
}

/** Telescope zoom: pinned scene, media scales in, image cluster flies toward the camera, title splits apart. */
export function Brand() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const container = sectionRef.current;
    if (!container) return;
    const scene = container.querySelector<HTMLElement>(".brand__scene");
    if (!scene) return;

    const ctx = gsap.context(() => {
      const media = scene.querySelector<HTMLElement>(".brand__media");
      const backImg = scene.querySelector<HTMLElement>(
        ".brand__media-back img",
      );
      const smallImages = gsap.utils.toArray<HTMLElement>(
        scene.querySelectorAll(".brand__images img"),
      );
      const titleLeft = scene.querySelector<HTMLElement>(".brand__title-left");
      const titleRight = scene.querySelector<HTMLElement>(
        ".brand__title-right",
      );

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.2,
        },
      });

      gsap.set(smallImages, {
        transformStyle: "preserve-3d",
        backfaceVisibility: "hidden",
        force3D: true,
      });
      gsap.set(media, { scale: 0, opacity: 0 });

      const end = 0.75;
      timeline.to(media, { opacity: 1, duration: 0.08, ease: "none" }, 0);
      timeline.to(media, { scale: 0.9, duration: end, ease: "none" }, 0);
      timeline.to(backImg, { scale: 1.2, duration: end, ease: "none" }, 0);
      timeline.to(
        smallImages,
        {
          z: "150vh",
          duration: end,
          ease: "none",
          stagger: { amount: 0.15, from: "center" },
        },
        0,
      );
      timeline.to(titleLeft, { x: "-55vw", duration: end, ease: "none" }, 0);
      timeline.to(titleRight, { x: "55vw", duration: end, ease: "none" }, 0);
    }, container);

    return () => ctx.revert();
  }, []);

  const { titleLeft, titleRight, backImage, images, cta } = brandContent;

  return (
    <section id="brand" ref={sectionRef}>
      <div className="brand__scene">
        <h2 className="brand__title">
          <span className="brand__title-left">{titleLeft}</span>
          <span className="brand__title-right">{titleRight}</span>
        </h2>

        <div className="brand__media">
          <div className="brand__media-back">
            <Picture image={backImage} />
          </div>
        </div>

        <div className="brand__images">
          {images.map((image, index) => (
            <Picture key={`${image.src}-${index}`} image={image} />
          ))}
        </div>

        <a className="brand__cta" href={cta.href}>
          <span>{cta.label}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 7h10M8 3l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </section>
  );
}
