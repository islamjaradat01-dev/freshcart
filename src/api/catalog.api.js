import api, { buildQuery } from "./axiosInstance";

// Products
export const getProducts = (params) => api.get(`/products${buildQuery(params)}`).then((r) => r.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((r) => r.data.data);

// Categories & subcategories
export const getCategories = (params) => api.get(`/categories${buildQuery(params)}`).then((r) => r.data);
export const getCategory = (id) => api.get(`/categories/${id}`).then((r) => r.data.data);
// The nested endpoint does not always filter by category, so results are filtered here,
// falling back to the full subcategories list when the nested call returns none for this id.
export const getCategorySubcategories = async (id) => {
  const nested = await api.get(`/categories/${id}/subcategories`).then((r) => r.data.data ?? []);
  const own = nested.filter((s) => (s.category?._id ?? s.category) === id);
  if (own.length) return own;
  const all = await api.get(`/subcategories?limit=500`).then((r) => r.data.data ?? []);
  return all.filter((s) => (s.category?._id ?? s.category) === id);
};
export const getSubcategories = (params) => api.get(`/subcategories${buildQuery(params)}`).then((r) => r.data);
export const getSubcategory = (id) => api.get(`/subcategories/${id}`).then((r) => r.data.data);

// Brands
export const getBrands = (params) => api.get(`/brands${buildQuery(params)}`).then((r) => r.data);
export const getBrand = (id) => api.get(`/brands/${id}`).then((r) => r.data.data);

// Reviews
export const getProductReviews = (productId) =>
  api.get(`/products/${productId}/reviews`).then((r) => r.data.data ?? []);
export const addReview = (productId, body) => api.post(`/products/${productId}/reviews`, body).then((r) => r.data);
export const updateReview = (reviewId, body) => api.put(`/reviews/${reviewId}`, body).then((r) => r.data);
export const deleteReview = (reviewId) => api.delete(`/reviews/${reviewId}`).then((r) => r.data);
