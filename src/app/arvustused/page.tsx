import type { Metadata } from "next";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";
import { ReviewsList } from "@/components/sites/mummu/pages/reviews-list";

export const metadata: Metadata = { title: "Arvustused | MUMMU" };

export default function ReviewsPage() {
  return (
    <PageFrame tone="#a89b82">
      <PageIntro
        eyebrow="Arvustused"
        title="Mida koeraomanikud ütlevad"
        lede="Siin on näidisarvustused esitluse jaoks. Päris arvustused lisanduvad pärast müügi algust."
      />
      <ReviewsList />
    </PageFrame>
  );
}
