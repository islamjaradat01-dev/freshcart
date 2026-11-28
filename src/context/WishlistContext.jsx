import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import * as shop from "../api/shop.api";
import { getErrorMessage } from "../api/axiosInstance";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [ids, setIds] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    try {
      const res = await shop.getWishlist();
      const list = res?.data ?? [];
      setItems(list);
      setIds(list.map((p) => p._id));
    } catch {
      setItems([]);
      setIds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) fetchWishlist();
    else {
      setItems([]);
      setIds([]);
    }
  }, [isLoggedIn, fetchWishlist]);

  const isInWishlist = useCallback((productId) => ids.includes(productId), [ids]);

  const addToWishlist = useCallback(
    async (productId) => {
      if (!isLoggedIn) {
        toast.error("Please login first");
        navigate("/login", { state: { from: location } });
        return false;
      }
      try {
        const res = await shop.addToWishlist(productId);
        setIds(res?.data ?? [...ids, productId]);
        toast.success(res?.message || "Added to your wishlist");
        fetchWishlist();
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    },
    [isLoggedIn, navigate, location, ids, fetchWishlist]
  );

  const removeFromWishlist = useCallback(async (productId, { silent = false } = {}) => {
    try {
      const res = await shop.removeFromWishlist(productId);
      setIds(res?.data ?? []);
      setItems((prev) => prev.filter((p) => p._id !== productId));
      if (!silent) toast.success(res?.message || "Removed from your wishlist");
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  }, []);

  const toggleWishlist = useCallback(
    (productId) => (ids.includes(productId) ? removeFromWishlist(productId) : addToWishlist(productId)),
    [ids, addToWishlist, removeFromWishlist]
  );

  const value = useMemo(
    () => ({
      items,
      ids,
      count: ids.length,
      loading,
      fetchWishlist,
      isInWishlist,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    }),
    [items, ids, loading, fetchWishlist, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
}
