import type { Metadata } from "next";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";
import { UpcomingSection } from "@/components/sites/mummu/pages/upcoming-section";

export const metadata: Metadata = { title: "Saabuvad tooted | MUMMU" };

export default function UpcomingPage() {
  return (
    <PageFrame tone="#b9a98e">
      <PageIntro
        eyebrow="Varsti poes"
        title="Saabuvad tooted"
        lede="Kampsun, pesa ja kauss samas vaikses värvipaletis. Saabumisajad on esialgsed."
      />
      <UpcomingSection title="Tuleb varsti" lede="Jäta e-post ja anname teada, kui toode on saadaval." />
    </PageFrame>
  );
}
