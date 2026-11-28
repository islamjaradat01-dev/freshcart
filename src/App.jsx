import { lazy } from "react";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import Layout from "./components/layout/Layout";
import ScrollToTop from "./components/layout/ScrollToTop";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import GuestRoute from "./components/auth/GuestRoute";

const Home = lazy(() => import("./pages/Home"));
const Products = lazy(() => import("./pages/Products"));
const Search = lazy(() => import("./pages/Search"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Categories = lazy(() => import("./pages/Categories"));
const CategoryDetails = lazy(() => import("./pages/CategoryDetails"));
const Brands = lazy(() => import("./pages/Brands"));
const BrandDetails = lazy(() => import("./pages/BrandDetails"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const VerifyCode = lazy(() => import("./pages/VerifyCode"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Orders = lazy(() => import("./pages/Orders"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Profile = lazy(() => import("./pages/Profile"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Providers live inside the router so they can use navigate/location.
function RootProviders() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ScrollToTop />
          <Outlet />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

const router = createBrowserRouter([
  {
    element: <RootProviders />,
    children: [
      {
        path: "/",
        element: <Layout />,
        children: [
          { index: true, element: <Home /> },
          { path: "products", element: <Products /> },
          { path: "search", element: <Search /> },
          { path: "products/:id", element: <ProductDetails /> },
          { path: "categories", element: <Categories /> },
          { path: "categories/:id", element: <CategoryDetails /> },
          { path: "brands", element: <Brands /> },
          { path: "brands/:id", element: <BrandDetails /> },
          {
            element: <GuestRoute />,
            children: [
              { path: "login", element: <Login /> },
              { path: "register", element: <Register /> },
              { path: "forgot-password", element: <ForgotPassword /> },
              { path: "verify-code", element: <VerifyCode /> },
              { path: "reset-password", element: <ResetPassword /> },
            ],
          },
          {
            element: <ProtectedRoute />,
            children: [
              { path: "cart", element: <Cart /> },
              { path: "checkout", element: <Checkout /> },
              { path: "allorders", element: <Orders /> },
              { path: "wishlist", element: <Wishlist /> },
              { path: "profile", element: <Profile /> },
            ],
          },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
