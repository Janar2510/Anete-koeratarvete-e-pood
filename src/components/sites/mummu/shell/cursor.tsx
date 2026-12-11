"use client";

import { useEffect, useRef } from "react";
import "@/components/sites/mummu/styles/shell.css";

type CursorState = "default" | "link" | "image";

/**
 * Custom cursor: a lagging ring + an exact-follow dot. The ring grows over links and dims over media.
 * Other sections toggle `Cursor--dark` / `Cursor--prodotti` on #cursor (they query it by id).
 */
export function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursorEl = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!cursorEl || !ring || !dot) return;
    // Touch-only devices: no custom cursor.
    if ("ontouchstart" in window && !window.matchMedia("(pointer: fine)").matches) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId = 0;
    let state: CursorState = "default";

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px,${mouseY}px,0) translate(-50%,-50%)`;
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.1;
      ringY += (mouseY - ringY) * 0.1;
      ring.style.transform = `translate3d(${ringX}px,${ringY}px,0) translate(-50%,-50%)`;
      rafId = requestAnimationFrame(tick);
    };

    const setState = (next: CursorState) => {
      if (state === next) return;
      state = next;
      cursorEl.classList.remove("Cursor--image", "Cursor--link");
      if (next === "link") cursorEl.classList.add("Cursor--link");
      if (next === "image") cursorEl.classList.add("Cursor--image");
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      if (target.closest('a, button, [role="button"]')) setState("link");
      else if (target.closest("img, video, svg image, .dett-filter-img, .dett-filter-video"))
        setState("image");
      else setState("default");
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(rafId);
      cursorEl.classList.remove("Cursor--image", "Cursor--link");
    };
  }, []);

  return (
    <div ref={rootRef} id="cursor" className="Cursor" aria-hidden="true">
      <div ref={ringRef} className="Cursor__ring" />
      <div ref={dotRef} className="Cursor__dot" />
    </div>
  );
}
