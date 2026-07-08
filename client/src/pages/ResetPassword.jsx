import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success("Password updated. Please log in.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Reset link is invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-semibold">Set a new password</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input required type="password" minLength={8} placeholder="New password" className="input"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button disabled={loading} className="btn-primary w-full disabled:opacity-50">
          {loading ? "Updating..." : "Update password"}
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;
