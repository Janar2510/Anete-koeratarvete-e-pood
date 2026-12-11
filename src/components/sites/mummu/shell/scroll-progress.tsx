"use client";

import { useEffect, useRef } from "react";
import "@/components/sites/mummu/styles/shell.css";

const BAR_COUNT = 80;
const BARS = Array.from({ length: BAR_COUNT }, (_, i) => i);

/** Bottom scroll indicator: 80 thin bars that fill with page progress and hide over the footer. */
export function ScrollProgress() {
  const rootRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    const barsEl = barsRef.current;
    const pctEl = pctRef.current;
    if (!el || !barsEl) return;

    const fills = Array.from(barsEl.querySelectorAll<HTMLElement>(".scroll-progress__bar-fill"));
    let visible = false;
    let rafId: number | null = null;

    const isFooterVisible = () => {
      const footer = document.querySelector(".footer");
      return footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
    };
    const getProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      return docH > 0 ? Math.min(1, scrollTop / docH) : 0;
    };

    const paint = () => {
      rafId = null;
      const p = getProgress();
      const shouldShow = p > 0.04 && !isFooterVisible();
      if (!visible && shouldShow) {
        visible = true;
        el.classList.add("scroll-progress--visible");
      } else if (visible && !shouldShow) {
        visible = false;
        el.classList.remove("scroll-progress--visible");
      }
      if (!visible) return;
      for (let i = 0; i < fills.length; i++) {
        const barP = Math.max(0, Math.min(1, (p - i / BAR_COUNT) * BAR_COUNT));
        fills[i].style.height = `${barP * 100}%`;
      }
      if (pctEl) pctEl.textContent = `${Math.round(p * 100)}%`;
    };
    const schedule = () => {
      if (rafId === null) rafId = requestAnimationFrame(paint);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    paint();

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId !== null) cancelAnimationFrame(rafId);
      el.classList.remove("scroll-progress--visible");
    };
  }, []);

  return (
    <div ref={rootRef} className="scroll-progress" id="scroll-progress" aria-hidden="true">
      <span ref={pctRef} className="scroll-progress__pct" />
      <div ref={barsRef} className="scroll-progress__bars">
        {BARS.map((i) => (
          <div key={i} className="scroll-progress__bar">
            <div className="scroll-progress__bar-fill" />
          </div>
        ))}
      </div>
    </div>
  );
}
