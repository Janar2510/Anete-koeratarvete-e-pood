import Link from "next/link";
import { formatRating, ratingSummary, reviewsFor } from "@/components/sites/mummu/content/reviews";
import { ReviewCard } from "./review-card";
import { Stars } from "./stars";

export function ProductReviews({ slug }: { slug: string }) {
  const list = reviewsFor(slug);
  const { average, count } = ratingSummary(list);
  if (count === 0) return null;
  return (
    <section className="mm-reviews" id="arvustused">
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
        {list.map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
      <p className="mm-sample-note">Need on näidisarvustused esitluse jaoks. Päris arvustused lisanduvad pärast müügi algust.</p>
    </section>
  );
}
