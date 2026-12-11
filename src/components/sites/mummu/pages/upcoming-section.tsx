/* eslint-disable @next/next/no-img-element -- plain <img>, same as the rest of the site */
import { upcoming } from "@/components/sites/mummu/content/products";
import { NotifyForm } from "./notify-form";

export function UpcomingSection({ title = "Saabuvad tooted", lede }: { title?: string; lede?: string }) {
  return (
    <section className="mm-upcoming">
      <div className="mm-upcoming__head">
        <div>
          <h2>{title}</h2>
          <p>{lede ?? "Need tooted jõuavad poodi varsti. Jäta e-post ja anname teada, kui need saadaval on."}</p>
        </div>
        <NotifyForm />
      </div>
      <div className="mm-grid">
        {upcoming.map((item) => (
          <div className="mm-card" key={item.slug}>
            <div className="mm-card__panel" style={{ "--tint": "#cdbfa5" } as React.CSSProperties}>
              <img className="mm-card__fill" src={item.image.src} alt={item.image.alt} loading="lazy" />
              <span className="mm-badge">Tuleb varsti</span>
            </div>
            <div className="mm-card__meta">
              <h3 className="mm-card__name">{item.name}</h3>
              <span className="mm-card__price">{item.eta}</span>
            </div>
            <p className="mm-card__tag">{item.tagline}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
