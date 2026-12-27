import { Link } from "react-router-dom";
import { BadgeCheck, Heart, MapPin, Star, Zap } from "lucide-react";
import placeholder from "../../assets/images/boutique-placeholder.webp";
import { isStockImage, money } from "../../utils/catalog";

export default function BoutiqueCard({ boutique, fromPrice, description, saved, busy, onToggleSave }) {
  const { _id, name, city, image, rating, isVerified, isAvailableForUrgentOrders } = boutique;
  const src = isStockImage(image) ? placeholder : image;

  return (
    <article className="sn-card">
      <div className="sn-card__media">
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = placeholder;
          }}
        />
        {isAvailableForUrgentOrders && (
          <span className="sn-card__flag">
            <Zap size={12} aria-hidden="true" /> Urgent orders
          </span>
        )}
      </div>

      <button
        type="button"
        className="sn-icon-btn sn-card__heart"
        aria-pressed={saved}
        aria-label={`Save ${name} to wishlist`}
        disabled={busy}
        onClick={onToggleSave}
      >
        <Heart size={20} strokeWidth={1.75} />
      </button>

      <div className="sn-card__body">
        <h3 className="sn-card__name">
          <Link to={`/boutiques/${_id}`}>{name}</Link>
        </h3>
        <p className="sn-card__meta">
          <span>
            <MapPin size={14} aria-hidden="true" /> {city}
          </span>
          <span>
            {rating > 0 ? (
              <>
                <Star size={14} className="sn-card__star" aria-hidden="true" />
                <span className="sr-only">Rated </span>
                {rating.toFixed(1)}
                {boutique.totalReviews > 0 && ` (${boutique.totalReviews})`}
              </>
            ) : (
              "New"
            )}
          </span>
          {isVerified && (
            <span className="sn-card__verified">
              <BadgeCheck size={14} aria-hidden="true" /> Verified
            </span>
          )}
        </p>
        {description && <p className="sn-card__desc">{description}</p>}
        {fromPrice > 0 && <p className="sn-card__price">From {money(fromPrice)}</p>}
      </div>
    </article>
  );
}
