import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Bell, Heart, Menu, Search, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useWishlist } from "../../context/WishlistContext";
import Logo from "./Logo";

function Popover({ label, icon, badge, wide, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      ref.current.querySelector("button").focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="sn-popover-wrap" ref={ref}>
      <button
        type="button"
        className="sn-icon-btn"
        aria-expanded={open}
        aria-label={badge ? `${label}, ${badge} unread` : label}
        onClick={() => setOpen((v) => !v)}
      >
        {icon}
        {badge > 0 && (
          <span className="sn-badge" key={badge} aria-hidden="true">
            {badge}
          </span>
        )}
      </button>
      {open && (
        <div
          className={`sn-popover ${wide ? "sn-popover--wide" : ""}`}
          onClick={(e) => e.target.closest("a, .sn-logout") && setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const { user, logout, notifications } = useAuth();
  const { ids } = useWishlist();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const drawer = useRef(null);

  const isOwner = user?.role === "boutiqueOwner" || user?.role === "boutique";
  const unread = notifications?.filter((n) => !n.isRead).length || 0;

  useEffect(() => drawer.current?.close(), [pathname, hash]);

  const handleLogout = () => {
    drawer.current?.close();
    logout();
    navigate("/");
  };

  const sectionLink = (id, label) => ({
    to: `/#${id}`,
    label,
    active: pathname === "/" && hash === `#${id}`,
  });

  const links = [
    { to: "/", label: "Home", active: pathname === "/" && !hash },
    { to: "/boutiques", label: "Boutiques" },
    ...(user ? [{ to: "/orders", label: "My Orders" }] : []),
    ...(isOwner
      ? [{ to: "/dashboard", label: "Dashboard" }, { to: "/add-boutique", label: "Add Boutique" }]
      : [sectionLink("services", "Services"), sectionLink("how-it-works", "How it works")]),
    ...(!user ? [sectionLink("for-boutiques", "For boutiques")] : []),
  ];

  const navLinks = links.map(({ to, label, active }) =>
    to.includes("#") || to === "/" ? (
      <Link key={to} to={to} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined}>
        {label}
      </Link>
    ) : (
      <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "is-active" : "")}>
        {label}
      </NavLink>
    ),
  );

  return (
    <header className="sn-header">
      <div className="sn-container sn-header__row">
        <Logo />

        <nav className="sn-nav" aria-label="Main">
          {navLinks}
        </nav>

        <div className="sn-actions">
          <Link className="sn-icon-btn sn-hide-mobile" to="/boutiques" aria-label="Search boutiques">
            <Search size={22} strokeWidth={1.75} />
          </Link>

          <Popover label="Account" icon={<User size={22} strokeWidth={1.75} />}>
            {user ? (
              <>
                <Link to="/profile">Profile</Link>
                <Link to="/orders">My Orders</Link>
                <Link to="/wishlist">Wishlist</Link>
                <button type="button" className="sn-logout" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Join Now</Link>
              </>
            )}
          </Popover>

          <Link
            className="sn-icon-btn"
            to={user ? "/wishlist" : "/login"}
            aria-label={user ? `Wishlist, ${ids.length} saved` : "Log in to see your wishlist"}
          >
            <Heart size={22} strokeWidth={1.75} />
            {ids.length > 0 && (
              <span className="sn-badge" key={ids.length} aria-hidden="true">
                {ids.length}
              </span>
            )}
          </Link>

          {user && (
            <Popover label="Notifications" wide badge={unread} icon={<Bell size={22} strokeWidth={1.75} />}>
              <h2 className="sn-popover__title">Notifications</h2>
              {notifications.length === 0 ? (
                <p className="sn-popover__empty">No notifications yet.</p>
              ) : (
                notifications.map((n) => (
                  <div className="sn-note" key={n._id || n.createdAt}>
                    <strong>{n.title}</strong>
                    <p>{n.message}</p>
                    <small>{new Date(n.createdAt).toLocaleString()}</small>
                  </div>
                ))
              )}
            </Popover>
          )}

          <button
            type="button"
            className="sn-icon-btn sn-menu-toggle"
            aria-label="Open menu"
            onClick={() => drawer.current.showModal()}
          >
            <Menu size={24} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <dialog
        ref={drawer}
        className="sn-drawer"
        aria-label="Menu"
        onClick={(e) => (e.target === drawer.current || e.target.closest("a")) && drawer.current.close()}
      >
        <div className="sn-drawer__close">
          <button type="button" className="sn-icon-btn" aria-label="Close menu" onClick={() => drawer.current.close()}>
            <X size={24} strokeWidth={1.75} />
          </button>
        </div>
        <nav aria-label="Menu">
          {navLinks}
          {user ? (
            <>
              <NavLink to="/wishlist">Wishlist</NavLink>
              <NavLink to="/profile">Profile</NavLink>
              <button type="button" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Join Now</Link>
            </>
          )}
        </nav>
      </dialog>
    </header>
  );
}
