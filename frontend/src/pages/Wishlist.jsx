import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import BoutiqueCard from "../components/ui/BoutiqueCard";
import { Alert, PageHeader, SignIn, State } from "../components/ui/Feedback";

export default function Wishlist() {
  const { user } = useAuth();
  const { toggle, pendingId } = useWishlist();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWishlist = async () => {
    try {
      setLoading(true);
      setError("");
      const { data } = await api.get("/wishlist");
      setWishlist(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load wishlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadWishlist();
  }, [user]);

  const remove = async (id) => {
    try {
      setError("");
      await toggle(id);
      setWishlist((list) => list.filter((b) => b._id !== id));
    } catch {
      setError("Could not update wishlist. Please try again.");
    }
  };

  if (!user) return <SignIn title="Log in to see your wishlist">Save boutiques and come back to them any time.</SignIn>;

  return (
    <main>
      <PageHeader title="Your" script="wishlist" lead="The boutiques you saved for later." />
      <div className="sn-container sn-page">
        <Alert>{error}</Alert>
        {loading ? (
          <div className="grid-boutiques" role="status">
            <span className="sr-only">Loading wishlist</span>
            {[0, 1, 2, 3].map((i) => <div key={i} className="sn-shimmer sk-card" aria-hidden="true" />)}
          </div>
        ) : wishlist.length === 0 ? (
          !error && (
            <State icon={Heart} title="Your wishlist is empty" action={<Link className="sn-btn" to="/boutiques">Explore boutiques</Link>}>
              Tap the heart on any boutique to save it here.
            </State>
          )
        ) : (
          <div className="grid-boutiques">
            <h2 className="sr-only">Saved boutiques</h2>
            {wishlist.map((b) => (
              <BoutiqueCard key={b._id} boutique={b} description={b.description} saved busy={pendingId === b._id} onToggleSave={() => remove(b._id)} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
