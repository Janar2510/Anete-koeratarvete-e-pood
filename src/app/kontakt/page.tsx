import type { Metadata } from "next";
import { shellContent } from "@/components/sites/mummu/content/shell";
import { ContactForm } from "@/components/sites/mummu/pages/contact-form";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";

export const metadata: Metadata = { title: "Kontakt | MUMMU" };

export default function ContactPage() {
  const { phone, email } = shellContent.menuOverlay.contact;
  return (
    <PageFrame tone="#a89b82">
      <PageIntro
        eyebrow="Kontakt"
        title="Kirjuta meile"
        lede="Küsi suuruse, tarne või tellimuse kohta. Vastame tavaliselt ühe tööpäeva jooksul."
      />
      <div className="mm-contact">
        <div className="mm-cream">
          <dl className="mm-contact__list">
            <div>
              <dt>E-post</dt>
              <dd><a href={email.href}>{email.label}</a></dd>
            </div>
            <div>
              <dt>Telefon</dt>
              <dd><a href={phone.href}>{phone.label}</a></dd>
            </div>
          </dl>
        </div>
        <div className="mm-cream">
          <ContactForm />
        </div>
      </div>
    </PageFrame>
  );
}
