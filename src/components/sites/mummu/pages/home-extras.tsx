import Link from "next/link";
import { bestSellers } from "@/components/sites/mummu/content/products";
import { formatRating, ratingSummary, reviews } from "@/components/sites/mummu/content/reviews";
import "@/components/sites/mummu/styles/pages.css";
import { ProductCard } from "./product-card";
import { ReviewCard } from "./review-card";
import { Stars } from "./stars";
import { UpcomingSection } from "./upcoming-section";

/** Best sellers, upcoming products and reviews, shown under the home page story. */
export function HomeExtras() {
  const { average, count } = ratingSummary(reviews);
  return (
    <div className="mm-page mm-home" style={{ background: "#b9a98e" }}>
      <div className="mm-wrap">
        <section>
          <p className="mm-eyebrow">Lemmikud</p>
          <h2 className="mm-title mm-title--md">Enim müüdud</h2>
          <div className="mm-grid mm-grid--two" style={{ marginTop: "2.4rem" }}>
            {bestSellers().map((p, i) => (
              <ProductCard key={p.slug} product={p} badge={`Nr ${i + 1}`} />
            ))}
          </div>
        </section>
        <div style={{ marginTop: "clamp(4rem, 8vw, 8rem)" }}>
          <UpcomingSection />
        </div>
        <section className="mm-reviews" style={{ marginTop: "clamp(4rem, 8vw, 8rem)" }}>
          <div className="mm-reviews__head">
            <div>
              <h2>Arvustused</h2>
              <p className="mm-reviews__sum">
                <Stars rating={average} size={20} />
                <span>
                  {formatRating(average)} 5-st · {count} näidisarvustust
                </span>
              </p>
            </div>
            <Link href="/arvustused" className="mm-link">
              Kõik arvustused
            </Link>
          </div>
          <div className="mm-reviews__grid">
            {reviews.slice(0, 3).map((r) => (
              <ReviewCard key={r.id} review={r} showProduct />
            ))}
          </div>
          <p className="mm-sample-note">Need on näidisarvustused esitluse jaoks.</p>
        </section>
      </div>
    </div>
  );
}
