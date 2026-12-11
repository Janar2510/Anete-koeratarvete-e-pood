"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice, type Product } from "@/components/sites/mummu/content/products";
import { addToCart } from "@/lib/cart";

/** Size picker, quantity and add-to-cart for the product page. */
export function ProductBuy({ product }: { product: Product }) {
  const [size, setSize] = useState(product.sizes[1]?.label ?? product.sizes[0].label);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const hint = product.sizes.find((s) => s.label === size)?.hint;

  function handleAdd() {
    addToCart(product.slug, size, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 6000);
  }

  return (
    <>
      <div className="mm-field">
        <div className="mm-field__label">
          <span>{product.sizeLabel}</span>
          <span>{hint}</span>
        </div>
        <div className="mm-chips" role="group" aria-label={product.sizeLabel}>
          {product.sizes.map((s) => (
            <button
              key={s.label}
              type="button"
              className="mm-chip"
              aria-pressed={s.label === size}
              onClick={() => setSize(s.label)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mm-buy__row">
        <div className="mm-qty" role="group" aria-label="Kogus">
          <button type="button" aria-label="Vähenda kogust" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            −
          </button>
          <span aria-live="polite">{qty}</span>
          <button type="button" aria-label="Suurenda kogust" onClick={() => setQty((q) => Math.min(20, q + 1))}>
            +
          </button>
        </div>
        <button type="button" className="mm-btn mm-btn--solid" onClick={handleAdd}>
          Lisa ostukorvi · {formatPrice(product.price * qty)}
        </button>
      </div>
      <p className="mm-added" role="status">
        {added ? (
          <>
            Lisatud ostukorvi. <Link href="/ostukorv">Vaata ostukorvi</Link>
          </>
        ) : null}
      </p>
    </>
  );
}
