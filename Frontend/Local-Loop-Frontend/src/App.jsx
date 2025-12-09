import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { UserProvider } from "./context/UserContext";
import Header from "./components/Header";
import AIChatbot from "./components/AIChatbot";

import Signup from "./pages/Signup";
import Login from "./pages/Login";
import AddItem from "./pages/AddItem";
import ItemDetails from "./pages/ItemDetails";
import Chat from "./pages/Chat";
import ChatList from "./pages/ChatList";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/profile/Profile";
import Lends from "./pages/Lends";
import Home from "./pages/Home";
import BorrowerTransactions from "./pages/BorrowerTransaction";
import LenderTransactions from "./pages/LenderTransaction";

// NEWLY ADDED PAGES
import RequestsTabs from "./pages/RequestsTabs";

function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <Header />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lends" element={<Lends />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/add-item"
            element={
              <ProtectedRoute>
                <AddItem />
              </ProtectedRoute>
            }
          />

          <Route path="/item/:itemId" element={<ItemDetails />} />

          <Route
            path="/chats"
            element={
              <ProtectedRoute>
                <ChatList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/chat/:chatId"
            element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            }
          />

          <Route
            path="/requests"
            element={
              <ProtectedRoute>
                <RequestsTabs />
              </ProtectedRoute>
            }
          />



          {/* TRANSACTIONS */}
          <Route
            path="/transactions/borrower"
            element={
              <ProtectedRoute>
                <BorrowerTransactions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/transactions/lender"
            element={
              <ProtectedRoute>
                <LenderTransactions />
              </ProtectedRoute>
            }
          />
        </Routes>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        
        <AIChatbot />
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
