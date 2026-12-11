"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { BUNDLE_DISCOUNT, formatPrice, products, type Product } from "@/components/sites/mummu/content/products";
import { addToCart } from "@/lib/cart";

function defaultSize(p: Product) {
  return p.sizes[1]?.label ?? p.sizes[0].label;
}

/** "Complete the set" box on the product page: add the other two products in one click. */
export function ProductUpsell({ current }: { current: Product }) {
  const others = products.filter((p) => p.slug !== current.slug);
  const [picked, setPicked] = useState<Record<string, boolean>>(Object.fromEntries(others.map((p) => [p.slug, true])));
  const [sizes, setSizes] = useState<Record<string, string>>(Object.fromEntries(others.map((p) => [p.slug, defaultSize(p)])));
  const [added, setAdded] = useState(false);
  const chosen = others.filter((p) => picked[p.slug]);
  const total = chosen.reduce((sum, p) => sum + p.price, 0);

  function handleAdd() {
    chosen.forEach((p) => addToCart(p.slug, sizes[p.slug], 1));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 6000);
  }

  return (
    <div className="mm-upsell mm-cream">
      <div className="mm-upsell__head">
        <h2>Täienda komplektiks</h2>
        <span className="mm-upsell__badge">−{Math.round(BUNDLE_DISCOUNT * 100)}% kolmest tootest</span>
      </div>
      <p className="mm-upsell__lede">
        Kui ostukorvis on kaelarihm, jalutusrihm ja rakmed, võtame kogu ostult {Math.round(BUNDLE_DISCOUNT * 100)}% maha.
      </p>
      <ul className="mm-upsell__list">
        {others.map((p) => (
          <li key={p.slug} className="mm-upsell__item">
            <label className="mm-upsell__check">
              <input
                type="checkbox"
                checked={picked[p.slug]}
                onChange={(e) => setPicked((prev) => ({ ...prev, [p.slug]: e.target.checked }))}
              />
              <span className="mm-upsell__img" style={{ "--tint": p.tint } as CSSProperties}>
                <img src={p.cutout.src} alt="" />
              </span>
              <span className="mm-upsell__txt">
                <Link href={`/tooted/${p.slug}`}>{p.name}</Link>
                <span>{formatPrice(p.price)}</span>
              </span>
            </label>
            <select
              aria-label={`${p.name}: ${p.sizeLabel}`}
              value={sizes[p.slug]}
              onChange={(e) => setSizes((prev) => ({ ...prev, [p.slug]: e.target.value }))}
            >
              {p.sizes.map((s) => (
                <option key={s.label} value={s.label}>
                  {s.label}
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mm-btn mm-btn--dark mm-btn--solid"
        disabled={chosen.length === 0}
        onClick={handleAdd}
      >
        Lisa ostukorvi · {formatPrice(total)}
      </button>
      <p className="mm-note" role="status">
        {added ? (
          <>
            Lisatud ostukorvi. <Link href="/ostukorv" style={{ borderBottom: "1px solid currentColor" }}>Vaata ostukorvi</Link>
          </>
        ) : (
          "Soodustus arvutatakse ostukorvis."
        )}
      </p>
    </div>
  );
}
