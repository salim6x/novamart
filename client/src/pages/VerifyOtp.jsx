import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const VerifyOtp = () => {
  const { verifyOtp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const userId = location.state?.userId;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return toast.error("Missing signup session. Please register again.");
    setLoading(true);
    try {
      await verifyOtp(userId, otp);
      toast.success("Email verified. Please log in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-semibold">Verify your email</h1>
      <p className="mt-2 text-sm text-ink-400">Enter the 6-digit code we sent to your email.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          required maxLength={6} placeholder="000000" className="input text-center font-mono text-lg tracking-[0.5em]"
          value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
        />
        <button disabled={loading} className="btn-primary w-full disabled:opacity-50">
          {loading ? "Verifying..." : "Verify email"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-400">
        Wrong account? <Link to="/register" className="font-medium text-marigold-600 hover:underline">Sign up again</Link>
      </p>
    </div>
  );
};

export default VerifyOtp;
