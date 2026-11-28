import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Loader from "../ui/Loader";

export default function ProtectedRoute() {
  const { isLoggedIn, verifying } = useAuth();
  const location = useLocation();

  if (verifying) return <Loader fullPage />;
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
