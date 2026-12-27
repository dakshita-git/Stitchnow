import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Scissors } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { WishlistProvider } from "./context/WishlistContext";
import SiteHeader from "./components/layout/SiteHeader";
import SiteFooter from "./components/layout/SiteFooter";
import Toast from "./components/layout/Toast";
import { Skeletons } from "./components/ui/Feedback";

export default function App() {
  const { toast, setToast } = useAuth();
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
    // Filter changes only alter the query string and must not jump to the top.
  }, [pathname, hash, hash && key]);

  return (
    <WishlistProvider>
      <a className="skip-link" href="#content">Skip to content</a>
      <aside className="sn-announce" aria-label="Announcement">
        <Scissors size={16} aria-hidden="true" />
        <span>
          Book tailoring online<span className="sn-hide-mobile"> · Urgent stitching at select boutiques</span>
        </span>
      </aside>
      <SiteHeader />

      {toast && <Toast toast={toast} onClose={() => setToast(null)} />}

      <div id="content" tabIndex={-1}>
        <Suspense fallback={<main className="sn-page sn-container"><Skeletons className="sk-block" /></main>}>
          <Outlet />
        </Suspense>
      </div>

      <SiteFooter />
    </WishlistProvider>
  );
}
