import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiArrowLeft,
  FiMapPin,
  FiPlusCircle,
  FiLogOut,
  FiCamera,
  FiTrash2,
} from "react-icons/fi";

import Modal from "../../components/ui/Modal";
import API from "../../api/axiosConfig";
import { fetchUser } from "../../api/user";
import { uploadProfileImage } from "../../api/profile";
import { deleteItem } from "../../api/items";
import { deleteAddress } from "../../api/address";

import UpdateAddressModal from "../../components/UpdateAddressModal";
import AddressSection from "./AddressSection";
import MyListedItems from "./MyListedItems";

const formInputClasses =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/30 outline-none transition";

const compressImage = (file, maxSizeKB = 1024) => {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      let { width, height } = img;
      const maxDimension = 1200;

      if (width > height && width > maxDimension) {
        height = (height * maxDimension) / width;
        width = maxDimension;
      } else if (height > maxDimension) {
        width = (width * maxDimension) / height;
        height = maxDimension;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.8;
      const tryCompress = () => {
        canvas.toBlob(
          (blob) => {
            if (blob.size <= maxSizeKB * 1024 || quality <= 0.1) {
              resolve(new File([blob], file.name, { type: "image/jpeg" }));
            } else {
              quality -= 0.1;
              tryCompress();
            }
          },
          "image/jpeg",
          quality
        );
      };

      tryCompress();
    };

    img.src = URL.createObjectURL(file);
  });
};

const Profile = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [userItems, setUserItems] = useState([]);
  const [userAddresses, setUserAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);

  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [showDeleteAddressModal, setShowDeleteAddressModal] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);

  const [editProfile, setEditProfile] = useState({
    fullName: "",
    phoneNumber: "",
  });

  useEffect(() => {
    loadProfile();
  }, [navigate]);

  const loadProfile = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      toast.info("Please login to view your profile");
      navigate("/login");
      return;
    }

    try {
      const userRes = await fetchUser(userId);
      setCurrentUser(userRes.data);
      setUserItems(userRes.data.items || []);
      setEditProfile({
        fullName: userRes.data.fullName || "",
        phoneNumber: userRes.data.phoneNumber || "",
      });

      setUserAddresses(userRes?.data?.addresses || []);
    } catch (err) {
      console.error("Failed to load profile", err);
      toast.error(err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    toast.success("Logged out successfully!");
    navigate("/");
  };

  const formatJoinDate = (dateString) => {
    if (!dateString) return "Not available";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleAddressSuccess = (savedAddress) => {
    if (selectedAddress) {
      // Update existing address
      setUserAddresses((prev) =>
        prev.map((addr) =>
          addr.id === selectedAddress.id ? savedAddress : addr
        )
      );
    } else {
      // Add new address
      setUserAddresses((prev) => [...prev, savedAddress]);
    }
    setSelectedAddress(null);
  };

  const handleDeleteItem = async () => {
    try {
      await deleteItem(itemToDelete.id);
      toast.success("Item deleted successfully");
      setShowDeleteModal(false);

      // Refresh user data
      const userId = localStorage.getItem("userId");
      const userRes = await fetchUser(userId);
      setUserItems(userRes.data.items || []);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message);
    }
  };

  const handleDeleteAddress = async () => {
    try {
      await deleteAddress(addressToDelete.id);
      toast.success("Address deleted successfully");
      setShowDeleteAddressModal(false);
      await loadProfile();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message);
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size should be under 5MB");
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await uploadProfileImage(formData);
      setCurrentUser((prev) =>
        prev ? { ...prev, profileImageUrl: res.data.imageUrl } : prev
      );
      toast.success("Profile photo updated");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleProfileUpdate = async () => {
    if (!editProfile.fullName?.trim()) {
      toast.error("Full name is required");
      return;
    }

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      const res = await API.put(`/user/${userId}`, {
        fullName: editProfile.fullName,
        phoneNumber: editProfile.phoneNumber,
      });

      setCurrentUser((prev) => ({
        ...prev,
        fullName: res.data.fullName,
        phoneNumber: res.data.phoneNumber,
      }));

      toast.success("Profile updated successfully");
      setShowEditProfileModal(false);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message);
    }
  };

  if (loading || !currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="text-center text-slate-500">
          <span className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-brand-purple"></span>
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="page-shell space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-brand-purple hover:text-brand-purple"
        >
          <FiArrowLeft />
          Back
        </button>

        <div className="grid gap-6 lg:grid-cols-[320px,1fr]">
          <div className="space-y-6">
            <div className="glass-card p-6 text-center">
              <div className="relative mx-auto w-24">
                {currentUser.profileImageUrl ? (
                  <img
                    src={currentUser.profileImageUrl}
                    alt="Profile"
                    className="h-24 w-24 rounded-full object-cover ring-4 ring-brand-purple/20"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-purple/20 text-3xl font-bold text-brand-purple">
                    {currentUser.fullName?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
                <label
                  htmlFor="photo-upload"
                  className="absolute bottom-0 right-0 flex h-8 w-8 cursor-pointer items-center justify-center 
             rounded-full bg-white text-black border border-gray-300 shadow-md 
             transition hover:bg-gray-100"
                >
                  {isUploadingPhoto ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent"></span>
                  ) : (
                    <FiCamera className="h-4 w-4 text-black" />
                  )}
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                  disabled={isUploadingPhoto}
                />
              </div>
              <h1 className="mt-4 text-xl font-bold text-slate-900">
                {currentUser.fullName || "User"}
              </h1>
              <p className="text-sm text-slate-500">{currentUser.email}</p>
              <button
                className="mt-4 w-full rounded-2xl border border-brand-purple px-4 py-2 text-sm font-semibold text-brand-purple hover:bg-brand-purple/10"
                onClick={() => setShowEditProfileModal(true)}
              >
                Edit profile
              </button>

              <div className="mt-6 grid grid-cols-3 gap-2 text-center text-xs text-slate-500">
                <div>
                  <p className="text-lg font-bold text-brand-purple">
                    {userItems.length}
                  </p>
                  <p>Listed</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-emerald-500">0</p>
                  <p>Lended</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-sky-500">0</p>
                  <p>Borrowed</p>
                </div>
              </div>

              <div className="mt-6 space-y-2 text-left text-sm text-slate-600">
                <p>
                  <span className="font-semibold text-slate-500">Phone: </span>
                  {currentUser.phoneNumber || "Not provided"}
                </p>
                <p>
                  <span className="font-semibold text-slate-500">Joined: </span>
                  {formatJoinDate(
                    currentUser.created_at || currentUser.createdAt
                  )}
                </p>
              </div>

              <button
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-50"
                onClick={handleLogout}
              >
                <FiLogOut /> Logout
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <AddressSection
              userAddresses={userAddresses}
              onAddAddress={() => {
                setSelectedAddress(null);
                setShowAddressModal(true);
              }}
              onEditAddress={(address) => {
                setSelectedAddress(address);
                setShowAddressModal(true);
              }}
              onDeleteAddress={(address) => {
                setSelectedAddress(null);
                setAddressToDelete(address);
                setShowDeleteAddressModal(true);
              }}
            />

            <MyListedItems
              userItems={userItems}
              onDeleteItem={(item) => {
                setItemToDelete(item);
                setShowDeleteModal(true);
              }}
            />

            <section className="glass-card p-6 text-center text-sm text-slate-500">
              <p>You haven't lended any items yet.</p>
              <p className="mt-1 text-xs">
                Items you lend out will appear in this section.
              </p>
            </section>
          </div>
        </div>
      </div>

      <UpdateAddressModal
        open={showAddressModal}
        onClose={() => {
          setShowAddressModal(false);
          setSelectedAddress(null);
          loadProfile();
        }}
        initialData={selectedAddress}
        onSuccess={handleAddressSuccess}
      />

      <Modal
        open={showEditProfileModal}
        onClose={() => setShowEditProfileModal(false)}
        title="Edit profile"
        size="sm"
        footer={
          <>
            <button
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              onClick={() => setShowEditProfileModal(false)}
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-brand-gradient px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm"
              style={{
                background:
                  "linear-gradient(135deg, #f7f4ff 0%, #f2e8ff 50%, #fde7ef 100%)",
              }}
              onClick={handleProfileUpdate}
            >
              Save changes
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Full Name *
            </label>
            <input
              className={formInputClasses}
              value={editProfile.fullName}
              onChange={(e) =>
                setEditProfile({ ...editProfile, fullName: e.target.value })
              }
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              className={formInputClasses}
              value={editProfile.phoneNumber}
              onChange={(e) =>
                setEditProfile({ ...editProfile, phoneNumber: e.target.value })
              }
              placeholder="Enter your phone number"
            />
          </div>
        </div>
      </Modal>

      {showDeleteModal && (
        <Modal
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Delete Item"
          size="sm"
        >
          <div className="text-center">
            <p className="text-slate-700">
              Are you sure you want to delete{" "}
              <strong>{itemToDelete?.name}</strong>?
            </p>
            <p className="mt-2 text-sm text-slate-500">
              This action cannot be undone.
            </p>
          </div>
          <div className="mt-6 flex gap-3 justify-end">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteItem}
              className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}

      {showDeleteAddressModal && (
        <Modal
          open={showDeleteAddressModal}
          onClose={() => setShowDeleteAddressModal(false)}
          title="Delete Address"
          size="sm"
        >
          <div className="text-center">
            <p className="text-slate-700">
              Are you sure you want to delete this address?
            </p>
            <p className="mt-2 text-sm text-slate-500">
              This action cannot be undone.
            </p>
          </div>
          <div className="mt-6 flex gap-3 justify-end">
            <button
              onClick={() => setShowDeleteAddressModal(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteAddress}
              className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Profile;
