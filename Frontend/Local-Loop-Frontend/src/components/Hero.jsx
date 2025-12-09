import React from "react";
import {
  FiMessageCircle,
  FiArrowRight,
  FiUsers,
  FiShield,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();

  return (
    <section className="relative bg-white">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#f8fafc_1px,transparent_1px),linear-gradient(to_bottom,#f8fafc_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-40 pointer-events-none" />

      <div className="page-shell relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[80vh] py-16">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-full text-sm font-medium">
              <FiUsers className="w-4 h-4" />
              Trusted by 10,000+ neighbors
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
              Share resources.
              <span className="text-slate-600"> Save money.</span>
            </h1>

            <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
              Connect with your community to borrow and lend everyday items.
              From power tools to kitchen appliances, find what you need nearby.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 relative z-20">
              <button
                onClick={() => {
                  console.log("Add item clicked!");
                  navigate("/add-item");
                }}
                className="w-full sm:w-auto bg-emerald-600 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-emerald-700 transition-colors duration-200"
              >
                List an Item
              </button>
              <button
                onClick={() => {
                  console.log("Browse clicked!");
                  navigate("/lends");
                }}
                className="w-full sm:w-auto flex items-center justify-center border-2 border-emerald-600 text-emerald-600 px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-semibold hover:bg-emerald-600 hover:text-white transition-all duration-200"
              >
                Browse Items
                <FiArrowRight className="w-5 h-5 ml-2" />
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center gap-8 pt-8 border-t border-slate-200">
              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <FiShield className="w-4 h-4 text-emerald-600" />
                </div>
                <span className="text-sm font-medium">Verified Users</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMessageCircle className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium">Secure Messaging</span>
              </div>
            </div>
          </div>

          {/* Right Content - AI Assistant */}
          <div className="lg:pl-8">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-200">
              <div className="flex items-start gap-4 mb-6">
                <div className="relative w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FiMessageCircle className="w-6 h-6 text-white" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    AI-Powered Assistant
                  </h3>
                  <p className="text-slate-600">
                    Get personalized recommendations and instant help finding
                    the perfect items in your neighborhood.
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                  <p className="text-sm text-slate-700">
                    "I need a drill for a weekend project"
                  </p>
                </div>
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-lg ml-8 animate-fadeInUp">
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-2 h-2 bg-white rounded-full animate-bounce"
                      style={{ animationDelay: "0s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-white rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-white rounded-full animate-bounce"
                      style={{ animationDelay: "0.4s" }}
                    ></div>
                  </div>
                  <p className="text-sm">
                    Found 3 power drills within 0.5 miles. Would you like to see
                    cordless or corded options?
                  </p>
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl">
                Try AI Assistant
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
