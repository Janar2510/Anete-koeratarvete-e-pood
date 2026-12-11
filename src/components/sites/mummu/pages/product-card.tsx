/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */
import Link from "next/link";
import type { CSSProperties } from "react";
import { formatPrice, type Product } from "@/components/sites/mummu/content/products";

export function ProductCard({ product, badge }: { product: Product; badge?: string }) {
  return (
    <Link href={`/tooted/${product.slug}`} className="mm-card">
      <div className="mm-card__panel" style={{ "--tint": product.tint } as CSSProperties}>
        <img
          className="mm-card__cutout"
          src={product.cutout.src}
          width={product.cutout.width}
          height={product.cutout.height}
          alt={product.name}
          loading="lazy"
        />
        <img className="mm-card__photo" src={product.photo.src} alt="" loading="lazy" />
        {badge ? <span className="mm-badge">{badge}</span> : product.bestSellerRank ? <span className="mm-badge">Enim müüdud</span> : null}
      </div>
      <div className="mm-card__meta">
        <h3 className="mm-card__name">{product.name}</h3>
        <span className="mm-card__price">{formatPrice(product.price)}</span>
      </div>
      <p className="mm-card__tag">{product.tagline}</p>
    </Link>
  );
}
