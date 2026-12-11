"use client";

/**
 * Flat-image APPROXIMATION of the removed Spline 3D bottle scene.
 *
 * The source renders three full-screen Spline canvases on desktop (> 990px) and
 * syncs them to the carousel every frame (linee-spline.js, syncWithCarousel). We
 * drop Spline and move the same behaviour onto the product images:
 *  - same carousel sync: parallax shift for off-centre slides, scale 1 - dist * 0.25,
 *    blur + opacity falloff, soft ground shadow under the centred product;
 *  - fade-in (with a small slide-up) when the section pins, fade-out when it unpins;
 *  - the 360 degree auto-rotation becomes a gentle rotateY / rotateX sway on the
 *    centred image (a flat PNG would show its mirrored back side if fully rotated);
 *  - drag-to-rotate becomes drag-to-tilt on the centre slide with an elastic spring back.
 * At <= 990px the source shows the flat PNG with the plain carousel scale; that is
 * reproduced as well (scaleX 1 - dist * 0.19, scaleY 1 - dist * 0.375).
 */

import { gsap } from "@/lib/gsap";

const DESKTOP_3D_QUERY = "(min-width: 991px)";
const PERSPECTIVE = 900;
/** The scene counts as visible while the wrap bottom is still below this share of the viewport. */
const VISIBLE_BOTTOM_RATIO = 0.5;
const SLIDE_UP_PX = 60;
/** Idle sway amplitudes in degrees and angular speeds in rad/s. */
const SWAY_Y_DEG = 12;
const SWAY_X_DEG = 2.5;
const SWAY_Y_SPEED = 0.9;
const SWAY_X_SPEED = 0.62;
/** Drag-to-tilt: degrees per pixel and clamps (source: 0.008 rad/px, x clamped to +-0.4 rad). */
const TILT_Y_PER_PX = 0.35;
const TILT_X_PER_PX = 0.18;
const TILT_MAX_Y_DEG = 38;
const TILT_MAX_X_DEG = 16;
/** Share of the image box height between its centre and the product's foot. */
const FOOT_RATIO = 0.44;
const DRAG_CLICK_THRESHOLD_PX = 5;

export type BottleMotion = {
  /** Apply transforms for the current carousel position (call after every carousel move). */
  render: () => void;
  /** Re-measure image boxes (call on resize / image load). */
  measure: () => void;
  destroy: () => void;
};

type Options = {
  section: HTMLElement;
  wrap: HTMLElement;
  bottleImgs: HTMLElement[];
  shadows: HTMLElement[];
  getSlideWidth: () => number;
  /** Signed distance of slide i from the viewport centre, in slide widths. */
  getDistRaw: (index: number) => number;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function createBottleMotion({
  section,
  wrap,
  bottleImgs,
  shadows,
  getSlideWidth,
  getDistRaw,
}: Options): BottleMotion {
  const desktop3d = window.matchMedia(DESKTOP_3D_QUERY);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const fade = { v: 0 };
  const sway = { weight: 1 };
  const tilt = { x: 0, y: 0 };
  let fadeTarget = 0;
  let idleDrawn = false;
  let tiltSlide = -1;
  let dragging = false;
  let didDrag = false;
  let startX = 0;
  let startY = 0;
  let footOffsets: number[] = bottleImgs.map(() => 0);

  const measure = () => {
    footOffsets = bottleImgs.map((img) => img.offsetHeight * FOOT_RATIO);
  };

  const render = () => {
    const slideWidth = getSlideWidth();
    const is3d = desktop3d.matches;
    const time = gsap.ticker.time;
    bottleImgs.forEach((img, i) => {
      const distRaw = getDistRaw(i);
      const distNorm = Math.min(Math.abs(distRaw), 1);
      const parallax = distRaw > 0 ? distRaw * slideWidth * -0.5 : 0;

      if (!is3d) {
        gsap.set(img, {
          xPercent: -50,
          yPercent: -50,
          transformOrigin: "center center",
          transformPerspective: 0,
          x: parallax,
          y: 0,
          scaleX: 1 - distNorm * 0.19,
          scaleY: 1 - distNorm * 0.375,
          rotationX: 0,
          rotationY: 0,
          opacity: 1,
          filter: "none",
        });
        return;
      }

      const scale = 1 - distNorm * 0.25;
      const centre = Math.max(0, 1 - distNorm / 0.3);
      const swayWeight = reducedMotion.matches ? 0 : sway.weight * centre;
      const isTilted = i === tiltSlide;
      gsap.set(img, {
        xPercent: -50,
        yPercent: -50,
        transformOrigin: "center center",
        transformPerspective: PERSPECTIVE,
        x: parallax,
        y: (1 - fade.v) * SLIDE_UP_PX,
        scaleX: scale,
        scaleY: scale,
        rotationY:
          Math.sin(time * SWAY_Y_SPEED) * SWAY_Y_DEG * swayWeight +
          (isTilted ? tilt.y : 0),
        rotationX:
          Math.sin(time * SWAY_X_SPEED + 1) * SWAY_X_DEG * swayWeight +
          (isTilted ? tilt.x : 0),
        opacity: fade.v * (distNorm > 0.1 ? 1 - distNorm * 0.3 : 1),
        filter: distNorm > 0.1 ? `blur(${distNorm * 1.5}px)` : "none",
      });

      const shadow = shadows[i];
      if (shadow) {
        gsap.set(shadow, {
          xPercent: -50,
          x: parallax,
          y: (footOffsets[i] ?? 0) * scale + (1 - fade.v) * SLIDE_UP_PX,
          scale,
          opacity: fade.v * (1 - distNorm * 0.7),
        });
      }
    });
  };

  /** Per-frame sync, the equivalent of the source's requestAnimationFrame loop. */
  const frame = () => {
    if (!desktop3d.matches) return;
    const rect = wrap.getBoundingClientRect();
    const visible = rect.top <= 0 && rect.bottom > window.innerHeight * VISIBLE_BOTTOM_RATIO;
    const target = visible ? 1 : 0;
    if (target !== fadeTarget) {
      fadeTarget = target;
      gsap.to(fade, { v: target, duration: 0.4, ease: "power1.out", overwrite: true });
    }
    if (fade.v === 0 && fadeTarget === 0) {
      if (idleDrawn) return;
      idleDrawn = true;
    } else {
      idleDrawn = false;
    }
    render();
  };

  const getActiveSlide = (): number => {
    const slideWidth = getSlideWidth();
    let best = -1;
    let bestDist = Infinity;
    bottleImgs.forEach((_, i) => {
      const dist = Math.abs(getDistRaw(i)) * slideWidth;
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return bestDist < slideWidth * 0.3 ? best : -1;
  };

  const onMouseDown = (event: MouseEvent) => {
    didDrag = false;
    if (!desktop3d.matches) return;
    const index = getActiveSlide();
    if (index < 0) return;
    if (Math.abs(event.clientX - window.innerWidth / 2) > window.innerWidth * 0.3) return;
    dragging = true;
    tiltSlide = index;
    startX = event.clientX;
    startY = event.clientY;
    gsap.killTweensOf(tilt);
    gsap.to(sway, { weight: 0, duration: 0.25, overwrite: true });
    section.style.cursor = "grabbing";
    event.preventDefault();
  };

  const onWindowMouseMove = (event: MouseEvent) => {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) > DRAG_CLICK_THRESHOLD_PX || Math.abs(dy) > DRAG_CLICK_THRESHOLD_PX) {
      didDrag = true;
    }
    tilt.y = clamp(dx * TILT_Y_PER_PX, -TILT_MAX_Y_DEG, TILT_MAX_Y_DEG);
    tilt.x = clamp(-dy * TILT_X_PER_PX, -TILT_MAX_X_DEG, TILT_MAX_X_DEG);
  };

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    section.style.cursor = "";
    gsap.to(tilt, {
      x: 0,
      y: 0,
      duration: 1.1,
      ease: "elastic.out(1, 0.4)",
      overwrite: true,
      onComplete: () => {
        tiltSlide = -1;
      },
    });
    gsap.to(sway, { weight: 1, duration: 0.8, delay: 0.6, ease: "power1.inOut", overwrite: true });
  };

  const onSectionMouseMove = (event: MouseEvent) => {
    if (dragging) return;
    const nearCentre =
      desktop3d.matches &&
      getActiveSlide() >= 0 &&
      Math.abs(event.clientX - window.innerWidth / 2) < window.innerWidth * 0.2;
    section.style.cursor = nearCentre ? "grab" : "";
  };

  /** A drag that ended on the overlay link must not navigate. */
  const onClickCapture = (event: MouseEvent) => {
    if (!didDrag) return;
    didDrag = false;
    event.preventDefault();
    event.stopPropagation();
  };

  section.addEventListener("mousedown", onMouseDown);
  section.addEventListener("mousemove", onSectionMouseMove);
  section.addEventListener("mouseleave", endDrag);
  section.addEventListener("click", onClickCapture, true);
  window.addEventListener("mousemove", onWindowMouseMove);
  window.addEventListener("mouseup", endDrag);
  gsap.ticker.add(frame);

  measure();
  render();

  const onImageLoad = () => measure();
  bottleImgs.forEach((img) => img.addEventListener("load", onImageLoad));

  return {
    render,
    measure,
    destroy: () => {
      gsap.ticker.remove(frame);
      section.removeEventListener("mousedown", onMouseDown);
      section.removeEventListener("mousemove", onSectionMouseMove);
      section.removeEventListener("mouseleave", endDrag);
      section.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("mousemove", onWindowMouseMove);
      window.removeEventListener("mouseup", endDrag);
      bottleImgs.forEach((img) => img.removeEventListener("load", onImageLoad));
      gsap.killTweensOf([fade, sway, tilt]);
      section.style.cursor = "";
      gsap.set([...bottleImgs, ...shadows], { clearProps: "transform,opacity,filter" });
    },
  };
}
