/**
 * Content for the home page "Prodotti" section (pinned 3-slide product carousel).
 * Every user-visible string, href, alt text, colour and asset path lives here so
 * the brand can be swapped without touching the components. Copy is Estonian;
 * prices are placeholders.
 */

const FILES = "/sites/mummu/files";

export type ProdottiImage = {
  src: string;
  alt: string;
  /** Intrinsic size, reserves the aspect ratio before the lazy image loads. */
  width: number;
  height: number;
};

export type ProdottiSlideContent = {
  /** Small uppercase line above the name (product line). */
  label: string;
  name: string;
  /** Formatted price, shown as is. */
  price: string;
  /** Local route (the source "/en" prefix is dropped). */
  href: string;
  tagline: string;
  description: string;
  /** Bottle / product shot shown in the track (and in the previews strip). */
  image: ProdottiImage;
  /** Rounded static background picture (crossfades with the active slide). */
  background: { src: string };
  /** Colour of the full-bleed background layer for this slide. */
  bgColor: string;
  /** Label under the thumbnail in the previews strip. */
  previewLabel: string;
  /** aria-label of the full-slide link overlay (desktop only). */
  overlayAriaLabel: string;
};

export type ProdottiContent = {
  /** Text of the CTA link in every slide. */
  ctaLabel: string;
  /** Word repeated on the circular desktop cursor ring. */
  cursorLabel: string;
  /** Separator between current and total in the big indicator ("01 / 03"). */
  indicatorSeparator: string;
  slides: ProdottiSlideContent[];
};

export const prodottiContent: ProdottiContent = {
  ctaLabel: "VAATA",
  cursorLabel: "VAATA",
  indicatorSeparator: " / ",
  slides: [
    {
      label: "Igapäevane valik",
      name: "Linane kaelarihm",
      price: "€24,90",
      href: "/products/linane-kaelarihm",
      tagline: "Beež linane kaelarihm messingpandlaga",
      description:
        "Pehme linane kaelarihm messingist pandla ja D-rõngaga, mille külge käib rihm või nimesilt. Hele värv ja lihtne kuju sobivad igale karvavärvile.",
      image: {
        src: `${FILES}/product-collar.png`,
        alt: "Linane kaelarihm messingpandlaga",
        width: 859,
        height: 392,
      },
      background: { src: `${FILES}/bg-collar.jpg` },
      bgColor: "#b9a98e",
      previewLabel: "Kaelarihm",
      overlayAriaLabel: "Vaata toodet: Linane kaelarihm",
    },
    {
      label: "Igapäevane valik",
      name: "Puuvillane jalutusrihm",
      price: "€19,90",
      href: "/products/puuvillane-jalutusrihm",
      tagline: "Salveiroheline punutud puuvillaköis",
      description:
        "Punutud puuvillaköis messingist karabiiniga. Köis on käes pehme ja salveiroheline toon käib hästi kokku ülejäänud MUMMU värvidega.",
      image: {
        src: `${FILES}/product-leash.png`,
        alt: "Puuvillane jalutusrihm",
        width: 750,
        height: 831,
      },
      background: { src: `${FILES}/bg-leash.jpg` },
      bgColor: "#8f9d86",
      previewLabel: "Jalutusrihm",
      overlayAriaLabel: "Vaata toodet: Puuvillane jalutusrihm",
    },
    {
      label: "Igapäevane valik",
      name: "Polsterdatud rakmed",
      price: "€34,90",
      href: "/products/polsterdatud-rakmed",
      tagline: "Tolmuroosad rakmed messingdetailidega",
      description:
        "Rakmed on rinna ja kõhu alt polsterdatud ning kinnituvad messingist pandlatega. Koormus jaguneb rinnale, mitte kaelale, mis on abiks koertele, kes kipuvad rihma tõmbama.",
      image: {
        src: `${FILES}/product-harness.png`,
        alt: "Polsterdatud rakmed",
        width: 716,
        height: 628,
      },
      background: { src: `${FILES}/bg-harness.jpg` },
      bgColor: "#b48a86",
      previewLabel: "Rakmed",
      overlayAriaLabel: "Vaata toodet: Polsterdatud rakmed",
    },
  ],
};
