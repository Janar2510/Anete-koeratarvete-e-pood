"use client";

/**
 * Circular "EXPLORE" cursor shown over the full-slide link overlay on desktop
 * (source: main.pretty.js 2299-2340 + #prodotti-cursor rules in main.pretty.css).
 * The element is appended to <body> like the source (fixed positioning must not be
 * trapped by the section's `perspective`). While visible it hides the shell's custom
 * cursor by toggling `Cursor--prodotti` on #cursor (owned by the shell).
 */

import { useEffect, type RefObject } from "react";

const SVG_NS = "http://www.w3.org/2000/svg";
const PATH_ID = "prd-c-path";

function createCursor(label: string): HTMLDivElement {
  const el = document.createElement("div");
  el.id = "prodotti-cursor";
  el.setAttribute("aria-hidden", "true");

  const ring = document.createElementNS(SVG_NS, "svg");
  ring.setAttribute("viewBox", "0 0 130 130");
  const defs = document.createElementNS(SVG_NS, "defs");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("id", PATH_ID);
  path.setAttribute("d", "M65,65 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0");
  defs.appendChild(path);
  const text = document.createElementNS(SVG_NS, "text");
  const textPath = document.createElementNS(SVG_NS, "textPath");
  textPath.setAttribute("href", `#${PATH_ID}`);
  textPath.textContent = `${label} • ${label} • ${label} • `;
  text.appendChild(textPath);
  ring.append(defs, text);

  const arrow = document.createElementNS(SVG_NS, "svg");
  arrow.setAttribute("class", "prodotti-cursor__arrow");
  arrow.setAttribute("viewBox", "0 0 13 13");
  arrow.setAttribute("fill", "none");
  const line = document.createElementNS(SVG_NS, "line");
  line.setAttribute("x1", "1.5");
  line.setAttribute("y1", "11.5");
  line.setAttribute("x2", "11.5");
  line.setAttribute("y2", "1.5");
  const head = document.createElementNS(SVG_NS, "path");
  head.setAttribute("d", "M5.5 1.5 H11.5 V7.5");
  for (const part of [line, head]) {
    part.setAttribute("stroke", "#ffebcf");
    part.setAttribute("stroke-width", "1.4");
    part.setAttribute("stroke-linecap", "round");
  }
  head.setAttribute("stroke-linejoin", "round");
  arrow.append(line, head);

  el.append(ring, arrow);
  return el;
}

export function useProdottiCursor(
  sectionRef: RefObject<HTMLElement | null>,
  label: string,
): void {
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const isTouchOnly =
      "ontouchstart" in window && !window.matchMedia("(pointer: fine)").matches;
    if (isTouchOnly) return;

    const overlays = Array.from(
      section.querySelectorAll<HTMLElement>(".prodotti__img-overlay"),
    );
    if (overlays.length === 0) return;

    const el = createCursor(label);
    document.body.appendChild(el);
    const shellCursor = () => document.getElementById("cursor");

    const onMouseMove = (event: MouseEvent) => {
      el.style.left = `${event.clientX}px`;
      el.style.top = `${event.clientY}px`;
    };
    const onEnter = () => {
      el.classList.add("is-visible");
      shellCursor()?.classList.add("Cursor--prodotti");
    };
    const onLeave = () => {
      el.classList.remove("is-visible");
      shellCursor()?.classList.remove("Cursor--prodotti");
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    overlays.forEach((overlay) => {
      overlay.addEventListener("mouseenter", onEnter);
      overlay.addEventListener("mouseleave", onLeave);
    });

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      overlays.forEach((overlay) => {
        overlay.removeEventListener("mouseenter", onEnter);
        overlay.removeEventListener("mouseleave", onLeave);
      });
      shellCursor()?.classList.remove("Cursor--prodotti");
      el.remove();
    };
  }, [sectionRef, label]);
}
