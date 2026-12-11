import { getProduct } from "@/components/sites/mummu/content/products";
import type { Review } from "@/components/sites/mummu/content/reviews";
import { Stars } from "./stars";

export function ReviewCard({ review, showProduct = false }: { review: Review; showProduct?: boolean }) {
  const product = getProduct(review.productSlug);
  return (
    <article className="mm-review">
      <div className="mm-review__top">
        <Stars rating={review.rating} />
        <span className="mm-review__sample">Näidisarvustus</span>
      </div>
      <h3 className="mm-review__title">{review.title}</h3>
      <p className="mm-review__body">{review.body}</p>
      <p className="mm-review__by">
        {review.author}
        {showProduct && product ? ` · ${product.name}` : ""}
      </p>
    </article>
  );
}
