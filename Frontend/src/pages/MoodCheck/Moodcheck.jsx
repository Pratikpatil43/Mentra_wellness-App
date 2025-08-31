import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Moodcheck.css";

const COLORS = ["#00C49F", "#FF8042", "#0088FE", "#FFBB28", "#A020F0", "#FF1493"];

const moodToValue = {
  Happy: 5,
  Excited: 4,
  Relaxed: 3,
  Motivated: 3,
  Neutral: 2,
  Stressed: 2,
  Sad: 1,
};

const Moodcheck = () => {
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [timeRange, setTimeRange] = useState("7d");
  const [loading, setLoading] = useState(false);

  const token = sessionStorage.getItem("token");

  const moods = [
    { label: "Happy", emoji: "😊" },
    { label: "Sad", emoji: "😢" },
    { label: "Motivated", emoji: "💪" },
    { label: "Stressed", emoji: "😰" },
    { label: "Relaxed", emoji: "😌" },
    { label: "Excited", emoji: "🤩" },
  ];

  const handleSubmit = async () => {
    if (!token) {
      toast.error("⚠️ Please login to record your mood.");
      return;
    }
    if (!selectedMood) {
      toast.warning("Please select a mood first.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("http://localhost:3000/api/users/mood/checkin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mood: selectedMood,
          note,
        }),
      });

      if (!res.ok) throw new Error("Failed to submit mood");

      const data = await res.json();

      setSelectedMood(null);
      setNote("");
      fetchMoodHistory();

      if (data.rewardGiven === true) {
        toast.success("✅ Mood check-in submitted successfully!");
      } else {
        toast.success("✅ Mood check-in submitted successfully! 🎉 You earned 20 XP!");
      }
    } catch (err) {
      console.error("Error submitting mood:", err);
      toast.error("❌ Error submitting mood. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchMoodHistory = async () => {
    if (!token) return;

    try {
      const res = await fetch("http://localhost:3000/api/users/mood/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const json = await res.json();
      const moods = Array.isArray(json.data) ? json.data : [];

      const mapped = moods.map((m) => ({
        ...m,
        date: new Date(m.timestamp).toLocaleDateString(),
        moodValue: moodToValue[m.mood] || 0,
      }));

      setMoodHistory(mapped);
      filterByRange(mapped, timeRange);
    } catch (err) {
      console.error("Error fetching history:", err);
      toast.error("⚠️ Failed to load mood history");
    }
  };

  const filterByRange = (moods, range) => {
    if (!Array.isArray(moods)) return;

    const now = new Date();
    let startDate = new Date();

    switch (range) {
      case "7d":
        startDate.setDate(now.getDate() - 7);
        break;
      case "15d":
        startDate.setDate(now.getDate() - 15);
        break;
      case "1m":
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "2m":
        startDate.setMonth(now.getMonth() - 2);
        break;
      case "6m":
        startDate.setMonth(now.getMonth() - 6);
        break;
      case "9m":
        startDate.setMonth(now.getMonth() - 9);
        break;
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate = new Date("1970-01-01");
    }

    const filtered = moods.filter((entry) => {
      const date = new Date(entry.timestamp);
      return date >= startDate && date <= now;
    });

    setFilteredHistory(filtered);
  };

  useEffect(() => {
    if (token) fetchMoodHistory();
  }, [timeRange, token]);

  const stats = filteredHistory.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {});

  const statsArray = Object.entries(stats).map(([mood, count]) => ({
    mood,
    count,
  }));

  return (
    <div className="mood-check-container">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />

      <header>
        <h2>🌈 Daily Mood Check-In</h2>
        <p>Select your mood and jot down how you’re feeling today.</p>
      </header>

      {/* Mood Selection */}
      <div className="mood-options">
        {moods.map((m) => (
          <button
            key={m.label}
            className={`mood-btn ${selectedMood === m.label ? "selected" : ""}`}
            onClick={() => setSelectedMood(m.label)}
          >
            <span className="emoji">{m.emoji}</span>
            <small>{m.label}</small>
          </button>
        ))}
      </div>

      {/* Note */}
      <textarea
        className="mood-note"
        placeholder="Write a quick note..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />

      {/* Submit */}
      <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
        {loading ? "⏳ Submitting..." : "✅ Submit Mood"}
      </button>

      {/* Mood History */}
      <section className="mood-history">
        <div className="history-header">
          <h3>Your Mood History</h3>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="range-select"
          >
            <option value="7d">Last 7 days</option>
            <option value="15d">Last 15 days</option>
            <option value="1m">1 Month</option>
            <option value="2m">2 Months</option>
            <option value="6m">6 Months</option>
            <option value="9m">9 Months</option>
            <option value="1y">1 Year</option>
          </select>
        </div>

        {filteredHistory.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={filteredHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis
                  domain={[0, 5]}
                  ticks={[1, 2, 3, 4, 5]}
                  tickFormatter={(val) =>
                    Object.keys(moodToValue).find(
                      (key) => moodToValue[key] === val
                    ) || val
                  }
                />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="moodValue" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={statsArray}>
                <XAxis dataKey="mood" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>

            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={statsArray}
                  dataKey="count"
                  nameKey="mood"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {statsArray.map((entry, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </>
        ) : (
          <p className="placeholder">No mood data yet. Start checking in!</p>
        )}
      </section>
    </div>
  );
};

export default Moodcheck;
