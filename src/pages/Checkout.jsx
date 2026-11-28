import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { FiMapPin, FiCreditCard, FiDollarSign, FiLock, FiPlus, FiShoppingCart } from "react-icons/fi";
import { Breadcrumb, FormField, PageTitle } from "../components/ui/Common";
import EmptyState from "../components/ui/EmptyState";
import Loader, { Spinner } from "../components/ui/Loader";
import { useCart } from "../context/CartContext";
import { useAddresses } from "../hooks/queries";
import { addAddress, createCashOrder, createCheckoutSession } from "../api/shop.api";
import { getErrorMessage } from "../api/axiosInstance";
import { PHONE_REGEX } from "../utils/validationSchemas";
import { formatPrice } from "../utils/helpers";

const schema = Yup.object({
  addressId: Yup.string().required(),
  paymentMethod: Yup.string().oneOf(["cash", "online"]).required(),
  details: Yup.string().when("addressId", {
    is: "new",
    then: (s) => s.trim().min(5, "Please add more details").required("Address details are required"),
  }),
  phone: Yup.string().when("addressId", {
    is: "new",
    then: (s) => s.required("Phone is required").matches(PHONE_REGEX, "Enter a valid Egyptian phone number"),
  }),
  city: Yup.string().when("addressId", { is: "new", then: (s) => s.trim().required("City is required") }),
});

export default function Checkout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { cartId, products, totalCartPrice, loading, resetCart } = useCart();
  const { data: addresses = [], isLoading: addressesLoading } = useAddresses();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      addressId: addresses[0]?._id ?? "new",
      name: "Home",
      details: "",
      phone: "",
      city: "",
      save: true,
      paymentMethod: "cash",
    },
    validationSchema: schema,
    onSubmit: async (values) => {
      const saved = addresses.find((a) => a._id === values.addressId);
      const shippingAddress = saved
        ? { details: saved.details, phone: saved.phone, city: saved.city }
        : { details: values.details.trim(), phone: values.phone, city: values.city.trim() };

      if (!saved && values.save) {
        try {
          await addAddress({ name: values.name || "Home", ...shippingAddress });
          queryClient.invalidateQueries({ queryKey: ["addresses"] });
        } catch (err) {
          toast.error(`Address not saved: ${getErrorMessage(err)}`);
        }
      }

      try {
        if (values.paymentMethod === "cash") {
          await createCashOrder(cartId, shippingAddress);
          toast.success("Order placed successfully!");
          resetCart();
          queryClient.invalidateQueries({ queryKey: ["orders"] });
          navigate("/allorders", { replace: true });
        } else {
          const res = await createCheckoutSession(cartId, shippingAddress);
          if (!res?.session?.url) throw new Error("Could not start the online payment");
          toast.loading("Redirecting to secure payment...");
          window.location.href = res.session.url;
        }
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
  });

  if (loading || addressesLoading) return <Loader fullPage />;

  if (!products.length)
    return (
      <div className="container-x py-12">
        <EmptyState icon={FiShoppingCart} title="Your cart is empty" text="Add some products before checking out." actionLabel="Browse products" actionTo="/products" />
      </div>
    );

  const isNew = formik.values.addressId === "new";

  return (
    <>
      <PageTitle title="Checkout" />
      <section className="container-x py-8">
        <Breadcrumb items={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]} />
        <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Checkout</h1>

        <form onSubmit={formik.handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]" noValidate>
          <div className="space-y-6">
            {/* Address */}
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <FiMapPin className="text-green-600" /> Shipping Address
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <label
                    key={a._id}
                    className={`cursor-pointer rounded-xl border-2 p-4 transition ${
                      formik.values.addressId === a._id ? "border-green-600 bg-green-50" : "border-gray-100 hover:border-green-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="addressId"
                        value={a._id}
                        checked={formik.values.addressId === a._id}
                        onChange={formik.handleChange}
                        className="accent-green-600"
                      />
                      <span className="font-semibold">{a.name}</span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{a.details}</p>
                    <p className="text-sm text-gray-500">
                      {a.city} Â· {a.phone}
                    </p>
                  </label>
                ))}
                <label
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed p-4 transition ${
                    isNew ? "border-green-600 bg-green-50" : "border-gray-200 hover:border-green-200"
                  }`}
                >
                  <input type="radio" name="addressId" value="new" checked={isNew} onChange={formik.handleChange} className="accent-green-600" />
                  <FiPlus className="text-green-600" /> <span className="font-semibold">Use a new address</span>
                </label>
              </div>

              {isNew && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <FormField formik={formik} name="details" label="Address details" placeholder="Street, building, apartment" />
                  </div>
                  <FormField formik={formik} name="city" label="City" placeholder="Cairo" />
                  <FormField formik={formik} name="phone" type="tel" label="Phone" placeholder="01012345678" />
                  <label className="flex items-center gap-2 text-sm text-gray-600 sm:col-span-2">
                    <input type="checkbox" name="save" checked={formik.values.save} onChange={formik.handleChange} className="h-4 w-4 accent-green-600" />
                    Save this address to my account as
                    <input
                      name="name"
                      value={formik.values.name}
                      onChange={formik.handleChange}
                      className="w-28 rounded-md border border-gray-200 px-2 py-1 text-sm"
                      aria-label="Address name"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Payment */}
            <div className="card p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <FiCreditCard className="text-green-600" /> Payment Method
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  { value: "cash", icon: FiDollarSign, title: "Cash on Delivery", text: "Pay when your order arrives" },
                  { value: "online", icon: FiCreditCard, title: "Pay Online", text: "Secure card payment via Stripe" },
                ].map(({ value, icon: Icon, title, text }) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition ${
                      formik.values.paymentMethod === value ? "border-green-600 bg-green-50" : "border-gray-100 hover:border-green-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={value}
                      checked={formik.values.paymentMethod === value}
                      onChange={formik.handleChange}
                      className="mt-1 accent-green-600"
                    />
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-green-600 shadow-sm">
                      <Icon />
                    </span>
                    <span>
                      <span className="block font-semibold">{title}</span>
                      <span className="text-sm text-gray-500">{text}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Summary */}
          <aside className="card h-fit p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {products.map((item) => (
                <li key={item._id ?? item.product?._id} className="flex items-center gap-3">
                  <img src={item.product?.imageCover} alt="" className="h-14 w-14 rounded-lg bg-gray-50 object-contain" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">{item.product?.title}</p>
                    <p className="text-xs text-gray-500">
                      {item.count} Ã— {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(item.count * item.price)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Subtotal</dt>
                <dd>{formatPrice(totalCartPrice)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Shipping</dt>
                <dd className="text-green-600">Free</dd>
              </div>
              <div className="flex justify-between pt-2 text-base">
                <dt className="font-bold">Total</dt>
                <dd className="font-extrabold text-green-600">{formatPrice(totalCartPrice)}</dd>
              </div>
            </dl>
            <button type="submit" disabled={formik.isSubmitting} className="btn-primary mt-6 w-full !py-3">
              {formik.isSubmitting ? <Spinner /> : <FiLock />}
              {formik.values.paymentMethod === "cash" ? "Place Order" : "Continue to Payment"}
            </button>
          </aside>
        </form>
      </section>
    </>
  );
}
