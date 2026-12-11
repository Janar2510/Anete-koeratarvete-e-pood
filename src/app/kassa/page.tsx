import type { Metadata } from "next";
import { CheckoutView } from "@/components/sites/mummu/pages/checkout-view";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";
import { PaymentBadges } from "@/components/sites/mummu/pages/payment-badges";

export const metadata: Metadata = { title: "Kassa | MUMMU" };

export default function CheckoutPage() {
  return (
    <PageFrame tone="#b9a98e">
      <PageIntro eyebrow="Kassa" title="Vormista tellimus" />
      <CheckoutView />
      <div style={{ marginTop: "3rem" }}>
        <PaymentBadges />
      </div>
    </PageFrame>
  );
}
