/**
 * Portrait detection + heading swap, ported from the IIFE in the source main.js.
 * In portrait the hero stacks the left/right containers vertically, so the
 * `.slide_content` blocks (headings) are swapped between left and right wraps.
 */
export function setupPortraitSwap(hero: HTMLElement): () => void {
  let swapped = false;

  const swapHeadings = (): void => {
    const leftWraps = hero.querySelectorAll<HTMLElement>(
      '.left-container [data-slideshow="slide-left-wrap"]',
    );
    const rightWraps = hero.querySelectorAll<HTMLElement>(
      '.right-container [data-slideshow="slide-right-wrap"]',
    );
    leftWraps.forEach((lw, i) => {
      const rw = rightWraps[i];
      if (!rw) return;
      const lc = lw.querySelector<HTMLElement>(".slide_content");
      const rc = rw.querySelector<HTMLElement>(".slide_content");
      if (lc && rc) {
        lw.appendChild(rc);
        rw.appendChild(lc);
      }
    });
    swapped = !swapped;
  };

  const checkRatio = (): void => {
    const isPortrait = window.innerHeight > window.innerWidth * 1.2;
    hero.classList.toggle("hero--portrait", isPortrait);
    if ((isPortrait && !swapped) || (!isPortrait && swapped)) swapHeadings();
  };

  checkRatio();
  window.addEventListener("resize", checkRatio);

  return () => {
    window.removeEventListener("resize", checkRatio);
    if (swapped) swapHeadings();
    hero.classList.remove("hero--portrait");
  };
}
