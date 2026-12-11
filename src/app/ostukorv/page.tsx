import type { Metadata } from "next";
import { CartView } from "@/components/sites/mummu/pages/cart-view";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";

export const metadata: Metadata = { title: "Ostukorv | MUMMU" };

export default function CartPage() {
  return (
    <PageFrame tone="#b9a98e">
      <PageIntro eyebrow="Ostukorv" title="Sinu ostukorv" />
      <CartView />
    </PageFrame>
  );
}
