"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Observer } from "gsap/Observer";
import { CustomEase } from "gsap/CustomEase";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";

let registered = false;

/** Register GSAP plugins once (client only). Source site loads gsap 3.12.7 with these same plugins. */
export function setupGsap() {
  if (registered || typeof window === "undefined") return;
  registered = true;
  gsap.registerPlugin(ScrollTrigger, Observer, CustomEase, Flip, Draggable);
  CustomEase.create(
    "expoDecay",
    "M0,0 C0.126,0.382 0.282,0.674 0.44,0.822 0.632,1.002 0.818,1.001 1,1",
  );
}

setupGsap();

export { gsap, ScrollTrigger, Observer, CustomEase, Flip, Draggable };
