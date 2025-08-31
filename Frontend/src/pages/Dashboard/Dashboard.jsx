import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Dashboard.css";
import motivationalQuotes from "./motivationalQuotes";

export const Dashboard = () => {
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [title, setTitle] = useState("");
  const [dailyStreak, setDailyStreak] = useState(0);
  const [userName, setUserName] = useState("Guest");
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [nextLevel, setNextLevel] = useState(null);
  const [xpGoal] = useState(3000);

  const [quote, setQuote] = useState("Loading motivational quote...");
  const [loadingQuote, setLoadingQuote] = useState(true);

  // ✅ Fetch all user-related data
  const loadUserData = async () => {
    const user = JSON.parse(sessionStorage.getItem("user"));
    setUserName(user?.name || "Guest");

    const token = sessionStorage.getItem("token");
    if (!token) {
      // if logged out, reset everything
      setXp(0);
      setLevel(1);
      setTitle("");
      setDailyStreak(0);
      setNextLevel(null);
      return;
    }

    try {
      // Fetch wallet
      const res = await fetch("http://localhost:3000/api/users/getwallet", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data?.wallet) setXp(data.wallet.xp || 0);
      if (data?.level !== undefined) {
        setLevel(data.level);
        setTitle(data.title || "");
      }
      if (data?.nextLevel) setNextLevel(data.nextLevel);
      if (data?.justLeveledUp) {
        setShowLevelUp(true);
        setTimeout(() => setShowLevelUp(false), 4000);
      }
    } catch (err) {
      console.error("Error fetching wallet:", err);
    }

    try {
      // Fetch journal for streak
      const res = await fetch("http://localhost:3000/api/users/mood/getjournal", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data?.journals?.length) {
        const today = new Date();
        const lastEntry = new Date(data.journals[data.journals.length - 1].date);

        const diffTime =
          today.setHours(0, 0, 0, 0) - lastEntry.setHours(0, 0, 0, 0);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
          setDailyStreak((prev) => prev || 1);
        } else if (diffDays === 1) {
          setDailyStreak((prev) => prev + 1);
        } else {
          setDailyStreak(1);
          toast.warning("⚠️ Your streak was broken! Start again.");
        }
      }
    } catch (err) {
      console.error("Error fetching journal:", err);
    }
  };

  // ✅ Load on mount
  useEffect(() => {
    loadUserData();
    pickRandomQuote();
  }, []);

  // ✅ Listen for login/logout events from App.jsx
  useEffect(() => {
    const handleUserChange = () => {
      loadUserData();
    };
    window.addEventListener("userLoggedIn", handleUserChange);
    window.addEventListener("userLoggedOut", handleUserChange);

    return () => {
      window.removeEventListener("userLoggedIn", handleUserChange);
      window.removeEventListener("userLoggedOut", handleUserChange);
    };
  }, []);

  const pickRandomQuote = () => {
    setLoadingQuote(true);
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    setQuote(motivationalQuotes[randomIndex]);
    setLoadingQuote(false);
  };

  const progressPercent = nextLevel
    ? Math.min(
        ((nextLevel.xpRequired - nextLevel.xpRemaining) / nextLevel.xpRequired) * 100,
        100
      )
    : 0;

  const totalProgressPercent =
    xpGoal > 0 ? Math.min((xp / xpGoal) * 100, 100) : 0;

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="header">
        <h1>Welcome Back to Mentra, {userName} 👋</h1>
        <p>Your mental wellness journey continues...</p>
      </header>

      {/* Stats */}
      <section className="stats">
        <div className="card">
          <h3>Daily Streak 🔥</h3>
          <p>{dailyStreak} Days</p>
        </div>

        <div className="card">
          <h3>Level Progress 💎</h3>
          <p>
            {xp} / {nextLevel?.xpRequired || xpGoal}
          </p>
          <div className="progress-bar">
            <div
              className="progress"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <small>
            {nextLevel?.xpRemaining > 0
              ? `${nextLevel.xpRemaining} XP needed to reach next level`
              : "Level up reached!"}
          </small>
        </div>

        <div className="card">
          <h3>Total XP 🌟</h3>
          <p>
            {xp} / {xpGoal}
          </p>
          <div className="progress-bar">
            <div
              className="progress total-progress"
              style={{ width: `${totalProgressPercent}%` }}
            ></div>
          </div>
          <small>Progress towards Mastery (out of {xpGoal} XP)</small>
        </div>

        <div className="card">
          <h3>Level 🎮</h3>
          <p>
            Level {level} – {title}
          </p>
        </div>
      </section>

      {/* Motivation Quote */}
      <section className="stats">
        <div className="card prompt-card">
          <h3>Motivation for Today ✨</h3>
          <p>{loadingQuote ? "Fetching quote..." : quote}</p>
          <button className="secondary" onClick={pickRandomQuote}>
            Get New Quote
          </button>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
