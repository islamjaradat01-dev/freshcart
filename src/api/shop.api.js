import api, { BASE_URL } from "./axiosInstance";

// Cart
export const getCart = () => api.get("/cart").then((r) => r.data);
export const addToCart = (productId) => api.post("/cart", { productId }).then((r) => r.data);
export const updateCartItem = (productId, count) => api.put(`/cart/${productId}`, { count }).then((r) => r.data);
export const removeCartItem = (productId) => api.delete(`/cart/${productId}`).then((r) => r.data);
export const clearCart = () => api.delete("/cart").then((r) => r.data);
export const applyCoupon = (couponName) =>
  api.put(`${BASE_URL}/api/v2/cart/applyCoupon`, { couponName }).then((r) => r.data);

// Wishlist
export const getWishlist = () => api.get("/wishlist").then((r) => r.data);
export const addToWishlist = (productId) => api.post("/wishlist", { productId }).then((r) => r.data);
export const removeFromWishlist = (productId) => api.delete(`/wishlist/${productId}`).then((r) => r.data);

// Addresses
export const getAddresses = () => api.get("/addresses").then((r) => r.data.data ?? []);
export const getAddress = (id) => api.get(`/addresses/${id}`).then((r) => r.data.data);
export const addAddress = (values) => api.post("/addresses", values).then((r) => r.data);
export const removeAddress = (id) => api.delete(`/addresses/${id}`).then((r) => r.data);

// Orders
export const createCashOrder = (cartId, shippingAddress) =>
  api.post(`/orders/${cartId}`, { shippingAddress }).then((r) => r.data);
export const createCheckoutSession = (cartId, shippingAddress) =>
  api
    .post(`/orders/checkout-session/${cartId}?url=${encodeURIComponent(window.location.origin)}`, { shippingAddress })
    .then((r) => r.data);
export const getUserOrders = (userId) => api.get(`/orders/user/${userId}`).then((r) => r.data);
