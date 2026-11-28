import { useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiEye, FiPlus } from "react-icons/fi";
import { FaHeart } from "react-icons/fa6";
import RatingStars from "./RatingStars";
import { Spinner } from "./Loader";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { discountPercent, formatPrice } from "../../utils/helpers";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [wishing, setWishing] = useState(false);

  const { _id, title, imageCover, price, priceAfterDiscount, ratingsAverage, ratingsQuantity, category } = product;
  const discount = discountPercent(price, priceAfterDiscount);
  const liked = isInWishlist(_id);

  const handleAdd = async () => {
    setAdding(true);
    await addToCart(_id);
    setAdding(false);
  };

  const handleWish = async () => {
    setWishing(true);
    await toggleWishlist(_id);
    setWishing(false);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white p-3 transition duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg hover:shadow-green-100">
      {discount > 0 && (
        <span className="absolute left-3 top-3 z-10 rounded-md bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
          -{discount}%
        </span>
      )}
      <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
        <button
          onClick={handleWish}
          disabled={wishing}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110"
        >
          {wishing ? (
            <Spinner className="h-3.5 w-3.5 text-gray-400" />
          ) : liked ? (
            <FaHeart className="text-red-500" size={14} />
          ) : (
            <FiHeart className="text-gray-500" size={14} />
          )}
        </button>
        <Link
          to={`/products/${_id}`}
          aria-label="View product details"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-500 shadow-md transition hover:scale-110 hover:text-green-600"
        >
          <FiEye size={14} />
        </Link>
      </div>

      <Link to={`/products/${_id}`} className="block overflow-hidden rounded-lg bg-gray-50">
        <img
          src={imageCover}
          alt={title}
          loading="lazy"
          className="aspect-square w-full object-contain transition duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        <Link to={`/categories/${category?._id}`} className="text-xs text-gray-400 hover:text-green-600">
          {category?.name}
        </Link>
        <Link to={`/products/${_id}`} className="mt-0.5 line-clamp-2 min-h-10 text-sm font-semibold text-gray-800 hover:text-green-700">
          {title}
        </Link>
        <div className="mt-1.5 flex items-center gap-1.5">
          <RatingStars value={ratingsAverage} size={12} />
          <span className="text-xs text-gray-400">({ratingsQuantity})</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div className="leading-tight">
            <p className="text-base font-bold text-green-600">{formatPrice(priceAfterDiscount ?? price)}</p>
            {discount > 0 && <p className="text-xs text-gray-400 line-through">{formatPrice(price)}</p>}
          </div>
          <button
            onClick={handleAdd}
            disabled={adding}
            aria-label="Add to cart"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-white shadow transition hover:scale-110 hover:bg-green-700 disabled:opacity-70"
          >
            {adding ? <Spinner className="h-4 w-4" /> : <FiPlus size={18} />}
          </button>
        </div>
      </div>
    </article>
  );
}
