/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */
import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/components/sites/mummu/content/products";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";
import { ProductCard } from "@/components/sites/mummu/pages/product-card";
import { UpcomingSection } from "@/components/sites/mummu/pages/upcoming-section";

export const metadata: Metadata = {
  title: "Kogu valik | MUMMU",
  description: "MUMMU kaelarihmad, jalutusrihmad ja rakmed igapäevaseks kasutamiseks.",
};

export default function CollectionPage() {
  return (
    <PageFrame tone="#b9a98e">
      <PageIntro
        eyebrow="Tooted"
        title="Kogu valik"
        lede="Kaelarihm, jalutusrihm ja rakmed. Värvid ja materjalid on samad, nii et kõik käib omavahel kokku."
      />
      <div className="mm-grid">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
      <div style={{ marginTop: "clamp(4rem, 8vw, 8rem)" }}>
        <UpcomingSection />
      </div>
      <section className="mm-band">
        <img src="/sites/mummu/assets/flatlay-1376w.jpg" alt="Kaelarihm, jalutusrihm ja rakmed linasel taustal" loading="lazy" />
        <div className="mm-band__text">
          <h2>Sobib kokku</h2>
          <p>Soovid enne ostu suurust küsida? Kirjuta meile, aitame valida.</p>
          <Link href="/kontakt" className="mm-btn">
            Võta ühendust
          </Link>
        </div>
      </section>
    </PageFrame>
  );
}
