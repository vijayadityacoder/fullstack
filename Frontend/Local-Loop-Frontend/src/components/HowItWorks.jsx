import React from "react";
import { LuUserPlus, LuRefreshCcw, LuPiggyBank } from "react-icons/lu";

const steps = [
  {
    icon: LuUserPlus,
    title: "Create and verify your profile",
    text: "Sign up, add a profile photo and verify your identity to build trust.",
  },
  {
    icon: LuRefreshCcw,
    title: "List or borrow in seconds",
    text: "Share items you own or request things you need with a single tap.",
  },
  {
    icon: LuPiggyBank,
    title: "Connect, coordinate, save",
    text: "Chat securely, arrange pickup and keep extra cash in your wallet.",
  },
];

const HowItWorks = () => {
  return (
    <section className="bg-slate-50 py-20">
      <div className="page-shell">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            How LocalLoop Works
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Simple, secure, and community-driven sharing in three steps.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map(({ icon: Icon, title, text }, idx) => (
            <div key={title} className="relative">
              {/* Step Number */}
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-lg flex items-center justify-center font-bold text-lg mr-4 shadow-lg">
                  {idx + 1}
                </div>
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
              
              {/* Content */}
              <h3 className="text-xl font-semibold text-slate-900 mb-3">
                {title}
              </h3>
              <p className="text-slate-600 leading-relaxed">
                {text}
              </p>
              
              {/* Connecting Arrow */}
              {idx < steps.length - 1 && (
                <div className="hidden md:block absolute top-6 -right-4 w-8 h-0.5 bg-slate-300">
                  <div className="absolute right-0 top-[-3px] w-0 h-0 border-l-[6px] border-l-slate-300 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
