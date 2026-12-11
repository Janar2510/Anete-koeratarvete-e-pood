"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */

import Link from "next/link";
import type { CSSProperties } from "react";
import {
  FREE_SHIPPING_FROM,
  formatPrice,
  getProduct,
} from "@/components/sites/mummu/content/products";
import { bundleMissing, cartTotals, removeLine, setLineQty, useCart } from "@/lib/cart";
import { PaymentBadges } from "./payment-badges";

export function CartView() {
  const lines = useCart();
  const { subtotal, discount, afterDiscount, freeShipping } = cartTotals(lines);
  const missingForBundle = bundleMissing(lines);

  if (lines.length === 0) {
    return (
      <div className="mm-empty">
        <h2 className="mm-title" style={{ fontSize: "clamp(2rem, 4.4vw, 3.6rem)" }}>
          Ostukorv on tühi
        </h2>
        <p>Vaata läbi kaelarihmad, jalutusrihmad ja rakmed ning lisa midagi ostukorvi.</p>
        <Link href="/tooted" className="mm-btn mm-btn--solid">
          Vaata kogu valikut
        </Link>
      </div>
    );
  }

  const missing = Math.max(0, FREE_SHIPPING_FROM - afterDiscount);

  return (
    <div className="mm-cart">
      <div className="mm-lines">
        {lines.map((line) => {
          const product = getProduct(line.slug);
          if (!product) return null;
          return (
            <div className="mm-line" key={`${line.slug}-${line.size}`}>
              <Link
                href={`/tooted/${product.slug}`}
                className="mm-line__img"
                style={{ "--tint": product.tint } as CSSProperties}
              >
                <img src={product.cutout.src} alt={product.name} />
              </Link>
              <div>
                <Link href={`/tooted/${product.slug}`} className="mm-line__name">
                  {product.name}
                </Link>
                <p className="mm-line__meta">
                  {product.colour} · {line.size}
                </p>
                <div className="mm-line__ctrl">
                  <div className="mm-qty" role="group" aria-label="Kogus">
                    <button
                      type="button"
                      aria-label="Vähenda kogust"
                      onClick={() => setLineQty(line.slug, line.size, line.qty - 1)}
                    >
                      −
                    </button>
                    <span>{line.qty}</span>
                    <button
                      type="button"
                      aria-label="Suurenda kogust"
                      onClick={() => setLineQty(line.slug, line.size, line.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button type="button" className="mm-link" onClick={() => removeLine(line.slug, line.size)}>
                    Eemalda
                  </button>
                </div>
              </div>
              <div className="mm-line__price">{formatPrice(product.price * line.qty)}</div>
            </div>
          );
        })}
      </div>
      <aside className="mm-cream mm-summary">
        <h2>Kokkuvõte</h2>
        <div className="mm-sum-row">
          <span>Vahesumma</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {discount > 0 ? (
          <div className="mm-sum-row">
            <span>Komplekti soodus</span>
            <span>−{formatPrice(discount)}</span>
          </div>
        ) : null}
        <div className="mm-sum-row">
          <span>Tarne</span>
          <span>{freeShipping ? "Tasuta" : "Valid kassas"}</span>
        </div>
        <div className="mm-sum-row mm-sum-row--total">
          <span>Kokku</span>
          <span>{formatPrice(afterDiscount)}</span>
        </div>
        {discount === 0 && missingForBundle.length > 0 && missingForBundle.length < 3 ? (
          <p className="mm-note">
            Lisa veel {missingForBundle.length === 1 ? "üks toode" : `${missingForBundle.length} toodet`} ja saad komplekti
            soodustuse.
          </p>
        ) : null}
        {missing > 0 ? (
          <p className="mm-note">Lisa veel {formatPrice(missing)}, et tarne oleks tasuta.</p>
        ) : null}
        <Link href="/kassa" className="mm-btn mm-btn--dark mm-btn--solid">
          Kassasse
        </Link>
        <PaymentBadges compact />
      </aside>
    </div>
  );
}
