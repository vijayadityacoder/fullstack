import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { login as loginRequest } from "../api/auth";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    emailOrPhone: "",
    password: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await loginRequest(form);

      localStorage.setItem("token", res.data.token);
      if (res.data.user && res.data.user.id) {
        localStorage.setItem("userId", res.data.user.id);
      }

      toast.success("Login successful!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };

  const inputClasses =
    "w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-800 placeholder:text-slate-500 focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/30 outline-none transition";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#e0f2ff,_#f4f3ff)]">
      <div className="page-shell flex items-center justify-center py-12">
        <div className="glass-card w-full max-w-md p-8">
          <div className="text-center mb-8">
            <p className="inline-flex items-center rounded-full bg-brand-purple/10 px-4 py-1 text-sm font-medium text-brand-purple">
              Welcome back!
            </p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">
              Sign in to LocalLoop
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Borrow smarter and share with your community.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email or Phone
              </label>
              <input
                type="text"
                name="emailOrPhone"
                placeholder="Enter your email or phone"
                className={inputClasses}
                value={form.emailOrPhone}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                className={inputClasses}
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-brand-gradient px-4 py-3 text-lg font-semibold text-slate-900 shadow-sm transition hover:shadow-md"
              style={{
                background:
                  "linear-gradient(135deg, #f7f4ff 0%, #f2e8ff 50%, #fde7ef 100%)",
              }}
            >
              Login
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{" "}
            <Link
              to="/signup"
              className="font-semibold text-brand-purple hover:text-brand-pink"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
