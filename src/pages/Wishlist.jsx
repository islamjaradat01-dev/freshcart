import { useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiTrash2 } from "react-icons/fi";
import { Breadcrumb, PageTitle } from "../components/ui/Common";
import EmptyState from "../components/ui/EmptyState";
import Loader, { Spinner } from "../components/ui/Loader";
import RatingStars from "../components/ui/RatingStars";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { discountPercent, formatPrice } from "../utils/helpers";

export default function Wishlist() {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [busy, setBusy] = useState({});

  const run = async (id, kind, action) => {
    setBusy((b) => ({ ...b, [id]: kind }));
    await action();
    setBusy((b) => ({ ...b, [id]: null }));
  };

  const moveToCart = (id) =>
    run(id, "cart", async () => {
      const ok = await addToCart(id);
      if (ok) await removeFromWishlist(id, { silent: true });
    });

  if (loading && !items.length) return <Loader fullPage />;

  return (
    <>
      <PageTitle title="Wishlist" />
      <section className="container-x py-8">
        <Breadcrumb items={[{ label: "Wishlist" }]} />
        <h1 className="mt-4 flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
          <FiHeart className="text-red-500" /> My Wishlist
        </h1>
        <p className="mt-1 text-sm text-gray-500">{items.length} saved item(s)</p>

        <div className="mt-8">
          {items.length === 0 ? (
            <EmptyState
              icon={FiHeart}
              title="Your wishlist is empty"
              text="Tap the heart on any product to save it here for later."
              actionLabel="Explore Products"
              actionTo="/products"
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => {
                const discount = discountPercent(p.price, p.priceAfterDiscount);
                return (
                  <article key={p._id} className="card flex gap-4 p-4">
                    <Link to={`/products/${p._id}`} className="shrink-0">
                      <img src={p.imageCover} alt={p.title} className="h-28 w-28 rounded-lg bg-gray-50 object-contain" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <p className="text-xs text-gray-400">{p.category?.name}</p>
                      <Link to={`/products/${p._id}`} className="line-clamp-2 text-sm font-semibold hover:text-green-700">
                        {p.title}
                      </Link>
                      <div className="mt-1">
                        <RatingStars value={p.ratingsAverage} size={12} />
                      </div>
                      <p className="mt-1 font-bold text-green-600">
                        {formatPrice(p.priceAfterDiscount ?? p.price)}
                        {discount > 0 && <span className="ml-2 text-xs font-normal text-gray-400 line-through">{formatPrice(p.price)}</span>}
                      </p>
                      <div className="mt-auto flex gap-2 pt-3">
                        <button onClick={() => moveToCart(p._id)} disabled={Boolean(busy[p._id])} className="btn-primary flex-1 !px-3 !py-2 !text-xs">
                          {busy[p._id] === "cart" ? <Spinner /> : <FiShoppingCart />} Move to cart
                        </button>
                        <button
                          onClick={() => run(p._id, "remove", () => removeFromWishlist(p._id))}
                          disabled={Boolean(busy[p._id])}
                          className="btn border border-red-200 !px-3 !py-2 text-red-500 hover:bg-red-50"
                          aria-label="Remove from wishlist"
                        >
                          {busy[p._id] === "remove" ? <Spinner /> : <FiTrash2 />}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
