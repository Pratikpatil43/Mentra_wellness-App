// src/App.jsx
import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import "./App.css";
import "./styles/responsive.css"; // ← add this line


import { Header } from "./pages/Header/Header";
import { LoginRegister } from "./pages/LoginRegister/LoginRegister";
import { Dashboard } from "./pages/Dashboard/Dashboard";
import Moodcheck from "./pages/MoodCheck/Moodcheck";
import { Chat } from "./pages/Chat/Chat";
import { Journal } from "./pages/Journal/Journal";
import Profile from "./pages/Profile/Profile";

function App() {
  const [user, setUser] = useState(() => {
    const stored = sessionStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [showLogin, setShowLogin] = useState(false);

  const handleLogin = () => setShowLogin(true);

  const handleLogout = () => {
    sessionStorage.clear();
    setUser(null);
    window.dispatchEvent(new Event("userLoggedOut")); // 🔹 notify Header
  };

  // ✅ Listen for login success event
  useEffect(() => {
    const handleUserLogin = () => {
      const stored = sessionStorage.getItem("user");
      setUser(stored ? JSON.parse(stored) : null);
      setShowLogin(false);
    };

    const handleUserLogout = () => {
      setUser(null);
    };

    window.addEventListener("userLoggedIn", handleUserLogin);
    window.addEventListener("userLoggedOut", handleUserLogout);

    return () => {
      window.removeEventListener("userLoggedIn", handleUserLogin);
      window.removeEventListener("userLoggedOut", handleUserLogout);
    };
  }, []);

  return (
    <Router>
      {/* ✅ Navbar */}
      <Header user={user} onLogin={handleLogin} onLogout={handleLogout} />

      {/* ✅ Page content */}
      <div className="page-content">
        <ToastContainer position="top-center" autoClose={3000} />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/mood" element={<Moodcheck />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </div>

      {/* ✅ Login/Register modal */}
      <LoginRegister
        visible={showLogin}
        onClose={() => setShowLogin(false)}
      />
    </Router>
  );
}

export default App;
