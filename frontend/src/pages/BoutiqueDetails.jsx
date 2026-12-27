import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Clock3, Heart, MapPin, Phone, Scissors, Star, Zap } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import ImageWithFallback from "../components/ImageWithFallback";
import { Alert, Skeletons, State } from "../components/ui/Feedback";
import { isStockImage, money } from "../utils/catalog";

export default function BoutiqueDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { ids, toggle, pendingId } = useWishlist();
  const navigate = useNavigate();

  const [boutique, setBoutique] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const [boutiqueResponse, serviceResponse, reviewResponse] = await Promise.all([
          api.get(`/boutiques/${id}`),
          api.get("/services", { params: { boutique: id } }),
          api.get(`/reviews/${id}`),
        ]);
        setBoutique(boutiqueResponse.data);
        setServices(serviceResponse.data);
        setReviews(reviewResponse.data);
        setSelectedService(serviceResponse.data[0] || null);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load boutique details. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  const save = async () => {
    if (!user) return navigate("/login");
    setSaveError("");
    try {
      await toggle(id);
    } catch {
      setSaveError("Could not update your wishlist. Please try again.");
    }
  };

  if (loading) {
    return (
      <main className="sn-page sn-container">
        <Skeletons count={3} className="sk-block" label="Loading boutique" />
      </main>
    );
  }

  if (error || !boutique) {
    return (
      <main className="sn-page sn-container">
        <State title="Could not open this boutique" action={<Link className="sn-btn" to="/boutiques">Back to boutiques</Link>}>
          {error || "This boutique may no longer exist."}
        </State>
      </main>
    );
  }

  const saved = ids.includes(boutique._id);

  return (
    <main className="sn-container sn-page">
      <Link className="back-link" to="/boutiques">
        <ArrowLeft size={18} aria-hidden="true" /> All boutiques
      </Link>

      <section className="detail-hero">
        <div className="detail-hero__media">
          <ImageWithFallback src={isStockImage(boutique.image) ? undefined : boutique.image} alt={boutique.name} />
        </div>
        <div className="detail-hero__info">
          <h1>{boutique.name}</h1>
          <ul className="facts">
            <li>
              <Star size={18} className="sn-card__star" aria-hidden="true" />
              {boutique.rating > 0 ? `${boutique.rating.toFixed(1)} rating${boutique.totalReviews ? ` (${boutique.totalReviews})` : ""}` : "New on StitchNow"}
            </li>
            {boutique.isVerified && (
              <li className="sn-card__verified"><BadgeCheck size={18} aria-hidden="true" /> Verified boutique</li>
            )}
            {boutique.isAvailableForUrgentOrders && (
              <li className="facts__urgent"><Zap size={18} aria-hidden="true" /> Takes urgent orders</li>
            )}
          </ul>
          <p>{boutique.description}</p>
          <ul className="contact">
            <li><MapPin size={18} aria-hidden="true" /> {boutique.address}, {boutique.city}</li>
            <li><Phone size={18} aria-hidden="true" /> <a href={`tel:${boutique.phone}`}>{boutique.phone}</a></li>
          </ul>
          <button type="button" className="sn-btn sn-btn--outline heart-btn" aria-pressed={saved} disabled={pendingId === boutique._id} onClick={save}>
            <Heart size={18} aria-hidden="true" /> {saved ? "Saved" : "Save"}
          </button>
          <Alert>{saveError}</Alert>
        </div>
      </section>

      <div className="split">
        <div className="stack">
          <section aria-labelledby="services-h">
            <h2 id="services-h" className="section-title">Choose a service</h2>
            {services.length === 0 ? (
              <State icon={Scissors} title="No services yet">This boutique hasn't added tailoring services. Please check back later.</State>
            ) : (
              <fieldset className="options">
                <legend className="sr-only">Services</legend>
                {services.map((service) => (
                  <label className="option" key={service._id}>
                    <input type="radio" name="service" checked={selectedService?._id === service._id} onChange={() => setSelectedService(service)} />
                    <span className="option__main">
                      <strong>{service.name}</strong>
                      {service.category && <small>{service.category}</small>}
                      {service.description && <span>{service.description}</span>}
                      <span className="option__meta">
                        <Clock3 size={14} aria-hidden="true" /> Ready in {service.deliveryDays} day{service.deliveryDays > 1 ? "s" : ""}
                      </span>
                    </span>
                    <span className="option__price">
                      <strong>{money(service.price)}</strong>
                      {service.urgentPrice > 0 && <small>Urgent {money(service.urgentPrice)}</small>}
                    </span>
                  </label>
                ))}
              </fieldset>
            )}
          </section>

          <section aria-labelledby="reviews-h">
            <h2 id="reviews-h" className="section-title">Reviews</h2>
            {reviews.length === 0 ? (
              <State icon={Star} title="No reviews yet">You can review a boutique from My Orders once your order is delivered.</State>
            ) : (
              <ul className="reviews">
                {reviews.slice(0, 4).map((review) => (
                  <li className="panel" key={review._id}>
                    <p className="reviews__head">
                      <strong>{review.customer?.name || "Customer"}</strong>
                      <span aria-label={`${review.rating} out of 5 stars`}>
                        <Star size={14} className="sn-card__star" aria-hidden="true" /> {review.rating}
                      </span>
                    </p>
                    <p>{review.comment || "Great experience!"}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="book-bar panel" aria-label="Your selection">
          <div>
            <p>{selectedService?.name || "No service selected"}</p>
            {selectedService && <strong>{money(selectedService.price)}</strong>}
          </div>
          {selectedService ? (
            <Link className="sn-btn" to={`/book/${boutique._id}/${selectedService._id}`}>Book Now</Link>
          ) : (
            <button type="button" className="sn-btn" disabled>No service available</button>
          )}
          <small>Upload your design, chat with the boutique and track your order.</small>
        </aside>
      </div>
    </main>
  );
}
