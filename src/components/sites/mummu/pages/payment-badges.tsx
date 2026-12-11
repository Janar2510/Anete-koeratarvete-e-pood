import { banks, cards, deliveryMethods } from "@/components/sites/mummu/content/products";

/** Text badges for payment and delivery options (no carrier or bank logos). */
export function PaymentBadges({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mm-pay mm-pay--compact" : "mm-pay"}>
      <div>
        <p className="mm-pay__label">Tarne</p>
        <ul className="mm-pay__list">
          {deliveryMethods.map((d) => (
            <li key={d.id}>{d.name.replace(" pakiautomaat", "")}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mm-pay__label">Pangalingid</p>
        <ul className="mm-pay__list">
          {banks.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="mm-pay__label">Kaardid</p>
        <ul className="mm-pay__list">
          {cards.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
