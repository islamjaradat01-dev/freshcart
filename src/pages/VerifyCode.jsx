import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiShield, FiArrowLeft } from "react-icons/fi";
import { AuthShell, OtpInput, StepIndicator } from "../components/auth/AuthParts";
import { PageTitle } from "../components/ui/Common";
import { Spinner } from "../components/ui/Loader";
import { forgotPassword, verifyResetCode } from "../api/auth.api";
import { getErrorMessage } from "../api/axiosInstance";
import { RESET_EMAIL_KEY } from "./ForgotPassword";

export default function VerifyCode() {
  const navigate = useNavigate();
  const email = sessionStorage.getItem(RESET_EMAIL_KEY);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [error, setError] = useState("");

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  if (!email) return <Navigate to="/forgot-password" replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (code.trim().length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await verifyResetCode(code.trim());
      toast.success("Code verified");
      navigate("/reset-password");
    } catch (err) {
      setError(getErrorMessage(err, "Reset code is invalid or has expired"));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await forgotPassword(email);
      toast.success("A new code was sent to your email");
      setSeconds(60);
      setCode("");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell title="Check your email" subtitle={`We sent a 6-digit code to ${email}`} icon={FiShield} sideTitle="Almost there!">
      <PageTitle title="Verify Code" />
      <StepIndicator step={2} />
      <form onSubmit={submit} className="space-y-5">
        <OtpInput value={code} onChange={setCode} />
        {error && <p className="field-error text-center">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
          {loading && <Spinner />} Verify Code
        </button>
        <p className="text-center text-sm text-gray-500">
          Didn&apos;t get the code?{" "}
          {seconds > 0 ? (
            <span className="font-medium text-gray-700">Resend in {seconds}s</span>
          ) : (
            <button type="button" onClick={resend} disabled={resending} className="font-semibold text-green-600 hover:underline">
              {resending ? "Sending..." : "Resend code"}
            </button>
          )}
        </p>
        <Link to="/forgot-password" className="flex items-center justify-center gap-2 text-sm font-medium text-gray-500 hover:text-green-600">
          <FiArrowLeft /> Use a different email
        </Link>
      </form>
    </AuthShell>
  );
}
