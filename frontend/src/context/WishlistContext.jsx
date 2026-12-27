import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import api from "../services/api";

const WishlistContext = createContext();

/* Shared wishlist state so the header count and the hearts stay in step.
   Refetches on navigation to pick up changes made by pages with their own state. */
export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [ids, setIds] = useState([]);
  const [pendingId, setPendingId] = useState("");

  useEffect(() => {
    if (!user) return setIds([]);
    let cancelled = false;
    api
      .get("/wishlist")
      .then(({ data }) => !cancelled && setIds((data || []).map((b) => b._id)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, pathname]);

  const toggle = async (boutiqueId) => {
    setPendingId(boutiqueId);
    try {
      const { data } = await api.post(`/wishlist/${boutiqueId}`);
      setIds((data.wishlist || []).map((b) => b._id));
    } finally {
      setPendingId("");
    }
  };

  return (
    <WishlistContext.Provider value={{ ids, toggle, pendingId }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
