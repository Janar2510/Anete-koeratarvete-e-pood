"use client";

import { useSyncExternalStore } from "react";
import {
  BUNDLE_DISCOUNT,
  FREE_SHIPPING_FROM,
  SHIPPING_COST,
  getProduct,
  products,
} from "@/components/sites/mummu/content/products";

/**
 * Demo cart kept in localStorage so it survives page changes in the client presentation.
 * No orders or payments are processed.
 */

export type CartLine = { slug: string; size: string; qty: number };

const KEY = "mummu_cart_v1";
const EVENT = "mummu-cart";
const EMPTY = "[]";

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

function parse(raw: string): CartLine[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (l): l is CartLine =>
        typeof l === "object" &&
        l !== null &&
        typeof (l as CartLine).slug === "string" &&
        typeof (l as CartLine).size === "string" &&
        typeof (l as CartLine).qty === "number" &&
        Boolean(getProduct((l as CartLine).slug)),
    );
  } catch {
    return [];
  }
}

function write(lines: CartLine[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // storage unavailable: the cart just does not persist
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Current cart lines. Empty on the server and during hydration. */
export function useCart(): CartLine[] {
  const raw = useSyncExternalStore(subscribe, readRaw, () => EMPTY);
  return parse(raw);
}

export function addToCart(slug: string, size: string, qty: number) {
  const lines = parse(readRaw());
  const existing = lines.find((l) => l.slug === slug && l.size === size);
  if (existing) existing.qty = Math.min(existing.qty + qty, 20);
  else lines.push({ slug, size, qty: Math.min(qty, 20) });
  write(lines);
}

export function setLineQty(slug: string, size: string, qty: number) {
  const lines = parse(readRaw())
    .map((l) => (l.slug === slug && l.size === size ? { ...l, qty: Math.min(qty, 20) } : l))
    .filter((l) => l.qty > 0);
  write(lines);
}

export function removeLine(slug: string, size: string) {
  write(parse(readRaw()).filter((l) => !(l.slug === slug && l.size === size)));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

/** Slugs of products that are still missing for the bundle discount. */
export function bundleMissing(lines: CartLine[]): string[] {
  const have = new Set(lines.map((l) => l.slug));
  return products.filter((p) => !have.has(p.slug)).map((p) => p.slug);
}

export function cartTotals(lines: CartLine[], shippingCost: number = SHIPPING_COST) {
  const subtotal = lines.reduce((sum, l) => sum + (getProduct(l.slug)?.price ?? 0) * l.qty, 0);
  const discount = lines.length > 0 && bundleMissing(lines).length === 0 ? subtotal * BUNDLE_DISCOUNT : 0;
  const afterDiscount = subtotal - discount;
  const freeShipping = lines.length === 0 || afterDiscount >= FREE_SHIPPING_FROM;
  const shipping = freeShipping ? 0 : shippingCost;
  return { subtotal, discount, afterDiscount, freeShipping, shipping, total: afterDiscount + shipping };
}
