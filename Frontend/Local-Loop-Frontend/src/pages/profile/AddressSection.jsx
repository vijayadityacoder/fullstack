import { FiPlusCircle, FiTrash2 } from "react-icons/fi";

const AddressSection = ({ 
  userAddresses, 
  onAddAddress, 
  onEditAddress, 
  onDeleteAddress 
}) => {
  return (
    <section className="glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-semibold text-slate-500">
          Address information
        </p>
        <button
          className="flex items-center gap-1 rounded-full border border-brand-purple/30 bg-brand-purple/10 px-3 py-1.5 text-sm font-semibold text-brand-purple hover:bg-brand-purple/20 hover:border-brand-purple"
          onClick={onAddAddress}
        >
          <FiPlusCircle size={16} />
          Add address
        </button>
      </div>

      {userAddresses.length > 0 ? (
        <div className="space-y-3">
          {userAddresses.map((address) => (
            <div
              key={address.id}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50"
            >
              <div className="text-sm text-slate-600">
                <p className="font-semibold text-slate-800">
                  {address.addressLine}
                </p>
                <p>
                  {address.city}, {address.state} - {address.pincode}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-purple hover:text-brand-purple"
                  onClick={() => onEditAddress(address)}
                >
                  Edit
                </button>
                <button
                  className="rounded-full p-1.5 text-red-500 hover:bg-red-50"
                  onClick={() => onDeleteAddress(address)}
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          No addresses added yet.
        </p>
      )}
    </section>
  );
};

export default AddressSection;