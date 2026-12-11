import type { ReactNode } from "react";
import { SiteShell } from "@/components/sites/mummu/shell/site-shell";
import "@/components/sites/mummu/styles/pages.css";

/** Wraps an inner page in the site chrome with a tinted background. */
export function PageFrame({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <SiteShell>
      <div className="mm-page" style={{ background: tone }}>
        <div className="mm-wrap">{children}</div>
      </div>
    </SiteShell>
  );
}

export function PageIntro({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mm-intro">
      <p className="mm-eyebrow">{eyebrow}</p>
      <h1 className="mm-title">{title}</h1>
      {lede ? <p className="mm-lede">{lede}</p> : null}
    </header>
  );
}
