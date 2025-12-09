import React from "react";

const STATUS_STYLE = {
  PENDING: "bg-yellow-50 text-yellow-800",
  APPROVED: "bg-emerald-50 text-emerald-800",
  REJECTED: "bg-red-50 text-red-700",
  READY_FOR_PICKUP: "bg-blue-50 text-blue-700",
  PICKED_UP: "bg-indigo-50 text-indigo-800",
  READY_FOR_RETURN: "bg-purple-50 text-purple-800",
  RETURNED: "bg-slate-100 text-slate-700",
};

export default function StatusChip({ status }) {
  const label = (s) => {
    switch ((s || "").toLowerCase()) {
      case "pending":
        return "Pending";
      case "approved":
        return "Approved";
      case "rejected":
        return "Rejected";
      case "ready_for_pickup":
      case "readyforpickup":
      case "readyforpickup":
        return "Ready for pickup";
      case "picked_up":
      case "pickedup":
        return "Picked up";
      case "ready_for_return":
      case "readyforreturn":
        return "Ready for return";
      case "returned":
        return "Returned";
      default:
        return s || "Unknown";
    }
  };

  const key = (status || "UNKNOWN").toUpperCase().replace(/\s+/g, "_");
  const classes = STATUS_STYLE[key] || "bg-slate-100 text-slate-700";

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${classes}`}
    >
      {label(status)}
    </span>
  );
}
