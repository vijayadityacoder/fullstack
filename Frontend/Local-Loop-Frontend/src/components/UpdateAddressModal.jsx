import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { addAddressForUser, updateAddress } from "../api/address";
import Modal from "./ui/Modal";

const UpdateAddressModal = ({ open, onClose, initialData, onSuccess }) => {
  const [formData, setFormData] = useState({
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
    id: null,
  });
  const [loading, setLoading] = useState(false);

  const formInputClasses =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/30 outline-none transition";

  useEffect(() => {
    if (initialData) {
      setFormData({
        addressLine: initialData.addressLine || "",
        city: initialData.city || "",
        state: initialData.state || "",
        pincode: initialData.pincode || "",
        isDefault: Boolean(initialData.isDefault),
        id: initialData.id || null,
      });
    } else {
      setFormData({
        addressLine: "",
        city: "",
        state: "",
        pincode: "",
        isDefault: false,
        id: null,
      });
    }
  }, [initialData]);

  const validateForm = () => {
    if (!formData.addressLine?.trim()) {
      toast.error("Address is required");
      return false;
    }
    if (!formData.city?.trim()) {
      toast.error("City is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      const { id, ...payload } = formData;
      let savedAddress;

      if (id) {
        await updateAddress(id, payload);
        savedAddress = { id, ...payload };
      } else {
        const res = await addAddressForUser(userId, payload);
        savedAddress = res.data;
      }

      toast.success("Address saved successfully");
      onSuccess?.(savedAddress);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to save address");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? "Update Address" : "Add Address"}
      size="sm"
    >
      <div className="space-y-4">
        <div>
          <label className="text-sm font-semibold text-slate-700">
            Address / Colony Name
          </label>
          <input
            className={formInputClasses}
            value={formData.addressLine}
            onChange={(e) =>
              setFormData({ ...formData, addressLine: e.target.value })
            }
            placeholder="Street and house number"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-slate-700">City</label>
          <input
            className={formInputClasses}
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            placeholder="City"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              State
            </label>
            <input
              className={formInputClasses}
              value={formData.state}
              onChange={(e) =>
                setFormData({ ...formData, state: e.target.value })
              }
              placeholder="State"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Pincode
            </label>
            <input
              className={formInputClasses}
              value={formData.pincode}
              onChange={(e) =>
                setFormData({ ...formData, pincode: e.target.value })
              }
              placeholder="6-digit pincode"
            />
          </div>
        </div>

        {"isDefault" in formData && (
          <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
            <input
              type="checkbox"
              checked={formData.isDefault}
              onChange={(e) =>
                setFormData({ ...formData, isDefault: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-brand-purple focus:ring-brand-purple/40"
            />
            Set as default address
          </label>
        )}
      </div>

      <div className="mt-6 flex gap-3 justify-end">
        <button
          onClick={onClose}
          className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-slate-900 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          style={{
            background:
              "linear-gradient(135deg, #f7f4ff 0%, #f2e8ff 50%, #fde7ef 100%)",
          }}
        >
          {loading ? (
            <>
              <span
                className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                role="status"
                aria-label="loading"
              />
              Saving...
            </>
          ) : (
            "Save Address"
          )}
        </button>
      </div>
    </Modal>
  );
};

export default UpdateAddressModal;
