import { useState } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-semibold">Forgot your password?</h1>
      {sent ? (
        <p className="mt-4 text-sm text-ink-400">
          If that email is registered, we've sent a reset link. Check your inbox.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input required type="email" placeholder="Email" className="input" value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <button disabled={loading} className="btn-primary w-full disabled:opacity-50">
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}
    </div>
  );
};

export default ForgotPassword;
