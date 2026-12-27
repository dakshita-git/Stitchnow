import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Baby, ChevronRight, Gem, Scissors, Shirt, Sparkles, Store, Zap, Ruler, Flower2,
  ShieldCheck, MessageCircle, PackageCheck, ImageUp, CreditCard, BadgeCheck,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import SectionHeading from "../components/ui/SectionHeading";
import BoutiqueCard from "../components/ui/BoutiqueCard";

import heroSmall from "../assets/images/hero-700.webp";
import heroLarge from "../assets/images/hero-1400.webp";
import blouse from "../assets/images/service-blouse.webp";
import lehenga from "../assets/images/service-lehenga.webp";
import alterations from "../assets/images/service-alterations.webp";
import saree from "../assets/images/service-saree.webp";
import mens from "../assets/images/service-mens.webp";
import embroidery from "../assets/images/service-embroidery.webp";
import urgent from "../assets/images/service-urgent.webp";
import stepFind from "../assets/images/step-find.webp";
import stepDesign from "../assets/images/step-design.webp";
import stepBook from "../assets/images/step-book.webp";

const services = [
  { to: "/boutiques?service=blouse", name: "Bridal Blouse", icon: Gem, image: blouse },
  { to: "/boutiques?service=lehenga", name: "Lehenga", icon: Sparkles, image: lehenga },
  { to: "/boutiques?service=alterations", name: "Alterations", icon: Scissors, image: alterations },
  { to: "/boutiques?service=saree", name: "Saree Fall & Pico", icon: Ruler, image: saree, focus: "50% 70%" },
  { to: "/boutiques?service=mens", name: "Men's Tailoring", icon: Shirt, image: mens },
  { to: "/boutiques?service=embroidery", name: "Embroidery", icon: Flower2, image: embroidery },
  { to: "/boutiques?service=kids", name: "Kids Wear", icon: Baby }, // no suitably licensed photo yet: illustrated tile
  { to: "/boutiques?filter=urgent", name: "Urgent Orders", icon: Zap, image: urgent },
];

const steps = [
  { label: "Step 1", title: "Find a boutique", text: "Browse tailors and designer boutiques by city.", cta: "Browse boutiques", to: "/boutiques", image: stepFind, tone: "rose" },
  { label: "Step 2", title: "Share your design", text: "Add a reference photo, notes and measurements.", cta: "Start booking", to: "/boutiques", image: stepDesign, tone: "cream" },
  { label: "Step 3", title: "Book and track", text: "Pay online, chat, and follow every stage.", cta: "View my orders", to: "/orders", image: stepBook, tone: "lilac" },
];

const benefits = [
  { icon: ImageUp, title: "Your design", text: "Upload a reference photo with your booking" },
  { icon: CreditCard, title: "Online payment", text: "Pay through Razorpay checkout" },
  { icon: MessageCircle, title: "Direct chat", text: "Message the boutique about your order" },
  { icon: PackageCheck, title: "Order tracking", text: "See each stitching stage as it happens" },
];

const heroPoints = [
  { icon: BadgeCheck, title: "Verified badges", text: "Know who's verified" },
  { icon: Zap, title: "Urgent orders", text: "At select boutiques" },
  { icon: ShieldCheck, title: "Secure payment", text: "Via Razorpay" },
];

const byRating = (a, b) =>
  (b.rating || 0) - (a.rating || 0) ||
  (b.totalReviews || 0) - (a.totalReviews || 0) ||
  new Date(b.createdAt) - new Date(a.createdAt);

function TopBoutiques() {
  const { user } = useAuth();
  const { ids, toggle, pendingId } = useWishlist();
  const navigate = useNavigate();
  const [state, setState] = useState({ status: "loading", boutiques: [], prices: {} });
  const [attempt, setAttempt] = useState(0);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));

    // Prices are optional: a failed services request only hides the "From ₹" line.
    Promise.all([api.get("/boutiques"), api.get("/services").catch(() => ({ data: [] }))])
      .then(([boutiques, services]) => {
        const prices = {};
        for (const s of services.data) {
          const id = s.boutique?._id || s.boutique;
          if (s.price > 0 && !(prices[id] <= s.price)) prices[id] = s.price;
        }
        if (!cancelled) {
          setState({ status: "ready", boutiques: [...boutiques.data].sort(byRating).slice(0, 6), prices });
        }
      })
      .catch(() => !cancelled && setState({ status: "error", boutiques: [], prices: {} }));

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const save = async (id) => {
    if (!user) return navigate("/login");
    setSaveError("");
    try {
      await toggle(id);
    } catch (error) {
      setSaveError(error.response?.data?.message || "Could not update your wishlist. Please try again.");
    }
  };

  const { status, boutiques, prices } = state;
  const rated = boutiques.some((b) => b.rating > 0);

  return (
    <section className="home-section sn-container" aria-labelledby="top-title">
      <SectionHeading
        id="top-title"
        eyebrow={rated ? "Top boutiques" : "Boutiques"}
        title={rated ? "Our Most Loved Boutiques" : "Newest on StitchNow"}
      />

      {saveError && <p className="home-alert" role="alert">{saveError}</p>}

      {status === "loading" && (
        <div className="home-boutiques" role="status">
          <span className="sr-only">Loading boutiques</span>
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} aria-hidden="true">
              <div className="sn-shimmer home-skeleton" />
              <div className="sn-shimmer home-skeleton-line" />
              <div className="sn-shimmer home-skeleton-line home-skeleton-line--short" />
            </div>
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="sn-state" role="alert">
          <h3>Boutiques didn't load</h3>
          <p>Check your connection and try again.</p>
          <button type="button" className="sn-btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </div>
      )}

      {status === "ready" && boutiques.length === 0 && (
        <div className="sn-state">
          <Store size={32} strokeWidth={1.5} aria-hidden="true" />
          <h3>No boutiques listed yet</h3>
          <p>Run a tailoring boutique? Be the first to list it.</p>
          <Link className="sn-btn" to="/register">Join as a boutique</Link>
        </div>
      )}

      {status === "ready" && boutiques.length > 0 && (
        <>
          <div className="home-boutiques">
            {boutiques.map((boutique) => (
              <BoutiqueCard
                key={boutique._id}
                boutique={boutique}
                fromPrice={prices[boutique._id]}
                saved={ids.includes(boutique._id)}
                busy={pendingId === boutique._id}
                onToggleSave={() => save(boutique._id)}
              />
            ))}
          </div>
          <p className="home-more">
            <Link className="sn-btn sn-btn--outline" to="/boutiques">View all boutiques</Link>
          </p>
        </>
      )}
    </section>
  );
}

export default function Home() {
  const { user } = useAuth();
  const isOwner = user?.role === "boutiqueOwner" || user?.role === "boutique";

  return (
    <main className="home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="sn-container hero__inner">
          <div className="hero__copy">
            <p className="sn-eyebrow hero__eyebrow">India's tailoring marketplace</p>
            <h1 id="hero-title">
              Find your perfect <span>boutique</span>
            </h1>
            <p className="hero__lead">
              Discover tailors and designer boutiques, share your design, pay securely and track your order.
            </p>
            <Link className="sn-btn" to="/boutiques">Book Now</Link>
            <ul className="hero__points">
              {heroPoints.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span><Icon size={22} strokeWidth={1.5} aria-hidden="true" /></span>
                  <p><strong>{title}</strong>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="hero__media">
          <img
            src={heroLarge}
            srcSet={`${heroSmall} 700w, ${heroLarge} 1400w`}
            sizes="(max-width: 899px) 100vw, 52vw"
            alt="Woman wearing a tailored pink lehenga with a sheer dupatta"
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="home-section sn-container" id="services" aria-labelledby="services-title">
        <SectionHeading id="services-title" eyebrow="Tailoring services" title="What Can We Stitch for You?" />
        <ul className="home-services">
          {services.map(({ to, name, icon: Icon, image, focus }) => (
            <li key={name}>
              <Link className={`tile ${image ? "" : "tile--plain"}`} to={to}>
                {image ? (
                  <img src={image} alt="" loading="lazy" style={{ objectPosition: focus }} />
                ) : (
                  <Icon className="tile__art" strokeWidth={0.75} aria-hidden="true" />
                )}
                <span className="tile__text">
                  <Icon size={34} strokeWidth={1.25} aria-hidden="true" />
                  <strong>{name}</strong>
                  <span>Find boutiques</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="sn-container home-steps" id="how-it-works" aria-labelledby="steps-title">
        <h2 id="steps-title" className="sr-only">How it works</h2>
        {steps.map((step) => (
          <article className={`promo promo--${step.tone}`} key={step.title}>
            <div className="promo__text">
              <p className="promo__label">{step.label}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <Link className={`sn-btn ${step.tone === "lilac" ? "sn-btn--plum" : ""}`} to={step.to}>
                {step.cta}
              </Link>
            </div>
            <img src={step.image} alt="" loading="lazy" />
          </article>
        ))}
      </section>

      <TopBoutiques />

      <section className="sn-container" id="for-boutiques" aria-labelledby="owners-title">
        <div className="owners">
          <Store size={40} strokeWidth={1.25} aria-hidden="true" />
          <div>
            <h2 id="owners-title">Own a boutique?</h2>
            <p>List your services, receive bookings and update each order from your dashboard.</p>
          </div>
          <Link className="sn-btn" to={isOwner ? "/dashboard" : "/register"}>
            {isOwner ? "Go to dashboard" : "Join as a boutique"}
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <ul className="sn-container benefits">
        {benefits.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <Icon size={38} strokeWidth={1.25} aria-hidden="true" />
            <p><strong>{title}</strong>{text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
