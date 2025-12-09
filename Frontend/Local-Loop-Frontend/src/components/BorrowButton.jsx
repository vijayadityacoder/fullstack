import React, { useState } from "react";
import { createBorrowRequest } from "../api/borrowRequests";
import { toast } from "react-toastify";

export default function BorrowButton({ itemId }) {
  const [loading, setLoading] = useState(false);

  const handleBorrow = async () => {
    try {
      setLoading(true);
      await createBorrowRequest({
        itemId,
        message: "I'd like to borrow this.",
      });
      toast.success("Borrow request sent to owner");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to send request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleBorrow}
      disabled={loading}
      className="rounded-full bg-brand-gradient px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:shadow-md transition disabled:opacity-60"
    >
      {loading ? "Requesting..." : "Request to Borrow"}
    </button>
  );
}
