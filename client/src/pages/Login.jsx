import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}.`);
      navigate(user.role === "admin" ? "/admin" : location.state?.from?.pathname || "/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="font-display text-2xl font-semibold">Log in to NovaMart</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          required type="email" placeholder="Email" className="input"
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          required type="password" placeholder="Password" className="input"
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <div className="text-right">
          <Link to="/forgot-password" className="text-sm text-marigold-600 hover:underline">Forgot password?</Link>
        </div>
        <button disabled={loading} className="btn-primary w-full disabled:opacity-50">
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-400">
        New here? <Link to="/register" className="font-medium text-marigold-600 hover:underline">Create an account</Link>
      </p>
    </div>
  );
};

export default Login;
