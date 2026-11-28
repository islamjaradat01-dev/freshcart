import { Link } from "react-router-dom";
import { FiShoppingCart } from "react-icons/fi";

export default function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-1.5 text-xl font-extrabold text-gray-900" aria-label="FreshCart home">
      <FiShoppingCart className="text-green-600" size={24} />
      <span>
        Fresh<span className="text-green-600">Cart</span>
      </span>
    </Link>
  );
}
