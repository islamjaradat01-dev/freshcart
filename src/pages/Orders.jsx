import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPackage, FiChevronDown, FiMapPin, FiCreditCard, FiDollarSign } from "react-icons/fi";
import { Breadcrumb, PageTitle } from "../components/ui/Common";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import Loader from "../components/ui/Loader";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useOrders } from "../hooks/queries";
import { formatDate, formatPrice } from "../utils/helpers";

function StatusBadge({ ok, yes, no }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ok ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
      {ok ? yes : no}
    </span>
  );
}

function OrderCard({ order, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const isCard = order.paymentMethodType === "card";
  const items = order.cartItems ?? [];

  return (
    <article className="card overflow-hidden">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full flex-wrap items-center gap-4 p-5 text-left hover:bg-gray-50/60" aria-expanded={open}>
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
          <FiPackage size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-gray-900">Order #{order.id ?? order._id}</p>
          <p className="text-sm text-gray-500">
            {formatDate(order.createdAt)} · {items.length} item(s)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {isCard ? <FiCreditCard /> : <FiDollarSign />} {isCard ? "Card" : "Cash"}
          </span>
          <StatusBadge ok={order.isPaid} yes="Paid" no="Not paid" />
          <StatusBadge ok={order.isDelivered} yes="Delivered" no="Processing" />
        </div>
        <p className="text-lg font-extrabold text-green-600">{formatPrice(order.totalOrderPrice)}</p>
        <FiChevronDown className={`text-gray-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5">
          <div className="grid gap-6 md:grid-cols-[1fr_280px]">
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item._id} className="flex items-center gap-3">
                  <Link to={`/products/${item.product?._id}`}>
                    <img src={item.product?.imageCover} alt="" className="h-16 w-16 rounded-lg bg-gray-50 object-contain" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link to={`/products/${item.product?._id}`} className="line-clamp-1 text-sm font-semibold hover:text-green-700">
                      {item.product?.title}
                    </Link>
                    <p className="text-xs text-gray-500">
                      {item.count} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(item.count * item.price)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-4 rounded-xl bg-gray-50 p-4 text-sm">
              <div>
                <p className="flex items-center gap-1.5 font-semibold">
                  <FiMapPin className="text-green-600" /> Shipping address
                </p>
                <p className="mt-1 text-gray-600">{order.shippingAddress?.details}</p>
                <p className="text-gray-600">
                  {order.shippingAddress?.city} · {order.shippingAddress?.phone}
                </p>
              </div>
              <dl className="space-y-1 border-t border-gray-200 pt-3">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Shipping</dt>
                  <dd>{formatPrice(order.shippingPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Tax</dt>
                  <dd>{formatPrice(order.taxPrice)}</dd>
                </div>
                <div className="flex justify-between font-bold">
                  <dt>Total</dt>
                  <dd className="text-green-600">{formatPrice(order.totalOrderPrice)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export default function Orders() {
  const { userId } = useAuth();
  const { fetchCart } = useCart();
  const { data, isLoading, isError, refetch } = useOrders(userId);

  // After returning from Stripe the server empties the cart; re-sync it.
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const orders = [...(Array.isArray(data) ? data : data?.data ?? [])].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <>
      <PageTitle title="My Orders" />
      <section className="container-x py-8">
        <Breadcrumb items={[{ label: "My Orders" }]} />
        <h1 className="mt-4 flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
          <FiPackage className="text-green-600" /> My Orders
        </h1>
        <p className="mt-1 text-sm text-gray-500">Track and review your past orders</p>
        <div className="mt-8 space-y-4">
          {isLoading ? (
            <Loader />
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : orders.length === 0 ? (
            <EmptyState icon={FiPackage} title="No orders yet" text="When you place an order, it will show up here." actionLabel="Start Shopping" actionTo="/products" />
          ) : (
            orders.map((o, i) => <OrderCard key={o._id} order={o} defaultOpen={i === 0} />)
          )}
        </div>
      </section>
    </>
  );
}
