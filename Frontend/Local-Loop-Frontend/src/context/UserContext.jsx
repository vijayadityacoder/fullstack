import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { fetchUser } from "../api/user";

const UserContext = createContext();

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [userItems, setUserItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const isLoggedIn = Boolean(localStorage.getItem("token"));

  useEffect(() => {
    const loadUser = async () => {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      setLoading(true);
      try {
        const res = await fetchUser(userId);
        setCurrentUser(res.data);
        setUserItems(res.data.items || []);
      } catch (err) {
        console.error("Failed to load user", err);
        toast.error(err.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };

    if (isLoggedIn) {
      loadUser();
    }
  }, [isLoggedIn]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setCurrentUser(null);
    setUserItems([]);
    navigate("/");
  };

  const updateUserAddress = (savedAddress) => {
    setCurrentUser((prev) => ({
      ...prev,
      addresses: [savedAddress],
    }));
  };

  const addUserItem = (newItem) => {
    setUserItems((prev) => [newItem, ...prev]);
  };

  const value = {
    currentUser,
    userItems,
    loading,
    isLoggedIn,
    handleLogout,
    updateUserAddress,
    addUserItem,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};
