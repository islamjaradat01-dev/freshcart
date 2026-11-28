import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import toast from "react-hot-toast";
import { FiShoppingCart, FiHeart, FiZap, FiTruck, FiRefreshCw, FiShield, FiCheckCircle, FiXCircle } from "react-icons/fi";
import { FaHeart } from "react-icons/fa6";
import { Breadcrumb, PageTitle, SectionTitle } from "../components/ui/Common";
import RatingStars from "../components/ui/RatingStars";
import QuantityStepper from "../components/ui/QuantityStepper";
import ProductCard from "../components/ui/ProductCard";
import Loader, { Spinner } from "../components/ui/Loader";
import ErrorState from "../components/ui/ErrorState";
import Reviews from "../components/product/Reviews";
import { useProduct, useProducts } from "../hooks/queries";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { discountPercent, formatPrice } from "../utils/helpers";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: product, isLoading, isError, refetch } = useProduct(id);
  const { addToCart, updateCount, getItemCount } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [activeImage, setActiveImage] = useState(null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState("");
  const [tab, setTab] = useState("description");

  useEffect(() => {
    setActiveImage(null);
    setQty(1);
    setTab("description");
  }, [id]);

  const { data: relatedRes } = useProducts(
    { "category[in]": product?.category?._id, limit: 12 },
    { enabled: Boolean(product?.category?._id) }
  );
  const related = (relatedRes?.data ?? []).filter((p) => p._id !== id);

  if (isLoading) return <Loader fullPage />;
  if (isError || !product)
    return (
      <div className="container-x py-16">
        <ErrorState message="This product could not be loaded." onRetry={refetch} />
      </div>
    );

  const images = product.images?.length ? product.images : [product.imageCover];
  const mainImage = activeImage ?? product.imageCover;
  const discount = discountPercent(product.price, product.priceAfterDiscount);
  const inStock = product.quantity > 0;
  const liked = isInWishlist(product._id);

  const addWithQuantity = async () => {
    const existing = getItemCount(product._id);
    const ok = await addToCart(product._id, { silent: qty > 1 });
    if (ok && qty > 1) {
      const updated = await updateCount(product._id, existing + qty);
      if (updated) toast.success(`${qty} items added to your cart`);
    }
    return ok;
  };

  const handleAdd = async () => {
    setBusy("cart");
    await addWithQuantity();
    setBusy("");
  };

  const handleBuyNow = async () => {
    setBusy("buy");
    const ok = await addWithQuantity();
    setBusy("");
    if (ok) navigate("/checkout");
  };

  const handleWish = async () => {
    setBusy("wish");
    await toggleWishlist(product._id);
    setBusy("");
  };

  return (
    <>
      <PageTitle title={product.title} />
      <section className="container-x py-8">
        <Breadcrumb
          items={[
            { label: "Products", to: "/products" },
            { label: product.category?.name, to: `/categories/${product.category?._id}` },
            { label: product.title },
          ]}
        />

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="card relative overflow-hidden p-4">
              {discount > 0 && (
                <span className="absolute left-4 top-4 z-10 rounded-md bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
                  -{discount}%
                </span>
              )}
              <img src={mainImage} alt={product.title} className="mx-auto aspect-square w-full max-w-lg object-contain" />
            </div>
            <div className="mt-4 grid grid-cols-5 gap-3">
              {[product.imageCover, ...images.filter((img) => img !== product.imageCover)].slice(0, 5).map((img) => (
                <button
                  key={img}
                  onClick={() => setActiveImage(img)}
                  className={`overflow-hidden rounded-lg border-2 bg-white p-1 transition ${
                    mainImage === img ? "border-green-600" : "border-gray-100 hover:border-green-300"
                  }`}
                  aria-label="Show image"
                >
                  <img src={img} alt="" className="aspect-square w-full object-contain" />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <Link to={`/categories/${product.category?._id}`} className="rounded-full bg-green-50 px-3 py-1 text-green-700 hover:bg-green-100">
                {product.category?.name}
              </Link>
              {product.brand && (
                <Link to={`/brands/${product.brand._id}`} className="rounded-full bg-gray-100 px-3 py-1 text-gray-700 hover:bg-gray-200">
                  {product.brand.name}
                </Link>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold leading-snug text-gray-900 sm:text-3xl">{product.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <RatingStars value={product.ratingsAverage} size={16} />
              <span className="font-semibold">{product.ratingsAverage}</span>
              <span className="text-gray-400">({product.ratingsQuantity} reviews)</span>
              <span className="text-gray-300">|</span>
              <span className="text-gray-500">{product.sold?.toLocaleString()} sold</span>
            </div>

            <div className="mt-5 flex items-end gap-3">
              <span className="text-3xl font-extrabold text-green-600">{formatPrice(product.priceAfterDiscount ?? product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                  <span className="rounded-md bg-red-50 px-2 py-0.5 text-sm font-bold text-red-500">Save {discount}%</span>
                </>
              )}
            </div>

            <p className={`mt-4 flex items-center gap-2 text-sm font-semibold ${inStock ? "text-green-600" : "text-red-500"}`}>
              {inStock ? <FiCheckCircle /> : <FiXCircle />}
              {inStock ? `In stock (${product.quantity} available)` : "Out of stock"}
            </p>

            <p className="mt-5 line-clamp-4 whitespace-pre-line text-sm leading-relaxed text-gray-600">{product.description}</p>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <span className="text-sm font-semibold text-gray-700">Quantity</span>
              <QuantityStepper value={qty} min={1} max={Math.max(1, product.quantity)} onChange={setQty} />
              <span className="text-sm text-gray-500">
                Total: <strong className="text-gray-900">{formatPrice((product.priceAfterDiscount ?? product.price) * qty)}</strong>
              </span>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <button onClick={handleAdd} disabled={!inStock || busy === "cart"} className="btn-primary !py-3">
                {busy === "cart" ? <Spinner /> : <FiShoppingCart />} Add to Cart
              </button>
              <button onClick={handleBuyNow} disabled={!inStock || busy === "buy"} className="btn bg-slate-900 !py-3 text-white hover:bg-slate-800">
                {busy === "buy" ? <Spinner /> : <FiZap />} Buy Now
              </button>
              <button
                onClick={handleWish}
                disabled={busy === "wish"}
                className={`btn border !py-3 ${liked ? "border-red-200 bg-red-50 text-red-500" : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
              >
                {busy === "wish" ? <Spinner /> : liked ? <FaHeart /> : <FiHeart />}
                <span className="sm:hidden">{liked ? "In Wishlist" : "Add to Wishlist"}</span>
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-4 text-sm sm:grid-cols-3">
              <span className="flex items-center gap-2 text-gray-600">
                <FiTruck className="text-green-600" /> Free delivery over 500 EGP
              </span>
              <span className="flex items-center gap-2 text-gray-600">
                <FiRefreshCw className="text-green-600" /> 14-day easy returns
              </span>
              <span className="flex items-center gap-2 text-gray-600">
                <FiShield className="text-green-600" /> Secure payment
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-14">
          <div className="flex gap-2 border-b border-gray-200">
            {[
              ["description", "Description"],
              ["reviews", `Reviews (${product.ratingsQuantity})`],
            ].map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`-mb-px border-b-2 px-5 py-3 text-sm font-semibold transition ${
                  tab === key ? "border-green-600 text-green-700" : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="py-6">
            {tab === "description" ? (
              <div className="max-w-3xl">
                <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">{product.description}</p>
                <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-lg bg-gray-50 px-4 py-3">
                    <dt className="text-gray-400">Category</dt>
                    <dd className="font-semibold">{product.category?.name}</dd>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-4 py-3">
                    <dt className="text-gray-400">Brand</dt>
                    <dd className="font-semibold">{product.brand?.name ?? "â€”"}</dd>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-4 py-3">
                    <dt className="text-gray-400">Subcategory</dt>
                    <dd className="font-semibold">{product.subcategory?.map((s) => s.name).join(", ") || "â€”"}</dd>
                  </div>
                  <div className="rounded-lg bg-gray-50 px-4 py-3">
                    <dt className="text-gray-400">Units sold</dt>
                    <dd className="font-semibold">{product.sold?.toLocaleString() ?? 0}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <Reviews productId={product._id} />
            )}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-10">
            <SectionTitle first="You may also" highlight="like" />
            <Swiper
              modules={[Navigation]}
              navigation
              spaceBetween={16}
              slidesPerView={2}
              breakpoints={{ 640: { slidesPerView: 3 }, 1024: { slidesPerView: 4 }, 1280: { slidesPerView: 5 } }}
            >
              {related.map((p) => (
                <SwiperSlide key={p._id} className="pb-2">
                  <ProductCard product={p} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}
      </section>
    </>
  );
}
