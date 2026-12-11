"use client";
/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */

import Link from "next/link";
import { useState, type CSSProperties, type FormEvent } from "react";
import {
  banks,
  deliveryMethods,
  formatPrice,
  getProduct,
  pickupCities,
} from "@/components/sites/mummu/content/products";
import { cartTotals, useCart } from "@/lib/cart";

type PayType = "bank" | "card";

/** Demo checkout: collects nothing and takes no payment. */
export function CheckoutView() {
  const lines = useCart();
  const [deliveryId, setDeliveryId] = useState(deliveryMethods[0].id);
  const [city, setCity] = useState("");
  const [payType, setPayType] = useState<PayType>("bank");
  const [bank, setBank] = useState("");
  const [done, setDone] = useState(false);
  const delivery = deliveryMethods.find((d) => d.id === deliveryId) ?? deliveryMethods[0];
  const totals = cartTotals(lines, delivery.price);

  if (lines.length === 0) {
    return (
      <div className="mm-empty">
        <h2 className="mm-title" style={{ fontSize: "clamp(2rem, 4.4vw, 3.6rem)" }}>
          Ostukorv on tühi
        </h2>
        <p>Lisa enne kassasse minekut midagi ostukorvi.</p>
        <Link href="/tooted" className="mm-btn mm-btn--solid">
          Vaata kogu valikut
        </Link>
      </div>
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDone(true);
  }

  return (
    <form className="mm-cart" onSubmit={handleSubmit}>
      <div className="mm-steps">
        <section className="mm-cream mm-step">
          <h2>1. Kontaktandmed</h2>
          <div className="mm-form mm-form--two">
            <label>
              Eesnimi
              <input name="first" type="text" autoComplete="given-name" required />
            </label>
            <label>
              Perenimi
              <input name="last" type="text" autoComplete="family-name" required />
            </label>
            <label>
              E-post
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Telefon
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
          </div>
        </section>

        <section className="mm-cream mm-step">
          <h2>2. Tarne</h2>
          <div className="mm-options" role="radiogroup" aria-label="Tarneviis">
            {deliveryMethods.map((d) => (
              <label key={d.id} className="mm-option" data-on={d.id === deliveryId}>
                <input
                  type="radio"
                  name="delivery"
                  value={d.id}
                  checked={d.id === deliveryId}
                  onChange={() => setDeliveryId(d.id)}
                />
                <span className="mm-option__main">
                  <strong>{d.name}</strong>
                  <span>{d.eta}</span>
                </span>
                <span className="mm-option__price">
                  {totals.freeShipping ? "Tasuta" : formatPrice(d.price)}
                </span>
              </label>
            ))}
          </div>
          <div className="mm-form" style={{ marginTop: "1.4rem" }}>
            <label>
              Linn
              <select name="city" value={city} onChange={(e) => setCity(e.target.value)} required>
                <option value="" disabled>
                  Vali linn
                </option>
                {pickupCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mm-note">Pakiautomaatide valik ilmub pärast seda, kui Omniva ja SmartPost on poega ühendatud.</p>
        </section>

        <section className="mm-cream mm-step">
          <h2>3. Makse</h2>
          <div className="mm-options" role="radiogroup" aria-label="Makseviis">
            <label className="mm-option" data-on={payType === "bank"}>
              <input type="radio" name="pay" checked={payType === "bank"} onChange={() => setPayType("bank")} />
              <span className="mm-option__main">
                <strong>Pangalink</strong>
                <span>Maksa oma internetipangas</span>
              </span>
            </label>
            <label className="mm-option" data-on={payType === "card"}>
              <input type="radio" name="pay" checked={payType === "card"} onChange={() => setPayType("card")} />
              <span className="mm-option__main">
                <strong>Krediit- või deebetkaart</strong>
                <span>Visa ja Mastercard</span>
              </span>
            </label>
          </div>
          {payType === "bank" ? (
            <div className="mm-banks" role="group" aria-label="Vali pank">
              {banks.map((b) => (
                <button
                  key={b}
                  type="button"
                  className="mm-bank"
                  aria-pressed={bank === b}
                  onClick={() => setBank(b)}
                >
                  {b}
                </button>
              ))}
            </div>
          ) : (
            <p className="mm-note">Kaardiandmed sisestad turvalisel makselehel pärast tellimuse kinnitamist.</p>
          )}
        </section>
      </div>

      <aside className="mm-cream mm-summary">
        <h2>Sinu tellimus</h2>
        <ul className="mm-mini">
          {lines.map((line) => {
            const product = getProduct(line.slug);
            if (!product) return null;
            return (
              <li key={`${line.slug}-${line.size}`}>
                <span className="mm-mini__img" style={{ "--tint": product.tint } as CSSProperties}>
                  <img src={product.cutout.src} alt="" />
                </span>
                <span className="mm-mini__txt">
                  {product.name}
                  <small>
                    {line.size} · {line.qty} tk
                  </small>
                </span>
                <span>{formatPrice(product.price * line.qty)}</span>
              </li>
            );
          })}
        </ul>
        <div className="mm-sum-row">
          <span>Vahesumma</span>
          <span>{formatPrice(totals.subtotal)}</span>
        </div>
        {totals.discount > 0 ? (
          <div className="mm-sum-row">
            <span>Komplekti soodus</span>
            <span>−{formatPrice(totals.discount)}</span>
          </div>
        ) : null}
        <div className="mm-sum-row">
          <span>Tarne</span>
          <span>{totals.freeShipping ? "Tasuta" : formatPrice(totals.shipping)}</span>
        </div>
        <div className="mm-sum-row mm-sum-row--total">
          <span>Kokku</span>
          <span>{formatPrice(totals.total)}</span>
        </div>
        <button type="submit" className="mm-btn mm-btn--dark mm-btn--solid">
          Maksa {formatPrice(totals.total)}
        </button>
        {done ? (
          <p className="mm-note" role="status">
            See on esitlusversioon: tellimust ei saadetud ja makset ei tehtud.
          </p>
        ) : null}
      </aside>
    </form>
  );
}
