"use client";

/* eslint-disable @next/next/no-img-element -- plain <img> with lazy loading, 1:1 with source markup */

import { useRef } from "react";
import Link from "next/link";
import { prodottiContent } from "@/components/sites/mummu/content/prodotti";
import "@/components/sites/mummu/styles/prodotti.css";
import { useProdottiCarousel } from "./use-prodotti-carousel";
import { useProdottiCursor } from "./use-prodotti-cursor";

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
 * Pinned horizontal 3-slide product carousel. Scroll drives the track on desktop, swipe loops it on
 * touch layouts. The source's 3D (Spline) bottle is replaced by the product images, see ./bottle-motion.
 */
export function Prodotti() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const selectSlide = useProdottiCarousel(wrapRef, sectionRef);
  useProdottiCursor(sectionRef, prodottiContent.cursorLabel);

  const { slides, ctaLabel, indicatorSeparator } = prodottiContent;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div id="prodotti-wrap" ref={wrapRef}>
      <section id="prodotti" ref={sectionRef}>
        {slides.map((slide, i) => (
          <div
            key={`bg-${slide.name}`}
            className={`prodotti__bg prodotti__bg--${i + 1}`}
            style={{ backgroundColor: slide.bgColor }}
          />
        ))}
        <div className="prodotti__bg-static">
          {slides.map((slide) => (
            <img
              key={`bg-img-${slide.name}`}
              className="prodotti__bg-img"
              src={slide.background.src}
              alt=""
              role="presentation"
              loading="lazy"
            />
          ))}
        </div>
        <div className="prodotti__track">
          {slides.map((slide) => (
            <div className="prodotti__slide" key={slide.name}>
              <img
                className="prodotti__bottle-img"
                src={slide.image.src}
                width={slide.image.width}
                height={slide.image.height}
                alt={slide.image.alt}
                loading="lazy"
                draggable={false}
              />
              <div className="prodotti__shadow" aria-hidden="true" />
              <div className="prodotti__slide-info">
                <span className="prodotti__label">{slide.label}</span>
                <h3 className="prodotti__name">{slide.name}</h3>
                <div className="prodotti__price">{slide.price}</div>
                <Link href={slide.href} className="prodotti__explore-cta">
                  {ctaLabel}
                  <ArrowIcon />
                </Link>
                <div className="info-testo">
                  <p className="prodotti__tagline">{slide.tagline}</p>
                  <p className="prodotti__desc">{slide.description}</p>
                </div>
              </div>
              <Link
                href={slide.href}
                className="prodotti__img-overlay"
                aria-label={slide.overlayAriaLabel}
              />
            </div>
          ))}
        </div>
        <div className="prodotti__indicator">
          <span className="prodotti__indicator-num">01</span>
          {indicatorSeparator}
          {pad(slides.length)}
        </div>
        <div className="prodotti__previews">
          {slides.map((slide, i) => (
            <div
              key={`preview-${slide.name}`}
              className={`prodotti__preview${i === 0 ? " prodotti__preview--active" : ""}`}
              data-slide={i}
              role="button"
              tabIndex={0}
              aria-label={slide.name}
              onClick={() => selectSlide(i)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  selectSlide(i);
                }
              }}
            >
              <div className="prodotti__preview-img">
                <img
                  src={slide.image.src}
                  width={slide.image.width}
                  height={slide.image.height}
                  alt={slide.image.alt}
                  loading="lazy"
                />
              </div>
              <span className="prodotti__preview-label">{slide.previewLabel}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
