"use client";

import { useLayoutEffect, type RefObject } from "react";
import type Lenis from "lenis";
import { ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { setupHeroIntro } from "./hero-intro";
import { setupPortraitSwap } from "./portrait";
import { isPortraitViewport, SlideshowManager } from "./slideshow-manager";

const RESIZE_DEBOUNCE_MS = 150;

/** Resolve the shared Lenis instance, polling per frame until the shell has created it. */
function whenLenis(callback: (lenis: Lenis) => void): () => void {
  let frame = 0;
  let cancelled = false;
  const tick = (): void => {
    if (cancelled) return;
    const lenis = getLenis();
    if (lenis) {
      callback(lenis);
      return;
    }
    frame = requestAnimationFrame(tick);
  };
  tick();
  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
  };
}

/**
 * Wires the hero behaviour: slideshow manager -> portrait swap -> intro
 * (waits for "preloader-done") -> lenis scroll lock (landscape + fine pointer only).
 * The whole hero is rebuilt when the viewport flips between landscape and
 * portrait, and everything is undone in the cleanup so React StrictMode double
 * effects are safe.
 */
export function useHeroController(
  heroRef: RefObject<HTMLElement | null>,
): void {
  useLayoutEffect(() => {
    const hero = heroRef.current;
    const container = hero?.querySelector<HTMLElement>(
      '[data-slideshow="container"]',
    );
    if (!hero || !container) return;

    const mount = (portrait: boolean): (() => void) => {
      const cleanups: Array<() => void> = [];

      // Autoplay safety: React does not always reflect `muted` as an attribute on client-created nodes.
      hero.querySelectorAll<HTMLVideoElement>("video").forEach((video) => {
        video.muted = true;
        void video.play().catch(() => undefined);
      });

      const manager = new SlideshowManager(hero, container, portrait);
      manager.init();
      hero.setAttribute("data-hero-ready", "");
      cleanups.push(() => {
        manager.destroy();
        hero.removeAttribute("data-hero-ready");
      });

      cleanups.push(setupPortraitSwap(hero, portrait));
      cleanups.push(setupHeroIntro(hero));
      cleanups.push(whenLenis((lenis) => manager.attachLenis(lenis)));

      return () => {
        for (let i = cleanups.length - 1; i >= 0; i--) cleanups[i]();
      };
    };

    let mode = isPortraitViewport();
    let unmount = mount(mode);

    let timer = 0;
    const onResize = (): void => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const next = isPortraitViewport();
        if (next === mode) return;
        mode = next;
        unmount();
        unmount = mount(next);
        ScrollTrigger.refresh();
      }, RESIZE_DEBOUNCE_MS);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
      unmount();
    };
  }, [heroRef]);
}
