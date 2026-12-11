/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { formatPrice, getProduct, products } from "@/components/sites/mummu/content/products";
import { PageFrame } from "@/components/sites/mummu/pages/page-frame";
import { ProductBuy } from "@/components/sites/mummu/pages/product-buy";
import { ProductCard } from "@/components/sites/mummu/pages/product-card";
import { ProductReviews } from "@/components/sites/mummu/pages/product-reviews";
import { ProductUpsell } from "@/components/sites/mummu/pages/product-upsell";
import { PaymentBadges } from "@/components/sites/mummu/pages/payment-badges";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tooted/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return { title: `${product.name} | MUMMU`, description: product.tagline };
}

export default async function ProductPage({ params }: PageProps<"/tooted/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const others = products.filter((p) => p.slug !== product.slug);

  return (
    <PageFrame tone={product.tone}>
      <nav className="mm-crumbs" aria-label="Asukoht">
        <Link href="/">Avaleht</Link>
        <span>/</span>
        <Link href="/tooted">Tooted</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>
      <div className="mm-product">
        <div className="mm-gallery">
          <div className="mm-gallery__panel" style={{ "--tint": product.tint } as CSSProperties}>
            <img src={product.cutout.src} width={product.cutout.width} height={product.cutout.height} alt={product.name} />
          </div>
          {product.gallery.map((image) => (
            <div className="mm-gallery__photo" key={image.src}>
              <img src={image.src} alt={image.alt} loading="lazy" />
            </div>
          ))}
        </div>
        <div className="mm-buy">
          <p className="mm-eyebrow">{product.type} · {product.colour}</p>
          <h1 className="mm-buy__name">{product.name}</h1>
          <p className="mm-buy__price">{formatPrice(product.price)}</p>
          <p className="mm-buy__tag">{product.tagline}</p>
          <div className="mm-buy__desc">
            {product.description.map((text) => <p key={text}>{text}</p>)}
          </div>
          <ProductBuy product={product} />
          <ProductUpsell current={product} />
          <div className="mm-accordion">
            {product.details.map((detail, i) => (
              <details key={detail.title} open={i === 0}>
                <summary>{detail.title}</summary>
                <p>{detail.body}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      <ProductReviews slug={product.slug} />
      <PaymentBadges />
      <section className="mm-related">
        <h2>Sobib kokku</h2>
        <div className="mm-grid">
          {others.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>
    </PageFrame>
  );
}
