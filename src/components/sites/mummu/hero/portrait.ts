/**
 * Portrait heading swap, ported from the IIFE in the source main.js.
 * In portrait the hero stacks the left/right containers vertically, so the
 * `.slide_content` blocks (headings) are swapped between left and right wraps.
 * The mode is decided by the controller (which rebuilds the hero on change),
 * so this applies it once and returns the undo.
 */
export function setupPortraitSwap(
  hero: HTMLElement,
  portrait: boolean,
): () => void {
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

  hero.classList.toggle("hero--portrait", portrait);
  if (portrait) swapHeadings();

  return () => {
    if (swapped) swapHeadings();
    hero.classList.remove("hero--portrait");
  };
}
