import { gsap } from "@/lib/gsap";

/** Fallback so the headings can never stay hidden if "preloader-done" fired before we subscribed. */
const MIN_FALLBACK_MS = 600;
const MAX_FALLBACK_MS = 15000;
const POLL_MS = 300;

/**
 * Hero intro, ported from the IIFE in the source main.js: waits for the
 * "preloader-done" window event, then fades the first headings and the
 * EXPLORE CTA in.
 */
export function setupHeroIntro(hero: HTMLElement): () => void {
  // Source element lookups (document order: first heading of each kind).
  const leftHeading = hero.querySelector<HTMLElement>(
    '[data-slideshow="slide-right-heading"]',
  );
  const rightHeading = hero.querySelector<HTMLElement>(
    '[data-slideshow="slide-left-heading"]',
  );
  const exploreCta = hero.querySelector<HTMLElement>(
    '[data-slideshow="slide-explore-container"]',
  );

  if (exploreCta) gsap.set(exploreCta, { opacity: 0, y: 10 });

  let tl: gsap.core.Timeline | null = null;
  let done = false;

  const runIntro = (): void => {
    if (done) return;
    done = true;
    window.removeEventListener("preloader-done", runIntro);
    tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (leftHeading) {
      gsap.set(leftHeading, { y: 24 });
      tl.to(leftHeading, { opacity: 1, y: 0, duration: 1.1 }, 0.1);
    }
    if (rightHeading) {
      gsap.set(rightHeading, { y: 24 });
      tl.to(rightHeading, { opacity: 1, y: 0, duration: 1.1 }, 0.3);
    }
    if (exploreCta) {
      tl.to(
        exploreCta,
        { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" },
        0.55,
      );
    }
  };

  window.addEventListener("preloader-done", runIntro);

  // The preloader only hides itself (display: none) before announcing, so the
  // "done" flag / hidden state are the signals that the event already fired
  // (e.g. the hero was rebuilt after a rotate/resize).
  const preloaderFinished = (): boolean => {
    if (window.__preloaderDone === true) return true;
    const preloader = document.getElementById("preloader");
    return !preloader || getComputedStyle(preloader).display === "none";
  };

  let poll = 0;
  if (window.__preloaderDone === true) {
    runIntro();
  } else {
    const startedAt = performance.now();
    poll = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      if (
        (preloaderFinished() && elapsed >= MIN_FALLBACK_MS) ||
        elapsed >= MAX_FALLBACK_MS
      ) {
        window.clearInterval(poll);
        runIntro();
      }
    }, POLL_MS);
  }

  return () => {
    window.clearInterval(poll);
    window.removeEventListener("preloader-done", runIntro);
    tl?.kill();
    tl = null;
    const targets = [leftHeading, rightHeading, exploreCta].filter(
      (node): node is HTMLElement => node !== null,
    );
    gsap.killTweensOf(targets);
    gsap.set(targets, { clearProps: "opacity,y,transform" });
  };
}
