import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import toast from "react-hot-toast";
import { FiLock } from "react-icons/fi";
import { AuthShell, PasswordField, StepIndicator } from "../components/auth/AuthParts";
import { FormField, PageTitle } from "../components/ui/Common";
import { Spinner } from "../components/ui/Loader";
import { resetPassword } from "../api/auth.api";
import { getErrorMessage } from "../api/axiosInstance";
import { resetSchema } from "../utils/validationSchemas";
import { useAuth } from "../context/AuthContext";
import { RESET_EMAIL_KEY } from "./ForgotPassword";

export default function ResetPassword() {
  const navigate = useNavigate();
  const { saveSession } = useAuth();

  const formik = useFormik({
    initialValues: { email: sessionStorage.getItem(RESET_EMAIL_KEY) ?? "", newPassword: "", confirmPassword: "" },
    validationSchema: resetSchema,
    onSubmit: async ({ email, newPassword }) => {
      try {
        const res = await resetPassword(email.trim(), newPassword);
        sessionStorage.removeItem(RESET_EMAIL_KEY);
        toast.success("Password reset successfully");
        if (res?.token) {
          saveSession(res.token, null);
          navigate("/", { replace: true });
        } else {
          navigate("/login", { replace: true });
        }
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
    },
  });

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password you haven't used before." icon={FiLock} sideTitle="Secure your account">
      <PageTitle title="Reset Password" />
      <StepIndicator step={3} />
      <form onSubmit={formik.handleSubmit} className="space-y-5" noValidate>
        <FormField formik={formik} name="email" type="email" label="Email address" />
        <PasswordField formik={formik} name="newPassword" label="New password" placeholder="New password" autoComplete="new-password" />
        <PasswordField formik={formik} name="confirmPassword" label="Confirm new password" placeholder="Repeat new password" autoComplete="new-password" />
        <button type="submit" disabled={formik.isSubmitting} className="btn-primary w-full !py-3">
          {formik.isSubmitting && <Spinner />} Reset Password
        </button>
      </form>
    </AuthShell>
  );
}
