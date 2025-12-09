import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBorrowerRequests } from "../api/borrowRequests";
import { toast } from "react-toastify";
import StatusChip from "./StatusChip";
import { FiCalendar, FiUser, FiPackage, FiSend } from "react-icons/fi";

export default function BorrowerRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const navigate = useNavigate();

  const filterRequests = (status) => {
    if (status === "ALL") return requests;
    return requests.filter(req => req.status === status);
  };

  const filteredRequests = filterRequests(filter);

  const getEmptyMessage = () => {
    if (requests.length === 0) {
      return {
        title: "No Borrow Requests Yet",
        message: "Start exploring items and send your first borrow request!",
        buttonText: "Browse Items",
        buttonAction: () => navigate("/")
      };
    }
    
    switch (filter) {
      case "PENDING":
        return {
          title: "No Pending Requests",
          message: "You don't have any requests waiting for approval."
        };
      case "APPROVED":
        return {
          title: "No Approved Requests",
          message: "None of your requests have been approved yet."
        };
      case "REJECTED":
        return {
          title: "No Rejected Requests",
          message: "None of your requests have been rejected."
        };
      default:
        return {
          title: "No Requests Found",
          message: "No requests match the current filter."
        };
    }
  };

  const emptyState = getEmptyMessage();

  const load = async () => {
    try {
      const res = await getBorrowerRequests();
      setRequests(res.data || []);
    } catch (err) {
      toast.error("Failed to load borrower requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex justify-center">
        <div className="bg-white rounded-xl p-1 shadow-md border border-slate-200 flex gap-1">
          {["ALL", "PENDING", "APPROVED", "REJECTED"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filter === status
                  ? "bg-emerald-500 text-white shadow-md"
                  : "text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
              }`}
            >
              {status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>
      {filteredRequests.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
            <FiSend className="w-16 h-16 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-3">
            {emptyState.title}
          </h3>
          <p className="text-slate-500 text-lg mb-6">
            {emptyState.message}
          </p>
          {emptyState.buttonText && (
            <button
              onClick={emptyState.buttonAction}
              className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-lg"
            >
              {emptyState.buttonText}
            </button>
          )}
        </div>
      ) : (
        filteredRequests.map((req) => (
          <div
            key={req.id}
            className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                {/* Item Image */}
                <div 
                  onClick={() => navigate(`/item/${req.item.id}`)}
                  className="w-20 h-20 bg-gradient-to-br from-slate-200 to-slate-300 rounded-xl overflow-hidden cursor-pointer hover:scale-105 transition-transform duration-200 flex-shrink-0"
                >
                  {req.item.images && req.item.images.length > 0 ? (
                    <img
                      src={req.item.images[0]}
                      alt={req.item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FiPackage className="w-8 h-8 text-slate-500" />
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  {/* Item Name - Clickable */}
                  <h3 
                    onClick={() => navigate(`/item/${req.item.id}`)}
                    className="text-xl font-bold text-slate-900 mb-2 cursor-pointer hover:text-emerald-600 transition-colors"
                  >
                    {req.item.name}
                  </h3>

                  <div className="mb-3">
                    <StatusChip status={req.status} />
                  </div>

                  {/* Lender Info */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-purple to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">
                      {req.lender.profileImageUrl ? (
                        <img
                          src={req.lender.profileImageUrl}
                          alt={req.lender.fullName}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        req.lender.fullName?.charAt(0)?.toUpperCase() || "L"
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Lender: {req.lender.fullName}
                      </p>
                    </div>
                  </div>

                  {/* Date Range */}
                  <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-3 py-2 rounded-lg">
                    <FiCalendar className="w-4 h-4 text-emerald-500" />
                    <span>
                      {new Date(req.borrowFrom).toLocaleDateString()} → {new Date(req.borrowTo).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}