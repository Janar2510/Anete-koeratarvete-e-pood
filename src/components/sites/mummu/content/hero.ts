/**
 * Hero content (all text, routes and asset paths of #hero live here so the
 * brand can be swapped without touching JSX).
 * Copy is Estonian. Media lives under /sites/mummu/.
 */

/** Responsive <picture> with avif + webp + jpg variants named `<basePath>-<width>w.<ext>`. */
export interface HeroPictureMedia {
  kind: "picture";
  basePath: string;
  widths: readonly number[];
  /** Width used for the fallback <img src>. */
  fallbackWidth: number;
  alt: string;
  loading: "eager" | "lazy";
}

/** Plain <img> without generated variants. */
export interface HeroImageMedia {
  kind: "image";
  src: string;
  alt: string;
  loading: "eager" | "lazy";
}

export type HeroMedia = HeroPictureMedia | HeroImageMedia;

export interface HeroVideo {
  src: string;
  poster: string;
  /** Extra class names on the <video> (source: `foto1`, `foto2`). */
  className?: string;
}

export interface HeroSide {
  media: HeroMedia;
  heading: string;
  /** Adds the `inverse` modifier on `.slide_content`. */
  inverse: boolean;
}

export interface HeroSlide {
  video: HeroVideo;
  left: HeroSide;
  right: HeroSide;
  cta: { label: string; href: string };
  /** Two-line heading shown on the mobile card. */
  mobileHeading: readonly [string, string];
}

export interface HeroContent {
  /** Visually hidden <h1>. */
  title: string;
  /** `sizes` attribute shared by all hero images. */
  imageSizes: string;
  slides: readonly HeroSlide[];
  mobile: {
    counterInitial: string;
    counterTotal: string;
    scrollDown: string;
  };
}

const ASSETS = "/sites/mummu/assets";
const FILES = "/sites/mummu/files";
const WIDTHS = [480, 768, 1024, 1440] as const;

export const heroContent: HeroContent = {
  title: "MUMMU, koeratarvete e-pood",
  imageSizes: "(orientation: portrait) 100vw, 50vw",
  slides: [
    {
      video: {
        src: `${ASSETS}/hero-retriever.mp4`,
        poster: `${ASSETS}/hero-retriever-poster.jpg`,
        className: "foto1",
      },
      left: {
        media: {
          kind: "picture",
          basePath: `${ASSETS}/hero-collar`,
          widths: WIDTHS,
          fallbackWidth: 1440,
          alt: "Linane kaelarihm messingpandlaga",
          loading: "eager",
        },
        heading: "Kaelarihm",
        inverse: false,
      },
      right: {
        media: {
          kind: "picture",
          basePath: `${ASSETS}/hero-retriever`,
          widths: WIDTHS,
          fallbackWidth: 1440,
          alt: "Kuldne retriiver linase kaelarihmaga",
          loading: "lazy",
        },
        heading: "Linane",
        inverse: true,
      },
      cta: { label: "VAATA", href: "/products/linane-kaelarihm" },
      mobileHeading: ["Kaelarihm", "Linane"],
    },
    {
      video: {
        src: `${ASSETS}/hero-walk.mp4`,
        poster: `${ASSETS}/hero-walk-poster.jpg`,
        className: "foto2",
      },
      left: {
        media: {
          kind: "picture",
          basePath: `${ASSETS}/hero-walk`,
          widths: WIDTHS,
          fallbackWidth: 1440,
          alt: "Koer jalutamas salveirohelise rihmaga",
          loading: "lazy",
        },
        heading: "Jalutusrihm",
        inverse: true,
      },
      right: {
        media: {
          kind: "picture",
          basePath: `${ASSETS}/hero-leash`,
          widths: WIDTHS,
          fallbackWidth: 1440,
          alt: "Salveiroheline puuvillane jalutusrihm",
          loading: "lazy",
        },
        heading: "Puuvillane",
        inverse: false,
      },
      cta: { label: "VAATA", href: "/products/puuvillane-jalutusrihm" },
      mobileHeading: ["Jalutusrihm", "Puuvillane"],
    },
    {
      video: {
        src: `${ASSETS}/hero-bulldog.mp4`,
        poster: `${ASSETS}/hero-bulldog-poster.jpg`,
      },
      left: {
        media: {
          kind: "picture",
          basePath: `${ASSETS}/hero-harness`,
          widths: WIDTHS,
          fallbackWidth: 1440,
          alt: "Polsterdatud rakmed messingdetailidega",
          loading: "lazy",
        },
        heading: "Rakmed",
        inverse: false,
      },
      right: {
        media: {
          kind: "image",
          src: `${FILES}/hero-bulldog.jpg`,
          alt: "Pehmed rakmed",
          loading: "lazy",
        },
        heading: "Mugavad",
        inverse: true,
      },
      cta: { label: "VAATA", href: "/products/polsterdatud-rakmed" },
      mobileHeading: ["Rakmed", "Mugavad"],
    },
  ],
  mobile: {
    counterInitial: "01",
    counterTotal: "03",
    scrollDown: "Keri alla",
  },
};
