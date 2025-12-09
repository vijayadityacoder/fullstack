import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ItemCardSkeleton from "../components/ItemCardSkeleton";
import {
  FiImage,
  FiSearch,
  FiUser,
  FiRefreshCw,
  FiFilter,
  FiGrid,
  FiMap,
  FiChevronDown,
} from "react-icons/fi";
import { fetchAllItems } from "../api/items";
import { getUserAddresses } from "../api/address";
import Footer from "../components/Footer";

const Lends = () => {
  const navigate = useNavigate();

  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  // FILTER STATES
  const [search, setSearch] = useState(() => sessionStorage.getItem('lendsSearch') || "");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(() => sessionStorage.getItem('lendsCategory') || "");
  const [minPrice, setMinPrice] = useState(() => sessionStorage.getItem('lendsMinPrice') || "");
  const [maxPrice, setMaxPrice] = useState(() => sessionStorage.getItem('lendsMaxPrice') || "");
  const [sort, setSort] = useState(() => sessionStorage.getItem('lendsSort') || "");
  const [radius, setRadius] = useState(() => sessionStorage.getItem('lendsRadius') || "");

  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem("lendsViewMode") || "cards";
  });
  const [showViewDropdown, setShowViewDropdown] = useState(false);

  useEffect(() => {
    sessionStorage.setItem('lendsSearch', search);
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    sessionStorage.setItem('lendsCategory', category);
    sessionStorage.setItem('lendsMinPrice', minPrice);
    sessionStorage.setItem('lendsMaxPrice', maxPrice);
    sessionStorage.setItem('lendsSort', sort);
    sessionStorage.setItem('lendsRadius', radius);
  }, [category, minPrice, maxPrice, sort, radius]);

  useEffect(() => {
    loadItems();
  }, [debouncedSearch]);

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

  const applyFilters = () => {
    loadItems();
  };

  useEffect(() => {
    if (viewMode === "map") {
      const mapContainer = document.getElementById("map");
      if (mapContainer) {
        mapContainer.innerHTML = "";
        if (mapContainer._leaflet_id) {
          delete mapContainer._leaflet_id;
        }
      }

      const timer = setTimeout(() => {
        if (!window.L) {
          const script = document.createElement("script");
          script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
          script.onload = () => {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
            document.head.appendChild(link);
            setTimeout(initMap, 200);
          };
          document.head.appendChild(script);
        } else {
          initMap();
        }
      }, 100);

      return () => clearTimeout(timer);
    } else {
      // Clean up map completely when switching to cards view
      const mapContainer = document.getElementById("map");
      if (mapContainer && window.L && mapContainer._leaflet_id) {
        try {
          const map = window.L.map(mapContainer);
          map.remove();
        } catch (e) {
          mapContainer.innerHTML = "";
        }
      }
      // Remove all leaflet elements
      document
        .querySelectorAll(
          ".leaflet-control-container, .leaflet-pane, .leaflet-marker-pane"
        )
        .forEach((el) => el.remove());
    }
  }, [viewMode, allItems, userLocation]);

  const initMap = () => {
    try {
      const mapContainer = document.getElementById("map");
      if (!mapContainer || !window.L) return;

      // Clear any existing map instance
      if (mapContainer._leaflet_id) {
        mapContainer._leaflet_id = null;
      }

      const map = window.L.map("map", {
        zoomControl: false,
        attributionControl: false,
        zIndex: 1,
      });

      // Custom zoom control
      window.L.control
        .zoom({
          position: "bottomright",
        })
        .addTo(map);

      window.L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      ).addTo(map);

      const locationGroups = new Map();

      allItems.forEach((item) => {
        const lat = item.latitude || item.lat;
        const lng = item.longitude || item.lng || item.lon;

        if (lat && lng) {
          const key = `${lat}_${lng}`;
          if (!locationGroups.has(key)) {
            locationGroups.set(key, []);
          }
          locationGroups.get(key).push(item);
        }
      });

      const bounds = [];

      // Add user location marker with slight offset
      if (userLocation) {
        const userIcon = window.L.divIcon({
          html: `<div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 18px; border: 3px solid white; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.5);">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>`,
          className: "user-marker",
          iconSize: [40, 40],
          iconAnchor: [20, 40],
        });

        window.L.marker([userLocation.lat, userLocation.lng], {
          icon: userIcon,
          zIndexOffset: 2000
        })
          .addTo(map)
          .bindPopup(
            `<div style="text-align: center; padding: 12px;">
              <div style="font-weight: 600; color: #10b981; font-size: 15px; margin-bottom: 4px;">📍 Your Location</div>
              <div style="font-size: 13px; color: #6b7280;">Default Address</div>
            </div>`,
            { maxWidth: 220 }
          );
      }

      locationGroups.forEach((items, key) => {
        const [lat, lng] = key.split("_");
        bounds.push([parseFloat(lat), parseFloat(lng)]);

        // Calculate distance for this location
        let distanceLabel = '';
        if (userLocation) {
          const R = 6371;
          const dLat = (parseFloat(lat) - userLocation.lat) * Math.PI / 180;
          const dLon = (parseFloat(lng) - userLocation.lng) * Math.PI / 180;
          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(parseFloat(lat) * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
          const distance = R * c;
          
          if (distance < 1) {
            distanceLabel = `<div style="position: absolute; top: -40px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: 700; white-space: nowrap; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.5); animation: float 3s ease-in-out infinite; border: 2px solid white;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white" style="display: inline-block; vertical-align: middle; margin-right: 4px;">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              ${Math.round(distance * 1000)}m away
            </div>`;
          } else if (distance < 10) {
            distanceLabel = `<div style="position: absolute; top: -40px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: 700; white-space: nowrap; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5); animation: float 3s ease-in-out infinite; border: 2px solid white;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white" style="display: inline-block; vertical-align: middle; margin-right: 4px;">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              ${distance.toFixed(1)}km away
            </div>`;
          } else {
            distanceLabel = `<div style="position: absolute; top: -40px; left: 50%; transform: translateX(-50%); background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 6px 12px; border-radius: 16px; font-size: 12px; font-weight: 700; white-space: nowrap; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.5); animation: float 3s ease-in-out infinite; border: 2px solid white;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white" style="display: inline-block; vertical-align: middle; margin-right: 4px;">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              ${distance.toFixed(0)}km away
            </div>`;
          }
        }

        const customIcon = window.L.divIcon({
          html: `<div style="position: relative;">
            ${distanceLabel}
            <div style="background: #8b5cf6; color: white; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.2); position: relative; z-index: 1;">${items.length}</div>
          </div>
          <style>
            @keyframes float {
              0%, 100% { transform: translateX(-50%) translateY(0); }
              50% { transform: translateX(-50%) translateY(-8px); }
            }
          </style>`,
          className: "custom-marker",
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const itemsList = items
          .map(
            (item) => {
              let distanceText = '';
              if (userLocation) {
                const itemLat = item.latitude || item.lat;
                const itemLng = item.longitude || item.lng || item.lon;
                const R = 6371;
                const dLat = (itemLat - userLocation.lat) * Math.PI / 180;
                const dLon = (itemLng - userLocation.lng) * Math.PI / 180;
                const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(itemLat * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                const distance = R * c;
                
                if (distance < 1) {
                  distanceText = `<div style="display: inline-flex; align-items: center; gap: 4px; background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); padding: 4px 10px; border-radius: 12px; font-size: 11px; color: #065f46; font-weight: 600; margin-top: 6px;">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#059669">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                    ${Math.round(distance * 1000)}m away
                  </div>`;
                } else {
                  distanceText = `<div style="display: inline-flex; align-items: center; gap: 4px; background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); padding: 4px 10px; border-radius: 12px; font-size: 11px; color: #1e40af; font-weight: 600; margin-top: 6px;">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="#2563eb">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                    ${distance.toFixed(1)}km away
                  </div>`;
                }
              }
              return `<div style="padding: 10px; border-bottom: 1px solid #e5e7eb; cursor: pointer; transition: background 0.2s;" onclick="window.location.href='/item/${
                item.id
              }'" onmouseover="this.style.background='#f9fafb'" onmouseout="this.style.background='white'">
          <div style="font-weight: 600; color: #1f2937; margin-bottom: 4px; font-size: 14px;">${
            item.name
          }</div>
          <div style="display: inline-block; background: #f3f4f6; padding: 2px 8px; border-radius: 8px; font-size: 11px; color: #6b7280; font-weight: 500; margin-bottom: 6px;">${
            item.category
          }</div>
          <div style="font-size: 12px; color: #9ca3af; display: flex; align-items: center; gap: 4px;">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#9ca3af">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
            </svg>
            ${item.addressLine || item.city}
          </div>
          ${distanceText}
        </div>`;
            }
          )
          .join("");

        window.L.marker([parseFloat(lat), parseFloat(lng)], {
          icon: customIcon,
        })
          .addTo(map)
          .bindPopup(
            `
          <div style="min-width: 250px; max-width: 300px;">
            <div style="background: #8b5cf6; color: white; padding: 12px; margin: -10px -10px 10px -10px; border-radius: 8px 8px 0 0; font-weight: 600;">
              ${items.length} item${items.length > 1 ? "s" : ""} available
            </div>
            <div style="max-height: 200px; overflow-y: auto;">
              ${itemsList}
            </div>
          </div>
        `,
            { maxWidth: 320 }
          );
      });

      // Zoom to user location with animation
      if (userLocation) {
        map.setView([userLocation.lat, userLocation.lng], 14, {
          animate: true,
          duration: 1.5
        });
        
        // Add pulsing circle around user location
        const circle = window.L.circle([userLocation.lat, userLocation.lng], {
          color: '#10b981',
          fillColor: '#10b981',
          fillOpacity: 0.1,
          radius: 2000,
          weight: 2
        }).addTo(map);
      } else if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      } else {
        map.setView([22.7196, 75.8577], 12);
      }
    } catch (error) {
      console.error("Map initialization error:", error);
    }
  };
  const loadItems = async () => {
    try {
      setLoading(true);
      const res = await fetchAllItems({
        search: debouncedSearch || null,
        category: category || null,
        minPrice: minPrice || null,
        maxPrice: maxPrice || null,
        sort: sort || null,
        radius: radius || null,
      });
      console.log(
        "Backend response order:",
        res.data.slice(0, 5).map((i) => ({ id: i.id, name: i.name }))
      );
      setAllItems(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch items");
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    setRadius("");
    sessionStorage.removeItem('lendsSearch');
    sessionStorage.removeItem('lendsCategory');
    sessionStorage.removeItem('lendsMinPrice');
    sessionStorage.removeItem('lendsMaxPrice');
    sessionStorage.removeItem('lendsSort');
    sessionStorage.removeItem('lendsRadius');
  };

  const handleItemClick = (id) => navigate(`/item/${id}`);

  return (
    <main className="bg-gradient-to-b from-white via-slate-50 to-slate-100  pt-10">
      <div className="page-shell">
        <section className="text-center">
          <p className="inline-flex items-center rounded-full bg-brand-purple/10 px-4 py-1 text-sm font-semibold text-brand-purple">
            Community Marketplace
          </p>
          <h1 className="mt-4 text-4xl font-black text-slate-900 md:text-5xl">
            Discover items near you
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500 md:text-lg">
            Borrow tools, gadgets, books and more from trusted neighbours.
          </p>
        </section>

        <section className="mt-10 rounded-2xl bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search items…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-full border border-slate-200 py-2.5 pl-12 pr-4 text-sm text-slate-700 shadow-sm focus:border-brand-purple focus:outline-none"
              />
            </div>

            <div className="relative mr-3">
              <button
                onClick={() => setShowViewDropdown(!showViewDropdown)}
                className="bg-white border border-slate-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                {viewMode === "cards" ? (
                  <FiGrid size={16} />
                ) : (
                  <FiMap size={16} />
                )}
                <span>{viewMode === "cards" ? "Cards" : "Map"}</span>
                <FiChevronDown
                  size={14}
                  className={`transition-transform ${
                    showViewDropdown ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showViewDropdown && (
                <div className="absolute top-full left-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-10 min-w-full">
                  <button
                    onClick={() => {
                      setViewMode("cards");
                      localStorage.setItem("lendsViewMode", "cards");
                      setShowViewDropdown(false);
                    }}
                    className={`w-full px-4 py-2 text-left flex items-center gap-2 text-sm hover:bg-slate-50 transition first:rounded-t-lg ${
                      viewMode === "cards"
                        ? "text-brand-purple bg-brand-purple/5"
                        : "text-slate-700"
                    }`}
                  >
                    <FiGrid size={16} />
                    <span>Cards</span>
                  </button>
                  <button
                    onClick={() => {
                      setViewMode("map");
                      localStorage.setItem("lendsViewMode", "map");
                      setShowViewDropdown(false);
                    }}
                    className={`w-full px-4 py-2 text-left flex items-center gap-2 text-sm hover:bg-slate-50 transition last:rounded-b-lg ${
                      viewMode === "map"
                        ? "text-brand-purple bg-brand-purple/5"
                        : "text-slate-700"
                    }`}
                  >
                    <FiMap size={16} />
                    <span>Map</span>
                  </button>
                </div>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="rounded-full border border-slate-300 bg-white p-3 shadow-sm hover:bg-slate-100 transition"
            >
              <FiFilter size={20} className="text-brand-purple" />
            </button>
          </div>

          {showFilters && (
            <div className="mt-6 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-xl border-2 border-slate-200 p-3 text-sm font-medium focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/20 transition-all"
                >
                  <option value="">All Categories</option>
                  <option value="tools">Tools</option>
                  <option value="electronics">Electronics</option>
                  <option value="books">Books</option>
                  <option value="furniture">Furniture</option>
                </select>

                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min Price (₹)"
                  className="rounded-xl border-2 border-slate-200 p-3 text-sm font-medium focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/20 transition-all"
                />

                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max Price (₹)"
                  className="rounded-xl border-2 border-slate-200 p-3 text-sm font-medium focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/20 transition-all"
                />

                <input
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(e.target.value)}
                  placeholder="Distance (km)"
                  className="rounded-xl border-2 border-slate-200 p-3 text-sm font-medium focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/20 transition-all"
                  min="1"
                  max="100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-xl border-2 border-slate-200 p-3 text-sm font-medium focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/20 transition-all"
                >
                  <option value="">Sort by</option>
                  <option value="price_asc">Price: Low → High</option>
                  <option value="price_desc">Price: High → Low</option>
                </select>

                <button
                  onClick={applyFilters}
                  className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Apply Filters
                </button>

                <button
                  onClick={resetFilters}
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:border-slate-400"
                >
                  <FiRefreshCw size={16} /> Reset
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="mt-10">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <ItemCardSkeleton key={i} />
              ))}
            </div>
          ) : allItems.length === 0 ? (
            <div className="rounded-3xl bg-white p-16 text-center shadow-soft">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <FiSearch size={32} />
              </div>
              <h3 className="mt-6 text-xl font-semibold text-slate-900">
                No items found
              </h3>
              <p className="mt-2 text-slate-500">Try different filters.</p>
            </div>
          ) : (
            <>
              <p className="mb-6 text-sm text-slate-500">
                Showing{" "}
                <span className="text-slate-900 font-bold">
                  {allItems.length}
                </span>{" "}
                items
              </p>

              {viewMode === "cards" ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {allItems.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => handleItemClick(item.id)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl bg-white shadow-soft transition hover:-translate-y-1"
                    >
                      <div className="relative">
                        {item.photos?.length ? (
                          <img
                            src={item.photos[0]}
                            alt={item.name}
                            className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-44 w-full items-center justify-center bg-slate-50 text-slate-300">
                            <FiImage size={42} />
                          </div>
                        )}
                        {userLocation && item.latitude && item.longitude && (() => {
                          const R = 6371;
                          const dLat = (item.latitude - userLocation.lat) * Math.PI / 180;
                          const dLon = (item.longitude - userLocation.lng) * Math.PI / 180;
                          const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                            Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(item.latitude * Math.PI / 180) *
                            Math.sin(dLon/2) * Math.sin(dLon/2);
                          const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                          const distance = R * c;
                          return (
                            <div className="absolute top-3 right-3 inline-flex items-center gap-1 bg-gradient-to-r from-emerald-500 to-emerald-600 px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-lg backdrop-blur-sm">
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                              </svg>
                              {distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`}
                            </div>
                          );
                        })()}
                      </div>

                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {item.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {item.description}
                        </p>

                        <div className="mt-auto pt-4 flex justify-between text-sm">
                          <span className="flex items-center gap-1 text-brand-purple">
                            <FiUser /> {item.ownerName || "Owner"}
                          </span>

                          {item.depositAmount && (
                            <span className="font-semibold text-emerald-600">
                              ₹{item.depositAmount}
                            </span>
                          )}
                        </div>

                        <span className="mt-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                          {item.category}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="relative">
                  <div
                    id="map"
                    className="w-full h-[600px] rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 shadow-lg overflow-hidden relative z-0"
                  ></div>
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-slate-200 z-10">
                    <h4 className="text-xs font-bold text-slate-700 mb-2">Distance</h4>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-sm"></div>
                        <span className="text-xs text-slate-600 whitespace-nowrap">&lt;1km</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 shadow-sm"></div>
                        <span className="text-xs text-slate-600 whitespace-nowrap">1-10km</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 shadow-sm"></div>
                        <span className="text-xs text-slate-600 whitespace-nowrap">10km+</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <Footer />
    </main>
  );
};

export default Lends;
