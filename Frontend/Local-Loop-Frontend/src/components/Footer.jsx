import React from "react";

const Footer = () => {
  return (
    <footer className="bg-slate-50 py-8 text-slate-600">
      <div className="page-shell flex flex-col items-center gap-4 text-center text-sm text-slate-500 md:flex-row md:justify-between md:text-left">
        <p>© {new Date().getFullYear()} LocalLoop. Built for neighbourhoods.</p>
        <div className="flex gap-6">
          <a href="/" className="text-slate-600 hover:text-brand-purple">
            About
          </a>
          <a
            href="mailto:hello@localloop.app"
            className="text-slate-600 hover:text-brand-purple"
          >
            Contact
          </a>
          <a href="/" className="text-slate-600 hover:text-brand-purple">
            Privacy
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
