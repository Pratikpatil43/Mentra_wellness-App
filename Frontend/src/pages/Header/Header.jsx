// src/pages/Header/Header.jsx
import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import "./Header.css";
import logo from "../../assets/logo.png";
import maleAvatar from "../../assets/malephoto.png";
import femaleAvatar from "../../assets/femalephoto.png";
import { Menu, X } from "lucide-react"; // hamburger icons

export const Header = ({ onLogin, onLogout }) => {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    const updateUser = () => {
      const updatedUser = sessionStorage.getItem("user");
      if (updatedUser) setUser(JSON.parse(updatedUser));
    };

    const clearUser = () => setUser(null);

    window.addEventListener("userLoggedIn", updateUser);
    window.addEventListener("userLoggedOut", clearUser);

    return () => {
      window.removeEventListener("userLoggedIn", updateUser);
      window.removeEventListener("userLoggedOut", clearUser);
    };
  }, []);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const gender = sessionStorage.getItem("gender") || user?.gender || "male";
  const avatarImg = gender === "female" ? femaleAvatar : maleAvatar;
  const displayName = user?.name || user?.email || "User";

  return (
    <header className="app-header">
      {/* Left side: Logo */}
      <div className="header-left">
        <Link to="/" className="navbar-logo" onClick={() => setMenuOpen(false)}>
          <img src={logo} alt="App Logo" className="logo-img" />
        </Link>
      </div>

      {/* Hamburger menu for mobile */}
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Nav + Profile */}
      <div ref={menuRef} className={`header-right ${menuOpen ? "open" : ""}`}>
        <nav className="nav-links">
          {["/", "/mood", "/chat", "/journal", "/profile"].map((path, idx) => (
            <Link
              key={idx}
              to={path}
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              {["Dashboard", "Mood Check", "Chat", "Journal", "Profile"][idx]}
            </Link>
          ))}
        </nav>

        <div className="header-profile">
          {user ? (
            <>
              <img src={avatarImg} alt="Avatar" className="profile-avatar-img" />
              <span className="profile-name">{displayName}</span>
              <button
                className="logout-btn"
                onClick={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              className="login-btn"
              onClick={() => {
                setMenuOpen(false);
                onLogin();
              }}
            >
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
