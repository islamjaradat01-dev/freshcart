import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiMail, FiArrowLeft } from "react-icons/fi";
import { AuthShell, StepIndicator } from "../components/auth/AuthParts";
import { FormField, PageTitle } from "../components/ui/Common";
import { Spinner } from "../components/ui/Loader";
import { forgotPassword } from "../api/auth.api";
import { getErrorMessage } from "../api/axiosInstance";
import { forgotSchema } from "../utils/validationSchemas";

export const RESET_EMAIL_KEY = "resetEmail";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: { email: sessionStorage.getItem(RESET_EMAIL_KEY) ?? "" },
    validationSchema: forgotSchema,
    onSubmit: async ({ email }) => {
      try {
        const res = await forgotPassword(email.trim());
        sessionStorage.setItem(RESET_EMAIL_KEY, email.trim());
        toast.success(res?.message || "Reset code sent to your email");
        navigate("/verify-code");
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
  });

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter the email linked to your account and we'll send you a 6-digit reset code."
      icon={FiMail}
      sideTitle="Don't worry, it happens to everyone"
    >
      <PageTitle title="Forgot Password" />
      <StepIndicator step={1} />
      <form onSubmit={formik.handleSubmit} className="space-y-5" noValidate>
        <FormField formik={formik} name="email" type="email" label="Email address" placeholder="you@example.com" />
        <button type="submit" disabled={formik.isSubmitting} className="btn-primary w-full !py-3">
          {formik.isSubmitting && <Spinner />} Send Reset Code
        </button>
        <Link to="/login" className="flex items-center justify-center gap-2 text-sm font-medium text-gray-500 hover:text-green-600">
          <FiArrowLeft /> Back to login
        </Link>
      </form>
    </AuthShell>
  );
}
