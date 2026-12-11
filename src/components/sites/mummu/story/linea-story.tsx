"use client";

import { useEffect, useRef } from "react";
import SplitType from "split-type";
import { gsap } from "@/lib/gsap";
import { lineaStoryContent } from "@/components/sites/mummu/content/story";
import "@/components/sites/mummu/styles/linea-story.css";

/**
 * Port of the source LineaStory class. Desktop (> 1024px): the pill image expands
 * as the headline scrolls in, copy lines and the giant title reveal on scrub.
 * Mobile (<= 1024px): simple scrubbed fades.
 */
export function LineaStory() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;
    let mm: gsap.MatchMedia | null = null;
    const splits: SplitType[] = [];

    const type = section.querySelector<HTMLElement>(".linea-story__type");
    const pill = section.querySelector<HTMLElement>(".linea-story__pill");
    const copy = section.querySelector<HTMLElement>(".linea-story__copy");
    const title = section.querySelector<HTMLElement>(".linea-story__title");

    const splitCopyLines = (): HTMLElement[] => {
      if (!copy) return [];
      const split = new SplitType(copy, { types: "lines" });
      splits.push(split);
      return split.lines ?? [];
    };

    const setup = () => {
      mm = gsap.matchMedia();

      // Mobile / tablet
      mm.add("(max-width: 1024px)", () => {
        if (type) {
          gsap.set(type, { opacity: 0, y: 40 });
          gsap.to(type, {
            opacity: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              end: "top 50%",
              scrub: 1.2,
            },
          });
        }

        if (pill) {
          gsap.set(pill, { clipPath: "inset(12% 12% 12% 12%)", opacity: 0 });
          gsap.to(pill, {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            ease: "sine.inOut",
            scrollTrigger: {
              trigger: pill,
              start: "top 90%",
              end: "top 55%",
              scrub: 1.2,
            },
          });
        }

        if (copy) {
          splitCopyLines().forEach((line) => {
            gsap.fromTo(
              line,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: line,
                  start: "top 85%",
                  end: "top 45%",
                  scrub: 1.5,
                },
              },
            );
          });
        }

        if (title) {
          gsap.fromTo(
            title,
            { opacity: 0 },
            {
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: copy ?? pill ?? section,
                start: "bottom 90%",
                end: "bottom 50%",
                scrub: 1.5,
              },
            },
          );
        }

        return () => {
          splits.splice(0).forEach((split) => split.revert());
        };
      });

      // Desktop
      mm.add("(min-width: 1025px)", () => {
        // initExpand
        if (type && pill) {
          const pillInner = pill.querySelector<HTMLElement>(
            ".linea-story__pill-inner",
          );
          const expand = type.querySelector<HTMLElement>(
            ".linea-story__expand",
          );
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: type,
              start: "top 85%",
              end: "center center",
              scrub: 1.2,
            },
          });
          tl.to(pill, { width: 600, maxWidth: "90vw", ease: "sine.inOut" }, 0);
          if (pillInner) {
            tl.to(
              pillInner,
              { width: 600, maxWidth: "90vw", ease: "sine.inOut" },
              0,
            );
          }
          if (expand) {
            tl.to(expand, { gap: "0.5rem", ease: "sine.inOut" }, 0);
          }
        }

        // initCopyLines
        if (copy) {
          splitCopyLines().forEach((line) => {
            gsap.fromTo(
              line,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: line,
                  start: "top 60%",
                  end: "top 20%",
                  scrub: 1.5,
                },
              },
            );
          });
        }

        // initGiantTitle
        if (title) {
          const titleSplit = new SplitType(title, { types: "chars" });
          splits.push(titleSplit);
          if (titleSplit.chars && titleSplit.chars.length) {
            gsap.fromTo(
              titleSplit.chars,
              { y: 80, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                stagger: 0.05,
                ease: "none",
                scrollTrigger: {
                  trigger: title,
                  start: "top 50%",
                  end: "top 10%",
                  scrub: 1.5,
                },
              },
            );
          }
        }

        return () => {
          splits.splice(0).forEach((split) => split.revert());
        };
      });
    };

    // Line splitting depends on the final font metrics, so wait for fonts first.
    const fontsReady = document.fonts
      ? document.fonts.ready
      : Promise.resolve();
    void fontsReady.then(() => {
      if (!cancelled) setup();
    });

    return () => {
      cancelled = true;
      mm?.revert();
      splits.splice(0).forEach((split) => split.revert());
    };
  }, []);

  const { headline, pillImage, copy, giantTitle } = lineaStoryContent;

  return (
    <section id="linea-story" ref={sectionRef}>
      <div className="linea-story__inner">
        <h2 className="linea-story__type" data-linea>
          {headline.line1}{" "}
          <br />
          {headline.line2}{" "}
          <br />
          <span className="linea-story__expand">
            <span className="linea-story__text-before">
              {headline.expandBefore}
            </span>
            {" "}
            <span className="linea-story__pill">
              <span
                className="linea-story__pill-inner"
                style={{ backgroundImage: `url(${pillImage})` }}
              />
            </span>
            <span className="linea-story__text-after linea-story__anim">
              {headline.expandAfter}
            </span>
          </span>{" "}
          <br />
          {headline.line4}
        </h2>

        <div className="linea-story__copy">
          {copy.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="linea-story__title" aria-hidden="true">
          {giantTitle}
        </div>
      </div>
    </section>
  );
}
