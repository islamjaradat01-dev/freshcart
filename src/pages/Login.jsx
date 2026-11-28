import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiLogIn, FiAlertCircle } from "react-icons/fi";
import { AuthShell, PasswordField } from "../components/auth/AuthParts";
import { FormField, PageTitle } from "../components/ui/Common";
import { Spinner } from "../components/ui/Loader";
import { signin } from "../api/auth.api";
import { getErrorMessage } from "../api/axiosInstance";
import { loginSchema } from "../utils/validationSchemas";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState("");
  const from = location.state?.from?.pathname ? `${location.state.from.pathname}${location.state.from.search ?? ""}` : "/";

  const formik = useFormik({
    initialValues: { email: "", password: "", remember: true },
    validationSchema: loginSchema,
    onSubmit: async ({ email, password }) => {
      setApiError("");
      try {
        const res = await signin({ email, password });
        saveSession(res.token, res.user);
        toast.success(`Welcome back, ${res.user?.name?.split(" ")[0] ?? ""}!`);
        navigate(from, { replace: true });
      } catch (err) {
        setApiError(getErrorMessage(err, "Incorrect email or password"));
      }
    },
  });

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue shopping with FreshCart" icon={FiLogIn} sideTitle="Welcome back to FreshCart">
      <PageTitle title="Login" />
      <form onSubmit={formik.handleSubmit} className="space-y-5" noValidate>
        {apiError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">
            <FiAlertCircle /> {apiError}
          </div>
        )}
        <FormField formik={formik} name="email" type="email" label="Email address" placeholder="you@example.com" autoComplete="email" />
        <PasswordField formik={formik} name="password" label="Password" placeholder="Enter your password" autoComplete="current-password" />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-gray-600">
            <input
              type="checkbox"
              name="remember"
              checked={formik.values.remember}
              onChange={formik.handleChange}
              className="h-4 w-4 accent-green-600"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-medium text-green-600 hover:underline">
            Forgot password?
          </Link>
        </div>
        <button type="submit" disabled={formik.isSubmitting} className="btn-primary w-full !py-3">
          {formik.isSubmitting && <Spinner />} Sign In
        </button>
        <p className="text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link to="/register" className="font-semibold text-green-600 hover:underline">
            Create one
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
