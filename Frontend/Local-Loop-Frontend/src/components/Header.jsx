import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import {
  FiHeart,
  FiMessageCircle,
  FiHome,
  FiList,
  FiBell,
} from "react-icons/fi";
import { AiOutlineShoppingCart } from "react-icons/ai";

import { useUser } from "../context/UserContext";
import ProfileMenu from "./ProfileMenu";
import UpdateAddressModal from "./UpdateAddressModal";
import { getLenderRequests, getBorrowerRequests } from "../api/borrowRequests";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, isLoggedIn, updateUserAddress } = useUser();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [location.pathname]);

  // Fetch pending requests count
  const fetchPendingRequests = async () => {
    if (!isLoggedIn) return;

    try {
      const [lenderResponse, borrowerResponse] = await Promise.all([
        getLenderRequests(),
        getBorrowerRequests(),
      ]);

      const pendingLenderRequests = lenderResponse.data.filter(
        (request) => request.status === "PENDING"
      );
      const pendingBorrowerRequests = borrowerResponse.data.filter(
        (request) => request.status === "PENDING"
      );

      const totalPending =
        pendingLenderRequests.length + pendingBorrowerRequests.length;
      setPendingRequestsCount(totalPending);
    } catch (error) {
      console.error("Failed to fetch pending requests:", error);
      setPendingRequestsCount(0);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchPendingRequests();
      const interval = setInterval(fetchPendingRequests, 5000);

      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 text-slate-900 shadow-lg backdrop-blur">
        <div className="page-shell flex h-20 items-center justify-between gap-4">
          <button
            onClick={() => navigate("/")}
            className="text-2xl font-bold tracking-tight text-brand-purple transition hover:text-brand-pink"
          >
            LocalLoop
          </button>

          <div className="flex items-center gap-6">
            <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
              <button
                onClick={() => navigate("/")}
                className={`flex items-center gap-2 transition hover:text-brand-purple ${
                  location.pathname === "/"
                    ? "text-brand-purple"
                    : "text-slate-500"
                }`}
              >
                <FiHome size={18} />
                Home
              </button>

              <button
                onClick={() => navigate("/lends")}
                className={`flex items-center gap-2 transition hover:text-brand-purple ${
                  location.pathname === "/lends"
                    ? "text-brand-purple"
                    : "text-slate-500"
                }`}
              >
                <FiList size={18} />
                Lends
              </button>

              {/* {isLoggedIn && (
                <button
                  onClick={() => navigate("/borrows")}
                  className={`flex items-center gap-2 transition hover:text-brand-purple ${
                    location.pathname === "/borrows"
                      ? "text-brand-purple"
                      : "text-slate-500"
                  }`}
                >
                  <AiOutlineShoppingCart size={18} />
                  My Borrows
                </button>
              )} */}

              {isLoggedIn && (
                <button
                  onClick={() => navigate("/requests")}
                  className={`flex items-center gap-2 transition hover:text-brand-purple relative ${
                    location.pathname === "/borrow-requests"
                      ? "text-brand-purple"
                      : "text-slate-500"
                  }`}
                >
                  <FiMessageCircle size={18} />
                  Requests
                  {pendingRequestsCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
                      {pendingRequestsCount > 99 ? "99+" : pendingRequestsCount}
                    </span>
                  )}
                </button>
              )}
            </nav>

            {isLoggedIn ? (
              <>
                <div className="hidden items-center gap-3 lg:flex">
                  <button
                    className="rounded-full p-2 text-slate-500 transition hover:bg-brand-purple/10 hover:text-brand-purple"
                    onClick={() => toast.info("Favorites coming soon!")}
                  >
                    <FiHeart size={20} />
                  </button>
                  <button
                    className="rounded-full p-2 text-slate-500 transition hover:bg-brand-purple/10 hover:text-brand-purple"
                    onClick={() => navigate("/chats")}
                  >
                    <FiMessageCircle size={20} />
                  </button>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setProfileMenuOpen((prev) => !prev)}
                    className="flex items-center gap-3 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-white"
                  >
                    {currentUser?.profileImageUrl ? (
                      <img
                        src={currentUser.profileImageUrl}
                        alt="Profile"
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-brand-purple">
                        {currentUser?.fullName?.[0]?.toUpperCase() || "U"}
                      </div>
                    )}

                    <span className="hidden lg:inline">
                      {currentUser?.fullName?.split(" ")[0] || "User"}
                    </span>
                  </button>

                  {profileMenuOpen && (
                    <ProfileMenu
                      isOpen={profileMenuOpen}
                      setIsOpen={setProfileMenuOpen}
                      onUpdateAddress={() => setShowAddressModal(true)}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate("/login")}
                  className="rounded-full border border-brand-purple/30 px-4 py-2 text-sm font-semibold text-brand-purple transition hover:bg-brand-purple/10"
                >
                  Login
                </button>
                <button
                  onClick={() => navigate("/signup")}
                  className="rounded-full bg-brand-gradient px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:shadow-md"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <UpdateAddressModal
        open={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        initialData={null}
        onSuccess={updateUserAddress}
      />
    </>
  );
};

export default Header;
