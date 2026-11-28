import { Link } from "react-router-dom";
import { FiTruck, FiGift, FiPhone, FiMail, FiPackage, FiUser } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";

export default function TopBar() {
  const { isLoggedIn, user } = useAuth();
  return (
    <div className="hidden border-b border-gray-100 bg-white text-xs text-gray-500 md:block">
      <div className="container-x flex h-9 items-center justify-between">
        <div className="flex items-center gap-5">
          <span className="flex items-center gap-1.5">
            <FiTruck className="text-green-600" /> Free Shipping on orders over 500 EGP
          </span>
          <span className="flex items-center gap-1.5">
            <FiGift className="text-green-600" /> New arrivals daily
          </span>
        </div>
        <div className="flex items-center gap-5">
          <a href="tel:+18001234567" className="flex items-center gap-1.5 hover:text-green-600">
            <FiPhone /> +1 (800) 123-4567
          </a>
          <a href="mailto:support@freshcart.com" className="flex items-center gap-1.5 hover:text-green-600">
            <FiMail /> support@freshcart.com
          </a>
          <Link to="/allorders" className="flex items-center gap-1.5 hover:text-green-600">
            <FiPackage /> Track Order
          </Link>
          <Link to={isLoggedIn ? "/profile" : "/login"} className="flex items-center gap-1.5 hover:text-green-600">
            <FiUser /> {isLoggedIn ? `Hi, ${user?.name?.split(" ")[0] ?? "there"}` : "Sign In"}
          </Link>
        </div>
      </div>
    </div>
  );
}
