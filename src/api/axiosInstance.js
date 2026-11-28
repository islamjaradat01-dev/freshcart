import axios from "axios";

export const BASE_URL = "https://ecommerce.routemisr.com";
export const TOKEN_KEY = "userToken";

const api = axios.create({ baseURL: `${BASE_URL}/api/v1` });

// The Route API expects the JWT in a header literally named "token" (not Bearer).
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.token = token;
  return config;
});

export function getErrorMessage(error, fallback = "Something went wrong, please try again") {
  const data = error?.response?.data;
  return data?.message || data?.errors?.msg || error?.message || fallback;
}

/** Builds a query string; arrays are repeated (category[in]=a&category[in]=b). */
export function buildQuery(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) value.forEach((v) => v && search.append(key, v));
    else search.append(key, value);
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export default api;
