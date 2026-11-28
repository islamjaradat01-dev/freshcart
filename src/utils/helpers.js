export const FREE_SHIPPING_THRESHOLD = 500;

export const formatPrice = (value) => `${Number(value ?? 0).toLocaleString("en-US")} EGP`;

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : "";

export const discountPercent = (price, priceAfterDiscount) =>
  priceAfterDiscount && priceAfterDiscount < price ? Math.round(((price - priceAfterDiscount) / price) * 100) : 0;

export const finalPrice = (product) => product?.priceAfterDiscount ?? product?.price ?? 0;
