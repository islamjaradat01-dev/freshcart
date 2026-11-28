import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
  FiChevronDown,
  FiLogOut,
  FiPackage,
  FiSettings,
  FiHeadphones,
} from "react-icons/fi";
import toast from "react-hot-toast";
import Logo from "../ui/Logo";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useCategories } from "../../hooks/queries";

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium transition hover:text-green-600 ${isActive ? "text-green-600" : "text-gray-700"}`;

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth();
  const { numOfCartItems } = useCart();
  const { count: wishCount } = useWishlist();
  const { data: categoriesRes } = useCategories();
  const categories = categoriesRes?.data ?? [];
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const userRef = useRef(null);
  const catRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawer(false);
    setCatOpen(false);
    setUserOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClick = (e) => {
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const q = keyword.trim();
    navigate(q ? `/search?keyword=${encodeURIComponent(q)}` : "/search");
  };

  const handleLogout = () => {
    logout();
    toast.success("You have been logged out");
    navigate("/login");
  };

  return (
    <header className={`sticky top-0 z-40 bg-white transition-shadow ${scrolled ? "shadow-md" : "border-b border-gray-100"}`}>
      <div className="container-x flex h-16 items-center gap-4 lg:h-[72px] lg:gap-8">
        <button
          className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
          aria-label="Open menu"
          onClick={() => setDrawer(true)}
        >
          <FiMenu size={22} />
        </button>

        <Logo />

        <form onSubmit={onSearch} className="relative hidden flex-1 md:block lg:max-w-md">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            type="search"
            placeholder="Search for products, brands and more..."
            className="input !rounded-full bg-gray-50 pr-12"
            aria-label="Search products"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-green-600 text-white hover:bg-green-700"
          >
            <FiSearch size={15} />
          </button>
        </form>

        <nav className="hidden items-center gap-6 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>
          <div className="relative" ref={catRef}>
            <button
              onClick={() => setCatOpen((v) => !v)}
              className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-green-600"
              aria-expanded={catOpen}
            >
              Categories <FiChevronDown className={`transition ${catOpen ? "rotate-180" : ""}`} />
            </button>
            {catOpen && (
              <div className="absolute left-1/2 top-9 z-50 w-64 -translate-x-1/2 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
                {categories.map((c) => (
                  <Link
                    key={c._id}
                    to={`/categories/${c._id}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700"
                  >
                    <img src={c.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                    {c.name}
                  </Link>
                ))}
                <Link
                  to="/categories"
                  className="mt-1 block rounded-lg border-t border-gray-100 px-3 py-2 text-sm font-semibold text-green-600 hover:bg-green-50"
                >
                  View all categories â†’
                </Link>
              </div>
            )}
          </div>
          <NavLink to="/brands" className={navLinkClass}>
            Brands
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-4 sm:gap-5">
          <div className="hidden items-center gap-2 xl:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-green-50 text-green-600">
              <FiHeadphones />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] text-gray-400">Support</p>
              <p className="text-xs font-semibold">24/7 Help</p>
            </div>
          </div>
          <Link to="/wishlist" className="relative text-gray-700 hover:text-green-600" aria-label="Wishlist">
            <FiHeart size={22} />
            <Badge count={wishCount} />
          </Link>
          <Link to="/cart" className="relative text-gray-700 hover:text-green-600" aria-label="Cart">
            <FiShoppingCart size={22} />
            <Badge count={numOfCartItems} />
          </Link>

          {isLoggedIn ? (
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setUserOpen((v) => !v)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 text-sm font-bold uppercase text-white"
                aria-label="Account menu"
              >
                {user?.name?.[0] ?? <FiUser />}
              </button>
              {userOpen && (
                <div className="absolute right-0 top-11 z-50 w-56 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
                  <div className="border-b border-gray-100 px-3 pb-2 pt-1">
                    <p className="truncate text-sm font-semibold">{user?.name}</p>
                    <p className="truncate text-xs text-gray-400">{user?.email}</p>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-green-50">
                    <FiSettings /> My Profile
                  </Link>
                  <Link to="/allorders" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-green-50">
                    <FiPackage /> My Orders
                  </Link>
                  <Link to="/wishlist" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-green-50">
                    <FiHeart /> Wishlist
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-500 hover:bg-red-50"
                  >
                    <FiLogOut /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-ghost !px-4 !py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile search */}
      <form onSubmit={onSearch} className="container-x relative pb-3 md:hidden">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          type="search"
          placeholder="Search products..."
          className="input !rounded-full bg-gray-50 pr-12"
          aria-label="Search products"
        />
        <button
          type="submit"
          aria-label="Search"
          className="absolute right-6 top-[19px] flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-green-600 text-white"
        >
          <FiSearch size={15} />
        </button>
      </form>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 flex-col overflow-y-auto bg-white p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setDrawer(false)} aria-label="Close menu" className="rounded-lg p-2 hover:bg-gray-100">
                <FiX size={20} />
              </button>
            </div>
            <nav className="flex flex-col gap-1">
              {[
                ["/", "Home"],
                ["/products", "Shop"],
                ["/categories", "Categories"],
                ["/brands", "Brands"],
                ["/wishlist", "Wishlist"],
                ["/cart", "Cart"],
                ["/allorders", "My Orders"],
                ["/profile", "Profile"],
              ].map(([to, label]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? "bg-green-50 text-green-700" : "text-gray-700 hover:bg-gray-50"}`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-auto pt-6">
              {isLoggedIn ? (
                <button onClick={handleLogout} className="btn-danger w-full">
                  <FiLogOut /> Logout
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="btn-ghost">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
