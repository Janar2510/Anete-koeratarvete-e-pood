"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import SplitType from "split-type";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { shellContent } from "@/components/sites/mummu/content/shell";
import "@/components/sites/mummu/styles/shell.css";

/**
 * Site footer (inside <main>, like the source). While it is on screen the nav / bottom bar switch to their
 * dark variant (`is-on-footer`) and the cursor gets `Cursor--dark`. Text lines reveal on scroll.
 */
export function Footer() {
  const { footer } = shellContent;
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    const splits: SplitType[] = [];

    const navEl = document.querySelector<HTMLElement>(".dett-nav");
    const bottomEl = document.querySelector<HTMLElement>(".dett-hero__bottom");
    const burgerEl = document.getElementById("dett-burger");
    const cursorEl = document.getElementById("cursor");

    const addDark = () => {
      navEl?.classList.add("is-on-footer");
      bottomEl?.classList.add("is-on-footer");
      burgerEl?.classList.add("nav--dark");
    };
    const removeDark = () => {
      navEl?.classList.remove("is-on-footer");
      bottomEl?.classList.remove("is-on-footer");
      if (!navEl?.classList.contains("is-scrolled") || !window.matchMedia("(max-width: 1024px)").matches) {
        burgerEl?.classList.remove("nav--dark");
      }
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onEnter: addDark,
        onLeaveBack: removeDark,
        onLeave: removeDark,
      });
      if (cursorEl) {
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom bottom",
          onEnter: () => cursorEl.classList.add("Cursor--dark"),
          onLeaveBack: () => cursorEl.classList.remove("Cursor--dark"),
        });
      }
    }, root);

    const buildTextReveal = () => {
      if (cancelled) return;
      const textEls = Array.from(root.querySelectorAll<HTMLElement>("[data-footer-text]"));
      if (!textEls.length) return;
      textEls.forEach((el) => splits.push(new SplitType(el, { types: "lines" })));
      root.querySelectorAll<HTMLElement>("[data-footer-text] .line").forEach((line) => {
        const wrapper = document.createElement("div");
        wrapper.style.overflow = "hidden";
        line.parentNode?.insertBefore(wrapper, line);
        wrapper.appendChild(line);
      });

      ctx.add(() => {
        const email = root.querySelector<HTMLElement>(".footer__email");
        if (email) {
          gsap.from(email.querySelectorAll(".line"), {
            yPercent: 100,
            opacity: 0,
            duration: 1.2,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: email, start: "bottom bottom", toggleActions: "play none none none" },
          });
        }
        const bottom = root.querySelector<HTMLElement>(".footer__bottom");
        if (bottom) {
          bottom.querySelectorAll<HTMLElement>("[data-footer-text]").forEach((el, index) => {
            gsap.from(el.querySelectorAll(".line"), {
              yPercent: 100,
              opacity: 0,
              duration: 1,
              delay: index * 0.1,
              ease: "power3.out",
              scrollTrigger: { trigger: bottom, start: "top 90%", toggleActions: "play none none none" },
            });
          });
        }
      });
    };

    // Split after fonts load so line breaks match the final layout.
    void document.fonts.ready.then(buildTextReveal);

    return () => {
      cancelled = true;
      ctx.revert();
      splits.forEach((split) => split.revert());
      removeDark();
      cursorEl?.classList.remove("Cursor--dark");
    };
  }, []);

  return (
    <footer ref={rootRef} className="footer">
      <div className="footer__main footer__main--centered">
        <a href={footer.email.href} className="footer__email" data-footer-text>
          {footer.email.label}
        </a>
      </div>
      <nav className="footer__nav" aria-label={footer.navLabel}>
        <ul className="footer__nav-row">
          {footer.nav.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>{link.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="footer__bottom">
        <span className="footer__copyright" data-footer-text>
          {footer.copyright}
        </span>
        {footer.creditsLink.label ? (
          <span className="footer__credits" data-footer-text>
            {footer.creditsPrefix}{" "}
            <a
              href={footer.creditsLink.href}
              title={footer.creditsLink.label}
              target="_blank"
              rel="noopener noreferrer"
            >
              {footer.creditsLink.label}
            </a>
          </span>
        ) : null}
      </div>
    </footer>
  );
}
