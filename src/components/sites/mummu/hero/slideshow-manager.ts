import type Lenis from "lenis";
import SplitType from "split-type";
import { gsap, Observer } from "@/lib/gsap";

/** Ported from SlideshowManager in the source main.js (scroll-jacked 3-slide hero). */

const ANIMATION = {
  DURATION: { MIDDLE_CLIP: 0.5, SIDE_CLIP: 1.25, SCALE: 1, TEXT: 0.75 },
  TIMING: { SIDE_DELAY: 0.25, TEXT_STAGGER: 0.035, TEXT_RIGHT_DELAY: 0.35 },
  TRANSFORM: { SCALE: 1.25, SIDE_MOVEMENT: 30, TEXT_OFFSET: 150 },
} as const;

const wrapIndex = (index: number, length: number): number =>
  ((index % length) + length) % length;

export const isPortraitViewport = (): boolean =>
  window.innerHeight > window.innerWidth * 1.2;

const AUTOPLAY_MS = 5;

/** Touch-first devices (phones, tablets) never get the scroll-jacked desktop driver. */
const hasFinePointer = (): boolean =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

interface SlideState {
  currentIndex: number;
  isAnimating: boolean;
  totalSlides: number;
  direction: number;
}

interface SlideElements {
  slidesCenter: HTMLElement[];
  slidesLeft: HTMLElement[];
  slidesRight: HTMLElement[];
  /** Source selects `img` inside the centre wraps; the centre wraps hold a <video>, so this stays empty (kept 1:1). */
  slidesCenterImg: HTMLElement[];
  slidesLeftImg: HTMLElement[];
  slidesRightImg: HTMLElement[];
  /** Split of the `slide-right-heading` elements (source naming kept). */
  slidesLeftHeading: SplitType[];
  /** Split of the `slide-left-heading` elements (source naming kept). */
  slidesRightHeading: SplitType[];
}

const toArray = <T extends Element>(list: ArrayLike<T>): T[] =>
  Array.from(list);

const compact = <T>(items: ReadonlyArray<T | null | undefined>): T[] =>
  items.filter((item): item is T => item != null);

const headingParent = (split: SplitType | undefined): HTMLElement | null =>
  split?.chars?.[0]?.parentElement ?? null;

export class SlideshowManager {
  private readonly hero: HTMLElement;
  private readonly container: HTMLElement;
  private state: SlideState = {
    currentIndex: 0,
    isAnimating: false,
    totalSlides: 0,
    direction: 0,
  };
  private elements!: SlideElements;
  private exploreCtas: HTMLElement[] = [];
  private tl: gsap.core.Timeline | null = null;
  private observer: Observer | null = null;
  private isReleased = false;
  private canReengage = false;
  private lenis: Lenis | null = null;
  private lenisStopped = false;
  private unsubscribeScroll: (() => void) | null = null;
  private reengageCall: gsap.core.Tween | null = null;
  private destroyed = false;
  private autoplayCall: gsap.core.Tween | null = null;
  /** Portrait or touch-first: swipe + autoplay driver, page scroll is never locked. */
  private readonly touchDriver: boolean;
  private counterNum: HTMLElement | null = null;
  private initialCounterText = "01";

  constructor(hero: HTMLElement, container: HTMLElement, portrait: boolean) {
    this.hero = hero;
    this.container = container;
    this.touchDriver = portrait || !hasFinePointer();
  }

  /** DOM-only setup (everything except the lenis scroll lock). */
  init(): void {
    this.setupSlideElements();
    this.initializeSlideStates();
    this.counterNum = this.hero.querySelector<HTMLElement>(".hero-mobile__num");
    this.initialCounterText = this.counterNum?.textContent ?? "01";
    this.setupInteraction();
  }

  private setupSlideElements(): void {
    const q = (selector: string): HTMLElement[] =>
      toArray(this.container.querySelectorAll<HTMLElement>(selector));
    const splitAll = (selector: string): SplitType[] =>
      q(selector).map((item) => new SplitType(item, { types: "chars" }));

    this.elements = {
      slidesCenter: q('[data-slideshow="slide-center-wrap"]'),
      slidesLeft: q('[data-slideshow="slide-left-wrap"]'),
      slidesRight: q('[data-slideshow="slide-right-wrap"]'),
      slidesCenterImg: q('[data-slideshow="slide-center-wrap"] img'),
      slidesLeftImg: q('[data-slideshow="slide-left-wrap"] img'),
      slidesRightImg: q('[data-slideshow="slide-right-wrap"] img'),
      slidesLeftHeading: splitAll('[data-slideshow="slide-right-heading"]'),
      slidesRightHeading: splitAll('[data-slideshow="slide-left-heading"]'),
    };
    this.exploreCtas = toArray(
      this.container.querySelectorAll<HTMLElement>(".slide_explore-cta"),
    );
    this.state.totalSlides = this.elements.slidesCenter.length;
    this.exploreCtas.forEach((cta, i) => {
      if (i !== 0) gsap.set(cta, { autoAlpha: 0 });
    });
  }

  private initializeSlideStates(): void {
    const { slidesCenter, slidesLeft, slidesRight } = this.elements;
    for (let i = 0; i < this.state.totalSlides; i++) {
      gsap.set([slidesCenter[i], slidesRight[i], slidesLeft[i]], {
        position: "absolute",
      });
    }
    for (let i = 1; i < this.state.totalSlides; i++) {
      gsap.set(slidesCenter[i], { clipPath: "inset(50% 50% 50% 50%)" });
      gsap.set(slidesRight[i], { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(slidesLeft[i], { clipPath: "inset(0% 0% 0% 100%)" });
    }
  }

  private setSlideZIndexes(nextIndex: number): void {
    const { slidesCenter, slidesLeft, slidesRight } = this.elements;
    const current = this.state.currentIndex;
    const isForward = this.state.direction > 0;
    for (let i = 0; i < this.state.totalSlides; i++) {
      gsap.set([slidesLeft[i], slidesRight[i], slidesCenter[i]], {
        clearProps: "zIndex",
      });
    }
    if (isForward) {
      gsap.set([slidesLeft[nextIndex], slidesRight[nextIndex]], { zIndex: 2 });
      gsap.set([slidesLeft[current], slidesRight[current]], { zIndex: 1 });
      gsap.set(slidesCenter[nextIndex], { zIndex: 4 });
      gsap.set(slidesCenter[current], { zIndex: 3 });
    } else {
      gsap.set([slidesLeft[nextIndex], slidesRight[nextIndex]], { zIndex: 1 });
      gsap.set([slidesLeft[current], slidesRight[current]], { zIndex: 2 });
      gsap.set(slidesCenter[nextIndex], { zIndex: 3 });
      gsap.set(slidesCenter[current], { zIndex: 4 });
    }
  }

  private createSlideAnimation(nextIndex: number): void {
    this.setSlideZIndexes(nextIndex);
    // `ease` on the timeline itself mirrors the source (child tweens keep the gsap default ease).
    this.tl = gsap.timeline({
      ease: "expoDecay",
      onComplete: () => {
        this.state.currentIndex = nextIndex;
        this.state.isAnimating = false;
        if (this.counterNum) {
          this.counterNum.textContent = String(nextIndex + 1).padStart(2, "0");
        }
      },
    });
    const tl = this.tl;
    tl.to(
      this.exploreCtas[this.state.currentIndex],
      { autoAlpha: 0, duration: 0.3 },
      0,
    );
    tl.to(this.exploreCtas[nextIndex], { autoAlpha: 1, duration: 0.3 }, 0.4);
    if (this.state.direction > 0) this.createForwardTimeline(tl);
    else this.createBackwardTimeline(tl);
  }

  /** Heading tweens shared by both directions. */
  private addHeadingTweens(tl: gsap.core.Timeline, nextIndex: number): void {
    const { DURATION, TIMING, TRANSFORM } = ANIMATION;
    const { slidesLeftHeading, slidesRightHeading } = this.elements;
    const leftParent = headingParent(slidesLeftHeading[nextIndex]);
    const rightParent = headingParent(slidesRightHeading[nextIndex]);
    if (leftParent) tl.set(leftParent, { opacity: 1 }, TIMING.SIDE_DELAY);
    if (rightParent) tl.set(rightParent, { opacity: 1 }, TIMING.SIDE_DELAY);
    tl.fromTo(
      slidesLeftHeading[nextIndex].chars ?? [],
      {
        yPercent:
          nextIndex % 2 ? -TRANSFORM.TEXT_OFFSET : TRANSFORM.TEXT_OFFSET,
      },
      {
        yPercent: 0,
        stagger: { from: "end", each: TIMING.TEXT_STAGGER },
        duration: DURATION.TEXT,
      },
      TIMING.SIDE_DELAY,
    ).fromTo(
      slidesRightHeading[nextIndex].chars ?? [],
      {
        yPercent:
          nextIndex % 2 ? TRANSFORM.TEXT_OFFSET : -TRANSFORM.TEXT_OFFSET,
      },
      {
        yPercent: 0,
        stagger: { from: "start", each: TIMING.TEXT_STAGGER },
        duration: DURATION.TEXT,
      },
      TIMING.TEXT_RIGHT_DELAY,
    );
  }

  private createForwardTimeline(tl: gsap.core.Timeline): void {
    const { DURATION, TIMING, TRANSFORM } = ANIMATION;
    const el = this.elements;
    const current = this.state.currentIndex;
    const nextIndex = wrapIndex(current + 1, this.state.totalSlides);

    const centerImg = el.slidesCenterImg[nextIndex];

    tl.fromTo(
      el.slidesCenter[nextIndex],
      { clipPath: "inset(50% 50% 50% 50%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: DURATION.MIDDLE_CLIP },
      0,
    );
    if (centerImg) {
      tl.fromTo(
        centerImg,
        { scale: 1 },
        { scale: TRANSFORM.SCALE, duration: DURATION.SCALE },
        0,
      );
    }
    tl.fromTo(
      [el.slidesLeft[nextIndex], el.slidesRight[nextIndex]],
      {
        clipPath: (index: number) =>
          index === 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
      },
      { clipPath: "inset(0% 0% 0% 0%)", duration: DURATION.SIDE_CLIP },
      TIMING.SIDE_DELAY,
    )
      .fromTo(
        compact([el.slidesLeftImg[nextIndex], el.slidesRightImg[nextIndex]]),
        {
          xPercent: (index: number) =>
            index === 0 ? TRANSFORM.SIDE_MOVEMENT : -TRANSFORM.SIDE_MOVEMENT,
        },
        { xPercent: 0, duration: DURATION.SIDE_CLIP },
        TIMING.SIDE_DELAY,
      )
      .fromTo(
        compact([el.slidesLeftImg[current], el.slidesRightImg[current]]),
        { xPercent: 0 },
        {
          xPercent: (index: number) =>
            index === 0 ? -TRANSFORM.SIDE_MOVEMENT : TRANSFORM.SIDE_MOVEMENT,
          duration: DURATION.SIDE_CLIP,
        },
        TIMING.SIDE_DELAY,
      );
    this.addHeadingTweens(tl, nextIndex);
    tl.add(() => {
      gsap.set([el.slidesLeft[nextIndex], el.slidesRight[nextIndex]], {
        clearProps: "clipPath",
      });
    });
  }

  private createBackwardTimeline(tl: gsap.core.Timeline): void {
    const { DURATION, TIMING, TRANSFORM } = ANIMATION;
    const el = this.elements;
    const current = this.state.currentIndex;
    const nextIndex = wrapIndex(current - 1, this.state.totalSlides);

    const centerImg = el.slidesCenterImg[nextIndex];

    tl.set(
      [
        el.slidesCenter[nextIndex],
        el.slidesRight[nextIndex],
        el.slidesLeft[nextIndex],
      ],
      { clipPath: "inset(0% 0% 0% 0%)" },
    ).fromTo(
      el.slidesCenter[current],
      { clipPath: "inset(0% 0% 0% 0%)" },
      {
        clipPath: "inset(50% 50% 50% 50%)",
        duration: DURATION.MIDDLE_CLIP + 0.25,
      },
      TIMING.SIDE_DELAY + 0.55,
    );
    if (centerImg) {
      tl.fromTo(
        centerImg,
        { scale: TRANSFORM.SCALE },
        { scale: 1, duration: DURATION.SCALE },
        TIMING.SIDE_DELAY,
      );
    }
    tl.fromTo(
      [el.slidesLeft[current], el.slidesRight[current]],
      { clipPath: "inset(0% 0% 0% 0%)" },
      {
        clipPath: (index: number) =>
          index === 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
        duration: DURATION.SIDE_CLIP - 0.25,
      },
      TIMING.SIDE_DELAY,
    )
      .fromTo(
        compact([el.slidesLeftImg[current], el.slidesRightImg[current]]),
        { xPercent: 0 },
        {
          xPercent: (index: number) =>
            index === 0 ? TRANSFORM.SIDE_MOVEMENT : -TRANSFORM.SIDE_MOVEMENT,
          duration: DURATION.SIDE_CLIP - 0.25,
        },
        TIMING.SIDE_DELAY,
      )
      .fromTo(
        compact([el.slidesLeftImg[nextIndex], el.slidesRightImg[nextIndex]]),
        {
          xPercent: (index: number) =>
            index === 0 ? -TRANSFORM.SIDE_MOVEMENT : TRANSFORM.SIDE_MOVEMENT,
        },
        { xPercent: 0, duration: DURATION.SIDE_CLIP - 0.25 },
        TIMING.SIDE_DELAY,
      );
    this.addHeadingTweens(tl, nextIndex);
    tl.add(() => {
      gsap.set([el.slidesLeft[nextIndex], el.slidesRight[nextIndex]], {
        clearProps: "clipPath",
      });
    });
  }

  private goToSlide(nextIndex: number, direction: number): void {
    if (this.state.isAnimating || nextIndex === this.state.currentIndex) return;
    this.state.isAnimating = true;
    this.state.direction = direction;
    this.createSlideAnimation(nextIndex);
  }

  private setupInteraction(): void {
    if (this.touchDriver) {
      this.isReleased = true;
      this.hero.setAttribute("data-hero-input", "touch");
      this.observer = Observer.create({
        target: this.container,
        type: "touch,pointer",
        lockAxis: true,
        tolerance: 30,
        onLeft: () => this.step(1),
        onRight: () => this.step(-1),
      });
      this.startAutoplay();
      return;
    }
    this.observer = Observer.create({
      target: this.container,
      type: "wheel,touch,pointer",
      wheelSpeed: -1,
      onDown: () => {
        if (!this.state.isAnimating && this.state.currentIndex > 0) {
          this.goToSlide(this.state.currentIndex - 1, -1);
        }
      },
      onUp: () => {
        if (this.state.isAnimating) return;
        if (this.state.currentIndex === this.state.totalSlides - 1) {
          this.release();
        } else {
          this.goToSlide(this.state.currentIndex + 1, 1);
        }
      },
      tolerance: 10,
      preventDefault: true,
    });
  }

  private step(direction: number): void {
    if (this.destroyed || this.state.isAnimating) return;
    const next = wrapIndex(
      this.state.currentIndex + direction,
      this.state.totalSlides,
    );
    this.goToSlide(next, direction);
    this.startAutoplay();
  }

  /** Self-restarting auto advance for the touch driver (off for reduced motion). */
  private startAutoplay(): void {
    this.autoplayCall?.kill();
    this.autoplayCall = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tick = (): void => {
      if (this.destroyed) return;
      if (!document.hidden && this.hero.getBoundingClientRect().bottom > 0) {
        this.goToSlide(
          wrapIndex(this.state.currentIndex + 1, this.state.totalSlides),
          1,
        );
      }
      this.autoplayCall = gsap.delayedCall(AUTOPLAY_MS, tick);
    };
    this.autoplayCall = gsap.delayedCall(AUTOPLAY_MS, tick);
  }

  /** Lenis may become available after the hero mounts; attach as soon as it exists. */
  attachLenis(lenis: Lenis): void {
    if (this.destroyed || this.lenis) return;
    this.lenis = lenis;
    if (this.touchDriver) return;
    if (window.scrollY > 10) {
      this.isReleased = true;
      this.canReengage = true;
      this.observer?.disable();
      gsap.set(this.hero, { pointerEvents: "none" });
    } else {
      lenis.stop();
      this.lenisStopped = true;
    }
    this.unsubscribeScroll = lenis.on("scroll", ({ scroll }: Lenis) => {
      if (this.isReleased && this.canReengage && scroll <= 1) this.engage();
    });
  }

  private release(): void {
    if (this.isReleased) return;
    this.isReleased = true;
    this.canReengage = false;
    this.observer?.disable();
    gsap.set(this.hero, { pointerEvents: "none", position: "relative" });
    this.lenis?.start();
    this.lenisStopped = false;
    this.reengageCall = gsap.delayedCall(0.5, () => {
      this.canReengage = true;
    });
  }

  private engage(): void {
    if (!this.isReleased) return;
    this.isReleased = false;
    this.canReengage = false;
    gsap.set(this.hero, { pointerEvents: "", position: "sticky" });
    this.lenis?.stop();
    this.lenisStopped = true;
    this.observer?.enable();
  }

  /** Undo everything init()/attachLenis() did (StrictMode / unmount safe). */
  destroy(): void {
    this.destroyed = true;
    this.tl?.kill();
    this.tl = null;
    this.reengageCall?.kill();
    this.reengageCall = null;
    this.autoplayCall?.kill();
    this.autoplayCall = null;
    this.observer?.kill();
    this.observer = null;
    this.unsubscribeScroll?.();
    this.unsubscribeScroll = null;

    const el = this.elements;
    const animated: Element[] = [
      this.hero,
      ...el.slidesCenter,
      ...el.slidesLeft,
      ...el.slidesRight,
      ...el.slidesLeftImg,
      ...el.slidesRightImg,
      ...this.exploreCtas,
      ...this.container.querySelectorAll<HTMLElement>(
        '[data-slideshow="slide-left-heading"], [data-slideshow="slide-right-heading"]',
      ),
      ...[...el.slidesLeftHeading, ...el.slidesRightHeading].flatMap(
        (split) => split.chars ?? [],
      ),
    ];
    gsap.killTweensOf(animated);
    gsap.set(this.hero, { clearProps: "pointerEvents,position" });
    gsap.set(
      animated.filter((node) => node !== this.hero),
      { clearProps: "all" },
    );
    [...el.slidesLeftHeading, ...el.slidesRightHeading].forEach((split) => {
      split.revert();
    });
    this.hero.removeAttribute("data-hero-input");
    if (this.counterNum) this.counterNum.textContent = this.initialCounterText;

    if (this.lenisStopped) this.lenis?.start();
    this.lenisStopped = false;
    this.lenis = null;
  }
}
