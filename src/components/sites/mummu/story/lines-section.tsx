"use client";

import { useEffect, useRef } from "react";
import { gsap, Flip } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { linesContent } from "@/components/sites/mummu/content/story";
import "@/components/sites/mummu/styles/lines.css";

type Direction = "top" | "right" | "bottom" | "left";

const directionOf = (target: HTMLElement): string | undefined =>
  target.dataset.direction;

const hiddenXPercent = (target: HTMLElement): number => {
  const dir = directionOf(target);
  return dir === "right" ? 101 : dir === "left" ? -101 : 0;
};

const hiddenYPercent = (target: HTMLElement): number => {
  const dir = directionOf(target);
  return dir === "top" ? -101 : dir === "bottom" ? 101 : 0;
};

/**
 * Port of the source lines section: 3x3 word/image grid with masked text reveals.
 * Clicking an image slot Flips it into a full-screen content panel.
 */
export function LinesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const linesSection = sectionRef.current;
    if (!linesSection) return;
    const linesGrid = linesSection.querySelector<HTMLElement>(".lines-grid");
    const contentWrap = linesSection.querySelector<HTMLElement>(
      ".lines-content-wrap",
    );
    if (!linesGrid || !contentWrap) return;

    const introTexts = gsap.utils.toArray<HTMLElement>(
      linesGrid.querySelectorAll(".lines-oh > span"),
    );
    const images = gsap.utils.toArray<HTMLElement>(
      linesGrid.querySelectorAll(".lines-grid__image"),
    );
    const imageInners = gsap.utils.toArray<HTMLElement>(
      linesGrid.querySelectorAll(".lines-grid__image-inner"),
    );
    const imageHomes = images.map((img) => img.parentElement as HTMLElement);
    const contents = gsap.utils.toArray<HTMLElement>(
      linesSection.querySelectorAll(".lines-content"),
    );
    const contentRowImages = gsap.utils.toArray<HTMLElement>(
      linesSection.querySelectorAll(".lines-content__row--image"),
    );
    const contentBackCtrls = gsap.utils.toArray<HTMLElement>(
      linesSection.querySelectorAll(".lines-content__back"),
    );
    const contentTexts = contents.map((c) =>
      gsap.utils.toArray<HTMLElement>(c.querySelectorAll(".lines-oh > span")),
    );

    let isAnimating = false;
    let entranceKilled = false;
    let entranceTl: gsap.core.Timeline | null = null;
    let openIndex = -1;
    const listeners: Array<() => void> = [];

    const setCursorDark = (dark: boolean) => {
      const cursorEl = document.getElementById("cursor");
      if (cursorEl) cursorEl.classList.toggle("Cursor--dark", dark);
    };

    const killEntrance = () => {
      if (entranceKilled || !entranceTl) return;
      entranceKilled = true;
      entranceTl.progress(1);
      entranceTl.scrollTrigger?.kill();
      entranceTl.kill();
      gsap.set(introTexts, { clearProps: "xPercent,yPercent" });
      gsap.set(images, { clearProps: "scale,opacity" });
      gsap.set(imageInners, { clearProps: "scale" });
    };

    type PanelHandler = (image: HTMLElement, position: number) => void;

    const ctx = gsap.context((self) => {
      // Click handlers are registered through self.add so the tweens they create belong to this context.
      const openContent = self.add("openContent", ((
        image: HTMLElement,
        position: number,
      ) => {
        if (isAnimating) return;
        isAnimating = true;
        openIndex = position;
        killEntrance();
        getLenis()?.stop();
        contentWrap.classList.add("lines-content-wrap--fixed");
        linesSection.style.zIndex = "9999";
        setCursorDark(true);

        const otherImageInners = images
          .filter((el) => el !== image)
          .map((el) =>
            el.querySelector<HTMLElement>(".lines-grid__image-inner"),
          )
          .filter((el): el is HTMLElement => el !== null);

        gsap
          .timeline({
            defaults: { duration: 1.1, ease: "power4.inOut" },
            onComplete: () => {
              isAnimating = false;
            },
          })
          .addLabel("start", 0)
          .add(() => {
            const state = Flip.getState(image);
            contentRowImages[position].appendChild(image);
            Flip.from(state, {
              duration: 1.2,
              ease: "power4.inOut",
              absolute: true,
            });
            linesGrid.classList.add("lines-grid--close");
            contents[position].classList.add("lines-content--open");
            gsap.set(contentBackCtrls[position], { xPercent: 20, opacity: 0 });
            gsap.set(contentTexts[position], { yPercent: 101 });
          }, "start")
          .to(
            [...introTexts, ...otherImageInners],
            {
              xPercent: (_: number, target: HTMLElement) =>
                hiddenXPercent(target),
              yPercent: (_: number, target: HTMLElement) =>
                hiddenYPercent(target),
            },
            "start",
          )
          .addLabel("content", "start+=0.7")
          .to(contentTexts[position], { ease: "expo", yPercent: 0 }, "content")
          .to(
            contentBackCtrls[position],
            { ease: "expo", xPercent: 0, opacity: 1 },
            "content",
          );
      }) satisfies PanelHandler) as PanelHandler;

      const closeContent = self.add("closeContent", ((
        image: HTMLElement,
        position: number,
      ) => {
        if (isAnimating) return;
        isAnimating = true;

        const otherImageInners = images
          .filter((el) => el !== image)
          .map((el) =>
            el.querySelector<HTMLElement>(".lines-grid__image-inner"),
          )
          .filter((el): el is HTMLElement => el !== null);

        gsap
          .timeline({
            defaults: { duration: 1.1, ease: "power4.inOut" },
            onComplete: () => {
              linesGrid.classList.remove("lines-grid--close");
              contents[position].classList.remove("lines-content--open");
              gsap.set(contents[position], { clearProps: "opacity" });
              contentWrap.classList.remove("lines-content-wrap--fixed");
              isAnimating = false;
              openIndex = -1;
              linesSection.style.zIndex = "";
              setCursorDark(false);
              getLenis()?.start();
            },
          })
          .addLabel("start", 0)
          .to(contentTexts[position], { duration: 0.8, yPercent: 101 }, "start")
          .to(
            contentBackCtrls[position],
            { duration: 0.8, xPercent: 20, opacity: 0 },
            "start",
          )
          .add(() => {
            const state = Flip.getState(image);
            imageHomes[position].appendChild(image);
            Flip.from(state, {
              duration: 1.2,
              ease: "power4.inOut",
              absolute: true,
            });
          }, "start")
          .to(contents[position], { opacity: 0, duration: 0.4 }, "start+=0.4")
          .addLabel("intro", "start+=0.6")
          .to(introTexts, { ease: "expo", xPercent: 0, yPercent: 0 }, "intro")
          .to(
            otherImageInners,
            { ease: "power3.out", duration: 1.3, xPercent: 0, yPercent: 0 },
            "intro",
          );
      }) satisfies PanelHandler) as PanelHandler;

      images.forEach((image, position) => {
        const onClick = () => openContent(image, position);
        image.addEventListener("click", onClick);
        listeners.push(() => image.removeEventListener("click", onClick));
      });
      contentBackCtrls.forEach((ctrl, position) => {
        const onClick = () => closeContent(images[position], position);
        ctrl.addEventListener("click", onClick);
        listeners.push(() => ctrl.removeEventListener("click", onClick));
      });
    }, linesSection);

    const mm = gsap.matchMedia();

    // Desktop: scrubbed entrance over the whole sticky section.
    mm.add("(min-width: 1025px)", () => {
      entranceKilled = false;
      gsap.set(introTexts, {
        xPercent: (_: number, target: HTMLElement) => hiddenXPercent(target),
        yPercent: (_: number, target: HTMLElement) => hiddenYPercent(target),
      });
      gsap.set(images, { scale: 0.8, opacity: 0 });
      gsap.set(imageInners, { scale: 1.2 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: linesSection,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });
      entranceTl = tl;
      tl.to(introTexts, {
        xPercent: 0,
        yPercent: 0,
        duration: 1.1,
        ease: "power2.out",
        stagger: 0.08,
      });
      tl.to(
        images,
        {
          scale: 1,
          opacity: 1,
          duration: 1,
          ease: "power2.out",
          stagger: 0.15,
        },
        "-=0.8",
      );
      tl.to(
        imageInners,
        { scale: 1, duration: 1.2, ease: "power2.out", stagger: 0.15 },
        "<",
      );

      return () => {
        entranceTl = null;
      };
    });

    // Tablet / mobile: no scrubbed entrance (the source plays it to the end and kills it),
    // each row plays the directional slide-in once on enter and images get a parallax.
    mm.add("(max-width: 1024px)", () => {
      const rows = gsap.utils.toArray<HTMLElement>(
        linesGrid.querySelectorAll(".lines-grid__row"),
      );
      gsap.set(imageInners, { scale: 1.3 });

      rows.forEach((row) => {
        // Same directional slide-in as desktop: the inner span slides out of its
        // overflow-hidden .lines-oh mask. The panel open/close tweens use the same props.
        const texts = gsap.utils.toArray<HTMLElement>(
          row.querySelectorAll(".lines-oh > span"),
        );
        const slots = gsap.utils.toArray<HTMLElement>(
          row.querySelectorAll(".lines-slot"),
        );
        gsap.set(texts, {
          xPercent: (_: number, target: HTMLElement) =>
            hiddenXPercent(target),
          yPercent: (_: number, target: HTMLElement) =>
            hiddenYPercent(target),
        });
        gsap.set(slots, { opacity: 0, y: 20 });
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: row,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });
        tl.to(
          slots,
          {
            opacity: 1,
            y: 0,
            duration: 1.4,
            ease: "power2.out",
            stagger: 0.15,
          },
          0,
        );
        tl.to(
          texts,
          {
            xPercent: 0,
            yPercent: 0,
            duration: 1.2,
            ease: "power2.out",
            stagger: 0.1,
          },
          0.35,
        );
      });

      gsap.utils
        .toArray<HTMLElement>(linesGrid.querySelectorAll(".lines-slot"))
        .forEach((slot) => {
          const inner = slot.querySelector<HTMLElement>(
            ".lines-grid__image-inner",
          );
          if (!inner) return;
          gsap.fromTo(
            inner,
            { yPercent: -15 },
            {
              yPercent: 15,
              ease: "none",
              scrollTrigger: {
                trigger: slot,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        });
    });

    return () => {
      listeners.forEach((remove) => remove());
      mm.revert();
      ctx.revert();
      // If unmounted while a panel is open, put everything back.
      if (openIndex !== -1) {
        imageHomes[openIndex].appendChild(images[openIndex]);
        getLenis()?.start();
      }
      contentWrap.classList.remove("lines-content-wrap--fixed");
      linesGrid.classList.remove("lines-grid--close");
      contents.forEach((c) => c.classList.remove("lines-content--open"));
      linesSection.style.zIndex = "";
      setCursorDark(false);
    };
  }, []);

  const { rows, panels, backLabel } = linesContent;

  return (
    <section id="lines-section" ref={sectionRef}>
      <div className="lines-grid">
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={`lines-grid__row lines-grid__row--${rowIndex + 1}`}
          >
            {row.map((item, itemIndex) =>
              item.kind === "text" ? (
                <span key={itemIndex} className="lines-grid__text lines-oh">
                  <span data-direction={item.direction satisfies Direction}>
                    {item.text}
                  </span>
                </span>
              ) : (
                <span
                  key={itemIndex}
                  className={`lines-slot lines-slot--${item.slot}`}
                  aria-hidden="true"
                >
                  <div
                    className={`lines-grid__image lines-grid__image--${item.slot}`}
                  >
                    <div
                      className="lines-grid__image-inner"
                      data-direction={item.direction}
                      style={{
                        backgroundImage: `url(${item.image})`,
                        ...(item.backgroundPosition
                          ? { backgroundPosition: item.backgroundPosition }
                          : {}),
                      }}
                    />
                  </div>
                </span>
              ),
            )}
          </div>
        ))}
      </div>

      <div className="lines-content-wrap">
        {panels.map((panel, panelIndex) => (
          <div key={panelIndex} className="lines-content">
            <div className="lines-content__row lines-content__row--image" />
            <div className="lines-content__row lines-content__row--text">
              <div className="lines-content__title-wrap">
                <h2 className="lines-content__title">
                  <span className="lines-oh">
                    <span>{panel.title[0]}</span>
                  </span>
                  <br />
                  <span className="lines-oh">
                    <span>{panel.title[1]}</span>
                  </span>
                </h2>
                <p className="lines-content__desc">
                  <span className="lines-oh">
                    <span>{panel.desc}</span>
                  </span>
                </p>
              </div>
              <span className="lines-content__number">
                <span className="lines-oh">
                  <span>{panel.number}</span>
                </span>
              </span>
              <button className="lines-content__back" aria-label={backLabel}>
                <svg viewBox="0 0 50 9" aria-hidden="true">
                  <path d="m0 4.5 5-3m-5 3 5 3m45-3h-77" />
                </svg>
              </button>
              <div className="lines-content__meta">
                <span className="lines-content__meta-text">
                  <span className="lines-oh">
                    <span>{panel.meta[0]}</span>
                  </span>
                </span>
                <span className="lines-content__meta-text lines-content__meta-text--center">
                  <span className="lines-oh">
                    <span>{panel.meta[1]}</span>
                  </span>
                </span>
                <span className="lines-content__meta-text">
                  <span className="lines-oh">
                    <span>{panel.meta[2]}</span>
                  </span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
