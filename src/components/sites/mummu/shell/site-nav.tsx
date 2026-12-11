"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { shellContent, type ShellLink, type SocialIcon } from "@/components/sites/mummu/content/shell";
import "@/components/sites/mummu/styles/shell.css";

declare global {
  interface Window {
    /** Update every `.dett-cart-count` badge (same hook the source theme exposes). */
    __updateCartCount?: (count: number) => void;
  }
}

export interface SiteNavProps {
  /** Locale code highlighted in the language switchers. Defaults to content `languages.active`. */
  activeLocale?: string;
  /** Called (after the page fade) when the visitor picks another language. */
  onLocaleChange?: (code: string) => void;
  /** Initial cart item count. */
  cartCount?: number;
}

function NavLink({
  href,
  className,
  children,
  ...rest
}: {
  href: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  target?: string;
  rel?: string;
}) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className} {...rest}>
      {children}
    </a>
  );
}

function DropIcon({
  variant,
  width,
  height,
  strokeWidth,
}: {
  variant: "prodotti-dropdown" | "overlay-sub";
  width: number;
  height: number;
  strokeWidth: number;
}) {
  const d = "M7 0C7 0 0 8.5 0 13a7 7 0 1 0 14 0C14 8.5 7 0 7 0z";
  return (
    <svg width={width} height={height} viewBox="0 0 14 20" fill="none" overflow="visible">
      <path d={d} stroke="currentColor" strokeWidth={strokeWidth} className={`${variant}__drop-outline`} />
      <path d={d} fill="currentColor" className={`${variant}__drop-fill`} />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function SocialGlyph({ icon }: { icon: SocialIcon }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  if (icon === "facebook") {
    return (
      <svg {...common}>
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

function CartCount({ count, ariaLive }: { count: number; ariaLive?: boolean }) {
  return (
    <span
      className={count > 0 ? "dett-cart-count has-items" : "dett-cart-count"}
      {...(ariaLive ? { "aria-live": "polite" as const } : { "aria-hidden": true })}
    >
      {count > 0 ? count : ""}
    </span>
  );
}

/**
 * Top navigation, hero bottom bar, burger button and full-screen menu overlay.
 * Class toggles other sections rely on (applied imperatively, never through React state):
 * `.dett-nav` / `.dett-hero__bottom` get `is-scrolled`, `is-on-footer`, `nav--dark`, `bottom--dark`.
 */
export function SiteNav({
  activeLocale = shellContent.languages.active,
  onLocaleChange,
  cartCount: initialCartCount = 0,
}: SiteNavProps) {
  const { nav, brand, languages, menuOverlay } = shellContent;
  const [cartCount, setCartCount] = useState(initialCartCount);

  const navRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const prodWrapRef = useRef<HTMLDivElement>(null);
  const langOverlayRef = useRef<HTMLDivElement>(null);
  const langTimeoutRef = useRef<number | null>(null);
  const onLocaleChangeRef = useRef(onLocaleChange);

  useEffect(() => {
    onLocaleChangeRef.current = onLocaleChange;
  }, [onLocaleChange]);

  // Cart badge hook (source exposes window.__updateCartCount).
  useEffect(() => {
    window.__updateCartCount = setCartCount;
    return () => {
      delete window.__updateCartCount;
    };
  }, []);

  // Burger button + full-screen overlay menu.
  useEffect(() => {
    const burger = burgerRef.current;
    const overlay = overlayRef.current;
    if (!burger || !overlay) return;

    const bg = overlay.querySelector<HTMLElement>(".dett-menu-overlay__bg");
    const links = Array.from(overlay.querySelectorAll<HTMLElement>(".dett-menu-overlay__link"));
    const subLinks = Array.from(
      overlay.querySelectorAll<HTMLElement>(".overlay-sub__link, .overlay-sub__linea"),
    );
    const bottom = overlay.querySelector<HTMLElement>(".dett-menu-overlay__bottom");
    const image = overlay.querySelector<HTMLElement>(".dett-menu-overlay__image");
    const bars = Array.from(burger.querySelectorAll<HTMLElement>(".dett-burger__bar"));
    let isOpen = false;

    const ctx = gsap.context(() => {
      if (subLinks.length) gsap.set(subLinks, { clipPath: "inset(100% 0 0 0)", opacity: 0, y: 30 });
    });

    let tl: gsap.core.Timeline | null = null;
    ctx.add(() => {
      tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power3.out" },
        onReverseComplete: () => {
          overlay.classList.remove("is-open");
          overlay.setAttribute("aria-hidden", "true");
          overlay.setAttribute("inert", "");
          burger.classList.remove("is-open");
          burger.setAttribute("aria-expanded", "false");
        },
      });
      tl.to(bg, { clipPath: "circle(150% at 40px 40px)", duration: 0.9, ease: "power4.inOut" }, 0);
      tl.to(bars[0], { rotation: 45, y: 3.75, duration: 0.4, ease: "power2.inOut" }, 0);
      tl.to(bars[1], { rotation: -45, y: -3.75, duration: 0.4, ease: "power2.inOut" }, 0);
      tl.fromTo(
        links,
        { clipPath: "inset(100% 0 0 0)", opacity: 0, y: 30 },
        {
          clipPath: "inset(0% 0 0 0)",
          opacity: 1,
          y: 0,
          stagger: 0.07,
          duration: 0.6,
          ease: "power2.out",
        },
        0.35,
      );
      if (bottom) tl.fromTo(bottom, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5 }, 0.7);
      if (image) tl.fromTo(image, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6 }, 0.5);
      if (subLinks.length)
        tl.to(
          subLinks,
          { clipPath: "inset(0% 0 0 0)", opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power2.out" },
          0.49,
        );
    });

    const openMenu = () => {
      isOpen = true;
      burger.classList.add("is-open");
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      overlay.removeAttribute("inert");
      burger.setAttribute("aria-expanded", "true");
      getLenis()?.stop();
      if (subLinks.length) gsap.set(subLinks, { clipPath: "inset(100% 0 0 0)", opacity: 0, y: 30 });
      tl?.timeScale(1).play();
    };
    const closeMenu = () => {
      isOpen = false;
      burger.classList.remove("is-open");
      getLenis()?.start();
      tl?.timeScale(1.4).reverse();
    };

    const onBurger = () => (isOpen ? closeMenu() : openMenu());
    const onLink = () => {
      if (isOpen) closeMenu();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeMenu();
    };

    burger.addEventListener("click", onBurger);
    const closers = [...links, ...subLinks];
    closers.forEach((el) => el.addEventListener("click", onLink));
    document.addEventListener("keydown", onKey);

    return () => {
      burger.removeEventListener("click", onBurger);
      closers.forEach((el) => el.removeEventListener("click", onLink));
      document.removeEventListener("keydown", onKey);
      if (isOpen) getLenis()?.start();
      ctx.revert();
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      overlay.setAttribute("inert", "");
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    };
  }, []);

  // Products dropdown + language menu: toggled by click, closed by outside click / Escape.
  useEffect(() => {
    const wrap = prodWrapRef.current;
    const btn = wrap?.querySelector<HTMLElement>(".dett-nav__prodotti-btn");
    const panel = wrap?.querySelector<HTMLElement>(".prodotti-dropdown");
    const cleanups: Array<() => void> = [];

    if (wrap && btn && panel) {
      const open = () => {
        wrap.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        panel.setAttribute("aria-hidden", "false");
        panel.removeAttribute("inert");
      };
      const close = () => {
        wrap.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        panel.setAttribute("aria-hidden", "true");
        panel.setAttribute("inert", "");
      };
      const onBtn = (e: MouseEvent) => {
        e.stopPropagation();
        if (wrap.classList.contains("is-open")) close();
        else open();
      };
      const onDocClick = (e: MouseEvent) => {
        if (e.target instanceof Node && !wrap.contains(e.target)) close();
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") close();
      };
      btn.addEventListener("click", onBtn);
      document.addEventListener("click", onDocClick);
      document.addEventListener("keydown", onKey);
      cleanups.push(() => {
        btn.removeEventListener("click", onBtn);
        document.removeEventListener("click", onDocClick);
        document.removeEventListener("keydown", onKey);
        close();
      });
    }

    const menus = Array.from(navRef.current?.querySelectorAll<HTMLElement>(".lang-menu") ?? []);
    const menuCleanups = menus.map((menu) => {
      const active = menu.querySelector<HTMLElement>(".lang-menu__active");
      const onActive = (e: MouseEvent) => {
        e.stopPropagation();
        menu.classList.toggle("is-open");
      };
      active?.addEventListener("click", onActive);
      return () => active?.removeEventListener("click", onActive);
    });
    const closeMenus = () => menus.forEach((m) => m.classList.remove("is-open"));
    document.addEventListener("click", closeMenus);
    cleanups.push(...menuCleanups, () => {
      document.removeEventListener("click", closeMenus);
      closeMenus();
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  // Nav gets `is-scrolled` past 100px. At <=1024px it also hides while scrolling down (menu closed)
  // and the burger turns dark together with the frosted bar.
  useEffect(() => {
    const navEl = navRef.current;
    const burgerEl = burgerRef.current;
    if (!navEl) return;
    const mq = window.matchMedia("(max-width: 1024px)");
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          const scrolled = y > 100;
          const compact = mq.matches;
          navEl.classList.toggle("is-scrolled", scrolled);
          burgerEl?.classList.toggle("nav--dark", compact && (scrolled || navEl.classList.contains("is-on-footer")));
          const menuOpen = burgerEl?.classList.contains("is-open") ?? false;
          if (compact && !menuOpen && y > 120 && self.direction === 1) {
            navEl.classList.add("dett-nav--hidden");
            burgerEl?.classList.add("dett-nav--hidden");
          } else if (!compact || menuOpen || y <= 120 || self.direction === -1) {
            navEl.classList.remove("dett-nav--hidden");
            burgerEl?.classList.remove("dett-nav--hidden");
          }
        },
      });
    });
    return () => {
      ctx.revert();
      navEl.classList.remove("is-scrolled", "dett-nav--hidden");
      burgerEl?.classList.remove("dett-nav--hidden");
    };
  }, []);

  useEffect(
    () => () => {
      if (langTimeoutRef.current !== null) window.clearTimeout(langTimeoutRef.current);
    },
    [],
  );

  const handleLocale = (code: string) => {
    const overlay = langOverlayRef.current;
    if (!onLocaleChangeRef.current || code === activeLocale || !overlay) return;
    overlay.classList.add("fade-in");
    if (langTimeoutRef.current !== null) window.clearTimeout(langTimeoutRef.current);
    langTimeoutRef.current = window.setTimeout(() => {
      onLocaleChangeRef.current?.(code);
      overlay.classList.remove("fade-in");
      langTimeoutRef.current = null;
    }, 380);
  };

  const renderProductLinks = (cls: "prodotti-dropdown" | "overlay-sub") =>
    nav.products.map((item: ShellLink) =>
      cls === "prodotti-dropdown" ? (
        <li className="prodotti-dropdown__item" key={item.href}>
          <Link href={item.href} className="prodotti-dropdown__link">
            <span className="prodotti-dropdown__drop" aria-hidden="true">
              <DropIcon variant="prodotti-dropdown" width={14} height={20} strokeWidth={1.2} />
            </span>
            {item.label}
          </Link>
        </li>
      ) : (
        <Link href={item.href} className="overlay-sub__link" key={item.href}>
          <span className="overlay-sub__drop" aria-hidden="true">
            <DropIcon variant="overlay-sub" width={9} height={13} strokeWidth={1.4} />
          </span>
          {item.label}
        </Link>
      ),
    );

  const overlayStyle = { "--menu-overlay-bg": `url(${menuOverlay.backgroundImage})` } as CSSProperties;

  return (
    <>
      <button
        ref={burgerRef}
        className="dett-burger"
        id="dett-burger"
        aria-label={nav.burgerLabel}
        aria-expanded="false"
      >
        <span className="dett-burger__bar" />
        <span className="dett-burger__bar" />
      </button>

      <nav ref={navRef} className="dett-nav">
        <Link href={nav.homeLink.href} className="dett-nav__link dett-nav__link--left">
          {nav.homeLink.label}
        </Link>
        <Link href={brand.homeHref} className="dett-nav__logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo.src} alt={brand.logo.alt} />
        </Link>
        <div ref={prodWrapRef} className="dett-nav__prodotti-wrap">
          <button
            className="dett-nav__link dett-nav__link--right dett-nav__prodotti-btn"
            aria-expanded="false"
            aria-controls="prodotti-dropdown"
          >
            {nav.productsLabel}
          </button>
          <div className="prodotti-dropdown" id="prodotti-dropdown" aria-hidden="true" inert>
            <ul className="prodotti-dropdown__list">{renderProductLinks("prodotti-dropdown")}</ul>
            <div className="prodotti-dropdown__sep" />
            <Link href={nav.collectionLink.href} className="prodotti-dropdown__linea">
              {nav.collectionLink.label}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M1.5 6h9M7 2.5l3.5 3.5L7 9.5"
                  stroke="currentColor"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </div>
        </div>

        <div className="dett-nav__right-mobile">
          <Link href={nav.cart.href} className="dett-nav__mobile-link" aria-label={nav.cart.label}>
            <CartIcon />
            <CartCount count={cartCount} />
          </Link>
          <div className="lang-menu">
            <div className="lang-menu__active">
              {activeLocale.toUpperCase()} <span className="lang-menu__arrow">▾</span>
            </div>
            <div className="lang-menu__dropdown">
              {languages.options.map((lang) => (
                <button
                  type="button"
                  key={lang.code}
                  value={lang.code}
                  className="lang-menu__option"
                  onClick={() => handleLocale(lang.code)}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <div className="dett-hero__bottom">
        <Link href={nav.brandLink.href} className="dett-hero__bottom-link">
          {nav.brandLink.label}
        </Link>
        <div className="dett-hero__bottom-right">
          <Link href={nav.cart.href} className="dett-hero__bottom-link dett-hero__cart-link">
            {nav.cart.label}
            <CartCount count={cartCount} ariaLive />
          </Link>
          <span className="dett-hero__bottom-sep">|</span>
          <div className="lang-switcher">
            {languages.options.map((lang, i) => (
              <Fragment key={lang.code}>
                {i > 0 && <span className="lang-sep dett-hero__bottom-sep">·</span>}
                <button
                  type="button"
                  value={lang.code}
                  className={
                    lang.code === activeLocale
                      ? "lang-btn dett-hero__bottom-link is-active"
                      : "lang-btn dett-hero__bottom-link"
                  }
                  onClick={() => handleLocale(lang.code)}
                >
                  {lang.label}
                </button>
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      <div
        ref={overlayRef}
        className="dett-menu-overlay"
        id="dett-menu-overlay"
        aria-hidden="true"
        inert
      >
        <div className="dett-menu-overlay__bg" style={overlayStyle} />
        <div className="dett-menu-overlay__content">
          <ul className="dett-menu-overlay__links">
            {menuOverlay.links.map((link) => (
              <li className="dett-menu-overlay__item" key={link.label}>
                <Link href={link.href} className="dett-menu-overlay__link">
                  {link.label}
                </Link>
                {link.hasSubLinks && (
                  <div className="overlay-sub">
                    {renderProductLinks("overlay-sub")}
                    <Link href={nav.collectionLink.href} className="overlay-sub__linea">
                      {`${nav.collectionLink.label} →`}
                    </Link>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="dett-menu-overlay__bottom">
            <div className="dett-menu-overlay__about">
              <span className="dett-menu-overlay__bottom-label">{menuOverlay.about.label}</span>
              <p className="dett-menu-overlay__about-text">{menuOverlay.about.text}</p>
            </div>
            <div className="dett-menu-overlay__contact">
              <span className="dett-menu-overlay__bottom-label">{menuOverlay.contact.label}</span>
              <a href={menuOverlay.contact.phone.href} className="dett-menu-overlay__contact-link">
                {menuOverlay.contact.phone.label}
              </a>
              <a href={menuOverlay.contact.email.href} className="dett-menu-overlay__contact-link">
                {menuOverlay.contact.email.label}
              </a>
            </div>
            <div className="dett-menu-overlay__social">
              <span className="dett-menu-overlay__bottom-label">{menuOverlay.social.label}</span>
              <div className="dett-menu-overlay__social-icons">
                {menuOverlay.social.links.map((social) => (
                  <NavLink
                    key={social.href}
                    href={social.href}
                    className="dett-menu-overlay__social-link"
                    aria-label={social.label}
                    target="_blank"
                    rel="noopener"
                  >
                    <SocialGlyph icon={social.icon} />
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="dett-menu-overlay__image">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={menuOverlay.image.src} alt={menuOverlay.image.alt} />
        </div>
      </div>

      <div ref={langOverlayRef} className="lang-overlay" />
    </>
  );
}
