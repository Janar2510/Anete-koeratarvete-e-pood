"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { shellContent } from "@/components/sites/mummu/content/shell";
import "@/components/sites/mummu/styles/shell.css";

declare global {
  interface Window {
    /** True once the preloader finished (or was skipped). Late listeners can check this instead of waiting for the event. */
    __preloaderDone?: boolean;
  }
}

/** Event dispatched on `window` when the preloader has finished or was skipped for a returning visitor. */
export const PRELOADER_DONE_EVENT = "preloader-done";

function splitLetters(word: string) {
  return Array.from(word).map((char, i) => <span key={i}>{char}</span>);
}

/**
 * Full-screen intro: the two brand words slide in letter by letter, the inline image
 * widens and cycles through the preloader images, then everything exits.
 * Shown once per visitor (localStorage flag).
 */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const { storageKey, words, images } = shellContent.preloader;

  useEffect(() => {
    const root = rootRef.current;
    const img = imgRef.current;
    if (!root || !img) return;

    let cancelled = false;
    const timeouts: number[] = [];

    const revealChrome = (animate: boolean) => {
      const targets = [
        document.querySelector<HTMLElement>(".dett-nav"),
        document.querySelector<HTMLElement>(".dett-hero__bottom"),
      ];
      for (const el of targets) {
        if (!el) continue;
        if (animate) gsap.to(el, { opacity: 1, duration: 0.8, ease: "power2.out" });
        else el.style.opacity = "1";
      }
    };

    const announceDone = () => {
      window.__preloaderDone = true;
      window.dispatchEvent(new CustomEvent(PRELOADER_DONE_EVENT));
    };

    let seen = false;
    try {
      seen = Boolean(localStorage.getItem(storageKey));
    } catch {
      seen = false;
    }

    if (seen) {
      root.style.display = "none";
      document.body.style.overflow = "";
      ScrollTrigger.refresh();
      revealChrome(false);
      queueMicrotask(() => {
        if (!cancelled) announceDone();
      });
      return () => {
        cancelled = true;
      };
    }

    // Lock scroll while the intro plays.
    window.__preloaderDone = false;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();

    const ctx = gsap.context(() => {}, root);

    const finish = () => {
      root.style.display = "none";
      document.body.style.overflow = "";
      getLenis()?.start();
      ScrollTrigger.refresh();
      try {
        localStorage.setItem(storageKey, "1");
      } catch {
        // storage unavailable: preloader simply shows again next visit
      }
      revealChrome(true);
      announceDone();
    };

    const exitPreloader = () => {
      if (cancelled) return;
      ctx.add(() => {
        gsap
          .timeline({ defaults: { ease: "power3.inOut", duration: 0.8 } })
          .to(".preloader__word span", { y: -100, opacity: 0, stagger: 0.03 })
          .to(img, { y: -100, opacity: 0 }, "<")
          .to(
            root,
            {
              opacity: 0,
              duration: 0.5,
              onComplete: () => {
                if (!cancelled) finish();
              },
            },
            "+=0.2",
          );
      });
    };

    const cycleImages = () => {
      let index = 0;
      const showNextImage = () => {
        if (cancelled) return;
        if (index < images.length) {
          img.src = images[index];
          index++;
          timeouts.push(window.setTimeout(showNextImage, 800));
        } else {
          exitPreloader();
        }
      };
      showNextImage();
    };

    const startAnimation = () => {
      ctx.add(() => {
        gsap.to(".preloader__word span", {
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.05,
          onComplete: () => {
            if (cancelled) return;
            ctx.add(() => {
              gsap.to(img, {
                width: window.innerWidth < 768 ? 80 : 150,
                duration: 1,
                ease: "power1.inOut",
                onComplete: () => {
                  if (!cancelled) cycleImages();
                },
              });
            });
          },
        });
      });
    };

    let started = false;
    const tryStart = () => {
      if (started || cancelled) return;
      started = true;
      startAnimation();
    };

    // Wait for fonts so the letters do not reflow mid-animation (3s safety timeout).
    const fontTimeout = window.setTimeout(tryStart, 3000);
    timeouts.push(fontTimeout);
    void document.fonts.ready.then(() => {
      window.clearTimeout(fontTimeout);
      tryStart();
    });

    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
      ctx.revert();
      document.body.style.overflow = "";
      getLenis()?.start();
    };
  }, [storageKey, images]);

  return (
    <div ref={rootRef} className="preloader" id="preloader">
      <h2 className="preloader__heading">
        <span className="preloader__word" id="preword1">
          {splitLetters(words[0])}
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={imgRef} className="preloader__img" id="preloader-img" src={images[0]} alt="" />
        <span className="preloader__word" id="preword2">
          {splitLetters(words[1])}
        </span>
      </h2>
    </div>
  );
}
