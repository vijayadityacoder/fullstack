// src/pages/LenderTransactions.jsx
import React, { useEffect, useState } from "react";
import {
  getActiveForLender,
  readyForPickup,
  markReturned,
} from "../api/transactions";
import { toast } from "react-toastify";
import StatusChip from "../components/StatusChip";

export default function LenderTransactions() {
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getActiveForLender();
      setTxs(res.data || []);
    } catch {
      toast.error(err.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleReadyForPickup = async (id) => {
    try {
      setWorkingId(id);
      await readyForPickup(id);
      toast.success("Marked ready for pickup");
      setTxs((p) =>
        p.map((t) => (t.id === id ? { ...t, status: "READY_FOR_PICKUP" } : t))
      );
    } catch {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setWorkingId(null);
    }
  };

  const handleReturned = async (id) => {
    try {
      setWorkingId(id);
      await markReturned(id);
      toast.success("Marked returned — transaction complete");
      setTxs((p) => p.filter((t) => t.id !== id)); // remove completed
    } catch {
      toast.error(err.response?.data?.message || "Failed");
    } finally {
      setWorkingId(null);
    }
  };

  if (loading) return <p>Loading transactions…</p>;
  if (!txs.length) return <p>No active lends.</p>;

  return (
    <div className="space-y-4">
      {txs.map((t) => (
        <div key={t.id} className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">{t.item?.name}</h3>
                <StatusChip status={t.status} />
              </div>
              <p className="text-sm text-slate-500 mt-1">
                Borrower: {t.borrower?.fullName}
              </p>
              <p className="text-xs text-slate-400">
                Since {new Date(t.startedAt).toLocaleString()}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              {t.status === "APPROVED" && (
                <button
                  onClick={() => handleReadyForPickup(t.id)}
                  disabled={workingId === t.id}
                  className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white"
                >
                  Mark ready for pickup
                </button>
              )}

              {t.status === "READY_FOR_RETURN" && (
                <button
                  onClick={() => handleReturned(t.id)}
                  disabled={workingId === t.id}
                  className="rounded-md bg-emerald-600 px-3 py-1 text-sm text-white"
                >
                  Mark returned
                </button>
              )}

              <span className="text-sm text-slate-400">
                Actions depend on status
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
