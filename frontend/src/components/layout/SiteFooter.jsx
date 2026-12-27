import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "./Logo";

function Column({ title, links }) {
  return (
    <div>
      <h2>{title}</h2>
      <ul>
        {links.map(([to, label]) => (
          <li key={label}>
            <Link to={to}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SiteFooter() {
  const { user } = useAuth();
  const isOwner = user?.role === "boutiqueOwner" || user?.role === "boutique";

  return (
    <footer className="sn-footer">
      <div className="sn-container sn-footer__grid">
        <div className="sn-footer__brand">
          <Logo />
          <p className="sn-footer__about">
            Smart tailoring booking. Find a boutique, share your design and follow your order stitch by stitch.
          </p>
        </div>
        <Column
          title="Explore"
          links={[
            ["/boutiques", "Boutiques"],
            ["/#services", "Services"],
            ["/#how-it-works", "How it works"],
          ]}
        />
        <Column
          title="Your account"
          links={
            user
              ? [["/orders", "My Orders"], ["/wishlist", "Wishlist"], ["/profile", "Profile"]]
              : [["/login", "Login"], ["/register", "Join Now"]]
          }
        />
        <Column
          title="For boutiques"
          links={
            isOwner
              ? [["/dashboard", "Dashboard"], ["/add-boutique", "Add Boutique"]]
              : [["/register", "Join as a boutique"], ["/#for-boutiques", "Why list with us"]]
          }
        />
      </div>
      <div className="sn-footer__bar">
        <div className="sn-container">
          <span>© {new Date().getFullYear()} StitchNow. All rights reserved.</span>
          <span>
            Alterations photo:{" "}
            <a href="https://www.flickr.com/photos/71401718@N00/3948063605" target="_blank" rel="noreferrer">
              Wonderlane, CC BY
            </a>{" "}
            · Payments by Razorpay
          </span>
        </div>
      </div>
    </footer>
  );
}
