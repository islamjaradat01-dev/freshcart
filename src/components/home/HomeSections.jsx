import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { FiArrowRight, FiCheck, FiMail, FiSmartphone } from "react-icons/fi";
import { FaApple, FaGooglePlay, FaStar } from "react-icons/fa6";
import { SectionTitle } from "../ui/Common";
import ProductGrid from "../ui/ProductGrid";
import ErrorState from "../ui/ErrorState";
import { useCategories, useProducts } from "../../hooks/queries";

export function CategorySection() {
  const { data, isLoading, isError, refetch } = useCategories();
  return (
    <section className="container-x py-12">
      <SectionTitle
        first="Shop By"
        highlight="Category"
        action={
          <Link to="/categories" className="flex items-center gap-1 text-sm font-semibold text-green-600 hover:underline">
            View All <span className="hidden sm:inline">Categories</span> <FiArrowRight />
          </Link>
        }
      />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex animate-pulse flex-col items-center gap-2">
                  <div className="h-20 w-20 rounded-full bg-gray-200" />
                  <div className="h-3 w-14 rounded bg-gray-200" />
                </div>
              ))
            : (data?.data ?? []).map((c) => (
                <Link key={c._id} to={`/categories/${c._id}`} className="group flex flex-col items-center gap-2 text-center">
                  <span className="h-20 w-20 overflow-hidden rounded-full border-2 border-transparent bg-gray-50 shadow-sm transition group-hover:border-green-500 group-hover:shadow-md">
                    <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-110" />
                  </span>
                  <span className="text-xs font-medium text-gray-700 group-hover:text-green-700 sm:text-sm">{c.name}</span>
                </Link>
              ))}
        </div>
      )}
    </section>
  );
}

export function PromoBanners() {
  const banners = [
    {
      tag: "Deal of the Day",
      title: "Fresh Organic Fruits",
      text: "Hand-picked from local farms",
      off: "40% OFF",
      code: "ORGANIC40",
      cta: "Shop Now",
      to: "/products",
      bg: "from-green-600 to-emerald-500",
    },
    {
      tag: "New Arrivals",
      title: "Exotic Vegetables",
      text: "Discover our latest premium selection",
      off: "25% OFF",
      code: "FRESH25",
      cta: "Explore More",
      to: "/search?sort=-createdAt",
      bg: "from-orange-500 to-rose-500",
    },
  ];
  return (
    <section className="container-x grid gap-5 md:grid-cols-2">
      {banners.map((b) => (
        <div key={b.title} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${b.bg} p-7 text-white`}>
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 right-16 h-32 w-32 rounded-full bg-white/10" />
          <span className="relative inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{b.tag}</span>
          <h3 className="relative mt-3 text-2xl font-extrabold">{b.title}</h3>
          <p className="relative text-sm text-white/85">{b.text}</p>
          <p className="relative mt-3 text-sm">
            <span className="text-3xl font-extrabold">{b.off}</span> &nbsp;Use code: <strong>{b.code}</strong>
          </p>
          <Link to={b.to} className="btn relative mt-5 bg-white !py-2 text-gray-800 hover:bg-gray-100">
            {b.cta} <FiArrowRight />
          </Link>
        </div>
      ))}
    </section>
  );
}

export function FeaturedProducts() {
  const { data, isLoading, isError, refetch } = useProducts({ limit: 20 });
  return (
    <section className="container-x py-12">
      <SectionTitle
        first="Featured"
        highlight="Products"
        action={
          <Link to="/products" className="flex items-center gap-1 text-sm font-semibold text-green-600 hover:underline">
            View All <FiArrowRight />
          </Link>
        }
      />
      <ProductGrid products={data?.data} isLoading={isLoading} isError={isError} onRetry={refetch} skeletons={10} />
    </section>
  );
}

export function Newsletter() {
  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: Yup.object({ email: Yup.string().email("Enter a valid email").required("Email is required") }),
    onSubmit: (_, helpers) => {
      toast.success("Thanks for subscribing!");
      helpers.resetForm();
    },
  });
  return (
    <section className="container-x pb-14">
      <div className="grid gap-6 rounded-3xl bg-gradient-to-br from-green-50 to-emerald-50 p-6 sm:p-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <span className="flex items-center gap-2 text-sm font-semibold text-green-700">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-600 text-white">
              <FiMail />
            </span>
            NEWSLETTER
          </span>
          <h2 className="mt-4 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Get the Freshest Updates <span className="text-green-600">Delivered Free</span>
          </h2>
          <p className="mt-2 text-sm text-gray-600">Weekly recipes, seasonal offers and exclusive member perks.</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
            {["Fresh Picks Weekly", "Free Delivery Codes", "Members-Only Deals"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <FiCheck className="text-green-600" /> {t}
              </li>
            ))}
          </ul>
          <form onSubmit={formik.handleSubmit} className="mt-6 flex max-w-lg flex-col gap-3 sm:flex-row" noValidate>
            <div className="flex-1">
              <input
                name="email"
                type="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="you@example.com"
                className={`input bg-white ${formik.touched.email && formik.errors.email ? "input-error" : ""}`}
                aria-label="Email for newsletter"
              />
              {formik.touched.email && formik.errors.email && <p className="field-error">{formik.errors.email}</p>}
            </div>
            <button type="submit" className="btn-primary h-fit">
              Subscribe <FiArrowRight />
            </button>
          </form>
        </div>
        <div className="flex flex-col justify-center rounded-2xl bg-slate-900 p-6 text-white">
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-green-400">
            <FiSmartphone /> Mobile App
          </span>
          <h3 className="mt-2 text-xl font-bold">Shop Faster on Our App</h3>
          <p className="mt-1 text-sm text-gray-400">Get app-exclusive deals & 15% off your first app order.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a href="#" className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 transition hover:bg-white/20">
              <FaApple size={22} />
              <span className="leading-tight">
                <span className="block text-[10px] text-gray-400">Download on the</span>
                <span className="text-sm font-semibold">App Store</span>
              </span>
            </a>
            <a href="#" className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-2.5 transition hover:bg-white/20">
              <FaGooglePlay size={20} />
              <span className="leading-tight">
                <span className="block text-[10px] text-gray-400">Get it on</span>
                <span className="text-sm font-semibold">Google Play</span>
              </span>
            </a>
          </div>
          <p className="mt-5 flex items-center gap-1 text-xs text-gray-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <FaStar key={i} className="text-amber-400" />
            ))}
            <span className="ml-1">4.9 Â· 100K+ downloads</span>
          </p>
        </div>
      </div>
    </section>
  );
}
