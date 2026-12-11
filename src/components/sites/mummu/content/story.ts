/**
 * Content for the home page story sections: Brand, LineaStory and LinesSection.
 * Every user-visible string, href, alt text and asset path lives here so the
 * brand can be swapped without touching the components. Copy is Estonian;
 * media lives under /sites/mummu/.
 */

const ASSETS = "/sites/mummu/assets";

/** A responsive image: avif/webp sources plus an <img> fallback. */
export type PictureContent = {
  /** Fallback <img src>. */
  src: string;
  /** Fallback <img srcset>, optional. */
  srcSet?: string;
  avifSrcSet?: string;
  webpSrcSet?: string;
  sizes?: string;
  alt: string;
};

export type BrandContent = {
  titleLeft: string;
  titleRight: string;
  backImage: PictureContent;
  /** Floating image cluster. Order matters: CSS positions use :nth-child. */
  images: PictureContent[];
  cta: { label: string; href: string };
};

export type LineaStoryContent = {
  /** Headline lines. `expandBefore` + pill + `expandAfter` sit on the third line. */
  headline: {
    line1: string;
    line2: string;
    expandBefore: string;
    expandAfter: string;
    line4: string;
  };
  /** Background image of the expanding pill. */
  pillImage: string;
  copy: string[];
  giantTitle: string;
};

export type LinesDirection = "top" | "right" | "bottom" | "left";

export type LinesGridItem =
  | { kind: "text"; text: string; direction: LinesDirection }
  | {
      kind: "slot";
      /** 1-based slot number, used for .lines-slot--N and .lines-grid__image--N. */
      slot: 1 | 2 | 3;
      image: string;
      direction: LinesDirection;
      backgroundPosition?: string;
    };

export type LinesPanelContent = {
  /** Two title lines. */
  title: [string, string];
  desc: string;
  number: string;
  meta: [string, string, string];
};

export type LinesContent = {
  rows: LinesGridItem[][];
  panels: LinesPanelContent[];
  backLabel: string;
};

const brandSizes = "(max-width: 768px) 20vw, 10vw";

export const brandContent: BrandContent = {
  titleLeft: "MUMMU",
  titleRight: "koeratarbed",
  backImage: {
    src: `${ASSETS}/flatlay-1376w.jpg`,
    srcSet: `${ASSETS}/flatlay-768w.jpg 768w, ${ASSETS}/flatlay-1280w.jpg 1280w, ${ASSETS}/flatlay-1376w.jpg 1376w`,
    avifSrcSet: `${ASSETS}/flatlay-768w.avif 768w, ${ASSETS}/flatlay-1280w.avif 1280w, ${ASSETS}/flatlay-1376w.avif 1376w`,
    webpSrcSet: `${ASSETS}/flatlay-768w.webp 768w, ${ASSETS}/flatlay-1280w.webp 1280w, ${ASSETS}/flatlay-1376w.webp 1376w`,
    sizes: "100vw",
    alt: "Kaelarihm, jalutusrihm ja rakmed linasel taustal",
  },
  images: [
    {
      src: `${ASSETS}/cluster-1-512w.jpg`,
      srcSet: `${ASSETS}/cluster-1-200w.jpg 200w, ${ASSETS}/cluster-1-384w.jpg 384w, ${ASSETS}/cluster-1-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-1-200w.avif 200w, ${ASSETS}/cluster-1-384w.avif 384w, ${ASSETS}/cluster-1-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-1-200w.webp 200w, ${ASSETS}/cluster-1-384w.webp 384w, ${ASSETS}/cluster-1-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Koer jalutamas sügispargis",
    },
    {
      src: `${ASSETS}/cluster-2-512w.jpg`,
      srcSet: `${ASSETS}/cluster-2-200w.jpg 200w, ${ASSETS}/cluster-2-384w.jpg 384w, ${ASSETS}/cluster-2-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-2-200w.avif 200w, ${ASSETS}/cluster-2-384w.avif 384w, ${ASSETS}/cluster-2-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-2-200w.webp 200w, ${ASSETS}/cluster-2-384w.webp 384w, ${ASSETS}/cluster-2-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Messingpandla lähivaade linasel kangal",
    },
    {
      src: `${ASSETS}/cluster-3-512w.jpg`,
      srcSet: `${ASSETS}/cluster-3-200w.jpg 200w, ${ASSETS}/cluster-3-384w.jpg 384w, ${ASSETS}/cluster-3-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-3-200w.avif 200w, ${ASSETS}/cluster-3-384w.avif 384w, ${ASSETS}/cluster-3-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-3-200w.webp 200w, ${ASSETS}/cluster-3-384w.webp 384w, ${ASSETS}/cluster-3-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Kaks koera kõrvuti istumas",
    },
    {
      src: `${ASSETS}/cluster-4-512w.jpg`,
      srcSet: `${ASSETS}/cluster-4-200w.jpg 200w, ${ASSETS}/cluster-4-384w.jpg 384w, ${ASSETS}/cluster-4-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-4-200w.avif 200w, ${ASSETS}/cluster-4-384w.avif 384w, ${ASSETS}/cluster-4-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-4-200w.webp 200w, ${ASSETS}/cluster-4-384w.webp 384w, ${ASSETS}/cluster-4-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Kuldne retriiver linase kaelarihmaga",
    },
    {
      src: `${ASSETS}/cluster-5-512w.jpg`,
      srcSet: `${ASSETS}/cluster-5-200w.jpg 200w, ${ASSETS}/cluster-5-384w.jpg 384w, ${ASSETS}/cluster-5-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-5-200w.avif 200w, ${ASSETS}/cluster-5-384w.avif 384w, ${ASSETS}/cluster-5-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-5-200w.webp 200w, ${ASSETS}/cluster-5-384w.webp 384w, ${ASSETS}/cluster-5-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Linase kanga struktuur",
    },
    {
      src: `${ASSETS}/cluster-6-512w.jpg`,
      srcSet: `${ASSETS}/cluster-6-200w.jpg 200w, ${ASSETS}/cluster-6-384w.jpg 384w, ${ASSETS}/cluster-6-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-6-200w.avif 200w, ${ASSETS}/cluster-6-384w.avif 384w, ${ASSETS}/cluster-6-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-6-200w.webp 200w, ${ASSETS}/cluster-6-384w.webp 384w, ${ASSETS}/cluster-6-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Kolm MUMMU toodet linasel kangal",
    },
    {
      src: `${ASSETS}/cluster-7-512w.jpg`,
      srcSet: `${ASSETS}/cluster-7-200w.jpg 200w, ${ASSETS}/cluster-7-384w.jpg 384w, ${ASSETS}/cluster-7-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-7-200w.avif 200w, ${ASSETS}/cluster-7-384w.avif 384w, ${ASSETS}/cluster-7-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-7-200w.webp 200w, ${ASSETS}/cluster-7-384w.webp 384w, ${ASSETS}/cluster-7-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Kutsikas kaisus tekil",
    },
    {
      src: `${ASSETS}/cluster-8-512w.jpg`,
      srcSet: `${ASSETS}/cluster-8-200w.jpg 200w, ${ASSETS}/cluster-8-384w.jpg 384w, ${ASSETS}/cluster-8-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-8-200w.avif 200w, ${ASSETS}/cluster-8-384w.avif 384w, ${ASSETS}/cluster-8-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-8-200w.webp 200w, ${ASSETS}/cluster-8-384w.webp 384w, ${ASSETS}/cluster-8-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Prantsuse buldogi polsterdatud rakmed",
    },
    {
      src: `${ASSETS}/cluster-9-512w.jpg`,
      srcSet: `${ASSETS}/cluster-9-200w.jpg 200w, ${ASSETS}/cluster-9-384w.jpg 384w, ${ASSETS}/cluster-9-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-9-200w.avif 200w, ${ASSETS}/cluster-9-384w.avif 384w, ${ASSETS}/cluster-9-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-9-200w.webp 200w, ${ASSETS}/cluster-9-384w.webp 384w, ${ASSETS}/cluster-9-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Salveiroheline punutud puuvillaköis",
    },
    {
      src: `${ASSETS}/cluster-10-512w.jpg`,
      srcSet: `${ASSETS}/cluster-10-200w.jpg 200w, ${ASSETS}/cluster-10-384w.jpg 384w, ${ASSETS}/cluster-10-512w.jpg 512w`,
      avifSrcSet: `${ASSETS}/cluster-10-200w.avif 200w, ${ASSETS}/cluster-10-384w.avif 384w, ${ASSETS}/cluster-10-512w.avif 512w`,
      webpSrcSet: `${ASSETS}/cluster-10-200w.webp 200w, ${ASSETS}/cluster-10-384w.webp 384w, ${ASSETS}/cluster-10-512w.webp 512w`,
      sizes: brandSizes,
      alt: "Koer magamas villasel tekil",
    },
  ],
  cta: { label: "Vaata kogu valikut", href: "/pages/linee" },
};

export const lineaStoryContent: LineaStoryContent = {
  headline: {
    line1: "Hea jalutuskäik",
    line2: "algab asjadest,",
    expandBefore: "mis on",
    expandAfter: "pehmed",
    line4: "ja koerale mugavad.",
  },
  pillImage: `${ASSETS}/pill.webp`,
  copy: [
    "MUMMU teeb koeratarbeid, mida kasutatakse iga päev: kaelarihmasid, jalutusrihmasid ja rakmeid. Värvid on vaiksed, kangad looduslikud ja metallosad messingist.",
    "Valik on väike. Iga toode on mõeldud igapäevaseks kandmiseks, olgu see lühike hommikune ring või pikem retk. Suuruse valikul aitame meelsasti, kirjuta meile.",
  ],
  giantTitle: "MUMMU",
};

export const linesContent: LinesContent = {
  rows: [
    [
      { kind: "text", text: "Kaelarihm", direction: "top" },
      { kind: "text", text: "linane", direction: "right" },
      {
        kind: "slot",
        slot: 1,
        image: `${ASSETS}/lines-1.webp`,
        direction: "right",
      },
      { kind: "text", text: "messing", direction: "bottom" },
    ],
    [
      {
        kind: "slot",
        slot: 2,
        image: `${ASSETS}/lines-2.webp`,
        direction: "left",
        backgroundPosition: "center center",
      },
      { kind: "text", text: "Jalutusrihm", direction: "left" },
      { kind: "text", text: "puuvillane", direction: "right" },
    ],
    [
      { kind: "text", text: "Rakmed", direction: "bottom" },
      {
        kind: "slot",
        slot: 3,
        image: `${ASSETS}/lines-3.webp`,
        direction: "right",
      },
      { kind: "text", text: "polsterdatud", direction: "top" },
    ],
  ],
  panels: [
    {
      title: ["Kaelarihm", "linane"],
      desc: "Linane kaelarihm on pehme ja kerge. Messingist pandla ja D-rõnga külge käib rihm või nimesilt.",
      number: "1",
      meta: ["Materjal", "Linane kangas", "Messingosad"],
    },
    {
      title: ["Jalutusrihm", "puuvillane"],
      desc: "Salveiroheline punutud puuvillaköis on käes mugav hoida. Otsas on messingist karabiin.",
      number: "2",
      meta: ["Materjal", "Punutud puuvill", "Messingkarabiin"],
    },
    {
      title: ["Rakmed", "polsterdatud"],
      desc: "Tolmuroosad rakmed on rinna ja kõhu alt polsterdatud. Koormus jaguneb rinnale, mitte kaelale.",
      number: "3",
      meta: ["Mugavus", "Polsterdatud rinnaosa", "Messingpandlad"],
    },
  ],
  backLabel: "Tagasi",
};
