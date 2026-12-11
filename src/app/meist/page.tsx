/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */
import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame, PageIntro } from "@/components/sites/mummu/pages/page-frame";

export const metadata: Metadata = {
  title: "Meist | MUMMU",
  description: "MUMMU on koeratarvete e-pood: kaelarihmad, jalutusrihmad ja rakmed igapäevaseks kasutamiseks.",
};

export default function AboutPage() {
  return (
    <PageFrame tone="#9a8c72">
      <PageIntro
        eyebrow="Meist"
        title="Asjad, mida koer kannab iga päev"
        lede="MUMMU on koeratarvete e-pood. Valik on väike ja iga toode on mõeldud igapäevaseks kasutamiseks."
      />
      <div className="mm-split">
        <div className="mm-split__media">
          <img src="/sites/mummu/assets/hero-retriever-1440w.jpg" alt="Kuldne retriiver linase kaelarihmaga" loading="lazy" />
        </div>
        <div>
          <h2>Vaiksed värvid, looduslikud kangad</h2>
          <p>
            Valime kangad ja toonid nii, et need sobiksid igale koerale ja ei väsitaks silma. Beež linane,
            salveiroheline puuvill ja tolmuroosa polster käivad omavahel kokku, nii et saad kaelarihma,
            rihma ja rakmed ühest sarjast.
          </p>
          <p>Metallosad on messingist. Need on tugevad ja vananevad ilusasti.</p>
        </div>
      </div>
      <div className="mm-split mm-split--flip">
        <div className="mm-split__media">
          <img src="/sites/mummu/assets/lines-2.webp" alt="Kaks koera kõrvuti istumas" loading="lazy" />
        </div>
        <div>
          <h2>Aitame suuruse valida</h2>
          <p>
            Kui ei ole kindel, kas koerale sobib S, M või L, kirjuta meile. Küsime mõõdud ja soovitame
            sobiva suuruse enne, kui tellid.
          </p>
          <p style={{ marginTop: "1.6rem" }}>
            <Link href="/kontakt" className="mm-btn">
              Kirjuta meile
            </Link>
          </p>
        </div>
      </div>
      <div className="mm-facts">
        <div className="mm-fact">
          <h3>Materjalid</h3>
          <p>Linane kangas, punutud puuvillaköis ja messingist metallosad.</p>
        </div>
        <div className="mm-fact">
          <h3>Värvid</h3>
          <p>Kolm tooni, mis sobivad omavahel kokku: beež, salveiroheline ja tolmuroosa.</p>
        </div>
        <div className="mm-fact">
          <h3>Suurused</h3>
          <p>Kaelarihm ja rakmed on suurustes S, M ja L. Jalutusrihm on kolmes pikkuses.</p>
        </div>
      </div>
    </PageFrame>
  );
}
