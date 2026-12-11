"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  heroContent,
  type HeroContent,
  type HeroSide,
  type HeroVideo,
} from "@/components/sites/mummu/content/hero";
import "@/components/sites/mummu/styles/hero.css";
import { HeroPicture } from "./hero-media";
import { useHeroController } from "./use-hero-controller";

interface HeroProps {
  content?: HeroContent;
}

function HeroVideoEl({
  video,
  className,
}: {
  video: HeroVideo;
  className?: string;
}) {
  return (
    <video
      autoPlay
      muted
      loop
      playsInline
      poster={video.poster}
      className={className}
    >
      <source src={video.src} type="video/mp4" />
    </video>
  );
}

interface SideProps {
  side: HeroSide;
  sizes: string;
  position: "left" | "right";
  priority?: boolean;
}

function HeroSlideSide({ side, sizes, position, priority }: SideProps) {
  return (
    <div
      className={`slide_${position}-wrap`}
      data-slideshow={`slide-${position}-wrap`}
    >
      <div className="slide_image-wrap">
        <HeroPicture media={side.media} sizes={sizes} priority={priority} />
      </div>
      <div className={side.inverse ? "slide_content inverse" : "slide_content"}>
        <div className="slide_content-heading-wrap">
          <div
            className="slide_content-heading"
            data-slideshow={`slide-${position}-heading`}
          >
            {side.heading}
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 13 13"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <line
        x1="1.5"
        y1="11.5"
        x2="11.5"
        y2="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M5.5 1.5 H11.5 V7.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Scroll-jacked hero slideshow (#hero). The three containers hold the per-slide
 * wraps in the same final structure the source builds at runtime
 * (right, left, centre); behaviour is attached by useHeroController.
 */
export function Hero({ content = heroContent }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  useHeroController(heroRef);

  const { slides, imageSizes, mobile } = content;

  return (
    <section className="slideshow-hero" id="hero" ref={heroRef}>
      <h1 className="sr-only">{content.title}</h1>
      <div className="slideshow" data-slideshow="container">
        <div className="right-container">
          {slides.map((slide, i) => (
            <HeroSlideSide
              key={i}
              side={slide.right}
              sizes={imageSizes}
              position="right"
              priority={i === 0}
            />
          ))}
        </div>
        <div className="left-container">
          {slides.map((slide, i) => (
            <HeroSlideSide
              key={i}
              side={slide.left}
              sizes={imageSizes}
              position="left"
              priority={i === 0}
            />
          ))}
        </div>
        <div className="center-container">
          {slides.map((slide, i) => (
            <div
              key={`center-${i}`}
              className="slide_center-wrap"
              data-slideshow="slide-center-wrap"
            >
              <HeroVideoEl
                video={slide.video}
                className={
                  slide.video.className
                    ? `promo-centro ${slide.video.className}`
                    : "promo-centro"
                }
              />
            </div>
          ))}
          {slides.map((slide, i) => (
            <div
              key={`explore-${i}`}
              className="slide_explore-container"
              data-slideshow="slide-explore-container"
            >
              <Link href={slide.cta.href} className="slide_explore-cta">
                {slide.cta.label}
                <ArrowIcon />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile hero UI (portrait) */}
      <div className="hero-mobile-ui">
        <div className="hero-mobile__counter">
          <span className="hero-mobile__num">{mobile.counterInitial}</span> /{" "}
          {mobile.counterTotal}
          <svg width="40" height="12" viewBox="0 0 40 12">
            <line x1="0" y1="6" x2="34" y2="6" stroke="#fff" strokeWidth="1" />
            <polyline
              points="30,1 36,6 30,11"
              fill="none"
              stroke="#fff"
              strokeWidth="1"
            />
          </svg>
        </div>
        <div className="hero-mobile__scrolldown">{mobile.scrollDown}</div>
      </div>
    </section>
  );
}
