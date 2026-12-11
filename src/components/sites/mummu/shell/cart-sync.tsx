"use client";

import { useEffect } from "react";
import { cartCount, useCart } from "@/lib/cart";

/** Pushes the cart item count into the navigation badge (see window.__updateCartCount in site-nav). */
export function CartSync() {
  const count = cartCount(useCart());
  useEffect(() => {
    window.__updateCartCount?.(count);
    const id = window.setTimeout(() => window.__updateCartCount?.(count), 400);
    return () => window.clearTimeout(id);
  }, [count]);
  return null;
}
