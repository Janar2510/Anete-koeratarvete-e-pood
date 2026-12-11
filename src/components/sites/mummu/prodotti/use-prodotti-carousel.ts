"use client";

/**
 * Behaviour of the pinned "Prodotti" carousel, ported from the source ProdottiCarousel
 * class (main.pretty.js 1304-1830) and its reveal IIFE.
 *
 *  - Viewport > 1024px: the tall #prodotti-wrap scrolls while the sticky #prodotti stays
 *    pinned; a ScrollTrigger maps scroll progress to the track x (hold / move segments).
 *  - Viewport <= 1024px: touch swipe on an endless loop (slides wrap around), no scroll mapping.
 *  - Previews click, ArrowLeft/Right and horizontal wheel jump to a slide. On desktop that scrolls
 *    the page to the matching progress (the source tweened the track directly, which the next scroll
 *    event then overwrote); on mobile it tweens the track like the source snapTo.
 *  - The bottle motion (3D approximation) lives in ./bottle-motion.
 *
 * The source also contains mouse-drag / Draggable / keyboard / wheel code that its init() never
 * calls (dead code). Keyboard and horizontal wheel are wired here through the same goTo(); the
 * track mouse-drag and Draggable variants are intentionally not ported.
 */

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { createBottleMotion } from "./bottle-motion";

const MOBILE_QUERY = "(max-width: 1024px)";
const DESKTOP_QUERY = "(min-width: 1025px)";
const REVEAL_FALLBACK_MS = 2000;
const WHEEL_COOLDOWN_MS = 600;

type Segment = readonly [
  rawStart: number,
  rawEnd: number,
  slideStart: number,
  slideEnd: number,
];

const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * Scroll progress -> slide progress segments. For 3 slides this is exactly the source table:
 * [0,.38,0,1] [.38,.46,1,1] [.46,.84,1,2] [.84,.92,2,2] [.92,1,2,2]; other counts reuse the
 * same hold (0.08) and tail (0.16) widths. `settle` is the raw progress at which each slide rests.
 */
function buildSegments(total: number): { segments: Segment[]; settle: number[] } {
  const HOLD = 0.08;
  const TAIL = 0.16;
  const move = (1 - TAIL - (total - 2) * HOLD) / (total - 1);
  const segments: Segment[] = [];
  const settle: number[] = [0];
  let raw = 0;
  for (let k = 0; k < total - 1; k++) {
    segments.push([raw, raw + move, k, k + 1]);
    raw += move;
    if (k < total - 2) {
      segments.push([raw, raw + HOLD, k + 1, k + 1]);
      settle.push(raw + HOLD / 2);
      raw += HOLD;
    }
  }
  settle.push(raw + TAIL / 4);
  segments.push([raw, raw + TAIL / 2, total - 1, total - 1]);
  segments.push([raw + TAIL / 2, 1, total - 1, total - 1]);
  return { segments, settle };
}

function mapProgress(segments: Segment[], total: number, raw: number): number {
  for (const [rStart, rEnd, sStart, sEnd] of segments) {
    if (raw <= rEnd) {
      if (sStart === sEnd) return sStart;
      return sStart + ((raw - rStart) / (rEnd - rStart)) * (sEnd - sStart);
    }
  }
  return total - 1;
}

/** Entrance of the first slide's text + static background once the section nears the viewport. */
function setupReveal(section: HTMLElement, wrap: HTMLElement): () => void {
  const info0 = section.querySelector<HTMLElement>(".prodotti__slide .prodotti__slide-info");
  const infoEls = info0
    ? Array.from(
        info0.querySelectorAll<HTMLElement>(
          ".prodotti__label, .prodotti__name, .prodotti__price, .prodotti__explore-cta",
        ),
      )
    : [];
  if (!info0 || infoEls.length === 0) return () => {};
  const infoText = info0.querySelector<HTMLElement>(".info-testo");
  const bgStatic = section.querySelector<HTMLElement>(".prodotti__bg-static");

  let done = false;
  let timeline: gsap.core.Timeline | null = null;
  let fallback = 0;

  const reveal = () => {
    if (done) return;
    done = true;
    window.clearTimeout(fallback);
    window.removeEventListener("scroll", check);
    timeline = gsap.timeline();
    if (bgStatic) {
      timeline.fromTo(
        bgStatic,
        { opacity: 0 },
        { opacity: 1, duration: 1.1, ease: "power3.out" },
        0,
      );
    }
    timeline.fromTo(
      infoEls,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, stagger: 0.1, duration: 0.65, ease: "power3.out" },
      0.2,
    );
    if (infoText) {
      timeline.fromTo(
        infoText,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" },
        "+=0.4",
      );
    }
  };
  function check() {
    if (!done && wrap.getBoundingClientRect().top < window.innerHeight * 0.85) reveal();
  }

  fallback = window.setTimeout(reveal, REVEAL_FALLBACK_MS);
  window.addEventListener("scroll", check, { passive: true });
  check();

  return () => {
    window.clearTimeout(fallback);
    window.removeEventListener("scroll", check);
    timeline?.kill();
    gsap.set([...infoEls, ...(infoText ? [infoText] : [])], { clearProps: "opacity,transform" });
    if (bgStatic) gsap.set(bgStatic, { clearProps: "opacity" });
  };
}

/**
 * Wires the carousel. Returns `selectSlide(index)` for the previews strip.
 * Everything created here is torn down on cleanup (StrictMode safe).
 */
export function useProdottiCarousel(
  wrapRef: RefObject<HTMLDivElement | null>,
  sectionRef: RefObject<HTMLElement | null>,
): (index: number) => void {
  const goToRef = useRef<((index: number) => void) | null>(null);
  const selectSlide = useCallback((index: number) => {
    goToRef.current?.(index);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const section = sectionRef.current;
    if (!wrap || !section) return;
    const track = section.querySelector<HTMLElement>(".prodotti__track");
    if (!track) return;

    const all = <T extends HTMLElement>(selector: string) =>
      gsap.utils.toArray<T>(section.querySelectorAll(selector));
    const slides = all(".prodotti__slide");
    const bgs = all(".prodotti__bg");
    const bgImgs = all(".prodotti__bg-img");
    const bottleImgs = all(".prodotti__bottle-img");
    const shadows = all(".prodotti__shadow");
    const slideInfos = all(".prodotti__slide-info");
    const previews = all(".prodotti__preview");
    const indicatorNum = section.querySelector<HTMLElement>(".prodotti__indicator-num");
    const total = slides.length;
    if (total < 2) return;

    let slideWidth = window.innerWidth;
    let current = 0;
    let loop = false;
    let modeGoTo: ((index: number) => void) | null = null;

    const getTrackX = () => Number(gsap.getProperty(track, "x")) || 0;
    const getSlideOffset = (i: number) => {
      const slide = slides[i];
      return slide ? Number(gsap.getProperty(slide, "x")) || 0 : 0;
    };
    const getDistRaw = (i: number) =>
      (i * slideWidth + slideWidth / 2 + getTrackX() + getSlideOffset(i) - slideWidth / 2) /
      slideWidth;

    const motion = createBottleMotion({
      section,
      wrap,
      bottleImgs,
      shadows,
      getSlideWidth: () => slideWidth,
      getDistRaw,
    });

    const setCurrent = (index: number) => {
      current = index;
      if (indicatorNum) indicatorNum.textContent = pad2(index + 1);
      previews.forEach((preview, i) => {
        preview.classList.toggle("prodotti__preview--active", i === index);
      });
    };

    /** Loop mode: park each slide on the copy (-total, 0, +total widths) nearest the viewport. */
    const wrapSlides = () => {
      const totalWidth = total * slideWidth;
      const viewPos = -getTrackX();
      slides.forEach((slide, i) => {
        const base = i * slideWidth;
        let bestOffset = 0;
        let bestDist = Math.abs(base - viewPos);
        for (const offset of [-totalWidth, totalWidth]) {
          const d = Math.abs(base + offset - viewPos);
          if (d < bestDist) {
            bestDist = d;
            bestOffset = offset;
          }
        }
        gsap.set(slide, { x: bestOffset });
      });
    };

    /** Source updateVisuals / updateLoop: background crossfade, text fade, bottle transforms. */
    const updateVisuals = () => {
      if (loop) wrapSlides();
      const trackX = getTrackX();
      let floor: number;
      let ceil: number;
      let frac: number;
      if (loop) {
        const progress = (((-trackX / slideWidth) % total) + total) % total;
        const base = Math.floor(progress);
        floor = base % total;
        ceil = (floor + 1) % total;
        frac = progress - base < 0.001 ? 0 : progress - base;
      } else {
        const progress = Math.max(0, Math.min(-trackX / slideWidth, total - 1));
        floor = Math.floor(progress);
        ceil = Math.min(floor + 1, total - 1);
        frac = progress - floor;
      }
      const layerOpacity = (i: number) => (i === floor ? 1 - frac : i === ceil ? frac : 0);
      bgImgs.forEach((img, i) => gsap.set(img, { opacity: layerOpacity(i) }));
      bgs.forEach((bg, i) => gsap.set(bg, { opacity: layerOpacity(i) }));
      slideInfos.forEach((info, i) => {
        const distNorm = Math.min(Math.abs(getDistRaw(i)), 1);
        gsap.set(info, {
          opacity: gsap.utils.clamp(0, 1, 1 - distNorm * 1.8),
          y: distNorm * 25,
        });
      });
      motion.render();
    };

    const resetTrack = () => {
      gsap.killTweensOf(track);
      gsap.set(track, { clearProps: "transform" });
      gsap.set(slides, { clearProps: "transform" });
      loop = false;
      setCurrent(0);
    };

    const mm = gsap.matchMedia();

    /* Desktop: scroll-driven (pinned section inside the tall wrap). */
    mm.add(DESKTOP_QUERY, () => {
      loop = false;
      const { segments, settle } = buildSegments(total);

      const sync = (st: ScrollTrigger) => {
        const wrapH = wrap.offsetHeight;
        const vh = window.innerHeight;
        const stickyStart = vh / (wrapH - vh);
        const raw = Math.max(0, (st.progress - stickyStart) / (1 - stickyStart));
        const progress = mapProgress(segments, total, Math.min(raw, 1));
        const index = Math.round(progress);
        gsap.set(track, { x: -progress * slideWidth });
        updateVisuals();
        if (index !== current) setCurrent(index);
      };

      const trigger = ScrollTrigger.create({
        trigger: wrap,
        start: "top top",
        end: "bottom bottom",
        scrub: 0,
        onUpdate: sync,
      });
      sync(trigger);

      modeGoTo = (index) => {
        const wrapH = wrap.offsetHeight;
        const vh = window.innerHeight;
        const stickyStart = vh / (wrapH - vh);
        const raw = settle[index] ?? 0;
        const stProgress = raw * (1 - stickyStart) + stickyStart;
        const target = trigger.start + stProgress * (trigger.end - trigger.start);
        const lenis = getLenis();
        if (lenis) lenis.scrollTo(target, { duration: 1.4 });
        else window.scrollTo({ top: target, behavior: "smooth" });
      };

      const onResize = () => {
        slideWidth = window.innerWidth;
        ScrollTrigger.refresh();
        motion.measure();
        sync(trigger);
      };
      window.addEventListener("resize", onResize);

      return () => {
        window.removeEventListener("resize", onResize);
        trigger.kill();
        modeGoTo = null;
        resetTrack();
        gsap.set([...bgImgs, ...bgs, ...slideInfos], { clearProps: "opacity,transform" });
      };
    });

    /* Mobile / tablet: endless swipe loop. */
    mm.add(MOBILE_QUERY, () => {
      loop = true;
      let startX = 0;
      let startY = 0;
      let startTrackX = 0;
      let dragging = false;
      let decided = false;

      const finalize = (target: number) => {
        const norm = ((target % total) + total) % total;
        gsap.set(track, { x: -norm * slideWidth });
        gsap.set(slides, { x: 0 });
        setCurrent(norm);
        updateVisuals();
      };
      const settleTo = (target: number, duration: number, ease: string) => {
        gsap.killTweensOf(track);
        gsap.to(track, {
          x: -target * slideWidth,
          duration,
          ease,
          onUpdate: updateVisuals,
          onComplete: () => finalize(target),
        });
      };

      const onTouchStart = (event: TouchEvent) => {
        const touch = event.touches[0];
        if (!touch) return;
        gsap.killTweensOf(track);
        startX = touch.clientX;
        startY = touch.clientY;
        startTrackX = getTrackX();
        dragging = false;
        decided = false;
      };
      const onTouchMove = (event: TouchEvent) => {
        const touch = event.touches[0];
        if (!touch) return;
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        if (!decided && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
          decided = true;
          dragging = Math.abs(dx) > Math.abs(dy);
        }
        if (dragging) {
          event.preventDefault();
          gsap.set(track, { x: startTrackX + dx * 1.8 });
          updateVisuals();
        }
      };
      const onTouchEnd = (event: TouchEvent) => {
        if (!dragging) return;
        dragging = false;
        const touch = event.changedTouches[0];
        if (!touch) return;
        const dx = touch.clientX - startX;
        const threshold = slideWidth * 0.2;
        const rawIdx = -getTrackX() / slideWidth;
        const target =
          Math.abs(dx) > threshold
            ? dx < 0
              ? Math.ceil(rawIdx)
              : Math.floor(rawIdx)
            : Math.round(rawIdx);
        settleTo(target, 0.4, "power2.out");
      };
      section.addEventListener("touchstart", onTouchStart, { passive: true });
      section.addEventListener("touchmove", onTouchMove, { passive: false });
      section.addEventListener("touchend", onTouchEnd, { passive: true });

      modeGoTo = (index) => {
        setCurrent(index);
        settleTo(index, 1.1, "power2.inOut");
      };

      const onResize = () => {
        slideWidth = window.innerWidth;
        motion.measure();
        finalize(current);
      };
      window.addEventListener("resize", onResize);
      updateVisuals();

      return () => {
        section.removeEventListener("touchstart", onTouchStart);
        section.removeEventListener("touchmove", onTouchMove);
        section.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("resize", onResize);
        modeGoTo = null;
        resetTrack();
        gsap.set([...bgImgs, ...bgs, ...slideInfos], { clearProps: "opacity,transform" });
      };
    });

    const goTo = (index: number) => {
      modeGoTo?.(Math.max(0, Math.min(index, total - 1)));
    };
    goToRef.current = goTo;

    /* Keyboard + horizontal wheel (source initKeyboard / initWheel). */
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      ) {
        return;
      }
      const rect = section.getBoundingClientRect();
      if (rect.top > window.innerHeight || rect.bottom < 0) return;
      if (event.key === "ArrowRight") goTo(current + 1);
      else if (event.key === "ArrowLeft") goTo(current - 1);
    };
    let wheelCooldown = false;
    let wheelTimer = 0;
    const onWheel = (event: WheelEvent) => {
      if (wheelCooldown) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 20) {
        wheelCooldown = true;
        goTo(event.deltaX > 0 ? current + 1 : current - 1);
        wheelTimer = window.setTimeout(() => {
          wheelCooldown = false;
        }, WHEEL_COOLDOWN_MS);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    section.addEventListener("wheel", onWheel, { passive: true });

    const cleanupReveal = setupReveal(section, wrap);

    return () => {
      goToRef.current = null;
      document.removeEventListener("keydown", onKeyDown);
      section.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelTimer);
      cleanupReveal();
      mm.revert();
      motion.destroy();
    };
  }, [wrapRef, sectionRef]);

  return selectSlide;
}
