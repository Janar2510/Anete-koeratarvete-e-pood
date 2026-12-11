import { PageFrame, PageIntro } from "./page-frame";
import type { Policy } from "@/components/sites/mummu/content/policies";

export function PolicyPage({ policy }: { policy: Policy }) {
  return (
    <PageFrame tone="#9a8c72">
      <PageIntro eyebrow="Teave" title={policy.title} lede={policy.lede} />
      <article className="mm-cream mm-policy">
        <span className="mm-policy__draft">Mustand</span>
        {policy.sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.paragraphs?.map((text) => <p key={text}>{text}</p>)}
            {section.list ? (
              <ul>
                {section.list.map((item) => <li key={item}>{item}</li>)}
              </ul>
            ) : null}
          </section>
        ))}
      </article>
    </PageFrame>
  );
}
