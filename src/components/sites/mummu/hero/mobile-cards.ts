import { gsap } from "@/lib/gsap";

/**
 * Mobile cards UI (portrait only), ported from HeroMobileCards in the source main.js:
 * swipeable cards track, counter and cross-fading background layers.
 */
export class HeroMobileCards {
  private readonly hero: HTMLElement;
  private readonly track: HTMLElement;
  private readonly cards: HTMLElement[];
  private readonly bgLayers: HTMLElement;
  private readonly counterNum: HTMLElement | null;
  private readonly total: number;
  private readonly gap = 10;
  private readonly initialCounterText: string;
  private current = 0;
  private cardWidth = 0;
  private bgImgs: HTMLImageElement[] = [];
  private bgNodes: HTMLElement[] = [];
  private teardown: Array<() => void> = [];

  /** Returns null when the hero is not in portrait mode or the markup is missing (same guards as the source). */
  static create(hero: HTMLElement): HeroMobileCards | null {
    if (!hero.classList.contains("hero--portrait")) return null;
    const track = hero.querySelector<HTMLElement>(".hero-mobile__cards-track");
    const bgLayers = hero.querySelector<HTMLElement>(".hero-mobile__bg-layers");
    const cards = gsap.utils.toArray<HTMLElement>(
      hero.querySelectorAll(".hero-mobile__card"),
    );
    if (!track || !bgLayers || cards.length === 0) return null;
    return new HeroMobileCards(hero, track, bgLayers, cards);
  }

  private constructor(
    hero: HTMLElement,
    track: HTMLElement,
    bgLayers: HTMLElement,
    cards: HTMLElement[],
  ) {
    this.hero = hero;
    this.track = track;
    this.bgLayers = bgLayers;
    this.cards = cards;
    this.counterNum = hero.querySelector<HTMLElement>(".hero-mobile__num");
    this.initialCounterText = this.counterNum?.textContent ?? "01";
    this.total = cards.length;

    this.buildBackgrounds();
    this.measure();
    this.initSwipe();
    const onResize = (): void => this.measure();
    window.addEventListener("resize", onResize);
    this.teardown.push(() => window.removeEventListener("resize", onResize));
  }

  private buildBackgrounds(): void {
    const leftImgs = this.hero.querySelectorAll<HTMLImageElement>(
      '.left-container [data-slideshow="slide-left-wrap"] img',
    );
    const rightImgs = this.hero.querySelectorAll<HTMLImageElement>(
      '.right-container [data-slideshow="slide-right-wrap"] img',
    );
    const bgSources = [leftImgs[0], rightImgs[1], leftImgs[2]];
    bgSources.forEach((srcImg, i) => {
      if (!srcImg) return;
      const img = document.createElement("img");
      img.src = srcImg.getAttribute("src") ?? "";
      img.srcset = srcImg.getAttribute("srcset") ?? "";
      img.sizes = "100vw";
      img.alt = "";
      img.draggable = false;
      img.loading = "eager";
      img.style.opacity = i === 0 ? "1" : "0";

      const picture = srcImg.closest("picture");
      let node: HTMLElement = img;
      if (picture) {
        const newPicture = document.createElement("picture");
        picture.querySelectorAll("source").forEach((source) => {
          const clone = source.cloneNode(true) as HTMLSourceElement;
          clone.sizes = "100vw";
          newPicture.appendChild(clone);
        });
        newPicture.appendChild(img);
        newPicture.style.position = "absolute";
        newPicture.style.inset = "0";
        newPicture.style.width = "100%";
        newPicture.style.height = "100%";
        node = newPicture;
      }
      this.bgLayers.appendChild(node);
      this.bgNodes.push(node);
      this.bgImgs.push(img);
    });
  }

  private measure(): void {
    if (this.cards.length !== 0) this.cardWidth = this.cards[0].offsetWidth;
  }

  private goTo(index: number): void {
    if (index === this.current) return;
    const prev = this.current;
    this.current = index;
    gsap.to(this.track, {
      x: -index * (this.cardWidth + this.gap),
      duration: 0.4,
      ease: "power2.out",
    });
    if (this.bgImgs[prev]) {
      gsap.to(this.bgImgs[prev], { opacity: 0, duration: 0.5 });
    }
    if (this.bgImgs[index]) {
      gsap.to(this.bgImgs[index], { opacity: 1, duration: 0.5 });
    }
    if (this.counterNum) {
      this.counterNum.textContent = String(index + 1).padStart(2, "0");
    }
  }

  private initSwipe(): void {
    let startX = 0;
    let startY = 0;
    let startTrackX = 0;
    let dragging = false;
    let decided = false;
    const wrap = this.track.parentElement;
    if (!wrap) return;

    const onTouchStart = (e: TouchEvent): void => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTrackX = Number(gsap.getProperty(this.track, "x")) || 0;
      dragging = false;
      decided = false;
      gsap.killTweensOf(this.track);
    };
    const onTouchMove = (e: TouchEvent): void => {
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (!decided && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        decided = true;
        dragging = Math.abs(dx) > Math.abs(dy);
      }
      if (!dragging) return;
      e.preventDefault();
      const newX = startTrackX + dx;
      const maxX = 0;
      const minX = -(this.total - 1) * (this.cardWidth + this.gap);
      const clamped = Math.max(minX - 40, Math.min(maxX + 40, newX));
      gsap.set(this.track, { x: clamped });
    };
    const onTouchEnd = (e: TouchEvent): void => {
      if (!dragging) return;
      dragging = false;
      const dx = e.changedTouches[0].clientX - startX;
      const threshold = this.cardWidth * 0.2;
      let target = this.current;
      if (Math.abs(dx) > threshold) {
        target = dx < 0 ? this.current + 1 : this.current - 1;
      }
      target = Math.max(0, Math.min(target, this.total - 1));
      this.goTo(target);
    };

    wrap.addEventListener("touchstart", onTouchStart, { passive: true });
    wrap.addEventListener("touchmove", onTouchMove, { passive: false });
    wrap.addEventListener("touchend", onTouchEnd, { passive: true });
    this.teardown.push(() => {
      wrap.removeEventListener("touchstart", onTouchStart);
      wrap.removeEventListener("touchmove", onTouchMove);
      wrap.removeEventListener("touchend", onTouchEnd);
    });
  }

  destroy(): void {
    this.teardown.forEach((fn) => fn());
    this.teardown = [];
    gsap.killTweensOf([this.track, ...this.bgImgs]);
    gsap.set(this.track, { clearProps: "transform" });
    this.bgNodes.forEach((node) => node.remove());
    this.bgNodes = [];
    this.bgImgs = [];
    if (this.counterNum) this.counterNum.textContent = this.initialCounterText;
  }
}
