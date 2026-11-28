import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiUserPlus, FiAlertCircle } from "react-icons/fi";
import { AuthShell, PasswordField } from "../components/auth/AuthParts";
import { FormField, PageTitle } from "../components/ui/Common";
import { Spinner } from "../components/ui/Loader";
import { signup } from "../api/auth.api";
import { getErrorMessage } from "../api/axiosInstance";
import { registerSchema, passwordStrength } from "../utils/validationSchemas";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState("");

  const formik = useFormik({
    initialValues: { name: "", email: "", phone: "", password: "", rePassword: "", terms: false },
    validationSchema: registerSchema,
    onSubmit: async ({ terms: _terms, ...values }) => {
      setApiError("");
      try {
        const res = await signup(values);
        saveSession(res.token, res.user);
        toast.success("Account created successfully!");
        navigate("/", { replace: true });
      } catch (err) {
        setApiError(getErrorMessage(err));
      }
    },
  });

  const strength = passwordStrength(formik.values.password);

  return (
    <AuthShell title="Create your account" subtitle="Join FreshCart and start shopping in minutes" icon={FiUserPlus} sideTitle="Start your fresh shopping journey">
      <PageTitle title="Register" />
      <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
        {apiError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600" role="alert">
            <FiAlertCircle /> {apiError}
          </div>
        )}
        <FormField formik={formik} name="name" label="Full name" placeholder="Ahmed Mohamed" autoComplete="name" />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField formik={formik} name="email" type="email" label="Email" placeholder="you@example.com" autoComplete="email" />
          <FormField formik={formik} name="phone" type="tel" label="Phone" placeholder="01012345678" autoComplete="tel" />
        </div>
        <div>
          <PasswordField formik={formik} name="password" label="Password" placeholder="Create a password" autoComplete="new-password" />
          {formik.values.password && (
            <div className="mt-2">
              <div className="h-1.5 w-full rounded-full bg-gray-100">
                <div className={`h-1.5 rounded-full transition-all ${strength.color} ${strength.width}`} />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Password strength: <span className="font-semibold">{strength.label}</span>
              </p>
            </div>
          )}
        </div>
        <PasswordField formik={formik} name="rePassword" label="Confirm password" placeholder="Repeat your password" autoComplete="new-password" />
        <div>
          <label className="flex items-start gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              name="terms"
              checked={formik.values.terms}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="mt-0.5 h-4 w-4 accent-green-600"
            />
            I agree to the <span className="font-medium text-green-600">Terms of Service</span> and{" "}
            <span className="font-medium text-green-600">Privacy Policy</span>
          </label>
          {formik.touched.terms && formik.errors.terms && <p className="field-error">{formik.errors.terms}</p>}
        </div>
        <button type="submit" disabled={formik.isSubmitting} className="btn-primary w-full !py-3">
          {formik.isSubmitting && <Spinner />} Create Account
        </button>
        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-green-600 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
