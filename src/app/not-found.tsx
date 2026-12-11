import Link from "next/link";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";

export default function NotFound() {
  return (
    <PageFrame tone="#b9a98e">
      <PageIntro eyebrow="404" title="Seda lehte ei leitud" lede="Link võib olla vana või lehte ei ole veel tehtud." />
      <Link href="/" className="mm-btn mm-btn--solid">
        Tagasi avalehele
      </Link>
    </PageFrame>
  );
}
