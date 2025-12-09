import React, { useState } from "react";
import { FiSend, FiInbox } from "react-icons/fi";
import LenderRequests from "../components/LenderRequests";
import BorrowerRequests from "../components/BorrowerRequests";

export default function RequestsTabs() {
  const [activeTab, setActiveTab] = useState("borrower");

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="w-full max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-700 to-slate-900 bg-clip-text text-transparent mb-3">
            Your Requests
          </h1>
          <p className="text-slate-600 text-lg">
            Manage your borrowing and lending requests
          </p>
        </div>

        {/* TAB BUTTONS */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-2xl p-2 shadow-lg border border-slate-200 flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => setActiveTab("borrower")}
              className={`flex items-center justify-center gap-3 px-4 sm:px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                activeTab === "borrower"
                  ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg"
                  : "text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
              }`}
            >
              <FiSend className="w-4 h-4" />
              My Borrow Requests
            </button>
            <button
              onClick={() => setActiveTab("lender")}
              className={`flex items-center justify-center gap-3 px-4 sm:px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                activeTab === "lender"
                  ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg"
                  : "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
              }`}
            >
              <FiInbox className="w-4 h-4" />
              Received Requests
            </button>
          </div>
        </div>

        {/* TAB CONTENT */}
        <div className="transition-all duration-300">
          {activeTab === "borrower" ? <BorrowerRequests /> : <LenderRequests />}
        </div>
      </div>
    </div>
  );
}
