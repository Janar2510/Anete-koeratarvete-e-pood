import type { ReactNode } from "react";
import { CartSync } from "./cart-sync";
import { Cursor } from "./cursor";
import { Footer } from "./footer";
import { Preloader } from "./preloader";
import { ScrollProgress } from "./scroll-progress";
import { SiteNav } from "./site-nav";
import { SmoothScroll } from "./smooth-scroll";

/**
 * Page chrome: smooth scroll, preloader, cursor, navigation, then the page sections inside <main>,
 * followed by the footer. SmoothScroll comes first so Lenis exists before the other effects run.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Preloader />
      <Cursor />
      <SiteNav />
      <CartSync />
      <main id="MainContent" role="main">
        {children}
        <Footer />
      </main>
      <ScrollProgress />
    </>
  );
}
