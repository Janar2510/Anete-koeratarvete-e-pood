"use client";

import { useLayoutEffect, type RefObject } from "react";
import type Lenis from "lenis";
import { getLenis } from "@/lib/lenis";
import { HeroMobileCards } from "./mobile-cards";
import { setupHeroIntro } from "./hero-intro";
import { setupPortraitSwap } from "./portrait";
import { SlideshowManager } from "./slideshow-manager";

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
 * Wires the hero behaviour in the same order as the source script:
 * slideshow manager -> portrait swap -> intro (waits for "preloader-done")
 * -> mobile cards (two frames later) -> lenis scroll lock.
 * Everything is undone in the cleanup so React StrictMode double effects are safe.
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

    const cleanups: Array<() => void> = [];

    // Autoplay safety: React does not always reflect `muted` as an attribute on client-created nodes.
    hero.querySelectorAll<HTMLVideoElement>("video").forEach((video) => {
      video.muted = true;
      void video.play().catch(() => undefined);
    });

    const manager = new SlideshowManager(hero, container);
    manager.init();
    hero.setAttribute("data-hero-ready", "");
    cleanups.push(() => {
      manager.destroy();
      hero.removeAttribute("data-hero-ready");
    });

    cleanups.push(setupPortraitSwap(hero));
    cleanups.push(setupHeroIntro(hero));

    let cards: HeroMobileCards | null = null;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        cards = HeroMobileCards.create(hero);
      });
    });
    cleanups.push(() => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      cards?.destroy();
      cards = null;
    });

    cleanups.push(whenLenis((lenis) => manager.attachLenis(lenis)));

    return () => {
      for (let i = cleanups.length - 1; i >= 0; i--) cleanups[i]();
    };
  }, [heroRef]);
}
