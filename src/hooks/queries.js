import { useQuery, keepPreviousData } from "@tanstack/react-query";
import * as catalog from "../api/catalog.api";
import * as shop from "../api/shop.api";

export const useProducts = (params = {}, options = {}) =>
  useQuery({
    queryKey: ["products", params],
    queryFn: () => catalog.getProducts(params),
    placeholderData: keepPreviousData,
    ...options,
  });

export const useProduct = (id) =>
  useQuery({ queryKey: ["product", id], queryFn: () => catalog.getProduct(id), enabled: Boolean(id) });

export const useCategories = (params = {}) =>
  useQuery({ queryKey: ["categories", params], queryFn: () => catalog.getCategories(params) });

export const useCategory = (id) =>
  useQuery({ queryKey: ["category", id], queryFn: () => catalog.getCategory(id), enabled: Boolean(id) });

export const useCategorySubcategories = (id) =>
  useQuery({
    queryKey: ["category-subcategories", id],
    queryFn: () => catalog.getCategorySubcategories(id),
    enabled: Boolean(id),
  });

export const useBrands = (params = {}) =>
  useQuery({
    queryKey: ["brands", params],
    queryFn: () => catalog.getBrands(params),
    placeholderData: keepPreviousData,
  });

export const useBrand = (id) =>
  useQuery({ queryKey: ["brand", id], queryFn: () => catalog.getBrand(id), enabled: Boolean(id) });

export const useReviews = (productId) =>
  useQuery({
    queryKey: ["reviews", productId],
    queryFn: () => catalog.getProductReviews(productId),
    enabled: Boolean(productId),
  });

export const useAddresses = (enabled = true) =>
  useQuery({ queryKey: ["addresses"], queryFn: shop.getAddresses, enabled });

export const useOrders = (userId) =>
  useQuery({
    queryKey: ["orders", userId],
    queryFn: () => shop.getUserOrders(userId),
    enabled: Boolean(userId),
    staleTime: 0,
  });
