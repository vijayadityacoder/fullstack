import { useEffect, useState } from "react";
import {
  FiArrowLeft,
  FiCalendar,
  FiMapPin,
  FiMessageCircle,
  FiUser,
  FiClock,
  FiShield,
  FiSend,
  FiX,
  FiCheckCircle,
} from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import API from "../api/axiosConfig";
import { getUserAddresses } from "../api/address";

const ItemDetails = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBorrowDialog, setShowBorrowDialog] = useState(false);
  const [borrowFrom, setBorrowFrom] = useState("");
  const [borrowTo, setBorrowTo] = useState("");
  const [borrowLoading, setBorrowLoading] = useState(false);
  const [dateError, setDateError] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const currentUserId = localStorage.getItem("userId");

  useEffect(() => {
    const fetchUserLocation = async () => {
      const userId = localStorage.getItem('userId');
      if (userId) {
        try {
          const res = await getUserAddresses(userId);
          const defaultAddress = res.data.find(addr => addr.isDefault);
          if (defaultAddress) {
            setUserLocation({ lat: defaultAddress.latitude, lng: defaultAddress.longitude });
          }
        } catch (err) {
          console.error('Failed to fetch user location');
        }
      }
    };
    fetchUserLocation();
  }, []);

  useEffect(() => {
    const fetchItem = async () => {
      try {
        const res = await API.get(`/items/${itemId}`);
        console.log("Full item data:", res.data);
        console.log("Item keys:", Object.keys(res.data));
        setItem(res.data);
        
        // Calculate distance if user location is available
        if (userLocation && res.data.latitude && res.data.longitude) {
          const R = 6371;
          const dLat = (res.data.latitude - userLocation.lat) * Math.PI / 180;
          const dLon = (res.data.longitude - userLocation.lng) * Math.PI / 180;
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(res.data.latitude * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const dist = R * c;
          setDistance(dist);
        }
      } catch (err) {
        toast.error(err.response?.data?.message);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    if (itemId) {
      fetchItem();
    }
  }, [itemId, navigate, userLocation]);

  const handleBorrowClick = () => {
    if (!currentUserId) {
      toast.info("Please login to borrow items");
      navigate("/login");
      return;
    }

    if (currentUserId === item.ownerId?.toString()) {
      toast.info("You cannot borrow your own item");
      return;
    }

    setShowBorrowDialog(true);
  };

  const validateDates = () => {
    if (!borrowFrom || !borrowTo) {
      setDateError("");
      return true;
    }

    const fromDate = new Date(borrowFrom);
    const toDate = new Date(borrowTo);

    if (fromDate >= toDate) {
      setDateError("Borrow from date must be earlier than borrow to date");
      return false;
    }

    setDateError("");
    return true;
  };

  const handleBorrowSubmit = async (e) => {
    e.preventDefault();
    if (!borrowFrom || !borrowTo) return;

    if (!validateDates()) return;

    setBorrowLoading(true);
    try {
      const borrowFromDateTime = new Date(
        borrowFrom + "T00:00:00"
      ).toISOString();
      const borrowToDateTime = new Date(borrowTo + "T23:59:59").toISOString();

      await API.post("/api/borrow-requests", {
        itemId: Number(item.id),
        borrowFrom: borrowFromDateTime,
        borrowTo: borrowToDateTime,
      });
      toast.success("Borrow request sent!");
      setBorrowFrom("");
      setBorrowTo("");
      setDateError("");
      setShowBorrowDialog(false);
      navigate("/requests");
    } catch (err) {
      toast.error(err.response?.data?.message || "Borrow request failed");
    } finally {
      setBorrowLoading(false);
    }
  };

  const handleStartChat = async () => {
    if (!currentUserId) {
      toast.info("Please login to chat");
      navigate("/login");
      return;
    }

    if (currentUserId === item.owner?.id?.toString()) {
      toast.info("You cannot chat with yourself");
      return;
    }

    try {
      const ownerId = item.ownerId;

      if (!ownerId) {
        toast.error("Owner information not available");
        return;
      }

      const res = await API.post("/api/chat/start", {
        itemId: parseInt(item.id),
        ownerId: ownerId,
        borrowerId: currentUserId,
      });

      navigate(`/chat/${res.data.chatId}`);
    } catch (err) {
      toast.error(err.response?.data?.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-purple mx-auto mb-4"></div>
          <p className="text-slate-500">Loading item details...</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-500">Item not found</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 px-4 py-2 bg-brand-purple text-white rounded-lg"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-full bg-slate-100 hover:bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-all duration-200"
            >
              <FiArrowLeft />
              Back to items
            </button>
            <div className="flex items-center gap-3">
              {currentUserId !== item?.ownerId?.toString() && (
                <button
                  onClick={handleBorrowClick}
                  className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg"
                >
                  <FiSend className="w-4 h-4" />
                  Borrow Request
                </button>
              )}
              <button
                onClick={handleStartChat}
                className="bg-gradient-to-r from-brand-purple to-purple-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 hover:from-purple-600 hover:to-purple-700 transition-all duration-200 shadow-lg"
              >
                <FiMessageCircle className="w-4 h-4" />
                Chat with Owner
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="relative aspect-[4/3] rounded-3xl bg-gradient-to-br from-slate-200 to-slate-300 overflow-hidden shadow-xl">
              {item.images && item.images.length > 0 ? (
                <img
                  src={item.images[0]}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-300 flex items-center justify-center">
                      <FiUser className="w-8 h-8 text-slate-500" />
                    </div>
                    <p className="text-lg font-medium">No image available</p>
                  </div>
                </div>
              )}
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-emerald-700 rounded-full text-sm font-semibold shadow-lg">
                  {item.condition}
                </span>
              </div>
            </div>

            {item.images && item.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {item.images.slice(1, 5).map((image, index) => (
                  <div
                    key={index}
                    className="aspect-square rounded-xl bg-slate-200 overflow-hidden shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                  >
                    <img
                      src={image}
                      alt={`${item.name} ${index + 2}`}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-200">
              <div className="mb-4">
                <h1 className="text-3xl font-bold text-slate-900 mb-3">
                  {item.name}
                </h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="px-4 py-2 bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 rounded-full text-sm font-semibold">
                    {item.category}
                  </span>
                  {item.depositAmount && (
                    <span className="px-4 py-2 bg-gradient-to-r from-amber-100 to-amber-200 text-amber-800 rounded-full text-sm font-semibold flex items-center gap-1">
                      <FiShield className="w-4 h-4" />₹{item.depositAmount}{" "}
                      deposit
                    </span>
                  )}
                  {item.condition && (
                    <span className="px-4 py-2 bg-gradient-to-r from-emerald-100 to-emerald-200 text-emerald-800 rounded-full text-sm font-semibold flex items-center gap-1">
                      <FiCheckCircle className="w-4 h-4" />{item.condition}{" "}
                      condition
                    </span>
                  )}
                </div>
              </div>

              <div className="prose prose-slate max-w-none">
                <p className="text-slate-700 leading-relaxed">
                  {item.description || "No description provided."}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-lg">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <div className="p-2 bg-brand-purple/10 rounded-lg">
                  <FiUser className="text-brand-purple" />
                </div>
                Item Owner
              </h3>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-purple to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {(item.owner?.fullName || item.ownerName)
                    ?.charAt(0)
                    ?.toUpperCase() || "U"}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-lg">
                    {item.owner?.fullName || item.ownerName || "Item Owner"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {item.owner?.email || item.ownerEmail || "Contact via chat"}
                  </p>
                </div>
              </div>
            </div>

            {(item.addressLine || item.city) && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-lg">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <div className="p-2 bg-emerald-100 rounded-lg">
                    <FiMapPin className="text-emerald-600" />
                  </div>
                  Location
                </h3>
                <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                  <p className="text-slate-700 font-medium">
                    {item.addressLine && `${item.addressLine}, `}
                    {item.city}
                    {item.state && `, ${item.state}`}
                    {item.pincode && ` - ${item.pincode}`}
                  </p>
                  {distance !== null && (
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-100 to-emerald-200 px-4 py-2 rounded-full">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#059669">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                      </svg>
                      <span className="text-emerald-800 font-semibold text-sm">
                        {distance < 1 
                          ? `${Math.round(distance * 1000)}m away from your location`
                          : `${distance.toFixed(1)}km away from your location`
                        }
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showBorrowDialog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                Borrow Request
              </h2>
              <button
                onClick={() => setShowBorrowDialog(false)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <p className="text-slate-600">
                Select your preferred dates to borrow{" "}
                <strong>{item?.name}</strong>
              </p>
            </div>

            <form onSubmit={handleBorrowSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  <FiCalendar className="inline w-4 h-4 mr-1" />
                  Borrow From
                </label>
                <input
                  type="date"
                  value={borrowFrom}
                  onChange={(e) => {
                    setBorrowFrom(e.target.value);
                    setTimeout(validateDates, 0);
                  }}
                  className="w-full border-2 border-slate-200 rounded-xl p-3 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all duration-200"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  <FiCalendar className="inline w-4 h-4 mr-1" />
                  Borrow Till
                </label>
                <input
                  type="date"
                  value={borrowTo}
                  onChange={(e) => {
                    setBorrowTo(e.target.value);
                    setTimeout(validateDates, 0);
                  }}
                  className="w-full border-2 border-slate-200 rounded-xl p-3 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all duration-200"
                  required
                />
              </div>

              {dateError && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-xl">
                  {dateError}
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowBorrowDialog(false)}
                  className="flex-1 py-3 px-4 border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={borrowLoading}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:from-emerald-700 hover:to-emerald-800 transition-all duration-200 shadow-lg disabled:opacity-60"
                >
                  <FiSend className="w-4 h-4" />
                  {borrowLoading ? "Sending..." : "Send Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemDetails;