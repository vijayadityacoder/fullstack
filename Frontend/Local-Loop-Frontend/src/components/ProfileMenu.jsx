import { useEffect, useRef } from "react";
import { FiUser, FiMapPin, FiPlusCircle, FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

const ProfileMenu = ({ isOpen, setIsOpen, onUpdateAddress }) => {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const { currentUser, userItems, handleLogout } = useUser();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, setIsOpen]);

  const formatJoinDate = (dateString) => {
    if (!dateString) return "Not available";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <div
      ref={menuRef}
      className="absolute right-0 mt-3 w-72 rounded-2xl bg-white p-5 text-slate-900 shadow-2xl"
    >
      {isOpen && (
        <div>
          <div className="mb-4 border-b border-slate-100 pb-4">
            <p className="text-base font-semibold">{currentUser?.fullName}</p>
            <p className="text-sm text-slate-500">{currentUser?.email}</p>
          </div>

          <div className="mb-4 flex justify-between text-center text-sm">
            <div>
              <p className="text-lg font-bold text-brand-purple">
                {userItems.length}
              </p>
              <p className="text-slate-500">Listed</p>
            </div>
            <div>
              <p className="text-lg font-bold text-emerald-500">0</p>
              <p className="text-slate-500">Lended</p>
            </div>
            <div>
              <p className="text-lg font-bold text-sky-500">0</p>
              <p className="text-slate-500">Borrowed</p>
            </div>
          </div>

          <div className="mb-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            Joined - {formatJoinDate(currentUser?.created_at)}
          </div>

          <div className="space-y-2 text-sm font-medium text-slate-700">
            <button
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-slate-100"
              onClick={() => {
                navigate("/profile");
                closeMenu();
              }}
            >
              <FiUser /> View Profile
            </button>

            <button
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-slate-100"
              onClick={() => {
                onUpdateAddress?.();
                closeMenu();
              }}
            >
              <FiMapPin /> Add Address
            </button>

            <button
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-slate-100"
              onClick={() => {
                navigate("/add-item");
                closeMenu();
              }}
            >
              <FiPlusCircle /> List Item
            </button>

            <button
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-red-500 transition hover:bg-red-50"
              onClick={() => {
                handleLogout();
                closeMenu();
              }}
            >
              <FiLogOut /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default ProfileMenu;
