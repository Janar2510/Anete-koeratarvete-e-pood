/**
 * Sample reviews for the client presentation. They are placeholders, not real
 * customer feedback, and the pages say so. Replace with real reviews after launch.
 */

export type Review = {
  id: string;
  productSlug: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
};

export const reviews: Review[] = [
  {
    id: "r1",
    productSlug: "linane-kaelarihm",
    author: "Mari K.",
    rating: 5,
    title: "Pehme ja kerge",
    body: "Linane kangas ei kriibi karva ja rihm on päris kerge. Meie retriiver kannab seda iga päev ning beež toon sobib tema karvaga hästi.",
  },
  {
    id: "r2",
    productSlug: "linane-kaelarihm",
    author: "Tõnu P.",
    rating: 4,
    title: "Suurus sobis kohe",
    body: "Võtsin M-i ja see sobis esimesel katsel. Pandel on raske, aga mitte liiga. Tahaks, et tuleks veel mõni värv.",
  },
  {
    id: "r3",
    productSlug: "linane-kaelarihm",
    author: "Liisa R.",
    rating: 5,
    title: "Ilus detail",
    body: "Messing näeb päris elus veel ilusam välja kui pildil. Pärast paari pesu on kangas endiselt pehme.",
  },
  {
    id: "r4",
    productSlug: "puuvillane-jalutusrihm",
    author: "Kadri V.",
    rating: 5,
    title: "Mugav käes",
    body: "Punutud köis on käes pehme ja ei lõika sõrmi, ka siis, kui koer tõmbab. Salveiroheline värv on kena.",
  },
  {
    id: "r5",
    productSlug: "puuvillane-jalutusrihm",
    author: "Mart S.",
    rating: 5,
    title: "Karabiin käib sujuvalt",
    body: "Karabiin avaneb ja sulgub kergesti, ka kinnastega. 150 cm on igapäevaseks jalutuseks paras pikkus.",
  },
  {
    id: "r6",
    productSlug: "puuvillane-jalutusrihm",
    author: "Anna T.",
    rating: 4,
    title: "Sobib kaelarihmaga kokku",
    body: "Võtsin selle linase kaelarihma kõrvale ja need näevad koos väga hästi välja. Märjana läheb köis veidi raskemaks.",
  },
  {
    id: "r7",
    productSlug: "polsterdatud-rakmed",
    author: "Helen L.",
    rating: 5,
    title: "Buldog ei tõmba enam kaela",
    body: "Meie buldog kippus kaelarihma peal köhima. Rakmetega on jalutus rahulikum ja polster ei hõõru kaenlaaluseid.",
  },
  {
    id: "r8",
    productSlug: "polsterdatud-rakmed",
    author: "Jaan M.",
    rating: 4,
    title: "Kinnituvad kiiresti",
    body: "Pandlad on lihtsad ja rakmed saab selga kahe liigutusega. Mõõtsin rinna enne ära ja M oli täpselt paras.",
  },
  {
    id: "r9",
    productSlug: "polsterdatud-rakmed",
    author: "Piia K.",
    rating: 5,
    title: "Tolmuroosa on imeilus",
    body: "Värv on vaoshoitud ja sobib mu koera tumeda karvaga. Kvaliteet tundub hea ja õmblused on korralikud.",
  },
];

export function reviewsFor(slug: string): Review[] {
  return reviews.filter((r) => r.productSlug === slug);
}

export function ratingSummary(list: Review[]) {
  if (list.length === 0) return { average: 0, count: 0 };
  const sum = list.reduce((acc, r) => acc + r.rating, 0);
  return { average: sum / list.length, count: list.length };
}

export function formatRating(value: number): string {
  return value.toFixed(1).replace(".", ",");
}
