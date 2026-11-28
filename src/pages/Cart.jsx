import { useState } from "react";
import { Link } from "react-router-dom";
import { FiTrash2, FiShoppingCart, FiArrowLeft, FiTag, FiLock } from "react-icons/fi";
import { Breadcrumb, PageTitle } from "../components/ui/Common";
import QuantityStepper from "../components/ui/QuantityStepper";
import EmptyState from "../components/ui/EmptyState";
import Loader, { Spinner } from "../components/ui/Loader";
import { ConfirmModal } from "../components/ui/Modal";
import { useCart } from "../context/CartContext";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "../utils/helpers";

export default function Cart() {
  const { products, numOfCartItems, totalCartPrice, loading, updateCount, removeItem, clearCart, applyCoupon } = useCart();
  const [busy, setBusy] = useState({});
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [applying, setApplying] = useState(false);

  const run = async (id, action) => {
    setBusy((b) => ({ ...b, [id]: true }));
    await action();
    setBusy((b) => ({ ...b, [id]: false }));
  };

  const handleClear = async () => {
    setClearing(true);
    await clearCart();
    setClearing(false);
    setConfirmClear(false);
  };

  const handleCoupon = async (e) => {
    e.preventDefault();
    if (!coupon.trim()) return;
    setApplying(true);
    await applyCoupon(coupon.trim());
    setApplying(false);
  };

  if (loading && !products.length) return <Loader fullPage />;

  const itemsCount = products.reduce((s, p) => s + p.count, 0);
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - totalCartPrice);

  return (
    <>
      <PageTitle title="Shopping Cart" />
      <section className="container-x py-8">
        <Breadcrumb items={[{ label: "Shopping Cart" }]} />
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
              <FiShoppingCart className="text-green-600" /> Shopping Cart
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              You have <strong className="text-gray-800">{numOfCartItems}</strong> product(s) in your cart
            </p>
          </div>
          {products.length > 0 && (
            <button onClick={() => setConfirmClear(true)} className="btn border border-red-200 !py-2 text-red-500 hover:bg-red-50">
              <FiTrash2 /> Clear cart
            </button>
          )}
        </div>

        {products.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={FiShoppingCart}
              title="Your cart is empty"
              text="Looks like you haven't added anything yet. Start exploring our products!"
              actionLabel="Start Shopping"
              actionTo="/products"
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {remainingForFree > 0 ? (
                <div className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
                  Add <strong>{formatPrice(remainingForFree)}</strong> more to get <strong>free shipping</strong>!
                </div>
              ) : (
                <div className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
                  ðŸŽ‰ Your order qualifies for free shipping!
                </div>
              )}
              {products.map((item) => {
                const p = item.product;
                const id = p?._id;
                return (
                  <div key={item._id ?? id} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <Link to={`/products/${id}`} className="shrink-0">
                      <img src={p?.imageCover} alt={p?.title} className="h-24 w-24 rounded-lg bg-gray-50 object-contain" />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-gray-400">{p?.category?.name}</p>
                      <Link to={`/products/${id}`} className="line-clamp-2 font-semibold text-gray-800 hover:text-green-700">
                        {p?.title}
                      </Link>
                      <p className="mt-1 text-sm text-gray-500">
                        Unit price: <span className="font-semibold text-green-600">{formatPrice(item.price)}</span>
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <QuantityStepper
                        size="sm"
                        value={item.count}
                        loading={busy[id]}
                        max={p?.quantity || 999}
                        onChange={(c) => run(id, () => updateCount(id, c))}
                      />
                      <p className="w-28 text-right font-bold text-gray-900">{formatPrice(item.price * item.count)}</p>
                      <button
                        onClick={() => run(id, () => removeItem(id))}
                        disabled={busy[id]}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                );
              })}
              <Link to="/products" className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 hover:underline">
                <FiArrowLeft /> Continue shopping
              </Link>
            </div>

            <aside className="card h-fit p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold">Order Summary</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Items ({itemsCount})</dt>
                  <dd className="font-medium">{formatPrice(totalCartPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Shipping</dt>
                  <dd className="font-medium text-green-600">Free</dd>
                </div>
                <div className="flex justify-between border-t border-gray-100 pt-3 text-base">
                  <dt className="font-bold">Total</dt>
                  <dd className="font-extrabold text-green-600">{formatPrice(totalCartPrice)}</dd>
                </div>
              </dl>
              <form onSubmit={handleCoupon} className="mt-5 flex gap-2">
                <div className="relative flex-1">
                  <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Coupon code"
                    className="input pl-9"
                    aria-label="Coupon code"
                  />
                </div>
                <button type="submit" disabled={applying} className="btn-outline !px-4">
                  {applying ? <Spinner /> : "Apply"}
                </button>
              </form>
              <Link to="/checkout" className="btn-primary mt-5 w-full !py-3">
                <FiLock /> Proceed to Checkout
              </Link>
              <p className="mt-3 text-center text-xs text-gray-400">Secure checkout Â· Cash or card</p>
            </aside>
          </div>
        )}
      </section>

      <ConfirmModal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={handleClear}
        loading={clearing}
        title="Clear your cart?"
        text="All products will be removed from your cart. This can't be undone."
        confirmLabel="Clear cart"
      />
    </>
  );
}
