"use client";

import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

let instance: Lenis | null = null;

/** Single shared Lenis instance, driven by the GSAP ticker (same options as the source site). */
export function getLenis(): Lenis | null {
  return instance;
}

export function initLenis(): Lenis {
  if (instance) return instance;
  const lenis = new Lenis({
    duration: 1.8,
    lerp: 0.05,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel:
      typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    wheelMultiplier: 0.9,
    touchMultiplier: 2,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  (window as unknown as { lenis: Lenis }).lenis = lenis;
  instance = lenis;
  (lenis as unknown as { __tick: typeof tick }).__tick = tick;
  return lenis;
}

export function destroyLenis() {
  if (!instance) return;
  const tick = (instance as unknown as { __tick?: (t: number) => void }).__tick;
  if (tick) gsap.ticker.remove(tick);
  instance.destroy();
  instance = null;
  delete (window as unknown as { lenis?: Lenis }).lenis;
}
