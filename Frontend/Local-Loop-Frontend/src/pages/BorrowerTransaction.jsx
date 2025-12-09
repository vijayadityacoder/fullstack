// src/pages/BorrowerTransactions.jsx
import React, { useEffect, useState } from "react";
import {
  getActiveForBorrower,
  markPickedUp,
  readyForReturn,
} from "../api/transactions";
import { toast } from "react-toastify";
import StatusChip from "../components/StatusChip";

export default function BorrowerTransactions() {
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getActiveForBorrower();
      setTxs(res.data || []);
    } catch {
      toast.error("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handlePickedUp = async (id) => {
    try {
      setWorkingId(id);
      await markPickedUp(id);
      toast.success("Marked as picked up");
      setTxs((p) =>
        p.map((t) => (t.id === id ? { ...t, status: "PICKED_UP" } : t))
      );
    } catch {
      toast.error("Failed");
    } finally {
      setWorkingId(null);
    }
  };

  const handleReadyForReturn = async (id) => {
    try {
      setWorkingId(id);
      await readyForReturn(id);
      toast.success("Marked ready for return");
      setTxs((p) =>
        p.map((t) => (t.id === id ? { ...t, status: "READY_FOR_RETURN" } : t))
      );
    } catch {
      toast.error("Failed");
    } finally {
      setWorkingId(null);
    }
  };

  if (loading) return <p>Loading transactions…</p>;
  if (!txs.length) return <p>No active borrows.</p>;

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
                Lender: {t.lender?.fullName}
              </p>
              <p className="text-xs text-slate-400">
                Since {new Date(t.startedAt).toLocaleString()}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              {t.status === "READY_FOR_PICKUP" && (
                <button
                  onClick={() => handlePickedUp(t.id)}
                  disabled={workingId === t.id}
                  className="rounded-md bg-indigo-600 px-3 py-1 text-sm text-white"
                >
                  Mark picked up
                </button>
              )}

              {t.status === "PICKED_UP" && (
                <button
                  onClick={() => handleReadyForReturn(t.id)}
                  disabled={workingId === t.id}
                  className="rounded-md bg-purple-600 px-3 py-1 text-sm text-white"
                >
                  Ready for return
                </button>
              )}

              {t.status !== "READY_FOR_PICKUP" &&
                t.status !== "PICKED_UP" &&
                t.status !== "READY_FOR_RETURN" && (
                  <span className="text-sm text-slate-400">No actions</span>
                )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
