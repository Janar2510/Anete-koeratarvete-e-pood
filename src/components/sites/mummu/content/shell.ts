/**
 * Every user-visible string, link and asset path used by the site shell
 * (preloader, cursor, navigation, menu overlay, footer, scroll progress).
 *
 * Copy is Estonian. Contact details and social links are placeholders to replace.
 * Links are local routes. Media lives under /sites/mummu/;
 * fonts still come from the old source assets (/sites/nymphai/fonts/).
 */

export interface ShellLink {
  label: string;
  href: string;
}

export interface ShellImage {
  src: string;
  alt: string;
}

export type SocialIcon = "facebook" | "instagram";

export interface ShellSocialLink {
  label: string;
  href: string;
  icon: SocialIcon;
}

export interface ShellLanguage {
  code: string;
  label: string;
}

export interface ShellMenuLink extends ShellLink {
  /** Show the product sub-links (drops + collection link) under this item. */
  hasSubLinks?: boolean;
}

export interface ShellContent {
  meta: { title: string; description: string };
  fonts: { preload: readonly string[] };
  brand: { name: string; logo: ShellImage; homeHref: string };
  preloader: {
    storageKey: string;
    words: readonly [string, string];
    /** Image shown inside the heading, cycled through in order. First one is the initial src. */
    images: readonly string[];
  };
  nav: {
    homeLink: ShellLink;
    productsLabel: string;
    products: readonly ShellLink[];
    collectionLink: ShellLink;
    cart: { href: string; label: string };
    burgerLabel: string;
    brandLink: ShellLink;
  };
  languages: { active: string; options: readonly ShellLanguage[] };
  menuOverlay: {
    backgroundImage: string;
    links: readonly ShellMenuLink[];
    about: { label: string; text: string };
    contact: { label: string; phone: ShellLink; email: ShellLink };
    social: { label: string; links: readonly ShellSocialLink[] };
    image: ShellImage;
  };
  footer: {
    email: ShellLink;
    navLabel: string;
    nav: readonly ShellLink[];
    copyright: string;
    creditsPrefix: string;
    creditsLink: ShellLink;
  };
}

export const shellContent: ShellContent = {
  meta: {
    title: "MUMMU | Koeratarvete e-pood",
    description:
      "MUMMU on koeratarvete e-pood: kaelarihmad, jalutusrihmad ja rakmed igapäevaseks kasutamiseks.",
  },
  fonts: {
    preload: [
      "/sites/nymphai/fonts/tenor-sans-latin.woff2",
      "/sites/nymphai/fonts/quasimoda-400.woff2",
      "/sites/nymphai/fonts/quasimoda-700.woff2",
    ],
  },
  brand: {
    name: "MUMMU",
    logo: { src: "/sites/mummu/logo-mummu.svg", alt: "MUMMU" },
    homeHref: "/",
  },
  preloader: {
    storageKey: "mummu_preloader_seen",
    words: ["mummu", "koeratarbed"],
    images: [
      "/sites/mummu/assets/preloader-1.webp",
      "/sites/mummu/assets/preloader-2.webp",
      "/sites/mummu/assets/preloader-3.webp",
    ],
  },
  nav: {
    homeLink: { label: "Avaleht", href: "/" },
    productsLabel: "Tooted",
    products: [
      { label: "Linane kaelarihm", href: "/tooted/linane-kaelarihm" },
      { label: "Puuvillane jalutusrihm", href: "/tooted/puuvillane-jalutusrihm" },
      { label: "Polsterdatud rakmed", href: "/tooted/polsterdatud-rakmed" },
    ],
    collectionLink: { label: "Kogu valik", href: "/tooted" },
    cart: { href: "/ostukorv", label: "Ostukorv" },
    burgerLabel: "Ava menüü",
    brandLink: { label: "Meist", href: "/meist" },
  },
  languages: {
    active: "et",
    options: [{ code: "et", label: "ET" }],
  },
  menuOverlay: {
    backgroundImage: "/sites/mummu/assets/menu-bg.webp",
    links: [
      { label: "Avaleht", href: "/" },
      { label: "Tooted", href: "/tooted", hasSubLinks: true },
      { label: "Arvustused", href: "/arvustused" },
      { label: "Meist", href: "/meist" },
      { label: "Kontakt", href: "/kontakt" },
    ],
    about: {
      label: "Meist",
      text: "MUMMU on koeratarvete e-pood. Meie valikus on kaelarihmad, jalutusrihmad ja rakmed igapäevaseks kasutamiseks.",
    },
    contact: {
      label: "Kontakt",
      // TODO: replace placeholder phone and email with the real shop details.
      phone: { label: "+372 0000 0000", href: "tel:+37200000000" },
      email: {
        label: "info@mummu.ee",
        href: "mailto:info@mummu.ee",
      },
    },
    social: {
      label: "Sotsiaalmeedia",
      // TODO: replace with the shop's own profile links.
      links: [
        {
          label: "Facebook",
          href: "https://www.facebook.com/",
          icon: "facebook",
        },
        {
          label: "Instagram",
          href: "https://www.instagram.com/",
          icon: "instagram",
        },
      ],
    },
    image: {
      src: "/sites/mummu/assets/menu-dog.webp",
      alt: "MUMMU koeratarbed",
    },
  },
  footer: {
    email: {
      label: "info@mummu.ee",
      href: "mailto:info@mummu.ee",
    },
    navLabel: "Jaluse menüü",
    nav: [
      { label: "Meist", href: "/meist" },
      { label: "Arvustused", href: "/arvustused" },
      { label: "Kontakt", href: "/kontakt" },
      { label: "Tagastus ja raha tagasi", href: "/tagastus" },
      { label: "Müügitingimused", href: "/tingimused" },
      { label: "Privaatsuspoliitika", href: "/privaatsus" },
    ],
    copyright: "© 2026 MUMMU. Kõik õigused kaitstud.",
    creditsPrefix: "",
    creditsLink: { label: "", href: "" },
  },
};
