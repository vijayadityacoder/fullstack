import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getLenderRequests,
  approveRequest,
  rejectRequest,
} from "../api/borrowRequests";
import { toast } from "react-toastify";
import StatusChip from "./StatusChip";
import { FiCheckCircle, FiXCircle, FiCalendar, FiPackage, FiInbox } from "react-icons/fi";

export default function LenderRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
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
        title: "No Requests Received",
        message: "When someone requests your items, they'll appear here for your review.",
        buttonText: "Add Your First Item",
        buttonAction: () => navigate("/add-item")
      };
    }
    
    switch (filter) {
      case "PENDING":
        return {
          title: "No Pending Requests",
          message: "All caught up! No requests waiting for your response."
        };
      case "APPROVED":
        return {
          title: "No Approved Requests",
          message: "You haven't approved any requests yet."
        };
      case "REJECTED":
        return {
          title: "No Rejected Requests",
          message: "You haven't rejected any requests yet."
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
      const res = await getLenderRequests();
      setRequests(res.data || []);
    } catch (err) {
      toast.error("Failed to load Lender Requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      await approveRequest(id);
      toast.success("Request approved");
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "APPROVED" } : r))
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id) => {
    setProcessingId(id);
    try {
      await rejectRequest(id);
      toast.info("Request rejected");
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: "REJECTED" } : r))
      );
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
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
                  ? "bg-blue-500 text-white shadow-md"
                  : "text-slate-600 hover:text-blue-600 hover:bg-blue-50"
              }`}
            >
              {status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>
      {filteredRequests.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
            <FiInbox className="w-16 h-16 text-blue-500" />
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
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg"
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
                {/* Requester Profile */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-lg flex-shrink-0">
                  {req.requester.profileImageUrl ? (
                    <img
                      src={req.requester.profileImageUrl}
                      alt={req.requester.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    req.requester.fullName?.charAt(0)?.toUpperCase() || "R"
                  )}
                </div>

                <div className="flex-1">
                  {/* Requester Name */}
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {req.requester.fullName}
                  </h3>

                  <div className="mb-3">
                    <StatusChip status={req.status} />
                  </div>

                  {/* Item Info - Clickable */}
                  <div 
                    onClick={() => navigate(`/item/${req.item.id}`)}
                    className="flex items-center gap-3 mb-4 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg overflow-hidden">
                      {req.item.images && req.item.images.length > 0 ? (
                        <img
                          src={req.item.images[0]}
                          alt={req.item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FiPackage className="w-6 h-6 text-slate-500" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 hover:text-blue-600 transition-colors">
                        {req.item.name}
                      </p>
                      <p className="text-sm text-slate-500">Click to view item details</p>
                    </div>
                  </div>

                  {/* Date Range */}
                  <div className="flex items-center gap-2 text-sm text-slate-600 bg-blue-50 px-3 py-2 rounded-lg mb-4">
                    <FiCalendar className="w-4 h-4 text-blue-500" />
                    <span>
                      {new Date(req.borrowFrom).toLocaleDateString()} → {new Date(req.borrowTo).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  {req.status === "PENDING" && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={processingId === req.id}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-lg disabled:opacity-60"
                      >
                        <FiCheckCircle className="w-5 h-5" />
                        {processingId === req.id ? "Approving..." : "Approve"}
                      </button>

                      <button
                        onClick={() => handleReject(req.id)}
                        disabled={processingId === req.id}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-semibold hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg disabled:opacity-60"
                      >
                        <FiXCircle className="w-5 h-5" />
                        {processingId === req.id ? "Rejecting..." : "Reject"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}