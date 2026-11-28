import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import * as shop from "../api/shop.api";
import { getErrorMessage } from "../api/axiosInstance";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const EMPTY = { cartId: null, numOfCartItems: 0, products: [], totalCartPrice: 0 };

export function CartProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const fromResponse = (res) => ({
    cartId: res?.cartId ?? res?.data?._id ?? null,
    numOfCartItems: res?.numOfCartItems ?? res?.data?.products?.length ?? 0,
    products: res?.data?.products ?? [],
    totalCartPrice: res?.data?.totalCartPrice ?? 0,
  });

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await shop.getCart();
      setCart(fromResponse(res));
    } catch {
      // The API answers with an error when the user has no cart yet.
      setCart(EMPTY);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) fetchCart();
    else setCart(EMPTY);
  }, [isLoggedIn, fetchCart]);

  // Some endpoints return products as plain ids; refetch in that case to get full product data.
  const applyResponse = useCallback(
    async (res) => {
      const products = res?.data?.products ?? [];
      if (products.length && typeof products[0].product !== "object") await fetchCart();
      else setCart(fromResponse(res));
    },
    [fetchCart]
  );

  const requireLogin = useCallback(() => {
    if (isLoggedIn) return true;
    toast.error("Please login first");
    navigate("/login", { state: { from: location } });
    return false;
  }, [isLoggedIn, navigate, location]);

  const addToCart = useCallback(
    async (productId, { silent = false } = {}) => {
      if (!requireLogin()) return false;
      try {
        const res = await shop.addToCart(productId);
        await applyResponse(res);
        if (!silent) toast.success(res?.message || "Product added to your cart");
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    },
    [requireLogin, applyResponse]
  );

  const updateCount = useCallback(
    async (productId, count) => {
      try {
        if (count < 1) {
          const res = await shop.removeCartItem(productId);
          await applyResponse(res);
          toast.success("Item removed from cart");
          return true;
        }
        const res = await shop.updateCartItem(productId, count);
        await applyResponse(res);
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    },
    [applyResponse]
  );

  const removeItem = useCallback(
    async (productId) => {
      try {
        const res = await shop.removeCartItem(productId);
        await applyResponse(res);
        toast.success("Item removed from cart");
        return true;
      } catch (err) {
        toast.error(getErrorMessage(err));
        return false;
      }
    },
    [applyResponse]
  );

  const clearCart = useCallback(async () => {
    try {
      await shop.clearCart();
      setCart(EMPTY);
      toast.success("Your cart is now empty");
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  }, []);

  const applyCoupon = useCallback(
    async (couponName) => {
      try {
        const res = await shop.applyCoupon(couponName);
        toast.success(res?.message || "Coupon applied");
        await fetchCart();
        return res;
      } catch (err) {
        toast.error(getErrorMessage(err, "This coupon is not valid"));
        return null;
      }
    },
    [fetchCart]
  );

  const getItemCount = useCallback(
    (productId) => cart.products.find((p) => (p.product?._id ?? p.product) === productId)?.count ?? 0,
    [cart.products]
  );

  const value = useMemo(
    () => ({
      ...cart,
      loading,
      fetchCart,
      addToCart,
      updateCount,
      removeItem,
      clearCart,
      applyCoupon,
      getItemCount,
      resetCart: () => setCart(EMPTY),
    }),
    [cart, loading, fetchCart, addToCart, updateCount, removeItem, clearCart, applyCoupon, getItemCount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
