"use client";

import { useState } from "react";
import { products } from "@/components/sites/mummu/content/products";
import { formatRating, ratingSummary, reviews } from "@/components/sites/mummu/content/reviews";
import { ReviewCard } from "./review-card";
import { Stars } from "./stars";

export function ReviewsList() {
  const [filter, setFilter] = useState("kõik");
  const shown = filter === "kõik" ? reviews : reviews.filter((r) => r.productSlug === filter);
  const { average, count } = ratingSummary(reviews);
  return (
    <>
      <div className="mm-reviews__overall">
        <span className="mm-reviews__big">{formatRating(average)}</span>
        <div>
          <Stars rating={average} size={22} />
          <p>{count} näidisarvustust kolmele tootele</p>
        </div>
      </div>
      <div className="mm-chips" role="group" aria-label="Filtreeri toote järgi" style={{ margin: "2rem 0" }}>
        <button type="button" className="mm-chip" aria-pressed={filter === "kõik"} onClick={() => setFilter("kõik")}>
          Kõik
        </button>
        {products.map((p) => (
          <button
            key={p.slug}
            type="button"
            className="mm-chip"
            aria-pressed={filter === p.slug}
            onClick={() => setFilter(p.slug)}
          >
            {p.type}
          </button>
        ))}
      </div>
      <div className="mm-reviews__grid">
        {shown.map((review) => (
          <ReviewCard key={review.id} review={review} showProduct />
        ))}
      </div>
    </>
  );
}
