import { Link } from "react-router-dom";
import { FiPhone, FiMail, FiMapPin } from "react-icons/fi";
import { FaFacebookF, FaInstagram, FaYoutube, FaXTwitter, FaCcVisa, FaCcMastercard, FaCcPaypal } from "react-icons/fa6";
import Logo from "../ui/Logo";

const COLUMNS = [
  {
    title: "Shop",
    links: [
      ["/products", "All Products"],
      ["/categories", "Categories"],
      ["/brands", "Brands"],
      ["/search?sort=-sold", "Best Sellers"],
      ["/search?sort=-ratingsAverage", "Top Rated"],
    ],
  },
  {
    title: "Account",
    links: [
      ["/profile", "My Account"],
      ["/allorders", "Order History"],
      ["/wishlist", "Wishlist"],
      ["/cart", "Shopping Cart"],
      ["/profile?tab=addresses", "Addresses"],
    ],
  },
  {
    title: "Support",
    links: [
      ["/", "Contact Us"],
      ["/", "Help Center"],
      ["/", "Shipping Info"],
      ["/", "Returns & Refunds"],
      ["/allorders", "Track Order"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["/", "Privacy Policy"],
      ["/", "Terms of Service"],
      ["/", "Cookie Policy"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-400">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <div className="inline-block rounded-lg bg-white px-3 py-1.5">
            <Logo />
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            FreshCart is your one-stop destination for quality products. From fashion to electronics, we bring you the
            best brands at competitive prices with a seamless shopping experience.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <FiPhone className="text-green-500" /> +1 (800) 123-4567
            </li>
            <li className="flex items-center gap-2">
              <FiMail className="text-green-500" /> support@freshcart.com
            </li>
            <li className="flex items-center gap-2">
              <FiMapPin className="text-green-500" /> 123 Commerce Street, Cairo, Egypt
            </li>
          </ul>
          <div className="mt-5 flex gap-2">
            {[FaFacebookF, FaXTwitter, FaInstagram, FaYoutube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-green-600"
              >
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 font-semibold text-white">{col.title}</h4>
            <ul className="space-y-2.5 text-sm">
              {col.links.map(([to, label]) => (
                <li key={label}>
                  <Link to={to} className="transition hover:text-green-500">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} FreshCart. All rights reserved.</p>
          <div className="flex items-center gap-3 text-2xl">
            <FaCcVisa />
            <FaCcMastercard />
            <FaCcPaypal />
          </div>
        </div>
      </div>
    </footer>
  );
}
