import { Link } from "react-router-dom";
import { FiHome, FiShoppingBag } from "react-icons/fi";
import { PageTitle } from "../components/ui/Common";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <PageTitle title="Page not found" />
      <p className="text-8xl font-extrabold text-green-600 sm:text-9xl">404</p>
      <h1 className="mt-4 text-2xl font-bold text-gray-900">Oops! Page not found</h1>
      <p className="mt-2 max-w-md text-gray-500">The page you are looking for doesn&apos;t exist or has been moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <FiHome /> Back to Home
        </Link>
        <Link to="/products" className="btn-outline">
          <FiShoppingBag /> Browse Products
        </Link>
      </div>
    </section>
  );
}
