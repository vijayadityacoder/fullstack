import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { signup as signupRequest } from "../api/auth";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const [errors, setErrors] = useState({
    email: "",
    phoneNumber: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });

    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }

    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (value && !emailRegex.test(value)) {
        setErrors({ ...errors, email: "Please enter a valid email address" });
      }
    }

    if (name === "phoneNumber") {
      if (value && !/^\d{10}$/.test(value)) {
        setErrors({
          ...errors,
          phoneNumber: "Phone number must be exactly 10 digits",
        });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;

    const newErrors = {};

    if (!emailRegex.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!phoneRegex.test(form.phoneNumber)) {
      newErrors.phoneNumber = "Phone number must be exactly 10 digits";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await signupRequest(form);
      toast.success("Signup successful! Please login.");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message);

      console.error(err);
    }
  };

  const inputClasses =
    "w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/30 outline-none transition";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f3e8ff,_#e0e7ff)]">
      <div className="page-shell flex items-center justify-center py-12">
        <div className="glass-card w-full max-w-lg p-8">
          <div className="text-center mb-8">
            <p className="inline-flex items-center rounded-full bg-brand-purple/10 px-4 py-1 text-sm font-medium text-brand-purple">
              Join the LocalLoop community
            </p>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Share, borrow and connect with your neighbourhood.
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                className={inputClasses}
                onChange={handleChange}
                required
                autoComplete="name"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                className={`${inputClasses} ${
                  errors.email ? "border-red-400" : ""
                }`}
                onChange={handleChange}
                required
                autoComplete="email"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                name="phoneNumber"
                placeholder="Enter 10-digit phone number"
                className={`${inputClasses} ${
                  errors.phoneNumber ? "border-red-400" : ""
                }`}
                onChange={handleChange}
                required
                autoComplete="tel"
                maxLength={10}
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                className={inputClasses}
                onChange={handleChange}
                required
                autoComplete="new-password"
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
              Sign Up
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-brand-purple hover:text-brand-pink"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
