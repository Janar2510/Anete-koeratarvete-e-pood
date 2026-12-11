/** Five-star rating drawn with SVG. Filled stars use the current text colour. */
export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="mm-stars" role="img" aria-label={`Hinnang ${rating} 5-st`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.9 3.2 1.2-6.6L2.5 9.5l6.6-.9z"
            fill={n <= Math.round(rating) ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}
