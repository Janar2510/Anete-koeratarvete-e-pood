"use client";

import { useEffect } from "react";
import { destroyLenis, initLenis } from "@/lib/lenis";

/** Mounts the shared Lenis instance (driven by the GSAP ticker) for the lifetime of the page. */
export function SmoothScroll() {
  useEffect(() => {
    initLenis();
    return () => destroyLenis();
  }, []);

  return null;
}
