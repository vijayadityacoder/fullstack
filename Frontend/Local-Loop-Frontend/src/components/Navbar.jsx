import React from "react";

const NavigationBar = () => {
  return (
    <nav className="bg-white border-b border-slate-200 text-slate-900 shadow-sm">
      <div className="page-shell flex h-16 items-center justify-between">
        <a
          href="/"
          className="text-xl font-bold tracking-tight text-brand-purple"
        >
          LocalLoop
        </a>
        <div className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <a
            href="/"
            className="text-slate-700 transition hover:text-brand-purple"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            className="text-slate-700 transition hover:text-brand-purple"
          >
            How It Works
          </a>
          <a
            href="#categories"
            className="text-slate-700 transition hover:text-brand-purple"
          >
            Categories
          </a>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/login"
            className="rounded-full border border-slate-300 px-4 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Login
          </a>
          <a
            href="/signup"
            className="rounded-full bg-brand-gradient px-4 py-1.5 text-sm font-semibold text-slate-900 shadow-sm"
          >
            Sign Up
          </a>
        </div>
      </div>
    </nav>
  );
};

export default NavigationBar;
