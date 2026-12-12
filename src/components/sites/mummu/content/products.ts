/**
 * Product catalogue used by the collection page, product pages and the cart.
 * Prices, sizes, care and delivery details are placeholder data for the client
 * presentation. Replace with the real catalogue (or Shopify data) later.
 */

const A = "/sites/mummu/assets";
const F = "/sites/mummu/files";

export type ProductSize = { label: string; hint: string };
export type ProductImage = { src: string; alt: string };
export type ProductDetail = { title: string; body: string };

export type Product = {
  slug: string;
  /** Placeholder sales rank, 1 is the best seller. */
  bestSellerRank?: number;
  name: string;
  /** Short product type shown above the name. */
  type: string;
  /** Price in euros. */
  price: number;
  tagline: string;
  description: string[];
  colour: string;
  sizeLabel: string;
  sizes: ProductSize[];
  details: ProductDetail[];
  /** Transparent PNG shown on the tinted panel. */
  cutout: { src: string; width: number; height: number };
  /** Background of the product panel (lighter than the page). */
  tint: string;
  /** Page background on the product page. */
  tone: string;
  /** Studio photo, used as the hover image on cards. */
  photo: ProductImage;
  /** Extra photos shown under the cutout on the product page. */
  gallery: ProductImage[];
};

const delivery: ProductDetail = {
  title: "Tarne ja makse",
  body: "Saadame Omniva või SmartPosti pakiautomaati 1 kuni 3 tööpäevaga. Maksa pangalingi või kaardiga. Kasutamata toote saad tagastada 14 päeva jooksul.",
};

export const products: Product[] = [
  {
    slug: "linane-kaelarihm",
    bestSellerRank: 1,
    name: "Linane kaelarihm",
    type: "Kaelarihm",
    price: 24.9,
    tagline: "Beež linane kaelarihm messingpandlaga",
    description: [
      "Pehme linane kaelarihm messingist pandla ja D-rõngaga. Rõnga külge käib rihm või nimesilt.",
      "Hele värv ja lihtne kuju sobivad igale karvavärvile ning käivad hästi kokku jalutusrihma ja rakmetega.",
    ],
    colour: "Beež",
    sizeLabel: "Kaela ümbermõõt",
    sizes: [
      { label: "S", hint: "28 kuni 36 cm" },
      { label: "M", hint: "36 kuni 46 cm" },
      { label: "L", hint: "46 kuni 58 cm" },
    ],
    details: [
      { title: "Materjal", body: "Linane kangas, messingist pandel ja D-ring." },
      { title: "Hooldus", body: "Pese käsitsi leiges vees ja kuivata õhu käes. Ära kasuta pleegitit." },
      delivery,
    ],
    cutout: { src: `${F}/product-collar.webp`, width: 859, height: 392 },
    tint: "#cdbfa5",
    tone: "#b9a98e",
    photo: { src: `${A}/hero-collar-1024w.jpg`, alt: "Linane kaelarihm messingpandlaga" },
    gallery: [
      { src: `${A}/hero-collar-1440w.jpg`, alt: "Linane kaelarihm kreemikal taustal" },
      { src: `${A}/hero-retriever-1440w.jpg`, alt: "Kuldne retriiver linase kaelarihmaga" },
      { src: `${A}/lines-1.webp`, alt: "Messingpandla lähivaade linasel kangal" },
    ],
  },
  {
    slug: "puuvillane-jalutusrihm",
    name: "Puuvillane jalutusrihm",
    type: "Jalutusrihm",
    price: 19.9,
    tagline: "Salveiroheline punutud puuvillaköis",
    description: [
      "Punutud puuvillaköis messingist karabiiniga. Köis on käes pehme ja salveiroheline toon käib hästi kokku ülejäänud MUMMU värvidega.",
      "Sobib igapäevaseks jalutuseks nii linnas kui metsas.",
    ],
    colour: "Salveiroheline",
    sizeLabel: "Pikkus",
    sizes: [
      { label: "120 cm", hint: "Linnajalutuseks" },
      { label: "150 cm", hint: "Igapäevane pikkus" },
      { label: "180 cm", hint: "Pikemaks retkeks" },
    ],
    details: [
      { title: "Materjal", body: "Punutud puuvillaköis, messingist karabiin." },
      { title: "Hooldus", body: "Pese käsitsi leiges vees ja kuivata õhu käes." },
      delivery,
    ],
    cutout: { src: `${F}/product-leash.webp`, width: 750, height: 831 },
    tint: "#a6b39d",
    tone: "#8f9d86",
    photo: { src: `${A}/hero-leash-1024w.jpg`, alt: "Salveiroheline puuvillane jalutusrihm" },
    gallery: [
      { src: `${A}/hero-leash-1440w.jpg`, alt: "Salveiroheline jalutusrihm kreemikal taustal" },
      { src: `${A}/hero-walk-1440w.jpg`, alt: "Koer jalutamas sügispargis" },
      { src: `${A}/flatlay-1280w.jpg`, alt: "Kolm MUMMU toodet linasel kangal" },
    ],
  },
  {
    slug: "polsterdatud-rakmed",
    bestSellerRank: 2,
    name: "Polsterdatud rakmed",
    type: "Rakmed",
    price: 34.9,
    tagline: "Tolmuroosad rakmed messingdetailidega",
    description: [
      "Rakmed on rinna ja kõhu alt polsterdatud ning kinnituvad messingist pandlatega.",
      "Koormus jaguneb rinnale, mitte kaelale, mis on abiks koertele, kes kipuvad rihma tõmbama.",
    ],
    colour: "Tolmuroosa",
    sizeLabel: "Rinnaümbermõõt",
    sizes: [
      { label: "S", hint: "40 kuni 52 cm" },
      { label: "M", hint: "52 kuni 66 cm" },
      { label: "L", hint: "66 kuni 82 cm" },
    ],
    details: [
      { title: "Materjal", body: "Polsterdatud rinna- ja kõhuosa, messingist pandlad ja D-rõngad." },
      { title: "Hooldus", body: "Pese käsitsi leiges vees ja kuivata õhu käes." },
      delivery,
    ],
    cutout: { src: `${F}/product-harness.webp`, width: 716, height: 628 },
    tint: "#c9a29e",
    tone: "#b48a86",
    photo: { src: `${A}/hero-harness-1024w.jpg`, alt: "Polsterdatud rakmed" },
    gallery: [
      { src: `${A}/hero-harness-1440w.jpg`, alt: "Polsterdatud rakmed kreemikal taustal" },
      { src: `${F}/hero-bulldog.jpg`, alt: "Prantsuse buldog tolmuroosades rakmetes" },
      { src: `${A}/flatlay-1280w.jpg`, alt: "Kolm MUMMU toodet linasel kangal" },
    ],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function formatPrice(value: number): string {
  return `€${value.toFixed(2).replace(".", ",")}`;
}

/** Orders over this amount ship free. Shown in the cart. */
export const FREE_SHIPPING_FROM = 50;
export const SHIPPING_COST = 3.9;

/** Bundle discount: all three products in the cart. */
export const BUNDLE_DISCOUNT = 0.1;

export function bestSellers(): Product[] {
  return products
    .filter((p) => p.bestSellerRank !== undefined)
    .sort((a, b) => (a.bestSellerRank ?? 99) - (b.bestSellerRank ?? 99));
}

export type UpcomingProduct = {
  slug: string;
  name: string;
  type: string;
  tagline: string;
  /** Placeholder arrival month. */
  eta: string;
  image: ProductImage;
};

export const upcoming: UpcomingProduct[] = [
  {
    slug: "villane-kampsun",
    name: "Villane kampsun",
    type: "Rõivas",
    tagline: "Paks kootud kampsun külmadeks päevadeks",
    eta: "Jaanuar 2027",
    image: { src: `${F}/upcoming-sweater.jpg`, alt: "Kreemikas kootud koerakampsun" },
  },
  {
    slug: "linane-pesa",
    name: "Linane pesa",
    type: "Pesa",
    tagline: "Ümar pesa kõrgema servaga ja pehme padjaga",
    eta: "Veebruar 2027",
    image: { src: `${F}/upcoming-bed.jpg`, alt: "Ümar linane koerapesa" },
  },
  {
    slug: "keraamiline-kauss",
    name: "Keraamiline kauss",
    type: "Kauss",
    tagline: "Täpiline keraamiline kauss messingservaga",
    eta: "Märts 2027",
    image: { src: `${F}/upcoming-bowl.jpg`, alt: "Täpiline keraamiline koerakauss" },
  },
];

export type DeliveryMethod = { id: string; name: string; price: number; eta: string };

/** Placeholder prices. Replace when the carriers are connected. */
export const deliveryMethods: DeliveryMethod[] = [
  { id: "omniva", name: "Omniva pakiautomaat", price: 3.9, eta: "1 kuni 3 tööpäeva" },
  { id: "smartpost", name: "SmartPosti pakiautomaat", price: 3.5, eta: "1 kuni 3 tööpäeva" },
];

export const pickupCities = ["Tallinn", "Tartu", "Pärnu", "Narva", "Kohtla-Järve", "Viljandi", "Rakvere", "Kuressaare", "Haapsalu", "Võru"];

export const banks = ["Swedbank", "SEB", "LHV", "Luminor", "Coop Pank", "Citadele"];
export const cards = ["Visa", "Mastercard"];
